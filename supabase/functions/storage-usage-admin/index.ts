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
    const { data: buckets, error: bucketError } = await admin.schema("storage").from("buckets")
      .select("id,name,public,file_size_limit,allowed_mime_types").order("id");
    if (bucketError) throw bucketError;

    const objects: any[] = [];
    const pageSize = 1000;
    for (let from = 0; ; from += pageSize) {
      const { data, error } = await admin.schema("storage").from("objects")
        .select("bucket_id,owner_id,metadata,is_delete_marker,archived_at")
        .range(from, from + pageSize - 1);
      if (error) throw error;
      objects.push(...(data || []));
      if (!data || data.length < pageSize) break;
      if (objects.length > 100000) throw new Error("Object count exceeds monitoring safety limit");
    }

    const active = objects.filter((o) => !o.is_delete_marker);
    const bucketTotals = new Map<string, { objects: number; bytes: number }>();
    const userTotals = new Map<string, { objects: number; bytes: number }>();
    let totalBytes = 0;
    for (const item of active) {
      const bytes = Math.max(0, Number(item.metadata?.size) || 0);
      totalBytes += bytes;
      const b = bucketTotals.get(item.bucket_id) || { objects: 0, bytes: 0 };
      b.objects++; b.bytes += bytes; bucketTotals.set(item.bucket_id, b);
      const owner = item.owner_id || item.owner || "unknown";
      const u = userTotals.get(owner) || { objects: 0, bytes: 0 };
      u.objects++; u.bytes += bytes; userTotals.set(owner, u);
    }

    const ownerIds = [...userTotals.keys()].filter((id) => /^[0-9a-f-]{36}$/i.test(id));
    const names = new Map<string, string>();
    if (ownerIds.length) {
      const { data: profiles, error: profileError } = await admin.from("profiles").select("id,display_name,preferred_name").in("id", ownerIds);
      if (profileError) throw profileError;
      for (const profile of profiles || []) names.set(profile.id, profile.preferred_name || profile.display_name || "Usuario");
    }

    return json({
      project: "Vertical Horizons - My Progress Production",
      measuredAt: new Date().toISOString(),
      scope: "production_project_only",
      totalBytes,
      objectCount: active.length,
      bucketCount: (buckets || []).length,
      quotaBytes: 1024 ** 3,
      buckets: (buckets || []).map((bucket: any) => ({
        id: bucket.id, name: bucket.name, isPublic: bucket.public,
        fileSizeLimit: bucket.file_size_limit,
        allowedMimeTypes: bucket.allowed_mime_types,
        ...(bucketTotals.get(bucket.id) || { objects: 0, bytes: 0 }),
      })).sort((a: any, b: any) => b.bytes - a.bytes),
      users: [...userTotals.entries()].map(([userId, usage]) => ({
        userId, displayName: names.get(userId) || (userId === "unknown" ? "Sin propietario" : "Usuario"),
        ...usage,
      })).sort((a, b) => b.bytes - a.bytes),
      notice: "El consumo mostrado corresponde únicamente al proyecto Production. La cuota Free de 1 GB se aplica a nivel de organización y puede incluir otros proyectos; consulta Usage en Supabase para el total facturable exacto.",
    });
  } catch (error) {
    console.error("storage-usage-admin failed", error);
    return json({ error: "Could not retrieve storage usage" }, 500);
  }
});
