import { sql, init, json, TOPIC_RE, teacherOk } from "./_db.js";

const SITE_TOPIC = "alaroos-site-config-q7m2";

/** GET /api/events?topics=a,b&since=123  → newest events after id (event log used for sync) */
export async function GET(req: Request) {
  await init();
  const u = new URL(req.url);
  const topics = (u.searchParams.get("topics") || "").split(",").filter((t) => TOPIC_RE.test(t)).slice(0, 10);
  const since = Math.max(0, Number(u.searchParams.get("since") || 0) || 0);
  if (!topics.length) return json({ events: [], now: Date.now() });
  const rows = await sql`
    SELECT id, topic, body, (extract(epoch from created_at) * 1000)::bigint AS t
    FROM events WHERE topic = ANY(${topics}) AND id > ${since}
    ORDER BY id ASC LIMIT 3000`;
  return json({ events: rows.map((r) => ({ id: Number(r.id), topic: r.topic, t: Number(r.t), body: r.body })), now: Date.now() });
}

/** POST /api/events {topic, body, rk?}  — rk = "replace key": keeps only the latest event for that key */
export async function POST(req: Request) {
  await init();
  let p: { topic?: string; body?: unknown; rk?: string };
  try { p = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  if (!p.topic || !TOPIC_RE.test(p.topic) || !p.body || typeof p.body !== "object") return json({ error: "bad request" }, 400);
  if (p.topic === SITE_TOPIC && !teacherOk(req)) return json({ error: "unauthorized" }, 401); // only the teacher changes site settings
  const body = JSON.stringify(p.body);
  if (body.length > 200_000) return json({ error: "too large" }, 413);
  const rk = typeof p.rk === "string" && p.rk.length <= 120 ? p.rk : null;
  const rows = rk
    ? await sql`INSERT INTO events (topic, rk, body) VALUES (${p.topic}, ${rk}, ${body}::jsonb)
        ON CONFLICT (topic, rk) WHERE rk IS NOT NULL
        DO UPDATE SET body = EXCLUDED.body, id = nextval('events_id_seq'), created_at = now()
        RETURNING id, (extract(epoch from created_at) * 1000)::bigint AS t`
    : await sql`INSERT INTO events (topic, body) VALUES (${p.topic}, ${body}::jsonb)
        RETURNING id, (extract(epoch from created_at) * 1000)::bigint AS t`;
  // light housekeeping: race channels are only needed for a few days
  if (Math.random() < 0.02) await sql`DELETE FROM events WHERE topic LIKE '%-race-%' AND created_at < now() - interval '3 days'`;
  return json({ id: Number(rows[0].id), t: Number(rows[0].t) });
}

/** DELETE /api/events?ns=<lesson sync namespace>&audioPrefix=<prefix>  (teacher only)
 *  Erases all saved data of one lesson: progress, roster, competitions, race logs, and its uploaded sounds. */
export async function DELETE(req: Request) {
  if (!teacherOk(req)) return json({ error: "unauthorized" }, 401);
  await init();
  const u = new URL(req.url);
  const ns = u.searchParams.get("ns") || "";
  if (!/^[a-z0-9-]{8,60}$/.test(ns)) return json({ error: "bad request" }, 400);
  const ev = await sql`DELETE FROM events WHERE topic LIKE ${ns + "-%"} RETURNING id`;
  const ap = u.searchParams.get("audioPrefix");
  let audio = 0;
  if (ap !== null) {
    const rows = ap
      ? await sql`DELETE FROM audio WHERE key LIKE ${ap.replace(/[%_]/g, "") + "%"} RETURNING key`
      : await sql`DELETE FROM audio WHERE key !~ '^[a-z]+:' RETURNING key`;
    audio = rows.length;
  }
  return json({ ok: true, events: ev.length, audio });
}
