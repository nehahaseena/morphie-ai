import { useState } from 'react';
import { useSessionStore } from './store/useSessionStore';
import { Hero } from './components/home/Hero';
import { FeatureGrid } from './components/home/FeatureGrid';
import { MorphieChat } from './components/morphie/MorphieChat';
import { ThemeSwitcher } from './components/theme/ThemeSwitcher';
import { SearchPage } from './views/SearchPage';
import { ComparisonPage } from './views/ComparisonPage';
import { DrugSelectionPage } from './views/DrugSelectionPage';
import { SimulationPage } from './views/SimulationPage';
import { SideEffectsPage } from './views/SideEffectsPage';
import { AISuggestionPage } from './views/AISuggestionPage';
import { ReportPage } from './views/ReportPage';
import { PatientProfilePanel } from './components/patient/PatientProfilePanel';
import { AlertCircle, LogOut, User } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const currentPage = useSessionStore((state) => state.currentPage);
  const resetSession = useSessionStore((state) => state.resetSession);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const patientProfile = useSessionStore((state) => state.patientProfile);

  // Simple Router
  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <main className="min-h-screen">
            <Hero />
            <FeatureGrid />
            <div className="py-12 md:py-24 px-4 md:px-8 text-center bg-[var(--bg-secondary)]">
              <div className="max-w-4xl mx-auto p-6 md:p-12 rounded-[1.5rem] md:rounded-[2rem] border border-[var(--border)] bg-[var(--card-bg)] shadow-md">
                <AlertCircle className="mx-auto text-red-700/60 mb-6" size={40} />
                <h2 className="text-xl md:text-2xl font-bold text-[var(--text-primary)] mb-4 uppercase tracking-tight">Medical Disclaimer & Usage Agreement</h2>
                <p className="text-[var(--text-muted)] leading-relaxed mb-6 md:mb-8 text-xs md:text-sm text-left md:text-center">
                  Morphie is a research and decision-support tool intended exclusively for use by qualified medical professionals and bioinformatics researchers. All drug recommendations are AI-generated and must be independently validated by a licensed clinician before any therapeutic application. Pathogenicity scores are computational predictions and do not constitute a clinical diagnosis. This software is not FDA-cleared as a medical device.
                </p>
                <div className="h-px bg-[var(--border)] mb-6 md:mb-8" />
                <p className="text-[9px] md:text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-mono">
                  © 2026 Morphie • For Research Use Only • Clinical Grade Assessment
                </p>
              </div>
            </div>
          </main>
        );
      case 'search':
        return <SearchPage />;
      case 'compare':
        return <ComparisonPage />;
      case 'drug-selection':
        return <DrugSelectionPage />;
      case 'simulate':
        return <SimulationPage />;
      case 'side-effects':
        return <SideEffectsPage />;
      case 'ai-suggest':
        return <AISuggestionPage />;
      case 'report':
        return <ReportPage />;
      default:
        return <div>404</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] transition-colors duration-500 overflow-x-hidden">
      <nav className="fixed top-0 w-full z-40 p-4 md:p-6 flex justify-between items-center pointer-events-none">
        <div 
          className="flex items-center gap-3 pointer-events-auto cursor-pointer"
          onClick={() => useSessionStore.getState().setCurrentPage('home')}
        >
          <img src="/logo.png" alt="Morphie Logo" className="w-10 h-10 rounded-xl shadow-lg object-contain bg-[var(--card-bg)]" />
          <span className="font-bold text-2xl tracking-tight text-[var(--text-primary)] hidden md:block">Morphie</span>
        </div>

        <div className="flex items-center gap-4 pointer-events-auto">
          <button 
            onClick={() => setIsProfileOpen(true)}
            className={cn(
              "p-2.5 rounded-full border flex items-center gap-2 transition-all shadow-sm",
              (patientProfile.isPregnant || patientProfile.comorbidities.length > 0)
                ? "bg-indigo-500 text-white border-indigo-600 shadow-indigo-500/20"
                : "bg-[var(--bg-secondary)] border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--accent)]/10"
            )}
            title="Patient Context"
          >
            <User size={20} />
            {(patientProfile.isPregnant || patientProfile.comorbidities.length > 0) && (
              <span className="hidden md:block text-[10px] font-bold uppercase tracking-widest">Active Context</span>
            )}
          </button>
          <ThemeSwitcher />
          {currentPage !== 'home' && (
            <button 
              onClick={() => resetSession()}
              className="p-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] hover:bg-red-500/10 hover:text-red-600 transition-all shadow-sm"
              title="Reset Session"
            >
              <LogOut size={20} />
            </button>
          )}
        </div>
      </nav>

      {renderPage()}
      
      <PatientProfilePanel isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
      <MorphieChat />
    </div>
  );
}
