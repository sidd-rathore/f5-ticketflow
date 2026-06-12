import React from 'react';

export default function KpiCard({ title, value, icon, color }) {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200 flex items-center">
      <div className={`p-4 rounded-lg ${color} text-white mr-4`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}