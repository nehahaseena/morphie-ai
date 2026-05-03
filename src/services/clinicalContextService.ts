import { PatientProfile, DrugCandidate } from '../types';

export interface ClinicalInsight {
  type: 'warning' | 'info' | 'success';
  title: string;
  message: string;
}

export function getClinicalInsights(profile: PatientProfile, drug: DrugCandidate | null): ClinicalInsight[] {
  const insights: ClinicalInsight[] = [];
  if (!drug) return insights;

  // 1. Pregnancy Check
  if (profile.isPregnant) {
    // Mock logic: some drugs are known teratogens
    const teratogenicDrugs = ['Sotorasib', 'JDQ443'];
    if (teratogenicDrugs.includes(drug.name)) {
      insights.push({
        type: 'warning',
        title: 'Teratogenicity Alert',
        message: `${drug.name} has high teratogenic potential. Consider safer alternatives with shorter half-lives or lower systemic toxicity.`
      });
    }
  }

  // 2. Age-based Toxicity
  if (profile.age > 75) {
    insights.push({
      type: 'warning',
      title: 'Geriatric Risk',
      message: 'Reduced renal clearance in geriatric patients increases the risk of nephrotoxicity. Dose adjustment (e.g., 25% reduction) is recommended.'
    });
  } else if (profile.age < 12) {
    insights.push({
      type: 'warning',
      title: 'Pediatric Risk',
      message: 'Limited clinical data for pediatric application. Monitor cardiotoxicity markers closely.'
    });
  }

  // 3. Comorbidities
  if (profile.comorbidities.includes('Liver Disease')) {
    insights.push({
      type: 'warning',
      title: 'Hepatic Clearance Warning',
      message: `${drug.name} is primarily hepatically metabolized. Liver function tests (LFTs) required before and during treatment.`
    });
  }

  if (profile.comorbidities.includes('Kidney Disease')) {
    insights.push({
      type: 'warning',
      title: 'Renal Clearance Warning',
      message: 'Patient has impaired renal function. Consider drugs with secondary biliary clearance pathways.'
    });
  }

  if (insights.length === 0) {
    insights.push({
      type: 'success',
      title: 'No Contraindications',
      message: 'Patient physiological profile aligns with the standard dosing regimen for this candidate.'
    });
  }

  return insights;
}

export function getToxicityRisk(profile: PatientProfile): number {
  let risk = 0.2; // Base risk

  if (profile.age > 70) risk += 0.3;
  if (profile.age < 15) risk += 0.2;
  if (profile.comorbidities.includes('Liver Disease')) risk += 0.2;
  if (profile.comorbidities.includes('Kidney Disease')) risk += 0.2;
  if (profile.isPregnant) risk += 0.1;

  return Math.min(risk, 0.95);
}
