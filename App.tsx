
import React, { useState, useEffect, useRef } from 'react';
import { orchestrateStrategy } from './services/geminiService';
import { AgentRole, AppState, StrategicResponse, AuditLogEntry, DepartmentPlan } from './types';
import { CEOIcon, SalesIcon, MarketingIcon, FinanceIcon, OpsIcon, SupportIcon, HRIcon } from './components/Icons';
import { DepartmentCard } from './components/DepartmentCard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const INITIAL_LOGS: AuditLogEntry[] = [
  { timestamp: Date.now(), from: AgentRole.CEO, to: 'GLOBAL' as any, message: 'proAgentX Neural Kernel v5.0 Online. Standing by for enterprise problem statement.', type: 'instruction' }
];

// Helper to generate context-aware mock data
const getMockChartData = (role: AgentRole) => {
  const base = [
    { name: 'Jan', value: 400 },
    { name: 'Feb', value: 700 },
    { name: 'Mar', value: 1200 },
    { name: 'Apr', value: 2100 },
  ];
  
  switch(role) {
    case AgentRole.SALES: return base.map(d => ({ ...d, value: d.value * 1.5 + Math.random() * 200 }));
    case AgentRole.FINANCE: return base.map(d => ({ ...d, value: 5000 - (d.value * 1.2) }));
    case AgentRole.MARKETING: return base.map(d => ({ ...d, value: Math.abs(Math.sin(d.value) * 1500) + 1000 }));
    default: return base;
  }
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    currentPrompt: '',
    isProcessing: false,
    strategy: null,
    logs: INITIAL_LOGS,
  });
  const [selectedDeptIndex, setSelectedDeptIndex] = useState<number | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.logs]);

  const addLog = (from: AgentRole, message: string, type: AuditLogEntry['type'] = 'report') => {
    setState(prev => ({
      ...prev,
      logs: [...prev.logs, { timestamp: Date.now(), from, to: 'GLOBAL' as any, message, type }]
    }));
  };

  const handlePromptSubmit = async (e?: React.FormEvent, overridePrompt?: string) => {
    e?.preventDefault();
    const prompt = overridePrompt || state.currentPrompt;
    if (!prompt || state.isProcessing) return;

    setState(prev => ({ ...prev, isProcessing: true, strategy: null, currentPrompt: prompt }));
    addLog(AgentRole.CEO, `Problem Statement Received: "${prompt}"`, 'instruction');

    try {
      addLog(AgentRole.CEO, "Orchestrating autonomous agents and resolving functional constraints...", "instruction");
      
      const response = await orchestrateStrategy(prompt);
      
      // Simulate asynchronous reporting from agents
      const agentOrder = [AgentRole.FINANCE, AgentRole.SALES, AgentRole.MARKETING, AgentRole.OPERATIONS, AgentRole.SUPPORT, AgentRole.HR];
      agentOrder.forEach((role, i) => {
        setTimeout(() => {
          addLog(role, `Confirmed: Operational plan for "${role}" optimized for global KPIs.`, "report");
        }, 400 * (i + 1));
      });

      setState(prev => ({
        ...prev,
        isProcessing: false,
        strategy: response,
      }));
      addLog(AgentRole.CEO, "Strategy Synthesis Complete. Unified Enterprise Dashboard generated.", "report");
    } catch (error: any) {
      console.error(error);
      addLog(AgentRole.CEO, `System Error: ${error.message}`, 'conflict_resolution');
      setState(prev => ({ ...prev, isProcessing: false }));
    }
  };

  const selectedDept = selectedDeptIndex !== null && state.strategy 
    ? state.strategy.departmentalPlans[selectedDeptIndex] 
    : null;

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-['Inter']">
      {/* Sidebar: Agents & Activity */}
      <aside className="w-80 bg-white border-r border-slate-200 flex flex-col shadow-sm z-20">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="bg-slate-950 p-2.5 rounded-xl text-white shadow-2xl">
            <CEOIcon />
          </div>
          <h1 className="font-black text-xl tracking-tighter text-slate-900">proAgent<span className="text-indigo-600">X</span></h1>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          <div className="px-2 py-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Autonomous Nodes</div>
          {[
            { role: AgentRole.SALES, icon: <SalesIcon />, color: 'text-blue-500' },
            { role: AgentRole.MARKETING, icon: <MarketingIcon />, color: 'text-fuchsia-500' },
            { role: AgentRole.FINANCE, icon: <FinanceIcon />, color: 'text-emerald-500' },
            { role: AgentRole.OPERATIONS, icon: <OpsIcon />, color: 'text-amber-500' },
            { role: AgentRole.SUPPORT, icon: <SupportIcon />, color: 'text-indigo-500' },
            { role: AgentRole.HR, icon: <HRIcon />, color: 'text-rose-500' },
          ].map(agent => (
            <div key={agent.role} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-all cursor-default group border border-transparent hover:border-slate-100">
              <div className={`${agent.color} opacity-60 group-hover:opacity-100 transition-opacity scale-90`}>{agent.icon}</div>
              <span className="text-[13px] font-bold text-slate-600 group-hover:text-slate-900">{agent.role}</span>
              <div className="ml-auto flex gap-1 items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></div>
              </div>
            </div>
          ))}

          <div className="pt-8 px-2 py-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Neural Logs</div>
          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 scrollbar-none">
            {state.logs.map((log, i) => (
              <div key={i} className="text-[11px] border-l-2 border-slate-100 pl-3 py-1 animate-in fade-in slide-in-from-left-4 duration-500">
                <div className="flex justify-between text-[9px] text-slate-400 mb-0.5">
                  <span className="font-black uppercase tracking-tighter">{log.from}</span>
                  <span className="font-mono">{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' })}</span>
                </div>
                <p className="text-slate-500 leading-relaxed italic">"{log.message}"</p>
              </div>
            ))}
            <div ref={logsEndRef} />
          </div>
        </div>
        
        <div className="p-4 bg-slate-50 border-t border-slate-100 mt-auto">
           <div className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-slate-200">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-xs">CEO</div>
              <div className="flex-1">
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Identity</div>
                <div className="text-[11px] font-bold text-slate-800">Executive Decision-Maker</div>
              </div>
           </div>
        </div>
      </aside>

      {/* Main Execution Workspace */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* CEO Input Bar */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 sticky top-0 z-50 shadow-sm">
          <form onSubmit={(e) => handlePromptSubmit(e)} className="max-w-4xl mx-auto relative group">
            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
              <CEOIcon />
            </div>
            <input
              type="text"
              value={state.currentPrompt}
              onChange={(e) => setState(prev => ({ ...prev, currentPrompt: e.target.value }))}
              placeholder="State an enterprise problem statement... (e.g. 'Our Q4 revenue in LatAm is trending 20% below forecast')"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-14 pr-32 focus:ring-4 focus:ring-indigo-600/5 focus:bg-white focus:border-indigo-500 text-slate-800 font-bold transition-all"
            />
            <button 
              disabled={state.isProcessing}
              type="submit"
              className="absolute right-2 top-2 bottom-2 px-6 bg-slate-950 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 disabled:opacity-50 transition-all flex items-center gap-2 shadow-xl active:scale-95"
            >
              {state.isProcessing ? 'Solving...' : 'Solve'}
            </button>
          </form>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-[#fdfdfd] scroll-smooth">
          {!state.strategy && !state.isProcessing && (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto animate-in fade-in zoom-in-95 duration-700">
              <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center mb-8 text-white shadow-2xl shadow-indigo-600/30 rotate-3 animate-bounce">
                <CEOIcon />
              </div>
              <h2 className="text-4xl font-black text-slate-950 mb-4 tracking-tight">The Proactive Enterprise Core</h2>
              <p className="text-slate-500 text-lg mb-10 leading-relaxed font-medium">
                proAgentX orchestrates 6 autonomous functional agents to solve complex corporate problem statements in seconds.
              </p>
              
              <div className="bg-white border-2 border-slate-100 rounded-[3rem] p-10 w-full shadow-2xl shadow-slate-200/50">
                <div className="text-left mb-8">
                   <div className="inline-flex items-center gap-2 bg-indigo-50 px-4 py-1.5 rounded-full">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping"></div>
                      <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Recommended Scenario</span>
                   </div>
                </div>
                
                <div 
                  onClick={() => handlePromptSubmit(undefined, "Our customer acquisition cost (CAC) in the SME segment is up 40% while LTV has dropped 10%. Develop a Q4 recovery roadmap.")}
                  className="group cursor-pointer text-left p-8 bg-slate-50 border border-slate-200 rounded-[2rem] hover:border-indigo-500 hover:bg-white transition-all shadow-sm hover:shadow-2xl hover:-translate-y-1"
                >
                  <h4 className="font-black text-slate-900 group-hover:text-indigo-600 mb-2 flex justify-between items-center text-xl">
                    SME Unit Economics Recovery
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-indigo-500 transition-colors">Run Orchestration →</span>
                  </h4>
                  <p className="text-sm text-slate-500 leading-relaxed italic font-medium">
                    "Our customer acquisition cost (CAC) in the SME segment is up 40% while LTV has dropped 10%. Coordinate all departments for a Q4 turnaround."
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-8">
                  {[
                    "Expand Health segment to Singapore market",
                    "Optimize supply chain to reduce carbon by 15%",
                    "Restructure R&D for 30% faster prototyping",
                    "Fix customer churn in the Premium tier"
                  ].map(sample => (
                    <button 
                      key={sample}
                      onClick={() => handlePromptSubmit(undefined, sample)}
                      className="text-[11px] text-left p-4 bg-white border border-slate-200 rounded-2xl hover:border-indigo-400 hover:bg-slate-50 text-slate-600 transition-all font-bold tracking-tight shadow-sm"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {state.isProcessing && (
            <div className="flex flex-col items-center justify-center h-full space-y-10 animate-in fade-in duration-500">
              <div className="relative">
                <div className="w-32 h-32 border-[6px] border-slate-100 border-t-indigo-600 rounded-full animate-spin shadow-2xl"></div>
                <div className="absolute inset-0 flex items-center justify-center text-indigo-600 drop-shadow-2xl">
                   <div className="animate-pulse scale-150"><CEOIcon /></div>
                </div>
              </div>
              <div className="text-center space-y-4">
                <h3 className="text-3xl font-black text-slate-950 tracking-tighter">Synthesizing Strategy...</h3>
                <div className="flex gap-3 justify-center">
                   {[0, 1, 2, 3, 4].map(i => (
                     <div key={i} className="w-3 h-3 rounded-full bg-indigo-500/20 animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}></div>
                   ))}
                </div>
                <p className="text-slate-400 text-sm font-black uppercase tracking-[0.2em] animate-pulse">
                  Agents are negotiating budget boundaries
                </p>
              </div>
            </div>
          )}

          {state.strategy && (
            <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              {/* Executive Summary Section */}
              <section className="bg-white rounded-[3rem] p-12 border border-slate-200 shadow-2xl shadow-indigo-950/5 relative overflow-hidden group">
                <div className="absolute -top-10 -right-10 w-64 h-64 bg-indigo-500/5 blur-[100px] rounded-full group-hover:bg-indigo-500/10 transition-colors"></div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-20 relative z-10">
                  <div className="lg:col-span-2 space-y-10">
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="h-0.5 w-8 bg-indigo-600"></div>
                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em]">Orchestration Finalized</span>
                      </div>
                      <h2 className="text-5xl font-black text-slate-950 tracking-tight leading-[1.1] mb-6">
                        Enterprise Operational Plan
                      </h2>
                    </div>
                    <div className="bg-slate-950 p-10 rounded-[2.5rem] shadow-2xl border border-white/10">
                      <p className="text-2xl text-indigo-100 leading-relaxed font-bold tracking-tight italic">
                        "{state.strategy.executiveSummary}"
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-6">
                      <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-slate-100 min-w-[180px]">
                        <div className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Global Budget</div>
                        <div className="text-xl font-black text-slate-900 tracking-tight">{state.strategy.budgetImpact}</div>
                      </div>
                      <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-slate-100 min-w-[180px]">
                        <div className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Resource Delta</div>
                        <div className="text-xl font-black text-slate-900 tracking-tight">{state.strategy.headcountImpact}</div>
                      </div>
                      <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-slate-100 min-w-[180px]">
                        <div className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Target Velocity</div>
                        <div className="text-xl font-black text-slate-900 tracking-tight">{state.strategy.timeline}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-rose-50 rounded-[2.5rem] p-10 text-rose-950 space-y-8 border-2 border-rose-100/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10 scale-150 rotate-45 text-rose-900">
                       <CEOIcon />
                    </div>
                    <h4 className="text-xs font-black uppercase tracking-[0.25em] text-rose-600 flex items-center gap-3">
                       Critical Risk Vectors
                    </h4>
                    <ul className="space-y-6">
                      {state.strategy.risks.map((risk, i) => (
                        <li key={i} className="flex gap-5 text-sm items-start group">
                          <div className="w-6 h-6 rounded-lg bg-rose-600 text-white flex items-center justify-center font-black flex-shrink-0 text-[10px] shadow-lg shadow-rose-200">!</div>
                          <span className="leading-relaxed font-bold text-rose-900/80">{risk}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-6">
                       <button className="w-full py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-rose-200">Mitigation Strategy PDF</button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Strategic Options Hub */}
              <div className="space-y-8">
                <h3 className="text-2xl font-black text-slate-950 px-4 tracking-tighter">Strategic Pivot Options</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   {state.strategy.strategicOptions.map((opt, idx) => (
                     <div key={idx} className="bg-white p-10 rounded-[2.5rem] border border-slate-200 hover:border-indigo-600 hover:shadow-2xl transition-all group cursor-pointer relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 rounded-bl-[3rem] -translate-y-8 translate-x-8 group-hover:translate-y-0 group-hover:translate-x-0 transition-transform duration-500"></div>
                        <h4 className="font-black text-slate-900 mb-4 group-hover:text-indigo-600 transition-colors text-xl tracking-tight">{opt.title}</h4>
                        <p className="text-sm text-slate-500 mb-8 leading-relaxed font-medium line-clamp-4">{opt.description}</p>
                        <div className="p-5 bg-amber-50 rounded-2xl border-2 border-amber-100">
                          <div className="text-[9px] font-black text-amber-700 uppercase mb-2 tracking-widest flex items-center gap-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                             Strategic Trade-off
                          </div>
                          <p className="text-[11px] text-amber-900 font-bold leading-relaxed">{opt.tradeOffs}</p>
                        </div>
                     </div>
                   ))}
                </div>
              </div>

              {/* Agent Grid Section */}
              <div className="space-y-8 pt-6">
                <div className="flex justify-between items-end px-4">
                  <div className="space-y-2">
                    <h3 className="text-3xl font-black text-slate-950 tracking-tighter">Functional Node Analysis</h3>
                    <p className="text-base text-slate-400 font-bold">Select an agent node to inspect detailed execution artifacts.</p>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-black text-slate-400 uppercase tracking-widest border border-slate-200 px-4 py-2 rounded-full">
                    6 Nodes Synced
                    <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
                  {state.strategy.departmentalPlans.map((plan, idx) => (
                    <DepartmentCard 
                      key={plan.role} 
                      plan={plan} 
                      isSelected={selectedDeptIndex === idx}
                      onSelect={() => setSelectedDeptIndex(idx)}
                    />
                  ))}
                </div>
              </div>

              {/* Detail View for Selected Agent */}
              {selectedDept && (
                <div className="bg-white rounded-[3.5rem] border-4 border-slate-950 shadow-3xl overflow-hidden animate-in zoom-in-95 slide-in-from-top-12 duration-700 ease-out z-40 relative">
                  <div className="bg-slate-950 px-12 py-10 flex justify-between items-center text-white">
                    <div className="flex items-center gap-8">
                      <div className="p-5 bg-indigo-600 rounded-3xl shadow-2xl shadow-indigo-600/30 animate-pulse">
                        <SalesIcon />
                      </div>
                      <div>
                        <div className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-2">Functional Intelligence Layer</div>
                        <h4 className="font-black text-3xl tracking-tight">{selectedDept.role} Domain</h4>
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedDeptIndex(null)} 
                      className="w-14 h-14 rounded-full bg-white/10 hover:bg-rose-600 flex items-center justify-center transition-all group border border-white/20"
                    >
                      <span className="text-2xl font-bold group-hover:scale-125 transition-transform">✕</span>
                    </button>
                  </div>
                  <div className="p-12 grid grid-cols-1 lg:grid-cols-2 gap-20">
                    <div className="space-y-12">
                      {selectedDept.artifacts.map((art, idx) => (
                        <div key={idx} className="space-y-5 animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: `${idx * 0.15}s` }}>
                          <h5 className="font-black text-slate-950 flex items-center gap-4 text-xl tracking-tight">
                            <div className="w-2.5 h-8 bg-indigo-600 rounded-full"></div>
                            {art.title}
                          </h5>
                          <div className="bg-slate-50 p-10 rounded-[2.5rem] text-[15px] text-slate-700 font-medium leading-relaxed whitespace-pre-wrap border border-slate-200 shadow-inner">
                            {art.content}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-12">
                      <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/60">
                        <h5 className="font-black text-slate-950 mb-10 flex items-center gap-4 text-xl tracking-tight">
                          <div className="w-2.5 h-8 bg-emerald-500 rounded-full"></div>
                          Domain Velocity Projection
                        </h5>
                        <div className="h-80">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={getMockChartData(selectedDept.role)}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 800 }} />
                              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 800 }} />
                              <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', padding: '20px', fontWeight: 'bold' }} />
                              <Bar dataKey="value" fill="#6366f1" radius={[12, 12, 12, 12]} barSize={50} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="mt-8 p-6 bg-emerald-50 rounded-[2rem] border-2 border-emerald-100/50 flex items-center gap-6">
                           <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-emerald-200">↑</div>
                           <div>
                              <div className="text-[11px] font-black text-emerald-600 uppercase tracking-widest">Growth Forecast</div>
                              <div className="text-base font-black text-emerald-950">Target Efficiency Delta: +24.8%</div>
                           </div>
                        </div>
                      </div>
                      
                      <div className="space-y-6">
                         <h5 className="font-black text-slate-950 px-6 uppercase text-[11px] tracking-[0.3em] text-slate-400">Agent Performance Targets</h5>
                         <div className="grid grid-cols-1 gap-5">
                           {selectedDept.kpis.map((kpi, idx) => (
                              <div key={idx} className="flex items-center justify-between p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-xl hover:shadow-2xl transition-all group">
                                <div className="space-y-2">
                                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] group-hover:text-indigo-500 transition-colors">{kpi.name}</span>
                                  <div className="text-3xl font-black text-slate-950 tracking-tighter">{kpi.value}</div>
                                </div>
                                <div className="text-right">
                                  <div className="text-[10px] text-emerald-600 font-black uppercase tracking-widest bg-emerald-100 px-5 py-2 rounded-full border border-emerald-200">Goal: {kpi.target}</div>
                                </div>
                              </div>
                           ))}
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
