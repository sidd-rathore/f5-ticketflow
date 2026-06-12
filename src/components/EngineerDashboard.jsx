import React, { useMemo } from 'react';
import { Search, Clock, FileText, AlertCircle, CheckCircle, ShieldAlert, User, ChevronRight } from 'lucide-react';
import KpiCard from './KpiCard';
import { MOCK_USERS, MOCK_COMPANIES } from '../data/mockData';
import { calculateTimeRemaining, getTimerColor, formatTime, getSeverityBadge } from '../utils/helpers';

export default function EngineerDashboard({ tickets, navigateToTicket, currentTime }) {
  const kpis = useMemo(() => {
    let open = 0, breached = 0, nearBreach = 0;
    tickets.forEach(t => {
      if (t.status !== 'Resolved') {
        open++;
        const msRemaining = calculateTimeRemaining(t.created_at, t.severity);
        if (msRemaining < 0) breached++;
        else if (msRemaining < 3600000) nearBreach++;
      }
    });
    return { open, breached, nearBreach, avgRes: '2h 14m' };
  }, [tickets, currentTime]);

  const sortedTickets = [...tickets]
    .filter(t => t.status !== 'Resolved')
    .sort((a, b) => calculateTimeRemaining(a.created_at, a.severity) - calculateTimeRemaining(b.created_at, b.severity));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KpiCard title="Open Tickets" value={kpis.open} icon={<FileText />} color="bg-blue-500" />
        <KpiCard title="SLA Breached" value={kpis.breached} icon={<AlertCircle />} color="bg-red-500" />
        <KpiCard title="Near Breach (< 1h)" value={kpis.nearBreach} icon={<Clock />} color="bg-amber-500" />
        <KpiCard title="Avg Resolution Time" value={kpis.avgRes} icon={<CheckCircle />} color="bg-emerald-500" />
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h3 className="font-semibold text-slate-800">Active Queue (Sorted by SLA Urgency)</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input type="text" placeholder="Search tickets..." className="pl-9 pr-4 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 text-xs uppercase tracking-wider">
                <th className="px-6 py-3 font-medium">Ticket ID / Client</th>
                <th className="px-6 py-3 font-medium">Issue</th>
                <th className="px-6 py-3 font-medium">Severity</th>
                <th className="px-6 py-3 font-medium">SLA Timer</th>
                <th className="px-6 py-3 font-medium">Assignee</th>
                <th className="px-6 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {sortedTickets.map(ticket => {
                const msRemaining = calculateTimeRemaining(ticket.created_at, ticket.severity);
                const timerClass = getTimerColor(msRemaining);
                const assignedUser = MOCK_USERS.find(u => u.id === ticket.assigned_to_user_id);
                const client = MOCK_COMPANIES.find(c => c.id === ticket.client_id);

                return (
                  <tr key={ticket.id} className={`hover:bg-slate-50 transition-colors ${ticket.is_escalated ? 'bg-red-50/30' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-indigo-600">{ticket.id}</div>
                      <div className="text-xs text-slate-500">{client?.company_name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{ticket.title}</div>
                      <div className="text-xs text-slate-500 truncate w-48">{ticket.category} • {ticket.status}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={getSeverityBadge(ticket.severity)}>{ticket.severity}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center px-2.5 py-1 rounded-md font-mono text-sm font-semibold ${timerClass}`}>
                        <Clock className="w-3 h-3 mr-1.5" />
                        {formatTime(msRemaining)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {ticket.is_escalated && <span className="text-red-500 text-xs font-bold block mb-1 flex items-center"><ShieldAlert className="w-3 h-3 mr-1"/> Escalated</span>}
                      <div className="flex items-center text-slate-700">
                        <User className="w-4 h-4 mr-1 text-slate-400" />
                        {assignedUser ? assignedUser.name.split(' ')[0] : 'Unassigned'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => navigateToTicket(ticket.id)} className="text-indigo-600 hover:text-indigo-900 font-medium text-sm flex items-center">
                        View <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {sortedTickets.length === 0 && <div className="p-8 text-center text-slate-500">No active tickets!</div>}
        </div>
      </div>
    </div>
  );
}