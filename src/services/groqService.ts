import Groq from "groq-sdk";

let groqClient: Groq | null = null;

export function getGroq() {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) return null;
    groqClient = new Groq({ apiKey, dangerouslyAllowBrowser: true });
  }
  return groqClient;
}

export async function fastResolveMutation(code: string) {
  const groq = getGroq();
  if (!groq) return null;

  const chatCompletion = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: "You are a bioinformatics engine. You MUST respond with a FLAT JSON object representing the mutation. DO NOT wrap it in a root property like 'mutation' or 'result'."
      },
      {
        role: "user",
        content: `Resolve this mutation code into a structured JSON object: ${code}. 
        The object MUST have exactly these fields:
        {
          "code": "${code}",
          "gene": {
            "id": "Ensemb ID",
            "symbol": "Gene Symbol",
            "name": "Full Name",
            "description": "Short bio",
            "uniprot_id": "ID",
            "pdb_id": "PDB ID (e.g., 2K0N)",
            "chromosome": "ChrX"
          },
          "amScore": 0.85,
          "pos": 123,
          "ref_aa": "A",
          "alt_aa": "V",
          "status": "pathogenic"
        }`
      }
    ],
    model: "llama3-70b-8192",
    response_format: { type: "json_object" }
  });

  const content = chatCompletion.choices[0]?.message?.content;
  if (!content) return null;
  
  try {
    const parsed = JSON.parse(content);
    // Handle potential wrapping if LLM ignores system prompt
    if (parsed.mutation) return parsed.mutation;
    if (parsed.result) return parsed.result;
    return parsed;
  } catch (e) {
    return null;
  }
}

export async function genomicChat(message: string) {
  const groq = getGroq();
  if (!groq) return null;

  const chatCompletion = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: "You are a senior genomic scientist. Provide brief, clinical insights. If the user asks about a gene or mutation, always provide 2-3 specific mutation codes they can search for in standard format (e.g., BRAF V600E). Respond in JSON format with 'answer' and 'suggestions' (array of strings) fields."
      },
      {
        role: "user",
        content: message
      }
    ],
    model: "llama3-70b-8192",
    response_format: { type: "json_object" }
  });

  const content = chatCompletion.choices[0]?.message?.content;
  return content ? JSON.parse(content) : null;
}

