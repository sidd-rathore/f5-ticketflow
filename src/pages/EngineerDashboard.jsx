import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Clock, FileText, AlertCircle, CheckCircle, ShieldAlert, User, ChevronRight } from 'lucide-react';

// Context & Components
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import Topbar from '../components/Topbar';
import KpiCard from '../components/KpiCard';

// Helpers & Data
import { MOCK_USERS, MOCK_COMPANIES } from '../data/mockData';
import { calculateTimeRemaining, getTimerColor, formatTime, getSeverityBadge } from '../utils/helpers';

export default function EngineerDashboard() {
  const { currentUser } = useAuth();
  const { tickets, notifications } = useTickets();

  const [showMyQueue, setShowMyQueue] = useState(false);
  const navigate = useNavigate();
  
  // Local state to force the timers in the table to update every second
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Calculate KPIs dynamically
  const kpis = useMemo(() => {
    let open = 0, breached = 0, nearBreach = 0;
    tickets.forEach(t => {
      if (t.status !== 'Resolved') {
        open++;
        const msRemaining = calculateTimeRemaining(t.created_at, t.severity);
        if (msRemaining < 0) breached++;
        else if (msRemaining < 3600000) nearBreach++; // Less than 1 hour
      }
    });
    return { open, breached, nearBreach, avgRes: '2h 14m' }; // Avg Res is hardcoded for demo
  }, [tickets, currentTime]);

  // Sort tickets by dynamic urgency (time remaining)
  const sortedTickets = [...tickets]
  .filter(t => t.status !== 'Resolved')
  .filter(t => showMyQueue ? t.assigned_to_user_id === currentUser?.uid : true)
  .sort((a, b) => calculateTimeRemaining(a.created_at, a.severity) - calculateTimeRemaining(b.created_at, b.severity));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Topbar title="Support Workspace" currentUser={currentUser} notifications={notifications} />

      <div className="max-w-7xl mx-auto w-full px-6 pb-12 space-y-8">
        
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <KpiCard title="Open Tickets" value={kpis.open} icon={<FileText />} color="bg-blue-500" />
          <KpiCard title="SLA Breached" value={kpis.breached} icon={<AlertCircle />} color="bg-red-500" />
          <KpiCard title="Near Breach (< 1h)" value={kpis.nearBreach} icon={<Clock />} color="bg-amber-500" />
          <KpiCard title="Avg Resolution" value={kpis.avgRes} icon={<CheckCircle />} color="bg-emerald-500" />
        </div>

        {/* Active Tickets Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 flex flex-col md:flex-row justify-between items-center bg-slate-50 gap-4">
         <div>
           <h3 className="font-bold text-slate-800 text-lg">Active Queue</h3>
           <p className="text-sm text-slate-500">Automatically sorted by SLA urgency</p>
         </div>

         <div className="flex items-center space-x-4">
           {/* Added: View Toggle */}
           <div className="flex bg-slate-200/50 p-1 rounded-lg">
             <button 
               onClick={() => setShowMyQueue(false)}
               className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${!showMyQueue ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
               All Tickets
             </button>
             <button 
               onClick={() => setShowMyQueue(true)}
               className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${showMyQueue ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
               My Queue
             </button>
           </div>

           {/* Existing Search Bar */}
           <div className="relative">
             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
             <input 
               type="text" 
               placeholder="Search tickets..." 
               className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all w-64" 
             />
           </div>
         </div>
       </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">Ticket ID / Client</th>
                  <th className="px-6 py-4 font-semibold">Issue</th>
                  <th className="px-6 py-4 font-semibold">Severity</th>
                  <th className="px-6 py-4 font-semibold">SLA Timer</th>
                  <th className="px-6 py-4 font-semibold">Assignee</th>
                  <th className="px-6 py-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sortedTickets.map(ticket => {
                  const msRemaining = calculateTimeRemaining(ticket.created_at, ticket.severity);
                  const timerClass = getTimerColor(msRemaining);
                  const assignedUser = MOCK_USERS.find(u => u.id === ticket.assigned_to_user_id);
                  

                  return (
                    <tr 
                      key={ticket.id} 
                      onClick={() => navigate(`/ticket/${ticket.id}`)}
                      className={`hover:bg-slate-50 transition-colors cursor-pointer ${ticket.is_escalated ? 'bg-red-50/30 hover:bg-red-50/50' : ''}`}
                    >
                      <td className="px-6 py-4">
                        <div className="font-bold text-indigo-600">{ticket.id}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{ticket.client_name || 'Unknown Client'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800">{ticket.title}</div>
                        <div className="text-xs text-slate-500 truncate w-48 mt-0.5">{ticket.category} • {ticket.status}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={getSeverityBadge(ticket.severity)}>{ticket.severity}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className={`inline-flex items-center px-2.5 py-1 rounded-md font-mono text-sm font-bold ${timerClass}`}>
                          <Clock className="w-3.5 h-3.5 mr-1.5" />
                          {formatTime(msRemaining)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {ticket.is_escalated && (
                          <span className="text-red-600 text-[10px] uppercase font-bold block mb-1 flex items-center tracking-wider">
                            <ShieldAlert className="w-3 h-3 mr-1"/> Escalated
                          </span>
                        )}
                        <div className="flex items-center text-slate-700 font-medium">
                          <User className="w-4 h-4 mr-1.5 text-slate-400" />
                          {assignedUser ? assignedUser.name.split(' ')[0] : <span className="text-slate-400 italic font-normal">Unassigned</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-indigo-600 hover:text-indigo-900 font-semibold text-sm inline-flex items-center">
                          View <ChevronRight className="w-4 h-4 ml-0.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {sortedTickets.length === 0 && (
              <div className="p-12 text-center text-slate-500">
                <CheckCircle className="w-12 h-12 mx-auto text-emerald-400 mb-3 opacity-50" />
                <p className="text-lg font-medium text-slate-600">Zero active tickets!</p>
                <p className="text-sm">Great job keeping the queue clean.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}