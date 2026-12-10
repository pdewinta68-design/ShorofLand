import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const env = (key: string) => Deno.env.get(key) || "";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const jakartaToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

async function sendEmail(to: string, subject: string, html: string) {
  const key=env("RESEND_API_KEY"),from=env("MAIL_FROM");
  if(!key||!from||!to)return {sent:false,reason:"email_provider_not_configured"};
  const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({from,to:[to],subject,html})});
  if(!response.ok)return {sent:false,reason:`resend_${response.status}`};
  return {sent:true};
}
async function sentAlready(admin: any, id: string, event: string, channel: string, today: string) {
  const {data,error}=await admin.from("shorof_notification_log").select("id").eq("recipient_id",id).eq("event_type",event).eq("channel",channel).eq("activity_date",today).maybeSingle();
  if(error)throw error;return !!data;
}
async function logSent(admin: any, id: string, event: string, channel: string, today: string) {
  const {error}=await admin.from("shorof_notification_log").insert({recipient_id:id,event_type:event,channel,activity_date:today});
  if(error&&error.code!=="23505")throw error;
}
async function pushTo(admin: any, id: string, payload: Record<string,unknown>) {
  const publicKey=env("VAPID_PUBLIC_KEY"),privateKey=env("VAPID_PRIVATE_KEY"),subject=env("VAPID_SUBJECT");
  if(!publicKey||!privateKey||!subject)return 0;
  const {data:subs,error}=await admin.from("shorof_push_subscriptions").select("id,endpoint,p256dh,auth").eq("student_id",id);
  if(error||!subs?.length)return 0;
  webpush.setVapidDetails(subject,publicKey,privateKey);let sent=0;
  for(const sub of subs){try{await webpush.sendNotification({endpoint:sub.endpoint,keys:{p256dh:sub.p256dh,auth:sub.auth}},JSON.stringify(payload));sent++;}catch(err){const code=Number((err as {statusCode?:number})?.statusCode||0);if(code===404||code===410)await admin.from("shorof_push_subscriptions").delete().eq("id",sub.id);}}
  return sent;
}

