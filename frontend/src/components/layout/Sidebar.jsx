import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileCheck2, 
  History, 
  ShieldCheck, 
  Activity,
  Layers
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Predict Default', href: '/predict', icon: FileCheck2 },
  { name: 'Prediction History', href: '/history', icon: History },
];

export default function Sidebar({ modelStatus }) {
  return (
    <aside className="w-64 bg-[#142B4A] text-white flex flex-col shrink-0 min-h-screen border-r border-slate-800">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-700/60 bg-[#0f2139]">
        <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-bold text-lg leading-tight tracking-wide text-white">DefaultGuard</h1>
          <p className="text-[10px] text-blue-300 uppercase tracking-wider font-semibold">Risk Intelligence</p>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 py-6 px-3 space-y-1">
        <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Platform Menu
        </div>
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm font-semibold'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <item.icon className="h-4 w-4" />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </div>

      {/* Model & System Status Widget */}
      <div className="p-4 m-3 rounded-xl bg-white/5 border border-white/10 text-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-slate-400 font-medium">Model Engine</span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Online
          </span>
        </div>
        
        <div className="space-y-1 text-slate-300 text-[11px]">
          <div className="flex justify-between py-0.5 border-b border-white/5">
            <span className="text-slate-400">Model:</span>
            <span className="font-medium text-slate-200">BalancedRF</span>
          </div>
          <div className="flex justify-between py-0.5 border-b border-white/5">
            <span className="text-slate-400">Features:</span>
            <span className="font-medium text-slate-200">{modelStatus?.feature_count || 16} Active</span>
          </div>
          <div className="flex justify-between py-0.5">
            <span className="text-slate-400">Environment:</span>
            <span className="font-medium text-slate-200">Production</span>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="px-6 py-4 border-t border-slate-700/60 text-[11px] text-slate-400 flex items-center justify-between">
        <span>v1.0.0 Enterprise</span>
        <span className="text-slate-500">FastAPI ML</span>
      </div>
    </aside>
  );
}
