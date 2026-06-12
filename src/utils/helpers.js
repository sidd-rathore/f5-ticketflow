import { SLA_HOURS } from '../data/mockData';

export const calculateTimeRemaining = (createdAt, severity) => {
  const hoursLimit = SLA_HOURS[severity];
  const limitTime = new Date(createdAt).getTime() + (hoursLimit * 60 * 60 * 1000);
  return limitTime - Date.now();
};

export const formatTime = (ms) => {
  if (ms < 0) return 'Breached';
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
  const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
  const s = (totalSeconds % 60).toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
};

export const getTimerColor = (ms) => {
  if (ms < 0) return 'text-red-600 bg-red-100'; 
  if (ms < 1 * 60 * 60 * 1000) return 'text-red-500 bg-red-50'; 
  if (ms < 2 * 60 * 60 * 1000) return 'text-amber-500 bg-amber-50'; 
  return 'text-green-600 bg-green-50'; 
};

export const getSeverityBadge = (severity) => {
  const colors = {
    Critical: 'bg-red-100 text-red-800 border-red-200',
    High: 'bg-orange-100 text-orange-800 border-orange-200',
    Medium: 'bg-blue-100 text-blue-800 border-blue-200',
    Low: 'bg-slate-100 text-slate-800 border-slate-200',
  };
  return `px-2 py-1 rounded-full text-xs font-semibold border ${colors[severity]}`;
};
