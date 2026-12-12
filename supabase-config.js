/* Public browser configuration. Isi hanya URL proyek dan anon/publishable key.
 * DILARANG menaruh SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, VAPID_PRIVATE_KEY, atau CRON_SECRET di file ini.
 */
window.SHOROF_SUPABASE_CONFIG = {
  url: 'https://otvsebruknytckzziacd.supabase.co',',                 // contoh: https://xxxxxxxx.supabase.co
  anonKey: 'sb_publishable_fk_-P2ulbfn6mDhtjmceiA_tX0_nK_U',             // Supabase publishable/anon key (aman untuk browser dengan RLS aktif)
  vapidPublicKey: 'BJE1EQycDG26Ag3GYs1lZW2d50haQrQPnAiOM-ki9RoFCqgp7SDMHw2b1O72LgqO28rW1V9elxWa3UCB07Qx3xE',      // VAPID public key untuk Web Push; private key hanya di Edge Function secrets
  timezone: 'Asia/Jakarta'
};
