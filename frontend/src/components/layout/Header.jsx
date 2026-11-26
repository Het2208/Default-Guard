import React from 'react';
import { Bell, UserCheck, ShieldAlert } from 'lucide-react';

export default function Header({ title, description }) {
  return (
    <header className="h-16 bg-white border-b border-[#E2E8F0] px-8 flex items-center justify-between sticky top-0 z-10 shadow-xs">
      <div>
        <h2 className="text-xl font-bold text-[#172033] tracking-tight">{title}</h2>
        {description && (
          <p className="text-xs text-[#64748B] mt-0.5">{description}</p>
        )}
      </div>

      <div className="flex items-center gap-4">
        {/* Risk System Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 text-xs font-medium">
          <ShieldAlert className="h-3.5 w-3.5 text-blue-600" />
          <span>Risk Level Evaluation: Active</span>
        </div>

        {/* User Badge */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
          <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-700 font-semibold text-xs">
            CR
          </div>
          <div className="hidden md:block text-left text-xs">
            <p className="font-semibold text-slate-800 leading-tight">Risk Analyst</p>
            <p className="text-[11px] text-slate-500">Credit Risk Ops</p>
          </div>
        </div>
      </div>
    </header>
  );
}
