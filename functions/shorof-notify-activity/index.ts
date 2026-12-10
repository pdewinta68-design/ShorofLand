import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const env = (key: string) => Deno.env.get(key) || "";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const jakartaToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

async function sendEmail(to: string, subject: string, html: string) {
  const key = env("RESEND_API_KEY"), from = env("MAIL_FROM");
  if (!key || !from || !to) return { sent: false, reason: "email_provider_not_configured" };
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });
  if (!response.ok) return { sent: false, reason: `resend_${response.status}`, detail: await response.text() };
  return { sent: true };
}

async function sendPush(admin: any, studentId: string, payload: Record<string, unknown>) {
  const publicKey = env("VAPID_PUBLIC_KEY"), privateKey = env("VAPID_PRIVATE_KEY"), subject = env("VAPID_SUBJECT");
  if (!publicKey || !privateKey || !subject) return { sent: 0, reason: "web_push_not_configured" };
  const { data: subscriptions, error } = await admin.from("shorof_push_subscriptions").select("id,endpoint,p256dh,auth").eq("student_id", studentId);
  if (error || !subscriptions?.length) return { sent: 0, reason: error?.message || "no_push_subscription" };
  webpush.setVapidDetails(subject, publicKey, privateKey);
  let sent = 0;
  for (const sub of subscriptions) {
    try {
      await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify(payload));
      sent++;
    } catch (err) {
      const status = Number((err as { statusCode?: number })?.statusCode || 0);
      if (status === 404 || status === 410) await admin.from("shorof_push_subscriptions").delete().eq("id", sub.id);
    }
  }
  return { sent };
}

async function alreadySent(admin: any, recipientId: string, eventType: string, channel: string, date: string) {
  const { data, error } = await admin.from("shorof_notification_log").select("id").eq("recipient_id", recipientId).eq("event_type", eventType).eq("channel", channel).eq("activity_date", date).maybeSingle();
  if (error) throw error;
  return !!data;
}
async function logSent(admin: any, recipientId: string, eventType: string, channel: string, date: string) {
  const { error } = await admin.from("shorof_notification_log").insert({ recipient_id: recipientId, event_type: eventType, channel, activity_date: date });
  if (error && error.code !== "23505") throw error;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const supabaseUrl = env("SUPABASE_URL"), serviceKey = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "supabase_server_secrets_missing" }, 500);
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "unauthorized" }, 401);
  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await admin.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "invalid_session" }, 401);
  const userId = authData.user.id;
  const { data: profile, error: profileError } = await admin.from("shorof_profiles").select("id,email,full_name,role").eq("id", userId).single();
  if (profileError || !profile || profile.role !== "siswa") return json({ error: "student_only" }, 403);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ error: "invalid_json" }, 400); }
  if (body.event !== "daily_mission_completed") return json({ error: "unsupported_event" }, 400);
  const today = jakartaToday();
  const { data: prefs } = await admin.from("shorof_notification_preferences").select("email_activity,push_enabled").eq("student_id", userId).maybeSingle();
  const name = profile.full_name || "Sahabat Shorofland";
  const streak = Math.max(1, Number(body.streak) || 1);
  const result: Record<string, unknown> = { email: "disabled", push: "disabled" };

  if (prefs?.email_activity && profile.email && !(await alreadySent(admin, userId, "daily_activity", "email", today))) {
    const email = await sendEmail(profile.email,
      `Hebat, ${name}! Aktivitas belajarmu hari ini tercatat`,
      `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:28px;color:#173f36;background:#fbf7ea;border-radius:18px"><h1 style="color:#17624b">🔥 Misi harian selesai!</h1><p>Assalamu’alaikum, <b>${esc(name)}</b>.</p><p>Kamu sudah menyelesaikan latihan Shorofland hari ini dan menjaga streak selama <b>${streak} hari</b>.</p><p>Teruskan kebiasaan baikmu. Satu langkah kecil setiap hari membuatmu semakin mahir.</p><p><a href="${esc(env("APP_URL") || "https://shorofland.vercel.app")}/?streak=1" style="display:inline-block;background:#17624b;color:white;padding:12px 18px;border-radius:10px;text-decoration:none">Lihat kalender streak</a></p><small>Shorofland · Belajar shorof sambil bermain</small></div>`);
    result.email = email.sent ? "sent" : email.reason;
    if (email.sent) await logSent(admin, userId, "daily_activity", "email", today);
  }
  if (prefs?.push_enabled && !(await alreadySent(admin, userId, "daily_activity", "push", today))) {
    const push = await sendPush(admin, userId, { title: `Hebat, ${name}! 🔥`, body: `Kamu sudah belajar ${streak} hari berturut-turut. Pertahankan api belajarmu!`, url: "/?streak=1", tag: `shorof-daily-${today}` });
    result.push = push.sent ? `sent:${push.sent}` : push.reason;
    if (push.sent) await logSent(admin, userId, "daily_activity", "push", today);
  }
  return json({ ok: true, date: today, result });
});
