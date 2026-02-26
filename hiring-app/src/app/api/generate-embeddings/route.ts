import { NextResponse } from "next/server";
import { getAllCandidates } from "@/lib/data";
import { generateEmbeddings } from "@/lib/embeddings";

export async function POST() {
  try {
    const candidates = getAllCandidates();
    await generateEmbeddings(candidates);
    return NextResponse.json({ success: true, count: candidates.length });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to generate embeddings";
    console.error("Embedding generation error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