Deno.serve(async(req)=>{
  if(req.method!=="POST")return json({error:"method_not_allowed"},405);
  const cronSecret=env("SHOROF_CRON_SECRET");
  const supplied=req.headers.get("x-shorof-cron-secret")||(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!cronSecret||supplied!==cronSecret)return json({error:"unauthorized_cron"},401);
  const url=env("SUPABASE_URL"),serviceKey=env("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!serviceKey)return json({error:"supabase_server_secrets_missing"},500);
  const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const today=jakartaToday();
  const [{data:students,error:studentsError},{data:streaks,error:streakError},{data:prefs,error:prefsError},{data:teachers,error:teachersError}]=await Promise.all([
    admin.from("shorof_profiles").select("id,email,full_name,role").eq("role","siswa"),
    admin.from("shorof_student_streaks").select("student_id,current_streak,longest_streak,last_activity_date"),
    admin.from("shorof_notification_preferences").select("student_id,email_reminder,push_enabled,teacher_digest"),
    admin.from("shorof_profiles").select("id,email,full_name").eq("role","guru")
  ]);
  if(studentsError||streakError||prefsError||teachersError)return json({error:"data_fetch_failed",details:[studentsError?.message,streakError?.message,prefsError?.message,teachersError?.message].filter(Boolean)},500);
  const streakMap=new Map((streaks||[]).map(s=>[s.student_id,s]));
  const prefMap=new Map((prefs||[]).map(p=>[p.student_id,p]));
  let reminderEmails=0,reminderPushes=0,teacherDigests=0,teacherDigestPushes=0;

  for(const student of students||[]){
    const pref=prefMap.get(student.id)||{email_reminder:true,push_enabled:false};
    const streak=streakMap.get(student.id);
    if(streak?.last_activity_date===today)continue;
    const name=student.full_name||"Siswa Shorofland";
    if(pref.email_reminder&&student.email&&!(await sentAlready(admin,student.id,"daily_reminder","email",today))){
      const email=await sendEmail(student.email,`Ayo belajar lagi, ${name}! Jaga api streak Shorofland`,
        `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:28px;color:#173f36;background:#fbf7ea;border-radius:18px"><h1 style="color:#b96b27">🔥 Api belajarmu menunggu!</h1><p>Hai <b>${esc(name)}</b>, hari ini kamu belum menyelesaikan soal Shorofland.</p><p>Selesaikan satu latihan singkat untuk menjaga kebiasaan belajarmu. Streak terakhir: <b>${Number(streak?.current_streak)||0} hari</b>.</p><p><a href="${esc(env("APP_URL")||"https://shorofland.vercel.app")}/arena/" style="display:inline-block;background:#17624b;color:white;padding:12px 18px;border-radius:10px;text-decoration:none">Mulai satu soal</a></p><small>Pengingat otomatis Shorofland · Zona waktu Asia/Jakarta</small></div>`);
      if(email.sent){await logSent(admin,student.id,"daily_reminder","email",today);reminderEmails++;}
    }
    if(pref.push_enabled&&!(await sentAlready(admin,student.id,"daily_reminder","push",today))){
      const count=await pushTo(admin,student.id,{title:`Ayo belajar lagi, ${name}! 🔥`,body:"Selesaikan satu soal hari ini untuk menjaga streak Shorofland.",url:"/arena/",tag:`shorof-reminder-${today}`});
      if(count){await logSent(admin,student.id,"daily_reminder","push",today);reminderPushes+=count;}
    }
  }

  for(const teacher of teachers||[]){
    const pref=prefMap.get(teacher.id)||{teacher_digest:true,push_enabled:false};
    if(!pref.teacher_digest)continue;
    const {data:classes}=await admin.from("shorof_classes").select("id,name").eq("teacher_id",teacher.id);
    const classIds=(classes||[]).map(c=>c.id);if(!classIds.length)continue;
    const {data:members}=await admin.from("shorof_class_members").select("student_id,class_id").in("class_id",classIds);
    const ids=[...new Set((members||[]).map(m=>m.student_id))];if(!ids.length)continue;
    const [memberProfiles,memberStreaks,memberProgress]=await Promise.all([
      admin.from("shorof_profiles").select("id,full_name,email,class_name").in("id",ids),
      admin.from("shorof_student_streaks").select("student_id,current_streak,longest_streak,last_activity_date").in("student_id",ids),
      admin.from("shorof_student_progress").select("student_id,xp,score,total_correct,total_answered").in("student_id",ids)
    ]);
    const sm=new Map((memberStreaks.data||[]).map(s=>[s.student_id,s]));
    const pm=new Map((memberProgress.data||[]).map(s=>[s.student_id,s]));
    const roster=memberProfiles.data||[];
    const active=roster.filter(s=>sm.get(s.id)?.last_activity_date===today);
    const inactive=roster.filter(s=>sm.get(s.id)?.last_activity_date!==today);
    const activeList=active.slice(0,30).map(s=>{const st=sm.get(s.id),pr=pm.get(s.id);return `<li>${esc(s.full_name)} — ${Number(pr?.xp)||0} XP, streak ${Number(st?.current_streak)||0} hari, ${Number(pr?.total_answered)||0} soal tercatat</li>`;}).join("")||"<li>Belum ada siswa aktif hari ini.</li>";
    const inactiveList=inactive.slice(0,30).map(s=>{const st=sm.get(s.id),pr=pm.get(s.id);return `<li>${esc(s.full_name)} — ${Number(pr?.xp)||0} XP, streak ${Number(st?.current_streak)||0} hari; aktivitas terakhir ${esc(st?.last_activity_date||"belum pernah")}</li>`;}).join("")||"<li>Semua siswa sudah aktif hari ini. Pertahankan!</li>";
    if(teacher.email&&!(await sentAlready(admin,teacher.id,"teacher_digest","email",today))){
      const email=await sendEmail(teacher.email,`Laporan harian Shorofland · ${today}`,
        `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;padding:28px;color:#173f36;background:#fbf7ea;border-radius:18px"><h1>📊 Ringkasan kelas Shorofland</h1><p>Halo, <b>${esc(teacher.full_name)}</b>.</p><p>Hari ini <b>${active.length}</b> dari <b>${roster.length}</b> siswa tercatat aktif.</p><h3>Siswa aktif hari ini</h3><ul>${activeList}</ul><h3>Siswa yang belum aktif hari ini</h3><ul>${inactiveList}</ul><p>Periksa dashboard guru untuk melihat kalender, XP, nilai, dan akurasi setiap permainan.</p><a href="${esc(env("APP_URL")||"https://shorofland.vercel.app")}/?teacher=1" style="display:inline-block;background:#17624b;color:white;padding:12px 18px;border-radius:10px;text-decoration:none">Buka dashboard guru</a></div>`);
      if(email.sent){await logSent(admin,teacher.id,"teacher_digest","email",today);teacherDigests++;}
    }
    if(pref.push_enabled&&!(await sentAlready(admin,teacher.id,"teacher_digest","push",today))){
      const count=await pushTo(admin,teacher.id,{title:`Laporan kelas Shorofland · ${today}`,body:`${active.length} siswa aktif, ${inactive.length} siswa belum aktif hari ini.`,url:"/?teacher=1",tag:`shorof-teacher-digest-${today}`});
      if(count){await logSent(admin,teacher.id,"teacher_digest","push",today);teacherDigestPushes+=count;}
    }
  }
  return json({ok:true,date:today,reminderEmails,reminderPushes,teacherDigests,teacherDigestPushes});
});
