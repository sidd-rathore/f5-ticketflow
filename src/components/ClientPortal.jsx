import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { getSeverityBadge } from '../utils/helpers';

export default function ClientPortal({ tickets, setTickets, currentUser, navigateToTicket }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const clientTickets = tickets.filter(t => t.client_id === currentUser.company_id);

  const handleCreateTicket = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newTicket = {
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      title: formData.get('title'),
      description: formData.get('description'),
      category: formData.get('category'),
      severity: formData.get('severity'),
      status: 'Submitted',
      created_at: new Date().toISOString(),
      assigned_to_user_id: null,
      client_id: currentUser.company_id,
      is_escalated: false,
      logs: [{ id: Date.now(), text: 'Ticket submitted by client', timestamp: new Date().toISOString() }]
    };
    setTickets([newTicket, ...tickets]);
    setIsModalOpen(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Support Center</h2>
          <p className="text-slate-500 text-sm">Manage your support requests and track resolution progress.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium text-sm shadow-sm">
          <Plus className="w-4 h-4 mr-2" /> Create New Ticket
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clientTickets.map(ticket => (
          <div key={ticket.id} className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigateToTicket(ticket.id)}>
            <div className="flex justify-between items-start mb-3">
              <span className="text-xs font-bold text-slate-500">{ticket.id}</span>
              <span className={getSeverityBadge(ticket.severity)}>{ticket.severity}</span>
            </div>
            <h3 className="font-semibold text-slate-800 mb-2 truncate">{ticket.title}</h3>
            <p className="text-sm text-slate-500 line-clamp-2 mb-4">{ticket.description}</p>
            
            <div className="mt-auto">
              <div className="flex justify-between mb-1">
                {['Submitted', 'Under Review', 'In Progress', 'Resolved'].map((step, idx) => {
                  const statusMap = { 'Submitted': 0, 'Under Review': 1, 'In Progress': 2, 'Resolved': 3 };
                  const isActive = idx <= (statusMap[ticket.status] || 0);
                  return (
                    <div key={step} className="flex flex-col items-center flex-1">
                      <div className={`w-3 h-3 rounded-full mb-1 ${isActive ? 'bg-indigo-600' : 'bg-slate-200'}`}></div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span className="text-left w-1/4">Submitted</span>
                <span className="text-center w-1/4">Review</span>
                <span className="text-center w-1/4">Progress</span>
                <span className="text-right w-1/4">Resolved</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800">Submit Support Request</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">&times;</button>
            </div>
            <form onSubmit={handleCreateTicket} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Issue Title</label>
                <input required name="title" type="text" className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" placeholder="Brief summary of issue" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select name="category" className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm">
                    <option>Software</option><option>Network</option><option>Database</option><option>Hardware</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Urgency</label>
                  <select name="severity" className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm">
                    <option value="Low">Low (48h)</option><option value="Medium">Medium (24h)</option>
                    <option value="High">High (12h)</option><option value="Critical">Critical (4h)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea required name="description" rows="4" className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" placeholder="Provide detailed steps to reproduce..."></textarea>
              </div>
              <div className="pt-2 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md">Submit Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}