/**
 * Environment variable detection.
 * Keeps the app functional even when optional services aren't configured.
 */

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  resendApiKey: process.env.RESEND_API_KEY,
  fromEmail: process.env.FROM_EMAIL || "quotes@trinityautomation.com",
  salesEmail: process.env.SALES_EMAIL || "sales@trinityautomation.com",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

export function hasSupabase(): boolean {
  return Boolean(env.supabaseUrl && env.supabaseAnonKey);
}

export function hasSupabaseService(): boolean {
  return hasSupabase() && Boolean(env.supabaseServiceKey);
}

export function hasResend(): boolean {
  return Boolean(env.resendApiKey);
}
