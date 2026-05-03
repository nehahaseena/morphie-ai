import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { useSessionStore } from '../store/useSessionStore';
import { ProteinViewer } from '../components/viewer3d/ProteinViewer';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ReferenceLine } from 'recharts';
import { Play, Pause, RotateCw, RotateCcw, Activity, Zap, ShieldCheck, Download, ChevronRight, Terminal } from 'lucide-react';
import { cn } from '../lib/utils';
import { FullSimStep, PHASES, getPhase, getPhaseProgress, generateNextStep, getLogMessage } from '../services/simulationEngine';
import { getClinicalInsights } from '../services/clinicalContextService';
import { AlertTriangle, Info, CheckCircle } from 'lucide-react';

export function SimulationPage() {
  const mutation = useSessionStore((state) => state.mutation);
  const selectedDrug = useSessionStore((state) => state.selectedDrug);
  const setCurrentPage = useSessionStore((state) => state.setCurrentPage);
  const setSimulationHistory = useSessionStore((state) => state.setSimulationHistory);
  const patientProfile = useSessionStore((state) => state.patientProfile);
  const [isRunning, setIsRunning] = useState(false);
  const [step, setStep] = useState(0);
  const [history, setHistory] = useState<FullSimStep[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [activeChart, setActiveChart] = useState<'energy' | 'structure'>('energy');
  const totalSteps = 1000;
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let interval: any;
    if (isRunning && step < totalSteps) {
      interval = setInterval(() => {
        setStep(s => {
          const newStep = s + 5;
          const prev = history.length > 0 ? history[history.length - 1] : null;
          const nextData = generateNextStep(newStep, totalSteps, prev, selectedDrug?.bindingAffinity || -10);
          const newHistory = [...history, nextData];
          setHistory(newHistory);

          // Persist to store for report usage
          setSimulationHistory(newHistory.map(h => ({
            step: h.step, total: h.total, deltaG: h.deltaG, rmsd: h.rmsd, hBonds: h.hBonds
          })));

          const logMsg = getLogMessage(newStep, nextData);
          if (logMsg) setLogs(prev => [...prev, logMsg]);

          return newStep;
        });
      }, 50);
    } else if (step >= totalSteps) {
      setIsRunning(false);
    }
    return () => clearInterval(interval);
  }, [isRunning, step, selectedDrug, history, setSimulationHistory]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  if (!mutation || !selectedDrug) {
    setCurrentPage('search');
    return null;
  }

  const currentStats = history[history.length - 1] || { deltaG: 0, rmsd: 0, hBonds: 0, sasa: 220, temperature: 300, rg: 18 } as FullSimStep;
  const progress = (step / totalSteps) * 100;
  const currentPhase = getPhase(step);
  const phaseProgress = getPhaseProgress(step);

  const drugPos = step > 0 ? {
    x: 10 + (1 - progress / 100) * 30,
    y: 10 + (1 - progress / 100) * 30,
    z: 10 + (1 - progress / 100) * 30,
  } : undefined;

  return (
    <div className="min-h-screen pt-20 px-4 md:px-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center py-4 gap-6 border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 shrink-0">
            <Zap size={20} className="md:w-6 md:h-6" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[var(--text-primary)]">Docking Simulation: {selectedDrug.name}</h2>
            <p className="text-[10px] md:text-xs text-[var(--text-muted)] font-medium">Targeting {mutation.gene.symbol} {mutation.code} • Method: Physics-Informed Neural Docking</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2 p-1 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl shadow-inner flex-1 md:flex-none justify-center">
            <button
              onClick={() => { setIsRunning(false); setStep(Math.max(0, step - 5)); }}
              className="p-2 rounded-xl hover:bg-[var(--bg-primary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all"
            >
              <RotateCw size={16} className="scale-x-[-1]" />
            </button>
            <button
              onClick={() => setIsRunning(!isRunning)}
              disabled={step >= totalSteps}
              className={cn(
                "px-4 md:px-5 py-2 md:py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-sm text-sm",
                step >= totalSteps ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20" :
                isRunning ? "bg-amber-500 text-white shadow-amber-500/20" : "bg-[var(--accent)] text-white shadow-[var(--accent)]/20"
              )}
            >
              {step >= totalSteps ? <ShieldCheck size={16} /> : isRunning ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
              <span>{step >= totalSteps ? 'Complete' : isRunning ? 'Pause' : 'Resume'}</span>
            </button>
            <button
              onClick={() => { setIsRunning(false); setStep(Math.min(totalSteps, step + 5)); }}
              className="p-2 rounded-xl hover:bg-[var(--bg-primary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all"
            >
              <RotateCw size={16} />
            </button>
          </div>

          <button
            onClick={() => { setStep(0); setHistory([]); setLogs([]); setIsRunning(false); }}
            className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 hover:bg-red-500/20 transition-all font-bold text-xs flex items-center gap-2"
          >
            <RotateCcw size={16} /> <span className="hidden sm:inline">RESET</span>
          </button>

          {step >= totalSteps && (
            <button
              onClick={() => setCurrentPage('side-effects')}
              className="flex-1 lg:flex-none px-4 md:px-6 py-3 bg-[var(--accent)] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg text-sm"
            >
              Toxicity <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Clinical Context Alerts */}
      <div className="space-y-3">
        {getClinicalInsights(patientProfile, selectedDrug).map((insight, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              "p-4 rounded-2xl flex items-start gap-4 border",
              insight.type === 'warning' ? "bg-amber-500/10 border-amber-500/20 text-amber-700" :
              insight.type === 'info' ? "bg-blue-500/10 border-blue-500/20 text-blue-700" :
              "bg-emerald-500/10 border-emerald-500/20 text-emerald-700"
            )}
          >
            <div className="shrink-0 mt-0.5">
              {insight.type === 'warning' ? <AlertTriangle size={18} /> : 
               insight.type === 'info' ? <Info size={18} /> : 
               <CheckCircle size={18} />}
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest mb-1">{insight.title}</div>
              <p className="text-[11px] leading-relaxed opacity-80">{insight.message}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Phase Indicator */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-1 md:gap-2 rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--bg-secondary)] p-1 md:p-1.5">
        {PHASES.map((phase) => {
          const isActive = currentPhase.name === phase.name;
          const isDone = step >= phase.end;
          return (
            <div
              key={phase.name}
              className={cn(
                "px-2 md:px-4 py-1.5 md:py-2 rounded-xl text-center transition-all",
                isActive ? "bg-[var(--card-bg)] shadow-sm border border-[var(--border)]" : "",
                isDone ? "opacity-60" : ""
              )}
            >
              <div className="text-[8px] md:text-[9px] font-mono font-bold uppercase tracking-tight md:tracking-widest mb-1 truncate" style={{ color: phase.color }}>
                {isDone ? '✓ ' : isActive ? '▸ ' : ''}{phase.label}
              </div>
              <div className="h-1 bg-[var(--bg-secondary)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: isDone ? '100%' : isActive ? `${phaseProgress}%` : '0%',
                    backgroundColor: phase.color
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden min-h-[550px]">
        {/* Main Viewport */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="relative flex-1 rounded-3xl bg-black/40 border border-white/5 overflow-hidden min-h-[350px]">
            <ProteinViewer
              pdbId={mutation.gene.pdb_id}
              highlights={[mutation.pos]}
              drugPos={drugPos}
              showClots={progress > 90}
              className="w-full h-full"
            />
            {/* Overlay Progress */}
            <div className="absolute bottom-6 left-6 right-6 z-10">
              <div className="flex justify-between items-end mb-2 text-[10px] font-mono text-[var(--text-muted)] font-bold">
                <span>STEP: {step}/{totalSteps}</span>
                <span style={{ color: currentPhase.color }}>{currentPhase.label.toUpperCase()}</span>
                <span>{(step * 1.5).toFixed(0)}ns</span>
              </div>
              <div className="h-2 w-full bg-[var(--bg-secondary)] rounded-full overflow-hidden border border-[var(--border)] shadow-inner">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full"
                  style={{ backgroundColor: currentPhase.color, boxShadow: `0 0 15px ${currentPhase.color}40` }}
                />
              </div>
            </div>
          </div>

          {/* Chart Tabs */}
          <div className="rounded-[2rem] bg-[var(--card-bg)] border border-[var(--border)] shadow-sm overflow-hidden">
            <div className="flex border-b border-[var(--border)]">
              <button
                onClick={() => setActiveChart('energy')}
                className={cn("flex-1 px-6 py-3 text-xs font-bold uppercase tracking-widest transition-all",
                  activeChart === 'energy' ? "text-[var(--text-primary)] bg-[var(--bg-secondary)]" : "text-[var(--text-muted)] hover:bg-[var(--bg-secondary)]/50"
                )}
              >
                ΔG + RMSD
              </button>
              <button
                onClick={() => setActiveChart('structure')}
                className={cn("flex-1 px-6 py-3 text-xs font-bold uppercase tracking-widest transition-all",
                  activeChart === 'structure' ? "text-[var(--text-primary)] bg-[var(--bg-secondary)]" : "text-[var(--text-muted)] hover:bg-[var(--bg-secondary)]/50"
                )}
              >
                H-Bonds + SASA
              </button>
            </div>
            <div className="p-6 h-56">
              <ResponsiveContainer width="100%" height="100%">
                {activeChart === 'energy' ? (
                  <LineChart data={history} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="step" stroke="var(--text-muted)" fontSize={9} />
                    <YAxis yAxisId="left" stroke="var(--accent)" fontSize={9} label={{ value: 'ΔG', angle: -90, position: 'insideLeft', fill: 'var(--accent)', fontSize: 9 }} />
                    <YAxis yAxisId="right" orientation="right" stroke="#f59e0b" fontSize={9} label={{ value: 'RMSD (Å)', angle: 90, position: 'insideRight', fill: '#f59e0b', fontSize: 9 }} />
                    <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: 11 }} />
                    <Legend verticalAlign="top" height={28} />
                    <ReferenceLine yAxisId="left" y={-8} stroke="#991B1B" strokeDasharray="5 5" label={{ value: 'ΔG threshold', fill: '#991B1B', fontSize: 8 }} />
                    <Line yAxisId="left" name="ΔG (kcal/mol)" type="monotone" dataKey="deltaG" stroke="var(--accent)" strokeWidth={2} dot={false} animationDuration={0} />
                    <Line yAxisId="right" name="RMSD (Å)" type="monotone" dataKey="rmsd" stroke="#f59e0b" strokeWidth={2} dot={false} animationDuration={0} />
                  </LineChart>
                ) : (
                  <LineChart data={history} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="step" stroke="var(--text-muted)" fontSize={9} />
                    <YAxis yAxisId="left" stroke="#3b82f6" fontSize={9} label={{ value: 'H-Bonds', angle: -90, position: 'insideLeft', fill: '#3b82f6', fontSize: 9 }} />
                    <YAxis yAxisId="right" orientation="right" stroke="#8b5cf6" fontSize={9} label={{ value: 'SASA (Å²)', angle: 90, position: 'insideRight', fill: '#8b5cf6', fontSize: 9 }} />
                    <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: 11 }} />
                    <Legend verticalAlign="top" height={28} />
                    <Line yAxisId="left" name="H-Bonds" type="monotone" dataKey="hBonds" stroke="#3b82f6" strokeWidth={2} dot={false} animationDuration={0} />
                    <Line yAxisId="right" name="SASA (Å²)" type="monotone" dataKey="sasa" stroke="#8b5cf6" strokeWidth={2} dot={false} animationDuration={0} />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-4 overflow-y-auto">
          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border)] shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div className="text-[9px] font-bold text-[var(--text-muted)] tracking-widest uppercase">ΔG</div>
                <Activity size={14} className="text-emerald-600" />
              </div>
              <div className="text-2xl font-mono font-bold text-[var(--text-primary)]">{(currentStats.deltaG ?? 0).toFixed(2)}</div>
              <div className="text-[10px] text-[var(--accent)] font-medium">kcal/mol</div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border)] shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div className="text-[9px] font-bold text-[var(--text-muted)] tracking-widest uppercase">RMSD</div>
                <Activity size={14} className="text-amber-600" />
              </div>
              <div className="text-2xl font-mono font-bold text-[var(--text-primary)]">{(currentStats.rmsd ?? 0).toFixed(2)}</div>
              <div className="text-[10px] text-amber-600 font-medium">Å</div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border)] shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div className="text-[9px] font-bold text-[var(--text-muted)] tracking-widest uppercase">H-Bonds</div>
                <Activity size={14} className="text-blue-600" />
              </div>
              <div className="text-2xl font-mono font-bold text-[var(--text-primary)]">{currentStats.hBonds ?? 0}</div>
              <div className="text-[10px] text-blue-600 font-medium">Interfacial</div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border)] shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div className="text-[9px] font-bold text-[var(--text-muted)] tracking-widest uppercase">Temp</div>
                <Activity size={14} className="text-red-500" />
              </div>
              <div className="text-2xl font-mono font-bold text-[var(--text-primary)]">{(currentStats.temperature ?? 300).toFixed(0)}</div>
              <div className="text-[10px] text-red-500 font-medium">K</div>
            </div>
          </div>

          {/* Extra Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)] text-center">
              <div className="text-[9px] text-[var(--text-muted)] font-mono uppercase mb-1">SASA</div>
              <div className="text-lg font-mono font-bold text-[var(--text-primary)]">{(currentStats.sasa ?? 220).toFixed(0)}</div>
              <div className="text-[9px] text-[var(--text-muted)]">Å²</div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)] text-center">
              <div className="text-[9px] text-[var(--text-muted)] font-mono uppercase mb-1">Rg</div>
              <div className="text-lg font-mono font-bold text-[var(--text-primary)]">{(currentStats.rg ?? 18).toFixed(1)}</div>
              <div className="text-[9px] text-[var(--text-muted)]">Å</div>
            </div>
          </div>

          {/* Simulation Log */}
          <div className="flex-1 rounded-2xl bg-[#0d1117] border border-[var(--border)] overflow-hidden flex flex-col min-h-[180px]">
            <div className="flex items-center gap-2 px-4 py-2 border-b border-white/5 text-[10px] text-emerald-500 font-mono font-bold">
              <Terminal size={12} /> SIMULATION LOG
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1 font-mono text-[10px] max-h-[200px]">
              {logs.length === 0 && (
                <div className="text-gray-600 italic">Waiting for simulation start...</div>
              )}
              {logs.map((log, i) => (
                <div key={i} className={cn(
                  "leading-relaxed",
                  log.includes('✓') ? "text-emerald-400" :
                  log.includes('▸') ? "text-amber-400" :
                  "text-gray-400"
                )}>
                  {log}
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>

          {/* Phase Insight */}
          <div className="p-4 rounded-2xl border bg-[var(--bg-secondary)] border-[var(--border)]">
            <h4 className="text-xs font-bold text-[var(--text-primary)] mb-2">
              Phase Insight: <span style={{ color: currentPhase.color }}>{currentPhase.label}</span>
            </h4>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              {currentPhase.name === 'minimization' && `Removing steric clashes and optimizing bond geometries. ΔG is expected to drop rapidly as bad contacts are resolved.`}
              {currentPhase.name === 'nvt' && `Coupling the Berendsen thermostat at 298.15K. System temperature stabilizing — monitoring velocity distributions for Maxwell-Boltzmann convergence.`}
              {currentPhase.name === 'npt' && `Production run with Parrinello-Rahman barostat. RMSD should plateau as the protein-drug complex reaches conformational equilibrium.`}
              {currentPhase.name === 'docking' && `${selectedDrug.name} is entering the ${mutation.gene.symbol} binding pocket at residue ${mutation.pos}. H-bond saturation and SASA decrease confirm pocket burial.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
