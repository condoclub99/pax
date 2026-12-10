// pax-voice: reads Pax stories aloud with OpenAI's gpt-4o-mini-tts.
// Each story is voiced once per voice, saved in the AUDIO key-value store, then served to everyone.
// Needs: a KV binding named AUDIO, and a secret named OPENAI_API_KEY.
// GET /tts?ed=20261210-am&n=3&v=marin   (n = story number; 0 = the evening Reflection)
// GET /health                            (setup check)

const RAW = "https://raw.githubusercontent.com/condoclub99/pax/main/data/";
const VOICES = { marin: true, cedar: true };
const STYLE =
  "Read as a calm, measured news anchor: unhurried, warm and serious. " +
  "Leave a clear pause between paragraphs. Never dramatize.";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS" };
const MAX_CHUNK = 3500;

const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const audio = (buf, state) =>
  new Response(buf, {
    headers: { ...CORS, "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=31536000, immutable", "X-Pax-Cache": state },
  });

function chunks(paras) {
  const out = [];
  let cur = "";
  for (const p of paras) {
    if (cur && (cur + "\n\n" + p).length > MAX_CHUNK) { out.push(cur); cur = p; }
    else cur = cur ? cur + "\n\n" + p : p;
  }
  if (cur) out.push(cur);
  return out;
}

async function speak(env, text, voice) {
  const r = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { Authorization: "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "gpt-4o-mini-tts", voice, input: text, instructions: STYLE, response_format: "mp3" }),
  });
  if (!r.ok) throw new Error("openai " + r.status + " " + (await r.text()).slice(0, 200));
  return new Uint8Array(await r.arrayBuffer());
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    const u = new URL(req.url);
    if (u.pathname === "/health") return json({ ok: true, key: !!env.OPENAI_API_KEY, store: !!env.AUDIO });
    if (u.pathname !== "/tts") return json({ error: "not found" }, 404);

    const ed = u.searchParams.get("ed") || "";
    const n = parseInt(u.searchParams.get("n") || "", 10);
    const v = u.searchParams.get("v") || "marin";
    if (!/^\d{8}-(am|pm|ev)$/.test(ed) || !(n >= 0 && n <= 20) || !VOICES[v]) return json({ error: "bad request" }, 400);
    if (!env.AUDIO || !env.OPENAI_API_KEY) return json({ error: "not set up" }, 503);

    const key = `v1:${ed}:${n}:${v}`;
    const hit = await env.AUDIO.get(key, "arrayBuffer");
    if (hit) return audio(hit, "HIT");

    // Only stories that Pax actually published can be voiced: the text comes from the archive, never the request.
    const month = ed.slice(0, 4) + "-" + ed.slice(4, 6);
    const res = await fetch(RAW + "archive/" + month + ".json", { cf: { cacheTtl: 300 } });
    if (!res.ok) return json({ error: "archive unavailable" }, 502);
    const arc = await res.json();
    const eds = Array.isArray(arc) ? arc : arc.editions || [];
    const e = eds.find((x) => x.id === ed);
    const item = e && (n === 0 ? e.reflection : (e.stories || [])[n - 1]);
    if (!item) return json({ error: "no such story" }, 404);

    const paras = [item.h, item.d, ...(item.b || []).map((p) => String(p).replace(/^## /, ""))];
    if (n === 0 && item.q) paras.push("To sit with. " + item.q);
    if (n > 0 && item.w) paras.push("Why it matters. " + item.w);
    if (n > 0 && item.x) paras.push("What to watch. " + item.x);

    try {
      const parts = [];
      for (const c of chunks(paras.filter(Boolean))) parts.push(await speak(env, c, v));
      const total = parts.reduce((a, p) => a + p.length, 0);
      const buf = new Uint8Array(total);
      let o = 0;
      for (const p of parts) { buf.set(p, o); o += p.length; }
      await env.AUDIO.put(key, buf);
      return audio(buf, "MISS");
    } catch (err) {
      return json({ error: "voice failed", detail: String(err.message || err) }, 502);
    }
  },
};
