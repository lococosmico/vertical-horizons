import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://verticalhorizons.ch",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const authorization = req.headers.get("Authorization") || "";
  if (!authorization.toLowerCase().startsWith("bearer ")) return json({ error: "Unauthorized" }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return json({ error: "Storage monitoring is not configured" }, 503);

  const verifier = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const token = authorization.replace(/^Bearer\s+/i, "");
  const { data: { user }, error: authError } = await verifier.auth.getUser(token);
  if (authError || !user) return json({ error: "Unauthorized" }, 401);

  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const [{ data: coach }, { data: beta }] = await Promise.all([
    admin.from("coach_admins").select("user_id").eq("user_id", user.id).maybeSingle(),
    admin.from("climb_beta_members").select("user_id,role").eq("user_id", user.id).eq("role", "admin").maybeSingle(),
  ]);
  if (!coach && !beta) return json({ error: "Administrator access required" }, 403);

  try {
    const { data: usage, error: usageError } = await admin.rpc("admin_storage_usage_data");
    if (usageError) throw usageError;
    return json({
      project: "Vertical Horizons - My Progress Production",
      measuredAt: new Date().toISOString(),
      scope: "production_project_only",
      totalBytes: Number(usage?.total_bytes) || 0,
      objectCount: Number(usage?.object_count) || 0,
      bucketCount: Array.isArray(usage?.buckets) ? usage.buckets.length : 0,
      quotaBytes: 1024 ** 3,
      buckets: (usage?.buckets || []).map((b: any) => ({
        id: b.id, name: b.name, isPublic: b.is_public,
        fileSizeLimit: b.file_size_limit, allowedMimeTypes: b.allowed_mime_types,
        objects: Number(b.objects) || 0, bytes: Number(b.bytes) || 0,
      })),
      users: (usage?.users || []).map((u: any) => ({
        userId: u.user_id, displayName: u.display_name,
        objects: Number(u.objects) || 0, bytes: Number(u.bytes) || 0,
      })),
      notice: "El consumo mostrado corresponde únicamente al proyecto Production. La cuota Free de 1 GB se aplica a nivel de organización y puede incluir otros proyectos; consulta Usage en Supabase para el total facturable exacto.",
    });
  } catch (error) {
    console.error("storage-usage-admin failed", error);
    return json({ error: "Could not retrieve storage usage" }, 500);
  }
});
