/* Shorofland cloud layer: Supabase Auth, per-account progress, daily streak, RLS and notifications.
 * Only the public anon/publishable key belongs in supabase-config.js. Never expose service_role/VAPID private keys.
 */
(() => {
  'use strict';
  const cfg = window.SHOROF_SUPABASE_CONFIG || {};
  const validConfig = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(String(cfg.url || '').trim()) && String(cfg.anonKey || '').trim().length > 20;
  const PROFILE_KEY = 'shorofland-profile-v1';
  const RECORDS_KEY = 'shorofland-student-records-v1';
  const TZ = cfg.timezone || 'Asia/Jakarta';
  let client = null, activeProfile = null, syncTimer = 0, lastSynced = '', storeBound = false, activeChatChannel = null, activePresenceChannel = null;
  const gameNames = {
    g0:'shighat_match', sh1:'shighat_express', sh2:'shighat_express', g1:'wazan_puzzle',
    g2:'tebak_bina', g3:'word_builder', g4:'wazan_explorer', g5:'tashrif_lab',
    g6:'dhamir_match', g7:'word_transformer', g8:'gesture_battle', 'movie-maker':'arabic_movie_maker','word-garden':'word_builder','word-root':'word_builder','sh0':'shighat_match'
  };
  const safeJson = value => { try { return JSON.parse(JSON.stringify(value ?? {})); } catch (_) { return {}; } };
  const normalizeEmail = value => String(value || '').trim().toLowerCase();
  const getGameId = () => {
    const hash = String(location.hash || '').replace(/^#/, '').split(/[?&]/)[0];
    if (gameNames[hash]) return gameNames[hash];
    if (hash.startsWith('sh')) return 'shighat_express';
    return 'general_practice';
  };
  function jakartaDateKey(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone:TZ, year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(date);
    const get = type => parts.find(p => p.type === type)?.value || '00';
    return `${get('year')}-${get('month')}-${get('day')}`;
  }
  function dayDistance(from, to) {
    if (!from || !to) return Infinity;
    const a = String(from).split('-').map(Number), b = String(to).split('-').map(Number);
    if (a.length !== 3 || b.length !== 3 || [...a,...b].some(n => !Number.isFinite(n))) return Infinity;
    return Math.round((Date.UTC(b[0],b[1]-1,b[2])-Date.UTC(a[0],a[1]-1,a[2]))/86400000);
  }
  function setLocalProfile(profile, authUser) {
    if (!profile) return null;
    const normalized = {
      id:profile.id, role:profile.role === 'siswa' ? 'siswa' : 'non_student',
      name:profile.full_name || profile.name || authUser?.user_metadata?.full_name || 'Siswa Shorofland',
      email:normalizeEmail(profile.email || authUser?.email),
      className:profile.class_name || profile.className || '', school:profile.school || '', subject:profile.subject || '',
      authProvider:'supabase', createdAt:profile.created_at || new Date().toISOString()
    };
    activeProfile = normalized; window.SHOROF_PROFILE = normalized;
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(normalized)); } catch (_) {}
    return normalized;
  }
  function saveCloudStats(progress, streak, days = [], awards = []) {
    if (!activeProfile) return;
    try {
      const records = JSON.parse(localStorage.getItem(RECORDS_KEY) || '{}');
      const key = `${activeProfile.role}:${activeProfile.email}`;
      const current = records[key] || {};
      const p = progress || {};
      const last = streak?.last_activity_date || current.streak?.lastActivity || '';
      const distance = last ? dayDistance(last, jakartaDateKey()) : Infinity;
      const currentStreak = distance <= 1 ? Number(streak?.current_streak ?? current.streak?.current) || 0 : 0;
      const activityDays = Array.isArray(days) && days.length
        ? days.map(row => row.activity_date).filter(Boolean)
        : (current.streak?.activityDays || []);
      const awardIds = (awards || []).map(a => `streak_${a.milestone}`);
      records[key] = {
        ...current,
        xp:Number(p.xp ?? current.xp) || 0, score:Number(p.score ?? current.score) || 0,
        totalCorrect:Number(p.total_correct ?? current.totalCorrect) || 0,
        totalAnswered:Number(p.total_answered ?? current.totalAnswered) || 0,
        coins:Number(p.coins ?? current.coins) || 0, stars:Number(p.stars ?? current.stars) || 0,
        gems:Number(p.gems ?? current.gems) || 0, avatar:p.avatar || current.avatar || 'Zaid',
        avatarCustom:p.avatar_custom || current.avatarCustom || {},
        ownedAvatarItems:p.owned_avatar_items || current.ownedAvatarItems || [],
        avatarOutfits:p.avatar_outfits || current.avatarOutfits || {}, bestGames:p.best_games || current.bestGames || {},
        streak:streak ? { current:currentStreak, longest:Number(streak.longest_streak)||0, lastActivity:last,
          activityDays, completedToday:last === jakartaDateKey(), active:currentStreak > 0 } : current.streak,
        achievements:[...new Set([...(current.achievements || []), ...awardIds])]
      };
      localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
    } catch (error) { console.warn('[Shorofland] local cloud cache:', error); }
  }
  async function getMyProfile() {
    if (!client) return null;
    const { data:authData, error:authError } = await client.auth.getUser();
    if (authError || !authData?.user) return null;
    let { data:profileData, error } = await client.from('shorof_profiles').select('*').eq('id',authData.user.id).maybeSingle();
    if (error) throw error;
    if (!profileData) {
      const ensured = await client.rpc('shorof_ensure_my_profile');
      if (ensured.error) throw ensured.error;
      ({ data:profileData, error } = await client.from('shorof_profiles').select('*').eq('id',authData.user.id).single());
      if (error) throw error;
    }
    const profile = setLocalProfile(profileData, authData.user);
    if (profile.role !== 'siswa') {
      activeProfile = null; window.SHOROF_PROFILE = null;
      try { localStorage.removeItem(PROFILE_KEY); } catch (_) {}
      return null;
    }
    // Import an existing browser profile once, before cloud values populate the local cache.
    await importLegacyProgress();
    const year = Number(jakartaDateKey().slice(0,4));
    const [progressResult, streakResult, daysResult, awardsResult] = await Promise.all([
      client.from('shorof_student_progress').select('*').eq('student_id',authData.user.id).maybeSingle(),
      client.from('shorof_student_streaks').select('*').eq('student_id',authData.user.id).maybeSingle(),
      client.from('shorof_learning_days').select('activity_date').eq('student_id',authData.user.id).gte('activity_date',`${year}-01-01`).lte('activity_date',`${year}-12-31`).order('activity_date'),
      client.from('shorof_streak_awards').select('milestone,title').eq('student_id',authData.user.id)
    ]);
    if (progressResult.error) console.warn('[Shorofland] progress fetch:',progressResult.error.message);
    if (streakResult.error) console.warn('[Shorofland] streak fetch:',streakResult.error.message);
    if (daysResult.error) console.warn('[Shorofland] calendar fetch:',daysResult.error.message);
    if (awardsResult.error) console.warn('[Shorofland] awards fetch:',awardsResult.error.message);
    saveCloudStats(progressResult.data,streakResult.data,daysResult.data || [],awardsResult.data || []);
    bindStore();
    return profile;
  }
  async function restoreSession() {
    if (!validConfig || !window.supabase?.createClient) return null;
    try {
      if (!client) init();
      const { data, error } = await client.auth.getSession();
      if (error || !data?.session) { activeProfile = null; window.SHOROF_PROFILE = null; return null; }
      const profile = await getMyProfile();
      if (!profile) { await client.auth.signOut(); return null; }
      return profile;
    } catch (error) {
      console.error('[Shorofland] restore session failed:',error);
      activeProfile = null; window.SHOROF_PROFILE = null;
      return null;
    }
  }
  async function signIn(email,password) {
    if (!client) throw new Error('Supabase belum dikonfigurasi. Isi supabase-config.js terlebih dahulu.');
    const { error } = await client.auth.signInWithPassword({email:normalizeEmail(email),password});
    if (error) throw error;
    const profile = await getMyProfile();
    if (!profile) { await client.auth.signOut(); throw new Error('Akun ini bukan akun siswa. Login hanya tersedia untuk akun siswa.'); }
    return profile;
  }
  async function signUpStudent({name,email,password,className,school}) {
    if (!client) throw new Error('Supabase belum dikonfigurasi. Isi supabase-config.js terlebih dahulu.');
    const {data,error} = await client.auth.signUp({
      email:normalizeEmail(email), password,
      options:{data:{full_name:String(name||'').trim(),class_name:String(className||'').trim(),school:String(school||'').trim(),requested_role:'siswa'}}
    });
    if (error) throw error;
    return {user:data.user,session:data.session,needsEmailConfirmation:!data.session};
  }
  async function signOut() {
    if (client && activeChatChannel) { try { await client.removeChannel(activeChatChannel); } catch (_) {} activeChatChannel = null; }
    if (client && activePresenceChannel) { try { await client.removeChannel(activePresenceChannel); } catch (_) {} activePresenceChannel = null; }
    // Remove this account's device subscription before another learner uses the same browser.
    if(client && activeProfile?.id){try{await disablePush();}catch(error){console.warn('[Shorofland] push cleanup on sign out:',error.message);}}
    if (client) { const {error}=await client.auth.signOut(); if(error) console.warn('[Shorofland] sign out:',error.message); }
    activeProfile=null; window.SHOROF_PROFILE=null;
    try { localStorage.removeItem(PROFILE_KEY); } catch (_) {}
  }
  async function importLegacyProgress() {
    if(!client || !activeProfile?.id || activeProfile.role!=='siswa' || !window.ShoroStudentStore) return false;
    const key=`shorof-cloud-imported:${activeProfile.id}`;
    try { if(localStorage.getItem(key)) return false; } catch (_) {}
    const {data:cloud,error:cloudError}=await client.from('shorof_student_progress').select('xp,score,total_correct,total_answered,coins,stars,gems').eq('student_id',activeProfile.id).maybeSingle();
    if(cloudError) { console.warn('[Shorofland] check cloud import:',cloudError.message); return false; }
    const cloudHasProgress=cloud && ['xp','score','total_correct','total_answered','coins','stars','gems'].some(k=>Number(cloud[k])>0);
    if(cloudHasProgress) { try{localStorage.setItem(key,'1');}catch(_){} return false; }
    const local=window.ShoroStudentStore.summary(activeProfile);
    const activityDates=Array.isArray(local.streak?.activityDays)?local.streak.activityDays:[];
    const hasLocal=!!local && (local.totalAnswered>0 || local.xp>0 || local.coins>0 || activityDates.length>0);
    if(!hasLocal) return false;
    const {error}=await client.rpc('shorof_sync_student_progress',{p_payload:{
      xp:local.xp,score:local.score,total_correct:local.totalCorrect,total_answered:local.totalAnswered,
      coins:local.coins,stars:local.stars,gems:local.gems,avatar:local.avatar||'Zaid',avatar_custom:local.avatarCustom||{},
      owned_avatar_items:local.ownedAvatarItems||[],avatar_outfits:local.avatarOutfits||{},best_games:local.bestGames||{}
    }});
    if(error) { console.warn('[Shorofland] import legacy progress:',error.message); return false; }
    if(activityDates.length){
      const imported=await client.rpc('shorof_import_legacy_streak',{p_dates:activityDates});
      if(imported.error) console.warn('[Shorofland] import legacy streak:',imported.error.message);
    }
    try{localStorage.setItem(key,'1');}catch(_){}
    return true;
  }
  function queueProgressSync(stats, profile) {
    if (!client || !activeProfile?.id || activeProfile.role!=='siswa' || !profile || normalizeEmail(profile.email)!==activeProfile.email) return;
    const payload={xp:Number(stats.xp)||0,score:Number(stats.score)||0,total_correct:Number(stats.totalCorrect)||0,total_answered:Number(stats.totalAnswered)||0,
      coins:Number(stats.coins)||0,stars:Number(stats.stars)||0,gems:Number(stats.gems)||0,avatar:stats.avatar||'Zaid',
      avatar_custom:safeJson(stats.avatarCustom),owned_avatar_items:Array.isArray(stats.ownedAvatarItems)?stats.ownedAvatarItems:[],
      avatar_outfits:safeJson(stats.avatarOutfits),best_games:safeJson(stats.bestGames)};
    const accountId=activeProfile.id;
    clearTimeout(syncTimer);
    syncTimer=setTimeout(async()=>{
      if(!activeProfile || activeProfile.id!==accountId) return;
      const signature=`${accountId}:${JSON.stringify(payload)}`; if(signature===lastSynced) return;
      const {error}=await client.rpc('shorof_sync_student_progress',{p_payload:payload});
      if(error) console.warn('[Shorofland] progress sync:',error.message); else lastSynced=signature;
    },500);
  }
  async function notifyActivity(data={}) {
    if (!client || !activeProfile?.id) return null;
    const {data:result,error}=await client.functions.invoke('shorof-notify-activity',{body:{event:'daily_mission_completed',streak:data.streak?.current||0,activity_date:jakartaDateKey()}});
    if(error) console.warn('[Shorofland] notification function:',error.message);
    return result;
  }
  async function recordAnswer({correct,points=0,xp=0,gameId=getGameId()}) {
    if(!client || !activeProfile?.id || activeProfile.role!=='siswa') return null;
    const {data,error}=await client.rpc('shorof_record_learning_answer',{
      p_game_id:String(gameId||'general_practice'),p_is_correct:!!correct,
      p_points:Math.max(0,Number(points)||0),p_xp:Math.max(0,Number(xp)||0)
    });
    if(error){console.warn('[Shorofland] answer sync:',error.message);return null;}
    // Invoke on every submitted answer; the server-side daily idempotency ledger ensures one email/push per channel per day and allows retries after transient delivery errors.
    notifyActivity(data).catch(err=>console.warn('[Shorofland] notification:',err));
    const store=window.ShoroStudentStore;
    if(store && data?.streak){
      const current=store.getStats(activeProfile);
      const s=data.streak;
      store.update(activeProfile,{streak:{...current.streak,current:Number(s.current)||0,longest:Number(s.longest)||0,lastActivity:s.last_activity_date||'',completedToday:!!s.completed_today,active:Number(s.current)>0}});
    }
    return data;
  }
  async function getActivityYear(year) {
    if(!client || !activeProfile?.id) return [];
    const from=`${year}-01-01`,to=`${year}-12-31`;
    const {data,error}=await client.from('shorof_learning_days').select('*').eq('student_id',activeProfile.id).gte('activity_date',from).lte('activity_date',to).order('activity_date');
    if(error) throw error; return data||[];
  }
  async function getNotificationPreferences() {
    if(!client || !activeProfile?.id) return {email_activity:true,email_reminder:true,push_enabled:false,timezone:TZ};
    const {data,error}=await client.from('shorof_notification_preferences').select('*').eq('student_id',activeProfile.id).maybeSingle();
    if(error) throw error;
    return data||{email_activity:true,email_reminder:true,push_enabled:false,timezone:TZ};
  }
  async function saveNotificationPreferences(patch) {
    if(!client || !activeProfile?.id) throw new Error('Masuk dengan akun Supabase untuk menyimpan pengaturan notifikasi.');
    const allowed={};
    ['email_activity','email_reminder','push_enabled','timezone'].forEach(k=>{if(Object.prototype.hasOwnProperty.call(patch,k))allowed[k]=patch[k];});
    const current=await getNotificationPreferences();
    const merged={student_id:activeProfile.id,email_activity:current.email_activity??true,email_reminder:current.email_reminder??true,
      push_enabled:current.push_enabled??false,timezone:current.timezone||TZ,...allowed,updated_at:new Date().toISOString()};
    const {data,error}=await client.from('shorof_notification_preferences').upsert(merged,{onConflict:'student_id'}).select().single();
    if(error) throw error; return data;
  }
  function decodeBase64Url(value) {
    const pad='='.repeat((4-value.length%4)%4),base64=(value+pad).replace(/-/g,'+').replace(/_/g,'/');
    const raw=atob(base64); return Uint8Array.from([...raw].map(c=>c.charCodeAt(0)));
  }
  async function enablePush() {
    if(!client || !activeProfile?.id) throw new Error('Masuk dengan akun Supabase terlebih dahulu.');
    if(!window.isSecureContext || !('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) throw new Error('Web Push memerlukan browser yang mendukung notifikasi dan koneksi HTTPS.');
    if(!cfg.vapidPublicKey) throw new Error('VAPID public key belum diisi pada supabase-config.js.');
    const permission=await Notification.requestPermission();
    if(permission!=='granted') throw new Error('Izin notifikasi belum diberikan pada browser/perangkat.');
    const registration=await navigator.serviceWorker.register('/service-worker.js',{scope:'/'});
    const existing=await registration.pushManager.getSubscription();
    const subscription=existing||await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decodeBase64Url(cfg.vapidPublicKey)});
    const json=subscription.toJSON();
    const {error}=await client.from('shorof_push_subscriptions').upsert({student_id:activeProfile.id,endpoint:json.endpoint,p256dh:json.keys?.p256dh||'',auth:json.keys?.auth||'',device_info:navigator.userAgent,updated_at:new Date().toISOString()},{onConflict:'endpoint'});
    if(error) throw error;
    await saveNotificationPreferences({push_enabled:true}); return true;
  }
  async function disablePush() {
    if(!client || !activeProfile?.id) return false;
    const registration=await navigator.serviceWorker?.getRegistration('/service-worker.js');
    const subscription=await registration?.pushManager?.getSubscription();
    const endpoint=subscription?.endpoint;
    if(subscription) await subscription.unsubscribe();
    if(endpoint){const {error}=await client.from('shorof_push_subscriptions').delete().eq('endpoint',endpoint);if(error)throw error;}
    await saveNotificationPreferences({push_enabled:false}); return true;
  }
  // Private one-to-one student chat. RLS ensures only sender and recipient can read a message.
  async function listChatStudents() {
    if(!client || !activeProfile?.id) throw new Error('Masuk dengan akun siswa untuk membuka chat.');
    const {data,error}=await client.rpc('shorof_chat_students');
    if(error) throw error;
    return Array.isArray(data)?data:[];
  }
  async function getChatMessages(peerId) {
    if(!client || !activeProfile?.id) throw new Error('Masuk dengan akun siswa untuk membuka chat.');
    const me=activeProfile.id, peer=String(peerId||'');
    if(!peer || peer===me) throw new Error('Pilih teman chat yang valid.');
    const filter=`and(sender_id.eq.${me},recipient_id.eq.${peer}),and(sender_id.eq.${peer},recipient_id.eq.${me})`;
    const {data,error}=await client.from('shorof_chat_messages')
      .select('id,sender_id,recipient_id,body,created_at,read_at')
      .or(filter).order('created_at',{ascending:true}).limit(150);
    if(error) throw error;
    return data||[];
  }
  async function sendChatMessage(peerId, body) {
    if(!client || !activeProfile?.id) throw new Error('Masuk dengan akun siswa untuk mengirim pesan.');
    const recipient=String(peerId||''), message=String(body||'').trim();
    if(!recipient || recipient===activeProfile.id) throw new Error('Pilih teman chat terlebih dahulu.');
    if(!message || message.length>500) throw new Error('Pesan harus berisi 1–500 karakter.');
    const {data,error}=await client.from('shorof_chat_messages')
      .insert({sender_id:activeProfile.id,recipient_id:recipient,body:message})
      .select('id,sender_id,recipient_id,body,created_at,read_at').single();
    if(error) throw error;
    return data;
  }
  async function markChatRead(peerId) {
    if(!client || !activeProfile?.id || !peerId) return false;
    const {error}=await client.from('shorof_chat_messages').update({read_at:new Date().toISOString()})
      .eq('sender_id',String(peerId)).eq('recipient_id',activeProfile.id).is('read_at',null);
    if(error) throw error;
    return true;
  }
  function subscribeChatMessages(peerId, onMessage, onStatus) {
    if(!client || !activeProfile?.id) throw new Error('Masuk dengan akun siswa untuk mengaktifkan chat.');
    if(activeChatChannel) { try { client.removeChannel(activeChatChannel); } catch (_) {} activeChatChannel=null; }
    const me=activeProfile.id, peer=String(peerId||'');
    if(!peer || peer===me) throw new Error('Pilih teman chat yang valid.');
    const channel=client.channel(`shorof-chat-${me}-${peer}-${Date.now()}`)
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'shorof_chat_messages',filter:`recipient_id=eq.${me}`},payload=>{
        const row=payload?.new;if(row?.sender_id===peer && row?.recipient_id===me) onMessage?.(row);
      })
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'shorof_chat_messages',filter:`sender_id=eq.${me}`},payload=>{
        const row=payload?.new;if(row?.sender_id===me && row?.recipient_id===peer) onMessage?.(row);
      })
      .subscribe(status=>onStatus?.(status));
    activeChatChannel=channel;
    return () => {
      if(activeChatChannel===channel) activeChatChannel=null;
      try { client?.removeChannel(channel); } catch (_) {}
    };
  }
  function subscribeChatPresence(onChange, onStatus) {
    if(!client || !activeProfile?.id) throw new Error('Masuk dengan akun siswa untuk melihat teman yang online.');
    if(activePresenceChannel) { try { client.removeChannel(activePresenceChannel); } catch (_) {} activePresenceChannel=null; }
    const me=activeProfile.id;
    const channel=client.channel('shorof-student-chat-presence',{config:{presence:{key:me}}})
      .on('presence',{event:'sync'},()=>{
        const state=channel.presenceState?.()||{};
        onChange?.(Object.keys(state));
      })
      .subscribe(async status=>{
        onStatus?.(status);
        if(status==='SUBSCRIBED'){
          try{await channel.track({user_id:me,display_name:activeProfile.name,online_at:new Date().toISOString()});}
          catch(error){console.warn('[Shorofland] chat presence track:',error);}
        }
      });
    activePresenceChannel=channel;
    return () => {
      if(activePresenceChannel===channel) activePresenceChannel=null;
      try { client?.removeChannel(channel); } catch (_) {}
    };
  }
  function bindStore() {
    const store=window.ShoroStudentStore;
    if(!store || storeBound) return;
    storeBound=true;
    if(typeof store.recordAnswer==='function'){
      const original=store.recordAnswer.bind(store);
      store.recordAnswer=function(correct,points=10,profile=store.activeProfile?.()){
        const result=original(correct,points,profile);
        if(client && activeProfile?.role==='siswa' && profile && normalizeEmail(profile.email)===activeProfile.email){
          recordAnswer({correct,points:correct?Math.max(0,Number(points)||0):0,xp:0,gameId:getGameId()}).then(()=>queueProgressSync(store.summary(profile),profile)).catch(err=>console.warn('[Shorofland] cloud answer:',err));
        }
        return result;
      };
    }
    if(typeof store.update==='function'){
      const originalUpdate=store.update.bind(store);
      store.update=function(profile,patch){
        const result=originalUpdate(profile,patch);
        if(client && activeProfile?.role==='siswa' && profile && normalizeEmail(profile.email)===activeProfile.email) queueProgressSync(store.summary(profile),profile);
        return result;
      };
    }
    ['setXP','addXP','addCoins','addStars','addGems','setBest'].forEach(method=>{
      if(typeof store[method]!=='function')return;
      const original=store[method].bind(store);
      store[method]=function(...args){
        const result=original(...args);
        const target=method==='setXP'?(args[0]||store.activeProfile?.()):method==='setBest'?(args[2]||store.activeProfile?.()):(args[1]||store.activeProfile?.());
        if(client && activeProfile?.role==='siswa' && target && normalizeEmail(target.email)===activeProfile.email) queueProgressSync(store.summary(target),target);
        return result;
      };
    });
  }
  function init() {
    if(!client && validConfig && window.supabase?.createClient){
      client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      bindStore();
    }
    return !!client;
  }
  window.ShoroCloud={
    isConfigured:()=>validConfig&&!!window.supabase?.createClient,isReady:()=>!!client,init,client:()=>client,activeProfile:()=>activeProfile,
    restoreSession,signIn,signUpStudent,signOut,getMyProfile,importLegacyProgress,
    recordAnswer,queueProgressSync,getActivityYear,jakartaDateKey,dayDistance,
    getNotificationPreferences,saveNotificationPreferences,enablePush,disablePush,getGameId,
    listChatStudents,getChatMessages,sendChatMessage,markChatRead,subscribeChatMessages,subscribeChatPresence
  };
  if(validConfig&&window.supabase?.createClient) init();
})();
