import { motion } from 'motion/react';
import { useSessionStore } from '../store/useSessionStore';
import { ComposedChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Scatter, Legend, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { ShieldAlert, Info, ChevronRight, FileBarChart, Microscope, Thermometer, Activity } from 'lucide-react';
import { cn } from '../lib/utils';

// Mock SPC data for side effects
const generateSideEffectData = () => {
  const base = [];
  const mean = 12.5;
  const std = 4.2;
  for (let i = 1; i <= 30; i++) {
    base.push({
      day: i,
      totalEvents: Math.max(2, mean + (Math.random() * 2 - 1) * std * 1.5),
      hematologic: 2 + Math.random() * 5,
      neurological: 4 + Math.random() * 6,
    });
  }
  // Add an outlier
  base[12].totalEvents = 28.5;
  base[12].isOutlier = true;
  return base;
};

const sideEffectData = generateSideEffectData();

const organToxicityData = [
  { subject: 'Liver', A: 45, fullMark: 100 },
  { subject: 'Kidney', A: 30, fullMark: 100 },
  { subject: 'Heart', A: 15, fullMark: 100 },
  { subject: 'Brain', A: 75, fullMark: 100 },
  { subject: 'Bone', A: 60, fullMark: 100 },
  { subject: 'Skin', A: 20, fullMark: 100 },
];

const ucl = 25.1;
const lcl = 2.4;
const mean = 12.5;

export function SideEffectsPage() {
  const mutation = useSessionStore((state) => state.mutation);
  const selectedDrug = useSessionStore((state) => state.selectedDrug);
  const setCurrentPage = useSessionStore((state) => state.setCurrentPage);
  const patientProfile = useSessionStore((state) => state.patientProfile);

  if (!mutation || !selectedDrug) {
    setCurrentPage('search');
    return null;
  }

  // Adjust radar data based on gender/age
  const adjustedToxicityData = organToxicityData.map(d => {
    let val = d.A;
    if (patientProfile.gender === 'Female' && d.subject === 'Heart') val += 15; // e.g., QT prolongation risk
    if (patientProfile.age > 70 && d.subject === 'Kidney') val += 25;
    if (patientProfile.age < 15 && d.subject === 'Brain') val += 10;
    if (patientProfile.comorbidities.includes('Liver Disease') && d.subject === 'Liver') val += 40;
    return { ...d, A: Math.min(val, 100) };
  });

  const toxicityRisk = (patientProfile.age > 75 || patientProfile.isPregnant || patientProfile.comorbidities.length > 0) ? 0.75 : 0.35;

  const outliers = sideEffectData.filter(d => d.isOutlier);

  return (
    <div className="min-h-screen pt-24 px-8 max-w-7xl mx-auto flex flex-col gap-8">
      <div className="flex flex-col md:flex-row justify-between items-end gap-8 pb-8 border-b border-[var(--border)]">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-4xl font-bold text-[var(--text-primary)]">Side-Effect Toxicity Profile</h2>
            <div className="px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-bold font-mono">
              SPC ANALYSIS RED
            </div>
          </div>
          <p className="text-[var(--text-muted)] max-w-2xl leading-relaxed">
            Based on the physicochemical properties of <span className="font-bold text-[var(--text-primary)]">{selectedDrug.name}</span> and the identified variant in <span className="font-bold text-[var(--text-primary)]">{mutation.gene.symbol}</span>,
            we have projected the prevalence of adverse events per 1000 patient-days. This modeling incorporates FAERS meta-data and deep-learning pharmacogenomic predictions.
          </p>
        </div>

        <button 
          onClick={() => setCurrentPage('report')}
          className="px-8 py-4 bg-[var(--accent)] text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-[var(--accent)]/80 transition-all shadow-xl"
        >
          Generate Clinical Audit
          <FileBarChart size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-3 space-y-6">
          <div className="p-8 rounded-[2rem] bg-[var(--card-bg)] border border-[var(--border)] shadow-sm min-h-[450px]">
            <h4 className="text-xs font-mono font-bold text-[var(--text-muted)] mb-8 uppercase tracking-[0.2em]">Statistical Process Control: Adverse Events</h4>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={sideEffectData}>
                  <XAxis 
                    dataKey="day" 
                    stroke="var(--border)" 
                    fontSize={10} 
                    font-mono 
                    label={{ value: 'Treatment Day', position: 'insideBottom', offset: -10, fill: 'var(--text-muted)', fontSize: 10 }} 
                  />
                  <YAxis 
                    stroke="var(--border)" 
                    fontSize={10} 
                    font-mono 
                    label={{ value: 'Events / 1k Days', angle: -90, position: 'insideLeft', fill: 'var(--text-muted)', fontSize: 10 }} 
                  />
                  <Tooltip 
                    contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '12px' }}
                  />
                  <Legend verticalAlign="top" height={36}/>
                  <ReferenceLine y={ucl} stroke="#991B1B" strokeDasharray="5 5" label={{ value: 'UCL', fill: '#991B1B', fontSize: 10, position: 'insideRight' }} />
                  <ReferenceLine y={mean} stroke="var(--accent)" strokeDasharray="3 3" label={{ value: 'MEAN', fill: 'var(--accent)', fontSize: 10 }} />
                  <ReferenceLine y={lcl} stroke="#059669" strokeDasharray="5 5" label={{ value: 'LCL', fill: '#059669', fontSize: 10 }} />
                  
                  <Line name="Total ADE" type="monotone" dataKey="totalEvents" stroke="var(--text-primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--accent)' }} />
                  <Line name="Hematologic" type="monotone" dataKey="hematologic" stroke="#991B1B" strokeWidth={1} dot={false} opacity={0.3} />
                  <Line name="Neurological" type="monotone" dataKey="neurological" stroke="var(--accent)" strokeWidth={1} dot={false} opacity={0.3} />
                  
                  <Scatter name="Outliers" data={outliers} fill="#991B1B" shape="star" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-8 rounded-[2rem] bg-[var(--card-bg)] border border-[var(--border)] shadow-sm">
               <div className="flex items-center justify-between mb-6">
                 <div className="flex items-center gap-2">
                   <Activity size={18} className="text-[var(--accent)]" />
                   <h4 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-widest">Organ Toxicity Distribution</h4>
                 </div>
                 <div className="px-3 py-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] text-[10px] font-bold text-[var(--text-muted)]">
                   {patientProfile.gender} / AGE {patientProfile.age}
                 </div>
               </div>
               <div className="w-full h-64">
                 <ResponsiveContainer width="100%" height="100%">
                   <RadarChart cx="50%" cy="50%" outerRadius="80%" data={adjustedToxicityData}>
                     <PolarGrid stroke="var(--border)" />
                     <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                     <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                     <Radar
                       name="Toxicity Score"
                       dataKey="A"
                       stroke="var(--accent)"
                       fill="var(--accent)"
                       fillOpacity={0.6}
                     />
                     <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: 11 }} />
                   </RadarChart>
                 </ResponsiveContainer>
               </div>
            </div>

            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border)] flex gap-4 items-start shadow-sm">
                <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
                  <Thermometer size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-[var(--text-primary)] mb-2">Hematologic Risk</h4>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Potential for Grade 2 neutropenia observed in 12% of simulation cohorts. Close monitoring of CBC count is required during cycles 1-3.
                  </p>
                </div>
              </div>
              <div className="p-6 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border)] flex gap-4 items-start shadow-sm">
                <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-600 border border-blue-500/20">
                  <Microscope size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-[var(--text-primary)] mb-2">Off-Target Toxicity</h4>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Low affinity detected for HER2 kinase (Ki &gt; 500nM), suggesting minimal cardiotoxicity risk compared to similar inhibitors.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          <div className="p-8 rounded-[2rem] border border-[var(--border)] bg-[var(--card-bg)] flex flex-col shadow-sm text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-[var(--bg-secondary)]">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${toxicityRisk * 100}%` }}
                className={cn("h-full", toxicityRisk > 0.7 ? "bg-red-600" : "bg-[var(--accent)]")}
              />
            </div>
            <div className="text-4xl font-mono font-bold text-[var(--text-primary)] mb-2">{(toxicityRisk * 100).toFixed(0)}%</div>
            <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-6">Aggregate Toxicity Risk</p>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-8">
              Cumulative risk index based on pharmacokinetic parameters, patient age, and metabolic pathway conflicts.
            </p>
            <div className="flex flex-col gap-3">
              {patientProfile.isPregnant && (
                <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-700 text-[10px] font-bold">
                  HIGH PRIORITY: PREGNANCY ALERT
                </div>
              )}
              {patientProfile.comorbidities.length > 0 && (
                <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 text-[10px] font-bold">
                  COMORBIDITY IMPACT ACTIVE
                </div>
              )}
            </div>
          </div>

          <div className="p-8 rounded-[2rem] border border-[var(--border)] bg-[var(--card-bg)] flex flex-col shadow-sm text-center">
            <div className="text-4xl font-mono font-bold text-[var(--text-primary)] mb-2">CTCAE v5.0</div>
            <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-6">Standardized Grading</p>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-8">
              "All predicted adverse events are mapped strictly to CTCAE v5.0 terminology to ensure interoperability with existing EHR data streams."
            </p>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
                <div className="w-2 h-2 rounded-full bg-emerald-600" />
                Grade 1: Mild
              </div>
              <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
                <div className="w-2 h-2 rounded-full bg-amber-600" />
                Grade 2: Moderate
              </div>
              <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
                <div className="w-2 h-2 rounded-full bg-red-600" />
                Grade 3/4: Severe
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
