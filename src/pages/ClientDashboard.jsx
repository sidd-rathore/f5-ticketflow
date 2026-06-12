import React, { useState } from 'react';
import { Plus, CheckCircle, Clock, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { useNavigate } from 'react-router-dom';

import { collection, doc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

// Import our modular components
import Topbar from '../components/Topbar';
import TicketCard from '../components/TicketCard';
import KpiCard from '../components/KpiCard'; // Assuming you have this from earlier!

export default function ClientDashboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { tickets, setTickets, addNotification } = useTickets();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filter tickets for this client
const clientTickets = tickets.filter(t => t.client_id === currentUser?.uid);
  
  // Calculate dynamic KPIs to make the dashboard look full
  const activeTickets = clientTickets.filter(t => t.status !== 'Resolved').length;
  const resolvedTickets = clientTickets.filter(t => t.status === 'Resolved').length;

const handleCreateTicket = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    // Generate a visual ID like TKT-4928
    const ticketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;

    const newTicket = {
      title: formData.get('title'),
      description: formData.get('description'),
      category: formData.get('category'),
      severity: formData.get('severity'),
      status: 'Submitted',
      created_at: new Date().toISOString(),
      assigned_to_user_id: null,
      client_id: currentUser.uid, 
      client_name: currentUser.name || currentUser.email,
      is_escalated: false,
      logs: [{ id: Date.now(), text: 'Ticket submitted by client', timestamp: new Date().toISOString() }]
    };
    
    try {
      // Write the document to Firestore using our custom TKT- ID
      await setDoc(doc(db, 'tickets', ticketId), newTicket);
      
      addNotification(`New Request Submitted: ${ticketId}`);
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error adding ticket: ", error);
      alert("Failed to submit ticket. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Topbar title="Client Portal" currentUser={currentUser} />

      <div className="max-w-6xl mx-auto space-y-8 px-6 pb-12">
        
        {/* KPI Section (Fixes the "Empty" feeling) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <KpiCard title="Total Tickets" value={clientTickets.length} icon={<FileText />} color="bg-blue-500" />
          <KpiCard title="Active & Pending" value={activeTickets} icon={<Clock />} color="bg-amber-500" />
          <KpiCard title="Resolved" value={resolvedTickets} icon={<CheckCircle />} color="bg-emerald-500" />
        </div>

        {/* Action Header */}
        <div className="flex justify-between items-end border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Recent Support Requests</h2>
            <p className="text-slate-500 text-sm mt-1">Track the status of your reported issues in real-time.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)} 
            className="flex items-center px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm shadow-sm"
          >
            <Plus className="w-4 h-4 mr-2" /> New Request
          </button>
        </div>

        {/* Modular Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clientTickets.length === 0 ? (
            <div className="col-span-full p-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200 border-dashed">
              You don't have any support tickets yet.
            </div>
          ) : (
            clientTickets.map(ticket => (
              <TicketCard 
                key={ticket.id} 
                ticket={ticket} 
                onClick={() => navigate(`/ticket/${ticket.id}`)} 
              />
            ))
          )}
        </div>

        {/* Modal Logic (Remains the same as before) */}
        {isModalOpen && (
           /* ... Existing Modal JSX from previous code ... */
           <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
               {/* Modal Header */}
               <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                 <h3 className="font-bold text-slate-800">Submit Support Request</h3>
                 <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
               </div>
               
               {/* Modal Form */}
               <form onSubmit={handleCreateTicket} className="p-6 space-y-5 bg-white">
                 <div>
                   <label className="block text-sm font-semibold text-slate-700 mb-1.5">Issue Title</label>
                   <input required name="title" type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm outline-none transition-all" placeholder="Brief summary" />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label>
                     <select name="category" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                       <option>Software</option><option>Network</option><option>Database</option><option>Hardware</option>
                     </select>
                   </div>
                   <div>
                     <label className="block text-sm font-semibold text-slate-700 mb-1.5">Urgency</label>
                     <select name="severity" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                       <option value="Low">Low (48h)</option><option value="Medium">Medium (24h)</option>
                       <option value="High">High (12h)</option><option value="Critical">Critical (4h)</option>
                     </select>
                   </div>
                 </div>
                 <div>
                   <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                   <textarea required name="description" rows="4" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none" placeholder="Provide detailed steps to reproduce..."></textarea>
                 </div>
                 <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100">
                   <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
                   <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors">Submit Ticket</button>
                 </div>
               </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}