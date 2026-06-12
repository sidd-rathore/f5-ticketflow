import React, { useState } from 'react';
import { LogOut, Bell, Activity } from 'lucide-react';
import { auth } from '../config/firebase';
import { useTickets } from '../context/TicketContext';

export default function Topbar({ title, currentUser }) {
  const { notifications, clearNotifications } = useTickets();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6 z-10 mb-6">
      <div className="font-semibold text-slate-800 text-lg">{title}</div>
      <div className="flex items-center space-x-6">
        
        {/* Interactive Notification Bell */}
        <div className="relative">
          <div 
            className="relative cursor-pointer p-1" 
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell className="h-5 w-5 text-slate-500 hover:text-indigo-600 transition-colors" />
            {notifications.length > 0 && (
              <span className="absolute 0 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full pointer-events-none">
                {notifications.length}
              </span>
            )}
          </div>

          {/* Dropdown Menu */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white rounded-xl shadow-xl z-50 border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <span className="text-sm font-bold text-slate-700">Recent Activity</span>
                {notifications.length > 0 && (
                  <button onClick={clearNotifications} className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold">
                    Clear all
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-slate-500 text-center">
                    You're all caught up!
                  </div>
                ) : (
                  notifications.map(notif => (
                    <div key={notif.id} className="px-4 py-3 border-b border-slate-50 hover:bg-slate-50 text-sm text-slate-700 flex items-start">
                      <Activity className="w-4 h-4 text-indigo-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span>{notif.msg}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-3 border-l border-slate-200 pl-6">
          <div className="text-right">
            <p className="font-medium text-slate-700 text-sm leading-tight">
              {currentUser?.name || currentUser?.email}
            </p>
            <p className="text-xs text-slate-500">{currentUser?.role}</p>
          </div>
          <button 
            onClick={() => auth.signOut()} 
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors" 
            title="Sign Out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}