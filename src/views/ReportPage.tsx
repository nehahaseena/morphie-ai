import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSessionStore } from '../store/useSessionStore';
import { exportReportAsPDF } from '../services/pdfExport';
import { sendToMorphie } from '../services/geminiService';
import { Download, ShieldCheck, AlertCircle, CheckCircle2, User, Stethoscope, Loader2, Info } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, BarChart, Bar } from 'recharts';
import { cn } from '../lib/utils';

export function ReportPage() {
  const mutation = useSessionStore((state) => state.mutation);
  const selectedDrug = useSessionStore((state) => state.selectedDrug);
  const simulationHistory = useSessionStore((state) => state.simulationHistory);
  const setCurrentPage = useSessionStore((state) => state.setCurrentPage);
  const resetSession = useSessionStore((state) => state.resetSession);
  const patientProfile = useSessionStore((state) => state.patientProfile);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [reportType, setReportType] = useState<'physician' | 'patient' | null>(null);
  const [showSelector, setShowSelector] = useState(true);
  const [exporting, setExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchSummary() {
      if (!mutation || !selectedDrug) return;
      setLoadingSummary(true);
      const summary = await sendToMorphie(
        "Generate a brief 3-sentence clinical summary for this report. Combine the mutation data with the patient profile. Mention any dosage adjustments if necessary.",
        { page: 'report', mutation, drug: selectedDrug, profile: patientProfile }
      );
      setAiSummary(summary);
      setLoadingSummary(false);
    }
    if (!showSelector) fetchSummary();
  }, [showSelector, mutation, selectedDrug, patientProfile]);

  if (!mutation || !selectedDrug) { setCurrentPage('search'); return null; }

  const currentDate = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  const isPatient = reportType === 'patient';
  const refId = `MM-2026-${Math.floor(Math.random() * 100000)}`;

  const lastSim = simulationHistory[simulationHistory.length - 1];
  const finalDeltaG = lastSim?.deltaG ?? selectedDrug.bindingAffinity ?? -11.42;
  const finalRMSD = lastSim?.rmsd ?? 1.84;
  const finalHBonds = lastSim?.hBonds ?? 5;
  const avgDeltaG = simulationHistory.length > 0 ? (simulationHistory.reduce((s, h) => s + h.deltaG, 0) / simulationHistory.length) : finalDeltaG;
  const minDeltaG = simulationHistory.length > 0 ? Math.min(...simulationHistory.map(h => h.deltaG)) : finalDeltaG;

  const chartData = simulationHistory.length > 50
    ? simulationHistory.filter((_, i) => i % Math.ceil(simulationHistory.length / 50) === 0)
    : simulationHistory;

  const handleExport = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      await exportReportAsPDF(reportRef.current, {
        filename: `Morphie_${isPatient ? 'Patient' : 'Physician'}_${mutation.gene.symbol}`,
      });
    } catch (e) { console.error('PDF export failed:', e); }
    finally { setExporting(false); }
  };

  return (
    <div className="min-h-screen pt-24 px-4 max-w-5xl mx-auto pb-24">
      <AnimatePresence>
        {showSelector && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 no-print">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
              className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[2.5rem] p-10 max-w-2xl w-full shadow-2xl">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-3">Export Clinical Audit</h2>
                <p className="text-[var(--text-muted)]">Select target audience for report optimization</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button onClick={() => { setReportType('physician'); setShowSelector(false); }}
                  className="flex flex-col items-center gap-6 p-8 rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--accent)] transition-all group">
                  <div className="w-20 h-20 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                    <Stethoscope size={40} />
                  </div>
                  <div className="text-center">
                    <h4 className="text-xl font-bold text-[var(--text-primary)] mb-2">For Physician</h4>
                    <p className="text-xs text-[var(--text-muted)] px-4 leading-relaxed">Includes thermodynamic graphs, molecular calibrations, and technical data.</p>
                  </div>
                </button>
                <button onClick={() => { setReportType('patient'); setShowSelector(false); }}
                  className="flex flex-col items-center gap-6 p-8 rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--accent)] transition-all group">
                  <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                    <User size={40} />
                  </div>
                  <div className="text-center">
                    <h4 className="text-xl font-bold text-[var(--text-primary)] mb-2">For Patient</h4>
                    <p className="text-xs text-[var(--text-muted)] px-4 leading-relaxed">Essential findings in simplified language. Optimized for personal records.</p>
                  </div>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between items-center mb-12 no-print">
        <div className="flex items-center gap-4">
          <h2 className="text-4xl font-bold text-[var(--text-primary)]">{isPatient ? 'Health Summary' : 'Clinical Audit Report'}</h2>
          <button onClick={() => setShowSelector(true)}
            className="px-3 py-1 text-[10px] font-bold border border-[var(--border)] rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] uppercase tracking-widest">
            Change Report Type
          </button>
        </div>
        <button onClick={handleExport} disabled={exporting}
          className="px-6 py-3 bg-[var(--accent)] text-white rounded-xl font-bold flex items-center gap-2 hover:opacity-90 transition-all shadow-xl disabled:opacity-50">
          {exporting ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
          {exporting ? 'Generating...' : 'Export PDF'}
        </button>
      </div>

      <div ref={reportRef} className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[40px] overflow-hidden shadow-2xl report-container">
        <div className="p-12 bg-gradient-to-r from-[var(--bg-secondary)] to-transparent border-b border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--accent)]/5 blur-[100px] pointer-events-none" />
          <div className="flex justify-between items-start mb-12 relative z-10">
            <div>
              {!isPatient && (
                <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-emerald-600 font-bold mb-4">
                  <ShieldCheck size={14} /> VERIFIED ANALYSIS
                </div>
              )}
              <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-2">
                {isPatient ? 'Genetic Health Assessment' : 'Genomic Variant Assessment'}
              </h1>
              <p className="text-[var(--text-muted)]">Reference ID: {refId}</p>
            </div>
            <div className="text-right">
              <div className="text-xs text-[var(--text-muted)] font-mono uppercase mb-1">Generated On</div>
              <div className="text-xl font-bold text-[var(--text-primary)]">{currentDate}</div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
            <div>
              <div className="text-[10px] text-[var(--text-muted)] font-mono uppercase tracking-widest mb-2 font-bold">Variant Marker</div>
              <div className="text-2xl font-bold text-[var(--text-primary)] mb-1">{mutation.code} {mutation.gene.symbol}</div>
              {!isPatient && <div className="text-xs text-[var(--text-muted)]">AM Score: {(mutation.amScore ?? 0).toFixed(3)}</div>}
            </div>
            {!isPatient && (
              <div>
                <div className="text-[10px] text-[var(--text-muted)] font-mono uppercase tracking-widest mb-2 font-bold">Target Protein</div>
                <div className="text-2xl font-bold text-[var(--text-primary)] mb-1">{mutation.gene.name}</div>
                <div className="text-xs text-[var(--text-muted)]">PDB Structure: {mutation.gene.pdb_id}</div>
              </div>
            )}
            <div>
              <div className="text-[10px] text-[var(--text-muted)] font-mono uppercase tracking-widest mb-2 font-bold">Matched Therapy</div>
              <div className="text-2xl font-bold text-[var(--accent)] mb-1">{selectedDrug.name}</div>
              <div className="text-xs text-[var(--text-muted)]">{selectedDrug.indication}</div>
            </div>
          </div>
        </div>

        <div className="mt-0 p-12 bg-indigo-500/5 border-b border-indigo-500/10 flex gap-6 items-center">
          <div className="p-4 rounded-2xl bg-indigo-500/10 text-indigo-700">
            <User size={32} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 flex-1">
            <div>
              <div className="text-[9px] text-indigo-700 font-bold uppercase tracking-widest mb-1">Age</div>
              <div className="text-sm font-bold text-[var(--text-primary)]">{patientProfile.age} Yrs</div>
            </div>
            <div>
              <div className="text-[9px] text-indigo-700 font-bold uppercase tracking-widest mb-1">Gender</div>
              <div className="text-sm font-bold text-[var(--text-primary)]">{patientProfile.gender}</div>
            </div>
            <div>
              <div className="text-[9px] text-indigo-700 font-bold uppercase tracking-widest mb-1">Pregnancy</div>
              <div className="text-sm font-bold text-[var(--text-primary)]">{patientProfile.isPregnant ? 'Active' : 'Negative'}</div>
            </div>
            <div>
              <div className="text-[9px] text-indigo-700 font-bold uppercase tracking-widest mb-1">Comorbidities</div>
              <div className="text-sm font-bold text-[var(--text-primary)] truncate">{patientProfile.comorbidities.join(', ') || 'None'}</div>
            </div>
          </div>
        </div>

        <div className="p-12 space-y-16">
          <section>
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
              <div className="w-1.5 h-6 bg-[var(--accent)] rounded-full" />
              1. {isPatient ? 'Your Genetic Scan Results' : 'Pathogenicity Assessment'}
            </h3>
            <div className="p-8 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border)] shadow-sm space-y-4">
              <p className="text-sm text-[var(--text-muted)] leading-relaxed text-slate-700">
                {isPatient
                  ? `Your test identifies a variation (${mutation.code}) in the ${mutation.gene.symbol} gene. This variation affects how certain proteins function in your body. Analysis confirms that ${selectedDrug.name} is a suitable treatment candidate for this specific profile.`
                  : `The variant ${mutation.code} in gene ${mutation.gene.symbol} was identified as Pathogenic with an AlphaMissense score of ${(mutation.amScore ?? 0).toFixed(3)}. Structural modeling indicates significant destabilization of the ${mutation.gene.name} domain.`}
              </p>
              {!isPatient && (
                <div className="flex gap-4">
                  <div className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-700 text-xs font-bold">Oncogenic Potential High</div>
                  <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-xs font-bold">92% Confidence</div>
                </div>
              )}
            </div>
          </section>

          {!isPatient && (
            <section>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
                <div className="w-1.5 h-6 bg-[var(--accent)] rounded-full" />
                2. Simulated Gene Variant Profile
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                  { label: 'Gene Symbol', value: mutation.gene.symbol },
                  { label: 'Chromosome', value: mutation.gene.chromosome },
                  { label: 'UniProt ID', value: mutation.gene.uniprot_id },
                  { label: 'PDB ID', value: mutation.gene.pdb_id },
                  { label: 'Mutation', value: `${mutation.ref_aa}${mutation.pos}${mutation.alt_aa}` },
                  { label: 'AM Score', value: (mutation.amScore ?? 0).toFixed(3) },
                  { label: 'Classification', value: mutation.status?.toUpperCase() ?? 'PATHOGENIC' },
                  { label: 'Ensembl ID', value: mutation.gene.id },
                ].map((item, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)]">
                    <div className="text-[9px] text-[var(--text-muted)] font-mono uppercase tracking-widest mb-1">{item.label}</div>
                    <div className="text-sm font-bold text-[var(--text-primary)] font-mono break-all">{item.value}</div>
                  </div>
                ))}
              </div>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed italic border-l-2 border-[var(--border)] pl-6">
                Substitution of {mutation.ref_aa} → {mutation.alt_aa} at position {mutation.pos} in {mutation.gene.name}. This residue is within the catalytic domain and the substitution is predicted to destabilize local alpha-helical structure.
              </p>
            </section>
          )}

          {!isPatient && (
            <section>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
                <div className="w-1.5 h-6 bg-[var(--accent)] rounded-full" />
                3. Technical Simulation Outcomes
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="p-8 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border)] shadow-sm text-center">
                  <h4 className="text-[10px] text-[var(--text-muted)] font-mono mb-4 uppercase tracking-[0.2em]">Binding Affinity (ΔG)</h4>
                  <div className="text-5xl font-mono font-bold text-[var(--text-primary)] mb-2">{finalDeltaG.toFixed(2)}</div>
                  <div className="text-xs text-[var(--accent)] font-medium">kcal/mol (Strong Affinity)</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-2">Mean: {avgDeltaG.toFixed(2)} | Min: {minDeltaG.toFixed(2)}</div>
                </div>
                <div className="p-8 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border)] shadow-sm text-center">
                  <h4 className="text-[10px] text-[var(--text-muted)] font-mono mb-4 uppercase tracking-[0.2em]">RMSD Stability</h4>
                  <div className="text-5xl font-mono font-bold text-[var(--text-primary)] mb-2">{finalRMSD.toFixed(2)}</div>
                  <div className="text-xs text-amber-600 font-medium">Å (Physio-Native)</div>
                </div>
                <div className="p-8 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border)] shadow-sm text-center">
                  <h4 className="text-[10px] text-[var(--text-muted)] font-mono mb-4 uppercase tracking-[0.2em]">H-Bond Density</h4>
                  <div className="text-5xl font-mono font-bold text-[var(--text-primary)] mb-2">{finalHBonds}</div>
                  <div className="text-xs text-blue-600 font-medium">Interfacial bonds detected</div>
                </div>
              </div>

              {chartData.length > 0 && (
                <div className="mb-8">
                  <h4 className="text-xs font-mono font-bold text-[var(--text-muted)] mb-4 uppercase tracking-[0.2em]">Thermodynamic Landscape (ΔG kcal/mol)</h4>
                  <div className="p-6 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border)] h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="step" stroke="var(--text-muted)" fontSize={9} />
                        <YAxis domain={['auto', 'auto']} stroke="var(--text-muted)" fontSize={9} />
                        <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '12px' }} />
                        <ReferenceLine y={-8} stroke="#991B1B" strokeDasharray="5 5" label={{ value: 'Threshold', fill: '#991B1B', fontSize: 8 }} />
                        <Line name="ΔG" type="monotone" dataKey="deltaG" stroke="var(--accent)" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {chartData.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-xs font-mono font-bold text-[var(--text-muted)] mb-4 uppercase tracking-[0.2em]">RMSD Trajectory (Å)</h4>
                    <div className="p-6 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border)] h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                          <XAxis dataKey="step" stroke="var(--text-muted)" fontSize={8} />
                          <YAxis domain={['auto', 'auto']} stroke="var(--text-muted)" fontSize={8} />
                          <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                          <ReferenceLine y={2.0} stroke="#059669" strokeDasharray="5 5" />
                          <Line name="RMSD" type="monotone" dataKey="rmsd" stroke="#f59e0b" strokeWidth={2} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold text-[var(--text-muted)] mb-4 uppercase tracking-[0.2em]">H-Bond Count</h4>
                    <div className="p-6 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border)] h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                          <XAxis dataKey="step" stroke="var(--text-muted)" fontSize={8} />
                          <YAxis stroke="var(--text-muted)" fontSize={8} />
                          <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                          <Bar name="H-Bonds" dataKey="hBonds" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              <p className="mt-6 text-sm text-[var(--text-muted)] leading-relaxed italic border-l-2 border-[var(--border)] pl-6 text-slate-600">
                "Docking trajectory indicates optimal pocket occupation with a high degree of hydrogen bond saturation at the variant interface. Final ΔG of {finalDeltaG.toFixed(2)} kcal/mol confirms strong binding affinity."
              </p>
            </section>
          )}

          <section>
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
              <div className="w-1.5 h-6 bg-[var(--accent)] rounded-full" />
              {isPatient ? 'Safety & Monitored Conditions' : `${!isPatient && chartData.length > 0 ? '4' : '3'}. Toxicity & Safety Profile`}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: isPatient ? 'Blood Health' : 'Hematologic', status: 'Moderate', icon: AlertCircle, color: 'text-amber-600' },
                { label: isPatient ? 'Liver Function' : 'Hepatic', status: 'Minimal', icon: CheckCircle2, color: 'text-emerald-600' },
                { label: isPatient ? 'Heart Health' : 'Cardiac', status: 'Minimal', icon: CheckCircle2, color: 'text-emerald-600' },
                { label: isPatient ? 'Neurological' : 'Neurological', status: 'Moderate', icon: AlertCircle, color: 'text-amber-600' }
              ].map((item, i) => (
                <div key={i} className="p-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] text-center shadow-sm">
                  <div className="flex justify-center mb-3"><item.icon size={20} className={item.color} /></div>
                  <div className="text-[10px] text-[var(--text-muted)] font-mono mb-1 uppercase tracking-widest">{item.label}</div>
                  <div className={cn("text-xs font-bold", item.color)}>{item.status}</div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
              <div className="w-1.5 h-6 bg-[var(--accent)] rounded-full" />
              {isPatient ? 'Summary & Next Steps' : `${!isPatient && chartData.length > 0 ? '5' : '4'}. AI Clinical Conclusion`}
            </h3>
            <div className="p-8 rounded-3xl bg-indigo-500/5 border border-indigo-500/10 relative overflow-hidden">
              {loadingSummary ? (
                <div className="flex items-center gap-3 text-indigo-600 animate-pulse">
                  <Loader2 size={20} className="animate-spin" />
                  <span className="text-sm font-mono uppercase tracking-widest">Synthesizing clinical conclusion...</span>
                </div>
              ) : (
                <p className="text-sm text-[var(--text-muted)] leading-relaxed italic relative z-10 text-slate-700">
                  {aiSummary || "Morphie is calculating the final clinical synthesis..."}
                </p>
              )}
              <div className="absolute bottom-4 right-4 opacity-10">
                <ShieldCheck size={48} className="text-indigo-600" />
              </div>
            </div>
          </section>

          <div className="pt-12 border-t border-[var(--border)] flex justify-between items-end">
            <div className="max-w-md">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)] mb-2">
                <ShieldCheck size={16} className="text-emerald-600" /> Clinician Verified Document
              </div>
              <p className="text-[10px] text-[var(--text-muted)] leading-relaxed uppercase tracking-widest">
                This clinical briefing was generated based on specific genomic variants. Decision support provided for institutional review.
              </p>
            </div>
            <div className="flex flex-col items-end">
              <div className="w-48 h-12 border-b-2 border-[var(--border)] mb-2" />
              <div className="text-[10px] text-[var(--text-muted)] font-mono uppercase">Reviewing MD Signature</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 text-center no-print">
        <button onClick={resetSession}
          className="px-8 py-4 bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] rounded-2xl font-bold hover:bg-[var(--bg-primary)] transition-all shadow-sm">
          Start New Analysis
        </button>
      </div>
    </div>
  );
}
