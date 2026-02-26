import OpenAI from "openai";
import { Candidate } from "./types";
import { readFileSync, writeFileSync, existsSync } from "fs";
import path from "path";

const CACHE_PATH = path.join(process.cwd(), "embeddings-cache.json");
const MODEL = "text-embedding-3-small";

let cachedEmbeddings: number[][] | null = null;

function candidateToText(c: Candidate): string {
  const roles = c.work_experiences?.map((w) => w.roleName).join(", ") || "No experience";
  const companies = c.work_experiences?.map((w) => w.company).join(", ") || "";
  const skills = c.skills?.join(", ") || "No skills listed";
  const degrees = c.education?.degrees
    ?.map((d) => `${d.degree} in ${d.subject} from ${d.originalSchool} (${d.gpa})`)
    .join("; ") || "No education listed";
  const location = c.location || "Unknown location";
  const expCount = c.work_experiences?.length || 0;

  return [
    `Roles: ${roles}`,
    `Companies: ${companies}`,
    `Skills: ${skills}`,
    `Education: ${degrees}`,
    `Location: ${location}`,
    `Experience: ${expCount} positions`,
    c.work_availability?.includes("full-time") ? "Available full-time" : "Part-time only",
  ].join(". ");
}

export async function generateEmbeddings(candidates: Candidate[]): Promise<number[][]> {
  if (cachedEmbeddings) return cachedEmbeddings;

  if (existsSync(CACHE_PATH)) {
    try {
      const data = JSON.parse(readFileSync(CACHE_PATH, "utf-8"));
      if (data.length === candidates.length) {
        cachedEmbeddings = data;
        return data;
      }
    } catch {
      // regenerate
    }
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const texts = candidates.map(candidateToText);

  const BATCH_SIZE = 500;
  const allEmbeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const response = await openai.embeddings.create({
      model: MODEL,
      input: batch,
    });
    for (const item of response.data) {
      allEmbeddings.push(item.embedding);
    }
  }

  try {
    writeFileSync(CACHE_PATH, JSON.stringify(allEmbeddings));
  } catch {
    // cache write failed, non-critical
  }

  cachedEmbeddings = allEmbeddings;
  return allEmbeddings;
}

export async function embedQuery(query: string): Promise<number[]> {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await openai.embeddings.create({
    model: MODEL,
    input: query,
  });
  return response.data[0].embedding;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}
