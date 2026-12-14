import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
function response(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}
async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return response(405, { error: "Método não permitido." });
  try {
    const body = await req.json();
    const username = String(body?.username ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    if (!/^[a-z0-9_]{3,20}$/.test(username)) return response(400, { error: "Use de 3 a 20 caracteres: letras, números ou _." });
    if (password.length < 8 || new TextEncoder().encode(password).length > 72) return response(400, { error: "A senha deve ter entre 8 e 72 bytes." });
    const ip = (req.headers.get("x-forwarded-for") ?? req.headers.get("cf-connecting-ip") ?? "unknown").split(",")[0].trim();
    const ipHash = await sha256(ip + Deno.env.get("SUPABASE_URL"));
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: allowed, error: limitError } = await supabase.rpc("papo_allow_signup", { p_ip_hash: ipHash });
    if (limitError) {
      console.error("Signup limiter unavailable:", limitError.message);
      return response(503, { error: "Cadastro temporariamente indisponível." });
    }
    if (!allowed) return response(429, { error: "Muitas tentativas. Tente novamente em uma hora." });
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: `${username}@papo.invalid`, password, email_confirm: true, user_metadata: { username, app: "papo" },
    });
    if (createError || !created.user) {
      const message = createError?.message ?? "";
      if (/already|registered|exists|duplicate/i.test(message)) return response(409, { error: "Esse nome de usuário já está em uso." });
      console.error("Papo account creation failed:", message);
      return response(400, { error: "Não foi possível criar a conta. Verifique os dados e tente novamente." });
    }
    const { error: profileError } = await supabase.from("papo_profiles").insert({ user_id: created.user.id, username, display_name: username });
    if (profileError) {
      await supabase.auth.admin.deleteUser(created.user.id);
      console.error("Papo profile creation failed:", profileError.message);
      return response(409, { error: "Esse nome de usuário já está em uso." });
    }
    return response(201, { ok: true, username });
  } catch (error) {
    console.error("Papo signup error:", error instanceof Error ? error.message : "unknown");
    return response(400, { error: "Solicitação inválida." });
  }
});
