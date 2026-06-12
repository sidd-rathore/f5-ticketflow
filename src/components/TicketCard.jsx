import React from 'react';
import { getSeverityBadge } from '../utils/helpers';

export default function TicketCard({ ticket, onClick }) {
  // Helper for the visual stepper
  const statusMap = { 'Submitted': 0, 'Under Review': 1, 'In Progress': 2, 'Resolved': 3 };
  const currentStep = statusMap[ticket.status] || 0;

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer flex flex-col h-full"
    >
      <div className="flex justify-between items-start mb-4">
        <span className="text-xs font-bold tracking-wider text-slate-500 bg-slate-100 px-2 py-1 rounded">
          {ticket.id}
        </span>
        <span className={getSeverityBadge(ticket.severity)}>{ticket.severity}</span>
      </div>
      
      <h3 className="font-semibold text-slate-800 mb-2 line-clamp-1">{ticket.title}</h3>
      <p className="text-sm text-slate-500 line-clamp-2 mb-6 flex-grow">{ticket.description}</p>
      
      {/* Progress Stepper */}
      <div className="mt-auto pt-4 border-t border-slate-100">
        <div className="flex justify-between mb-2">
          {['Submitted', 'Review', 'Progress', 'Resolved'].map((step, idx) => {
            const isActive = idx <= currentStep;
            return (
              <div key={step} className="flex flex-col items-center flex-1 relative">
                {/* Connecting line */}
                {idx !== 0 && (
                  <div className={`absolute top-1.5 -left-[50%] w-full h-[2px] ${isActive ? 'bg-indigo-600' : 'bg-slate-200'}`} />
                )}
                <div className={`w-3 h-3 rounded-full z-10 ${isActive ? 'bg-indigo-600 ring-4 ring-indigo-50' : 'bg-slate-200'}`} />
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-[10px] text-slate-400 font-medium uppercase tracking-wide">
          <span className="text-left w-1/4">Submit</span>
          <span className="text-center w-1/4">Review</span>
          <span className="text-center w-1/4">Work</span>
          <span className="text-right w-1/4">Done</span>
        </div>
      </div>
    </div>
  );
}