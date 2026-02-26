import { NextResponse } from "next/server";
import OpenAI from "openai";
import { getAllCandidates } from "@/lib/data";
import { generateEmbeddings, embedQuery, cosineSimilarity } from "@/lib/embeddings";
import { parseSalary } from "@/lib/scoring";

async function autocorrect(query: string): Promise<string> {
  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const res = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 60,
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "Fix any spelling or grammar errors in the user's search query. Return ONLY the corrected query, nothing else. If the query is already correct, return it unchanged.",
        },
        { role: "user", content: query },
      ],
    });
    return res.choices[0]?.message?.content?.trim() || query;
  } catch {
    return query;
  }
}

function computeKeywordBoost(candidate: {
  skills?: string[];
  work_experiences?: { roleName: string; company: string }[];
  education?: { degrees?: { subject: string; originalSchool: string; degree: string }[] };
  location?: string;
}, queryLower: string, queryTokens: string[]): number {
  let boost = 0;

  const safe = (v: string | undefined | null) => (v || "").toLowerCase();

  const skillsLower = (candidate.skills || []).map(safe);
  const rolesLower = (candidate.work_experiences || []).map((w) => safe(w.roleName));
  const companiesLower = (candidate.work_experiences || []).map((w) => safe(w.company));
  const subjectsLower = (candidate.education?.degrees || []).map((d) => safe(d.subject));
  const schoolsLower = (candidate.education?.degrees || []).map((d) => safe(d.originalSchool));
  const locationLower = safe(candidate.location);

  const allText = [...skillsLower, ...rolesLower, ...companiesLower, ...subjectsLower, ...schoolsLower, locationLower];

  for (const token of queryTokens) {
    if (token.length < 2) continue;

    // Exact skill match is the strongest signal
    if (skillsLower.some((s) => s === token || s.includes(token))) {
      boost += 0.35;
    }

    // Role title match
    if (rolesLower.some((r) => r.includes(token))) {
      boost += 0.25;
    }

    // Education subject or school match
    if (subjectsLower.some((s) => s.includes(token)) || schoolsLower.some((s) => s.includes(token))) {
      boost += 0.2;
    }

    // Location match
    if (locationLower.includes(token)) {
      boost += 0.15;
    }

    // Company match
    if (companiesLower.some((c) => c.includes(token))) {
      boost += 0.1;
    }
  }

  // Also check multi-word phrases from the query against the full text
  if (queryLower.length > 3 && allText.some((t) => t.includes(queryLower))) {
    boost += 0.3;
  }

  return Math.min(boost, 1.0);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { query, filters } = body;

    if (!query || query.trim().length === 0) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const candidates = getAllCandidates();

    // Autocorrect + embed in parallel for speed
    const [embeddings, correctedQuery] = await Promise.all([
      generateEmbeddings(candidates),
      autocorrect(query),
    ]);

    const queryEmbedding = await embedQuery(correctedQuery);

    const queryLower = correctedQuery.toLowerCase().trim();
    const stopWords = new Set(["a", "an", "the", "from", "with", "and", "or", "in", "at", "for", "who", "has", "is", "are", "can", "top", "good", "best", "experienced"]);
    const queryTokens = queryLower.split(/\s+/).filter((t: string) => t.length >= 2 && !stopWords.has(t));

    let results = candidates.map((c, i) => {
      const vecSim = cosineSimilarity(queryEmbedding, embeddings[i]);
      const kwBoost = computeKeywordBoost(c, queryLower, queryTokens);
      return {
        ...c,
        similarity: vecSim,
        keywordBoost: kwBoost,
      };
    });

    // Apply filters
    if (filters) {
      results = results.filter((c) => {
        const salary = parseSalary(c.annual_salary_expectation?.["full-time"] || "");

        if (filters.salaryMin && salary && salary < filters.salaryMin) return false;
        if (filters.salaryMax && salary && salary > filters.salaryMax) return false;

        if (filters.availability?.length > 0) {
          if (!filters.availability.some((a: string) => c.work_availability?.includes(a)))
            return false;
        }
        if (filters.locations?.length > 0) {
          if (!filters.locations.some((l: string) =>
            c.location?.toLowerCase().includes(l.toLowerCase())
          )) return false;
        }
        if (filters.skills?.length > 0) {
          if (!filters.skills.some((s: string) => c.skills?.includes(s))) return false;
        }
        if (filters.education?.length > 0) {
          if (!filters.education.includes(c.education?.highest_level)) return false;
        }
        if (filters.minExperience && c.work_experiences?.length < filters.minExperience)
          return false;

        return true;
      });
    }

    // Hybrid ranking: vector similarity + keyword boost + algorithmic score
    const maxScore = Math.max(...results.map((r) => r.score), 1);
    const ranked = results.map((r) => ({
      ...r,
      _rank: r.similarity * 0.35 + r.keywordBoost * 0.45 + (r.score / maxScore) * 0.20,
    }));
    ranked.sort((a, b) => b._rank - a._rank);

    // Use the top result's rank to set a relevance floor — only count candidates
    // within a reasonable distance of the best match
    const topRank = ranked[0]?._rank ?? 0;
    const threshold = topRank * 0.55;
    const relevant = ranked.filter((r) => r._rank >= threshold);

    return NextResponse.json({
      candidates: relevant.slice(0, 50),
      total: relevant.length,
      embeddingsReady: true,
      correctedQuery: correctedQuery !== query ? correctedQuery : null,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Search failed";
    console.error("Search error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
