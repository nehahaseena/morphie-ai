// Ornstein-Uhlenbeck mean-reverting stochastic process for realistic MD simulation
export interface SimPhase {
  name: string;
  label: string;
  start: number;
  end: number;
  color: string;
}

export const PHASES: SimPhase[] = [
  { name: 'minimization', label: 'Energy Minimization', start: 0, end: 100, color: '#f59e0b' },
  { name: 'nvt', label: 'NVT Equilibration', start: 100, end: 300, color: '#3b82f6' },
  { name: 'npt', label: 'NPT Production', start: 300, end: 700, color: '#8b5cf6' },
  { name: 'docking', label: 'Docking & Refinement', start: 700, end: 1000, color: '#10b981' },
];

export function getPhase(step: number): SimPhase {
  return PHASES.find(p => step >= p.start && step < p.end) || PHASES[3];
}

export function getPhaseProgress(step: number): number {
  const phase = getPhase(step);
  return ((step - phase.start) / (phase.end - phase.start)) * 100;
}

// Ornstein-Uhlenbeck step
function ouStep(current: number, mean: number, theta: number, sigma: number, dt: number): number {
  const noise = (Math.random() * 2 - 1) * Math.sqrt(dt);
  return current + theta * (mean - current) * dt + sigma * noise;
}

export interface FullSimStep {
  step: number;
  total: number;
  deltaG: number;
  rmsd: number;
  hBonds: number;
  sasa: number;
  temperature: number;
  rg: number;
  phase: string;
}

export function generateNextStep(
  step: number,
  total: number,
  prev: FullSimStep | null,
  targetDeltaG: number
): FullSimStep {
  const phase = getPhase(step);
  const progress = step / total;
  const dt = 0.05;

  let deltaG: number, rmsd: number, hBonds: number, sasa: number, temperature: number, rg: number;

  if (!prev) {
    deltaG = -2.0;
    rmsd = 4.5;
    hBonds = 1;
    sasa = 220;
    temperature = 350;
    rg = 18.5;
  } else {
    switch (phase.name) {
      case 'minimization': {
        const target = targetDeltaG * 0.3;
        deltaG = ouStep(prev.deltaG, target, 2.0, 1.5, dt);
        rmsd = ouStep(prev.rmsd, 3.2, 1.5, 0.8, dt);
        hBonds = Math.max(0, Math.round(ouStep(prev.hBonds, 2, 0.5, 1.0, dt)));
        sasa = ouStep(prev.sasa, 200, 0.8, 15, dt);
        temperature = ouStep(prev.temperature, 310, 3.0, 20, dt);
        rg = ouStep(prev.rg, 17.5, 0.5, 0.5, dt);
        break;
      }
      case 'nvt': {
        const target = targetDeltaG * 0.5;
        deltaG = ouStep(prev.deltaG, target, 1.0, 0.8, dt);
        rmsd = ouStep(prev.rmsd, 2.5, 1.2, 0.4, dt);
        hBonds = Math.max(0, Math.round(ouStep(prev.hBonds, 3, 0.8, 0.8, dt)));
        sasa = ouStep(prev.sasa, 180, 0.6, 10, dt);
        temperature = ouStep(prev.temperature, 298.15, 5.0, 2.0, dt);
        rg = ouStep(prev.rg, 16.8, 0.8, 0.3, dt);
        break;
      }
      case 'npt': {
        const target = targetDeltaG * 0.8;
        deltaG = ouStep(prev.deltaG, target, 0.8, 0.5, dt);
        rmsd = ouStep(prev.rmsd, 1.8, 1.5, 0.25, dt);
        hBonds = Math.max(0, Math.round(ouStep(prev.hBonds, 4, 1.0, 0.6, dt)));
        sasa = ouStep(prev.sasa, 150, 0.5, 8, dt);
        temperature = ouStep(prev.temperature, 298.15, 8.0, 0.5, dt);
        rg = ouStep(prev.rg, 16.2, 1.0, 0.2, dt);
        break;
      }
      case 'docking': {
        deltaG = ouStep(prev.deltaG, targetDeltaG, 1.2, 0.3, dt);
        rmsd = ouStep(prev.rmsd, 1.4, 2.0, 0.15, dt);
        hBonds = Math.max(0, Math.round(ouStep(prev.hBonds, 6, 1.2, 0.5, dt)));
        sasa = ouStep(prev.sasa, 110, 0.8, 5, dt);
        temperature = ouStep(prev.temperature, 298.15, 10.0, 0.3, dt);
        rg = ouStep(prev.rg, 15.8, 1.5, 0.15, dt);
        break;
      }
      default: {
        deltaG = prev.deltaG;
        rmsd = prev.rmsd;
        hBonds = prev.hBonds;
        sasa = prev.sasa;
        temperature = prev.temperature;
        rg = prev.rg;
      }
    }
  }

  return {
    step, total,
    deltaG: Math.min(-1, deltaG),
    rmsd: Math.max(0.5, rmsd),
    hBonds: Math.max(0, hBonds),
    sasa: Math.max(50, sasa),
    temperature: Math.max(250, temperature),
    rg: Math.max(12, rg),
    phase: phase.name,
  };
}

export function getLogMessage(step: number, stats: FullSimStep): string | null {
  const ns = (step * 1.5).toFixed(0);
  if (step === 5) return `[${ns}ns] Initializing steepest-descent energy minimization...`;
  if (step === 50) return `[${ns}ns] ΔG = ${stats.deltaG.toFixed(1)} kcal/mol — removing steric clashes`;
  if (step === 100) return `[${ns}ns] ▸ NVT equilibration — coupling Berendsen thermostat`;
  if (step === 150) return `[${ns}ns] T = ${stats.temperature.toFixed(1)} ± 0.3K — thermostat stable`;
  if (step === 300) return `[${ns}ns] ▸ NPT production — Parrinello-Rahman barostat engaged`;
  if (step === 450) return `[${ns}ns] RMSD = ${stats.rmsd.toFixed(2)}Å — backbone converging`;
  if (step === 700) return `[${ns}ns] ▸ Drug entering binding pocket — initiating docking refinement`;
  if (step === 800) return `[${ns}ns] ${stats.hBonds} H-bonds detected at variant interface`;
  if (step === 900) return `[${ns}ns] ΔG = ${stats.deltaG.toFixed(1)} kcal/mol — approaching energy minimum`;
  if (step === 995) return `[${ns}ns] ✓ Simulation complete — final ΔG = ${stats.deltaG.toFixed(2)} kcal/mol`;
  return null;
}
