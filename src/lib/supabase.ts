import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(
  supabaseUrl,
  supabaseSecretKey
);

export async function deleteBySource(source: string): Promise<void> {
  const { error } = await supabase
    .from("documents")
    .delete()
    .contains("metadata", { source });

  if (error) throw new Error(error.message);
}

export async function insertDocuments(
  rows: { content: string; metadata: object; embedding: number[] }[],
): Promise<void> {
  const { error } = await supabase.from("documents").insert(rows);
  if (error) throw new Error(error.message);
}

export async function matchDocuments(queryEmbedding: number[], matchCount = 3) {
  const { data, error } = await supabase.rpc("match_documents", {
    query_embedding: queryEmbedding, // 1536 float array from geminiAI
    match_count: matchCount,
  });
  if (error) throw new Error(error.message);
  return data ?? [];
}
