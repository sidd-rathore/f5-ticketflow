import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronRight, User, Activity, MessageSquare, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import Topbar from '../components/Topbar';

// Helpers & Data
import { MOCK_COMPANIES, MOCK_USERS, SLA_HOURS } from '../data/mockData';
import { calculateTimeRemaining, getTimerColor, formatTime, getSeverityBadge } from '../utils/helpers';

import { doc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';


export default function TicketDetail() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { tickets, setTickets, addNotification } = useTickets();
  const [newComment, setNewComment] = useState('');



  const [engineers, setEngineers] = useState([]);

  // Fetch the list of Engineers from Firestore
  useEffect(() => {
    const fetchEngineers = async () => {
      try {
        const q = query(
          collection(db, 'users'), 
          where('role', 'in', ['Junior', 'Senior', 'Admin', 'admin'])
        );
        const querySnapshot = await getDocs(q);
        const engList = querySnapshot.docs.map(doc => ({
          uid: doc.id,
          ...doc.data()
        }));
        setEngineers(engList);
      } catch (error) {
        console.error("Error fetching engineers:", error);
      }
    };
    
    // Only fetch if the current user is a Senior/Admin
    if (['Senior', 'Admin', 'admin'].includes(currentUser?.role)) {
      fetchEngineers();
    }
  }, [currentUser]);
  
  // Local state to force the SLA timer to tick every second
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Find the specific ticket from global context
  const ticket = tickets.find(t => t.id === id);

  if (!ticket) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Ticket Not Found</h2>
        <button onClick={() => navigate(-1)} className="text-indigo-600 hover:underline mt-4">Go Back</button>
      </div>
    );
  }

  const msRemaining = calculateTimeRemaining(ticket.created_at, ticket.severity);
  const timerClass = getTimerColor(msRemaining);
  const client = MOCK_COMPANIES.find(c => c.id === ticket.client_id);
  const assignedUser = MOCK_USERS.find(u => u.id === ticket.assigned_to_user_id);

  const handleUpdateStatus = async (newStatus) => {
    try {
      const ticketRef = doc(db, 'tickets', ticket.id);
      
      // Create the new log entry
      const newLog = { 
        id: Date.now(), 
        text: `Status updated to ${newStatus} by ${currentUser.name || currentUser.email}`, 
        timestamp: new Date().toISOString() 
      };

      // Push the update to Firestore
      await updateDoc(ticketRef, {
        status: newStatus,
        logs: [...ticket.logs, newLog]
      });

      addNotification(`Status changed to ${newStatus} for ${ticket.id}`);
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status.");
    }
  };


  const handleUpdateSeverity = async (newSeverity) => {
    try {
      const ticketRef = doc(db, 'tickets', ticket.id);
      
      const newLog = { 
        id: Date.now(), 
        text: `Severity overridden to ${newSeverity} by ${currentUser.name || currentUser.email}`, 
        timestamp: new Date().toISOString() 
      };

      await updateDoc(ticketRef, {
        severity: newSeverity,
        logs: [...ticket.logs, newLog]
      });

      addNotification(`Severity changed to ${newSeverity}`);
    } catch (error) {
      console.error("Error updating severity:", error);
      alert("Failed to update severity.");
    }
  };
  
  const handleAssignTicket = async (engineerUid) => {
    try {
      const ticketRef = doc(db, 'tickets', ticket.id);
      
      // Find the name of the engineer we just selected
      const selectedEng = engineers.find(e => e.uid === engineerUid);
      const engName = selectedEng ? (selectedEng.name || selectedEng.email) : 'Unassigned';

      const newLog = { 
        id: Date.now(), 
        text: `Ticket assigned to ${engName} by ${currentUser.name || currentUser.email}`, 
        timestamp: new Date().toISOString() 
      };

      await updateDoc(ticketRef, {
        assigned_to_user_id: engineerUid,
        assigned_to_user_name: engName,
        logs: [...ticket.logs, newLog]
      });

      addNotification(`Ticket assigned to ${engName}`);
    } catch (error) {
      console.error("Error assigning ticket:", error);
      alert("Failed to assign ticket.");
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const ticketRef = doc(db, 'tickets', ticket.id);
      
      const newLog = { 
        id: Date.now(), 
        text: newComment, 
        timestamp: new Date().toISOString(), 
        author: currentUser.name || currentUser.email 
      };

      await updateDoc(ticketRef, {
        logs: [...ticket.logs, newLog]
      });

      addNotification(`New comment posted`);
      setNewComment('');
    } catch (error) {
      console.error("Error adding comment:", error);
      alert("Failed to post comment.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Topbar title={`Ticket ${ticket.id}`} currentUser={currentUser} />

      <div className="max-w-7xl mx-auto w-full px-6 pb-12 flex-1 flex flex-col">
        {/* Back Button */}
        <div className="mb-6">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <ChevronRight className="w-4 h-4 mr-1 rotate-180" /> Back to Dashboard
          </button>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT COLUMN: Details & Logs */}
          <div className="lg:col-span-2 flex flex-col space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-800">{ticket.title}</h1>
                  <p className="text-slate-500 mt-1 text-sm">Opened {new Date(ticket.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Severity</p>
                  
                  {['Senior', 'Admin', 'admin'].includes(currentUser?.role) ? (
                    <select 
                      value={ticket.severity} 
                      onChange={(e) => handleUpdateSeverity(e.target.value)}
                      className="block w-full text-sm border-slate-300 rounded-md focus:ring-indigo-500 border p-1.5 font-medium"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  ) : (
                    <span className={getSeverityBadge(ticket.severity)}>{ticket.severity}</span>
                  )}
                </div>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-slate-700 text-sm whitespace-pre-wrap mb-6">
                {ticket.description}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-t border-slate-100">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Client</p>
                  <p className="text-sm font-medium text-slate-800 mt-1">{client?.company_name}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Category</p>
                  <p className="text-sm font-medium text-slate-800 mt-1">{ticket.category}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Status</p>
                  <select 
                    value={ticket.status} 
                    onChange={(e) => handleUpdateStatus(e.target.value)} 
                    disabled={currentUser.role === 'Client'} 
                    className="mt-1 block w-full text-sm border-slate-300 rounded-md focus:ring-indigo-500 disabled:bg-slate-50 disabled:text-slate-500 border"
                  >
                    <option>Submitted</option><option>Under Review</option><option>In Progress</option><option>Resolved</option>
                  </select>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Assigned To</p>
                  
                  {['Senior', 'Admin', 'admin'].includes(currentUser?.role) ? (
                    <select 
                      value={ticket.assigned_to_user_id || ''} 
                      onChange={(e) => handleAssignTicket(e.target.value)}
                      className="mt-1 block w-full text-sm border-slate-300 rounded-md focus:ring-indigo-500 border p-1.5"
                    >
                      <option value="">-- Unassigned --</option>
                      {engineers.map(eng => (
                        <option key={eng.uid} value={eng.uid}>
                          {eng.name || eng.email} ({eng.role})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-sm font-medium text-slate-800 flex items-center mt-2">
                      <User className="w-4 h-4 mr-1 text-slate-400" /> 
                      {ticket.assigned_to_user_name || 'Unassigned'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Activity Logs */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden max-h-[500px]">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <h3 className="font-semibold text-slate-800 flex items-center">
                  <Activity className="w-4 h-4 mr-2 text-indigo-500"/> Activity Log & Comments
                </h3>
              </div>
              <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/30">
                {ticket.logs.map((log) => (
                  <div key={log.id} className={`flex items-start ${log.author === currentUser.name ? 'justify-end' : ''}`}>
                    {log.author !== currentUser.name && (
                      <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0 flex items-center justify-center mr-3 mt-1">
                        {log.author ? log.author.charAt(0).toUpperCase() : <Activity className="w-4 h-4 text-slate-500"/>}
                      </div>
                    )}
                    <div className={`max-w-[80%] rounded-2xl p-3.5 text-sm shadow-sm ${log.author === currentUser.name ? 'bg-indigo-600 text-white rounded-tr-none' : log.text.startsWith('SYSTEM') ? 'bg-red-50 text-red-800 border border-red-100' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'}`}>
                      <div className="flex justify-between items-baseline mb-1.5 gap-6">
                        <span className={`font-semibold text-xs ${log.author === currentUser.name ? 'text-indigo-100' : 'text-slate-900'}`}>{log.author || 'System Auto-Action'}</span>
                        <span className={`text-[10px] ${log.author === currentUser.name ? 'text-indigo-200' : 'text-slate-400'}`}>
                          {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      <p className="leading-relaxed">{log.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-slate-100 bg-white">
                <form onSubmit={handleAddComment} className="flex space-x-3">
                  <input type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Type a comment..." className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
                  <button type="submit" className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center text-sm font-medium shadow-sm transition-colors">
                    <MessageSquare className="w-4 h-4 mr-2" /> Post
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Live SLA Timer */}
          <div className="space-y-6">
            <div className={`rounded-xl shadow-sm border p-8 flex flex-col items-center justify-center text-center transition-colors duration-500 ${timerClass}`}>
              <Clock className="w-12 h-12 mb-4 opacity-80" />
              <h2 className="text-xs font-bold uppercase tracking-widest opacity-80 mb-2">SLA Time Remaining</h2>
              <div className="text-5xl font-mono font-extrabold tracking-tight">
                {ticket.status === 'Resolved' ? 'RESOLVED' : formatTime(msRemaining)}
              </div>
              <p className="mt-4 text-sm font-medium opacity-80">
                {ticket.status === 'Resolved' ? 'SLA Target Met' : msRemaining < 0 ? 'Breach protocols active. Immediate escalation required.' : `Target Resolution: ${SLA_HOURS[ticket.severity]} Hours`}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-semibold text-slate-800 mb-4 border-b border-slate-100 pb-3">SLA Policy Guidelines</h3>
              <ul className="space-y-4 text-sm text-slate-600">
                <li className="flex justify-between items-center"><span className="font-medium text-red-600 flex items-center"><span className="w-2 h-2 rounded-full bg-red-600 mr-2"></span>Critical</span> <span>4 Hours</span></li>
                <li className="flex justify-between items-center"><span className="font-medium text-orange-500 flex items-center"><span className="w-2 h-2 rounded-full bg-orange-500 mr-2"></span>High</span> <span>12 Hours</span></li>
                <li className="flex justify-between items-center"><span className="font-medium text-blue-500 flex items-center"><span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>Medium</span> <span>24 Hours</span></li>
                <li className="flex justify-between items-center"><span className="font-medium text-slate-500 flex items-center"><span className="w-2 h-2 rounded-full bg-slate-500 mr-2"></span>Low</span> <span>48 Hours</span></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}