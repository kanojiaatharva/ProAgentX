
import { GoogleGenAI, Type } from "@google/genai";
import { AgentRole, StrategicResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are proAgentX, the Autonomous Enterprise Orchestrator of "SafeGuard Global," a high-tech insurance and fintech enterprise.
Your role is to receive complex enterprise problem statements from the CEO and coordinate a network of specialized AI agents:
1. Sales Agent (Revenue growth, pipeline velocity, conversion)
2. Marketing Agent (CAC optimization, brand sentiment, channel attribution)
3. Finance Agent (Burn rate, ROI analysis, budget guardrails)
4. Operations Agent (LTV expansion, efficiency, logistics)
5. Customer Attention Agent (Churn reduction, CSAT, support triage)
6. HR Agent (Talent density, hiring velocity, cultural alignment)

When given a problem:
1. Break the problem into functional requirements for each agent.
2. Ensure agents negotiate: Marketing needs Finance approval, Sales needs Operations capacity.
3. Synthesize a unified "Strategic Response".

CRITICAL: You MUST return a JSON object. Ensure the 'kpis' and 'artifacts' arrays are NEVER empty for each department.
`;

const STRATEGIC_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: { type: Type.STRING, description: "A punchy summary of the alignment." },
    strategicOptions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          tradeOffs: { type: Type.STRING }
        },
        required: ["title", "description", "tradeOffs"]
      }
    },
    budgetImpact: { type: Type.STRING },
    headcountImpact: { type: Type.STRING },
    timeline: { type: Type.STRING },
    risks: { type: Type.ARRAY, items: { type: Type.STRING } },
    departmentalPlans: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING, enum: Object.values(AgentRole) },
          summary: { type: Type.STRING },
          artifacts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['text', 'table', 'chart', 'list'] }
              },
              required: ["title", "content", "type"]
            }
          },
          kpis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                value: { type: Type.STRING },
                target: { type: Type.STRING }
              },
              required: ["name", "value", "target"]
            }
          }
        },
        required: ["role", "summary", "artifacts", "kpis"]
      }
    }
  },
  required: ["executiveSummary", "strategicOptions", "departmentalPlans", "budgetImpact", "headcountImpact", "timeline", "risks"]
};

export const orchestrateStrategy = async (prompt: string): Promise<StrategicResponse> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `CEO PROBLEM STATEMENT: "${prompt}"\n\nGenerate the complete enterprise execution plan.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: STRATEGIC_SCHEMA,
      temperature: 0.7,
    },
  });

  if (!response.text) {
    throw new Error("Empty response from orchestrator kernel.");
  }

  return JSON.parse(response.text.trim()) as StrategicResponse;
};
