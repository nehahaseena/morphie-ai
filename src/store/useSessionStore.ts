import { create } from 'zustand';
import { MutationResult, DrugCandidate, SimulationStep, ChatMessage, Theme, PatientProfile } from '../types';

interface SessionState {
  mutation: MutationResult | null;
  parsedCodes: string[];
  drugCandidates: DrugCandidate[];
  selectedDrug: DrugCandidate | null;
  matchThreshold: number;
  simulation: SimulationStep | null;
  simulationHistory: SimulationStep[];
  aiSuggestions: any[];
  chatHistory: ChatMessage[];
  currentPage: string;
  theme: Theme;
  patientProfile: PatientProfile;
  
  // Actions
  setMutation: (m: MutationResult | null) => void;
  setParsedCodes: (codes: string[]) => void;
  setDrugCandidates: (candidates: DrugCandidate[]) => void;
  setSelectedDrug: (d: DrugCandidate | null) => void;
  setMatchThreshold: (t: number) => void;
  setSimulation: (s: SimulationStep | null) => void;
  setSimulationHistory: (h: SimulationStep[]) => void;
  setAiSuggestions: (s: any[]) => void;
  addChatMessage: (msg: ChatMessage) => void;
  setCurrentPage: (page: string) => void;
  setTheme: (theme: Theme) => void;
  setPatientProfile: (profile: Partial<PatientProfile>) => void;
  resetSession: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  mutation: null,
  parsedCodes: [],
  drugCandidates: [],
  selectedDrug: null,
  matchThreshold: 0.70,
  simulation: null,
  simulationHistory: [],
  aiSuggestions: [],
  chatHistory: [],
  currentPage: 'home',
  theme: 'balanced',
  patientProfile: {
    age: 45,
    gender: 'Other',
    isPregnant: false,
    comorbidities: []
  },

  setMutation: (m) => set({ mutation: m }),
  setParsedCodes: (codes) => set({ parsedCodes: codes }),
  setDrugCandidates: (candidates) => set({ drugCandidates: candidates }),
  setSelectedDrug: (d) => set({ selectedDrug: d }),
  setMatchThreshold: (t) => set({ matchThreshold: t }),
  setSimulation: (s) => set({ simulation: s }),
  setSimulationHistory: (h) => set({ simulationHistory: h }),
  setAiSuggestions: (s) => set({ aiSuggestions: s }),
  addChatMessage: (msg) => set((state) => ({ chatHistory: [...state.chatHistory, msg] })),
  setCurrentPage: (page) => set({ currentPage: page }),
  setTheme: (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('mm-theme', theme);
    set({ theme });
  },
  setPatientProfile: (profile) => set((state) => ({ 
    patientProfile: { ...state.patientProfile, ...profile } 
  })),
  resetSession: () => set({
    mutation: null,
    parsedCodes: [],
    drugCandidates: [],
    selectedDrug: null,
    simulation: null,
    simulationHistory: [],
    aiSuggestions: [],
    chatHistory: [],
    currentPage: 'home'
  }),
}));
