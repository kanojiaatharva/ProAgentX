
import React from 'react';
import { DepartmentPlan, AgentRole } from '../types';
import { SalesIcon, MarketingIcon, FinanceIcon, OpsIcon, SupportIcon, HRIcon } from './Icons';

const getIcon = (role: AgentRole) => {
  switch (role) {
    case AgentRole.SALES: return <SalesIcon />;
    case AgentRole.MARKETING: return <MarketingIcon />;
    case AgentRole.FINANCE: return <FinanceIcon />;
    case AgentRole.OPERATIONS: return <OpsIcon />;
    case AgentRole.SUPPORT: return <SupportIcon />;
    case AgentRole.HR: return <HRIcon />;
    default: return null;
  }
};

interface Props {
  plan: DepartmentPlan;
  isSelected: boolean;
  onSelect: () => void;
}

export const DepartmentCard: React.FC<Props> = ({ plan, isSelected, onSelect }) => {
  // Defensive check for kpis array
  const kpis = plan.kpis || [];

  return (
    <div 
      onClick={onSelect}
      className={`p-4 rounded-xl border transition-all cursor-pointer h-full flex flex-col ${
        isSelected 
          ? 'border-indigo-500 bg-indigo-50/50 shadow-md ring-2 ring-indigo-500/20 scale-[1.02]' 
          : 'border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-lg ${isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
          {getIcon(plan.role)}
        </div>
        <div>
          <h3 className="font-bold text-slate-800 text-[13px] leading-tight truncate max-w-[120px]">{plan.role}</h3>
          <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-tighter">Synced</span>
        </div>
      </div>
      
      <p className="text-[11px] text-slate-500 line-clamp-3 mb-4 leading-relaxed flex-grow">
        {plan.summary}
      </p>

      <div className="grid grid-cols-2 gap-2 mt-auto">
        {kpis.slice(0, 2).map((kpi, idx) => (
          <div key={idx} className="bg-slate-50 p-2 rounded-lg border border-slate-100">
            <div className="text-[8px] text-slate-400 font-black uppercase truncate">{kpi.name}</div>
            <div className="text-[11px] font-black text-slate-800">{kpi.value}</div>
          </div>
        ))}
        {kpis.length === 0 && (
          <div className="col-span-2 text-[10px] text-slate-400 italic text-center py-2">Calculating metrics...</div>
        )}
      </div>
    </div>
  );
};
