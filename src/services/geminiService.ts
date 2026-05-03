import { fastResolveMutation } from './groqService';
import { getGroq } from './groqService';

export { fastResolveMutation as resolveMutation };

export async function sendToMorphie(message: string, context: any) {
  const groq = getGroq();
  if (!groq) return "Groq API key not found. Please add it to your secrets.";

  const prompt = `
    You are Morphie, the AI clinical guide. 
    A nerdy, enthusiastic bioinformatics bunny helping a doctor.
    
    Context:
    - Page: ${context.page}
    - Mutation: ${context.mutation?.code || 'None'}
    - Drug: ${context.drug?.name || 'None'}
    - Patient Profile: Age ${context.profile?.age}, ${context.profile?.gender}, ${context.profile?.isPregnant ? 'Pregnant' : 'Not Pregnant'}, Comorbidities: ${context.profile?.comorbidities?.join(', ') || 'None'}

    Rules:
    - Scientific but accessible.
    - Emoji at start.
    - Fun science pun at end.
    - Max 2 sentences.

    User: ${message}
  `;

  const chatCompletion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "llama3-70b-8192",
  });

  return chatCompletion.choices[0]?.message?.content || "I'm a bit lost in the double helix! Try again? 🐰";
}

export async function getAIDrugSuggestions(mutation: any, profile: any) {
  const groq = getGroq();
  if (!groq) return [];

  const prompt = `
    You are a clinical pharmacologist. Suggest 3 drugs for: ${mutation.gene.symbol} ${mutation.code}.
    
    Patient Profile:
    - Age: ${profile.age}
    - Gender: ${profile.gender}
    - Pregnancy Status: ${profile.isPregnant ? 'Pregnant' : 'Not Pregnant'}
    - Comorbidities: ${profile.comorbidities.join(', ') || 'None'}

    Rules:
    - If pregnant, EXCLUDE known teratogens and suggest safer alternatives.
    - If elderly or pediatric, prioritize drugs with favorable pharmacokinetic profiles for their age.
    - If comorbidities like Liver/Kidney disease exist, flag drugs with problematic clearance pathways.

    Return a JSON array of objects with fields: name, mechanism, bindingAffinity, clinicalEvidenceLevel.
  `;

  const chatCompletion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "llama3-70b-8192",
    response_format: { type: "json_object" }
  });

  const content = chatCompletion.choices[0]?.message?.content;
  const parsed = content ? JSON.parse(content) : { drugs: [] };
  return parsed.drugs || parsed.candidates || Object.values(parsed)[0] || [];
}
