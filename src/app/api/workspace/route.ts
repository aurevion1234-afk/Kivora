import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const accessCookie = "kivora_access_token";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Task = { id: string; title: string; category: string; priority: "High" | "Medium" | "Low"; due: string; done: boolean };
type Note = { id: string; content: string };

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

async function supabase(request: NextRequest, path: string, method = "GET", body?: unknown) {
  const token = request.cookies.get(accessCookie)?.value;
  if (!supabaseUrl || !anonKey) throw new Error("CONFIG");
  if (!token) throw new Error("UNAUTHENTICATED");
  return fetch(supabaseUrl + "/rest/v1/" + path, {
    method,
    headers: {
      apikey: anonKey,
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      Prefer: method === "POST" ? "resolution=merge-duplicates,return=minimal" : "return=minimal"
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    cache: "no-store"
  });
}

async function verifiedOwner(request: NextRequest): Promise<string | null> {
  const token = request.cookies.get(accessCookie)?.value;
  if (!token || !supabaseUrl || !anonKey) return null;
  const response = await fetch(supabaseUrl + "/auth/v1/user", {
    headers: { apikey: anonKey, Authorization: "Bearer " + token }, cache: "no-store"
  });
  if (!response.ok) return null;
  const user = await response.json() as { id?: string };
  return user.id && UUID.test(user.id) ? user.id : null;
}

function safeTasks(value: unknown): Task[] | null {
  if (!Array.isArray(value) || value.length > 500) return null;
  const result: Task[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const t = item as Record<string, unknown>;
    if (typeof t.id !== "string" || !UUID.test(t.id) || seen.has(t.id) || typeof t.title !== "string" || !t.title.trim() || t.title.length > 100) return null;
    if (typeof t.category !== "string" || t.category.length > 40 || !["High", "Medium", "Low"].includes(String(t.priority)) || typeof t.due !== "string" || t.due.length > 40 || typeof t.done !== "boolean") return null;
    seen.add(t.id);
    result.push({ id: t.id, title: t.title.trim(), category: t.category, priority: t.priority as Task["priority"], due: t.due, done: t.done });
  }
  return result;
}

function safeNotes(value: unknown): Note[] | null {
  if (!Array.isArray(value) || value.length > 500) return null;
  const result: Note[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const n = item as Record<string, unknown>;
    if (typeof n.id !== "string" || !UUID.test(n.id) || seen.has(n.id) || typeof n.content !== "string" || !n.content.trim() || n.content.length > 1200) return null;
    seen.add(n.id);
    result.push({ id: n.id, content: n.content.trim() });
  }
  return result;
}

export async function GET(request: NextRequest) {
  try {
    const [tasksRes, notesRes] = await Promise.all([
      supabase(request, "kivora_tasks?select=id,title,category,priority,due,done&order=created_at.asc"),
      supabase(request, "kivora_notes?select=id,content,created_at&order=created_at.desc")
    ]);
    if (tasksRes.status === 401 || notesRes.status === 401) return error("Your session expired. Sign in again to sync your workspace.", 401);
    if (!tasksRes.ok || !notesRes.ok) return error("Unable to load your cloud workspace. Check the database permissions and migration.", 502);
    const [tasks, notes] = await Promise.all([tasksRes.json(), notesRes.json()]);
    return NextResponse.json({ tasks, notes });
  } catch (e) {
    if (e instanceof Error && e.message === "CONFIG") return error("Supabase is not configured.", 503);
    if (e instanceof Error && e.message === "UNAUTHENTICATED") return error("Sign in to access cloud sync.", 401);
    return error("Cloud workspace is temporarily unavailable.", 502);
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && !new Set(["https://localhost", "http://localhost", "capacitor://localhost", "https://kivora-kavyas-projects-0c497e61.vercel.app"]).has(origin)) return error("Cross-origin workspace updates are not allowed.", 403);
  if (request.headers.get("sec-fetch-site") === "cross-site") return error("Cross-origin workspace updates are not allowed.", 403);
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || !["tasks", "notes"].includes(String(body.kind))) return error("A valid workspace payload is required.", 400);
  const kind = body.kind as "tasks" | "notes";
  const rows = kind === "tasks" ? safeTasks(body.items) : safeNotes(body.items);
  if (!rows) return error("The workspace data is invalid or exceeds its limits.", 400);
  const table = kind === "tasks" ? "kivora_tasks" : "kivora_notes";
  try {
    const ownerId = await verifiedOwner(request);
    if (!ownerId) return error("Your session expired. Sign in again to sync your workspace.", 401);
    const ownedRows = rows.map(row => ({ ...row, user_id: ownerId }));
    if (ownedRows.length) {
      const saved = await supabase(request, table + "?on_conflict=id", "POST", ownedRows);
      if (!saved.ok) return error("Unable to save your cloud workspace.", saved.status === 401 ? 401 : 502);
    }
    const ids = rows.map(row => row.id);
    const filter = ids.length ? "&id=not.in.(" + ids.join(",") + ")" : "";
    const removed = await supabase(request, table + "?user_id=eq." + ownerId + filter, "DELETE");
    if (!removed.ok) return error("Your workspace was saved, but deleted items could not be synchronized.", removed.status === 401 ? 401 : 502);
    return NextResponse.json({ ok: true, count: rows.length });
  } catch (e) {
    if (e instanceof Error && e.message === "CONFIG") return error("Supabase is not configured.", 503);
    if (e instanceof Error && e.message === "UNAUTHENTICATED") return error("Sign in to access cloud sync.", 401);
    return error("Cloud workspace is temporarily unavailable.", 502);
  }
}
