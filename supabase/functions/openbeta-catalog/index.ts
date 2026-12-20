import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://verticalhorizons.ch",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
});
const searchQuery = `query SearchAreas($search: String!, $limit: Int!) {
  areas(filter: { area_name: { match: $search, exactMatch: false } }, limit: $limit) {
    uuid
    area_name
    pathTokens
    totalClimbs
    metadata { lat lng leaf isBoulder }
    children {
      uuid
      area_name
      pathTokens
      totalClimbs
      metadata { lat lng leaf isBoulder }
    }
  }
}`;
const areaQuery = `query AreaClimbs($uuid: ID!) {
  area(uuid: $uuid) {
    uuid
    area_name
    pathTokens
    totalClimbs
    metadata { lat lng leaf isBoulder }
    climbs {
      uuid name fa length boltsCount
      grades { french font uiaa yds vscale }
      type { sport trad bouldering deepwatersolo alpine ice mixed aid tr }
      safety
      content { description location protection }
      metadata { lat lng }
    }
  }
}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const origin = req.headers.get("origin");
  if (origin && origin !== "https://verticalhorizons.ch") return json({ error: "origin_not_allowed" }, 403);
  try {
    const auth = req.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer ")) return json({ error: "authentication_required" }, 401);
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const publishableKeys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
    const publishableKey = publishableKeys.default || Deno.env.get("SUPABASE_ANON_KEY");
    if (!publishableKey) return json({ error: "publishable_key_missing" }, 500);
    const userClient = createClient(supabaseUrl, publishableKey, { global: { headers: { Authorization: auth } } });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) return json({ error: "invalid_session" }, 401);
    const { data: isMember, error: memberError } = await userClient.rpc("is_climbing_beta_member");
    if (memberError || !isMember) return json({ error: "beta_membership_required" }, 403);

    const body = await req.json();
    const term = String(body?.search || "").trim();
    if (term.length < 2 || term.length > 80) return json({ error: "search_must_be_2_to_80_characters" }, 400);

    const apiRequest = async (query: string, variables: Record<string, unknown>) => {
      let lastError: unknown;
      for (let attempt = 0; attempt < 2; attempt++) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 9000);
        try {
          const response = await fetch("https://api.openbeta.io", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({ query, variables }),
            signal: controller.signal,
          });
          if (!response.ok) {
            const failure = new Error("OpenBeta returned HTTP " + response.status);
            if (attempt === 0 && (response.status === 429 || response.status >= 500)) {
              lastError = failure;
              await new Promise(resolve => setTimeout(resolve, 450));
              continue;
            }
            throw failure;
          }
          const result = await response.json();
          if (result.errors?.length) throw new Error(result.errors.map((e: { message: string }) => e.message).join("; "));
          return result.data;
        } catch (error) {
          const retryable = error instanceof Error && (error.name === "AbortError" || /network|fetch failed/i.test(error.message));
          if (attempt === 0 && retryable) {
            lastError = error;
            await new Promise(resolve => setTimeout(resolve, 450));
            continue;
          }
          throw error;
        } finally { clearTimeout(timeout); }
      }
      throw lastError instanceof Error ? lastError : new Error("OpenBeta is unavailable");
    };

    const result = await apiRequest(searchQuery, { search: term, limit: 6 });
    const seen = new Set<string>();
    const candidates = (result?.areas || [])
      .flatMap((area: any) => [...(area.children || []), area])
      .filter((area: any) => {
        if (!area?.uuid || !area?.area_name || seen.has(area.uuid)) return false;
        seen.add(area.uuid);
        return true;
      }).slice(0, 8);
    const adminKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    const secretKey = adminKeys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!secretKey) return json({ error: "server_catalog_key_missing" }, 500);
    const admin = createClient(supabaseUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });

    const imported = [];
    for (const candidate of candidates) {
      let area = candidate;
      // Avoid enormous unbounded route payloads. Larger areas remain searchable by name and path.
      if (candidate.metadata?.leaf && Number(candidate.totalClimbs || 0) <= 300) {
        const detail = await apiRequest(areaQuery, { uuid: candidate.uuid });
        if (detail?.area) area = detail.area;
      }
      const areaRow = {
        source_uuid: area.uuid,
        area_name: area.area_name,
        path_tokens: area.pathTokens || [],
        latitude: area.metadata?.lat ?? null,
        longitude: area.metadata?.lng ?? null,
        total_climbs: Number(area.totalClimbs || area.climbs?.length || 0),
        source_url: "https://openbeta.io",
        raw_data: { metadata: area.metadata || {}, pathTokens: area.pathTokens || [] },
        imported_at: new Date().toISOString(),
      };
      const { error: areaError } = await admin.from("climb_guide_areas").upsert(areaRow, { onConflict: "source_uuid" });
      if (areaError) throw areaError;

      const climbs = (area.climbs || []).filter((c: any) => c?.uuid && c?.name);
      if (climbs.length) {
        const routeRows = climbs.map((c: any) => ({
          source_uuid: c.uuid,
          area_uuid: area.uuid,
          route_name: c.name,
          grade_french: c.grades?.french || null,
          grade_font: c.grades?.font || null,
          grade_uiaa: c.grades?.uiaa || null,
          discipline: c.type || {},
          length_m: Number(c.length) > 0 ? Number(c.length) : null,
          bolts_count: Number(c.boltsCount) >= 0 ? Number(c.boltsCount) : null,
          safety: c.safety || null,
          description: c.content?.description || null,
          location_info: c.content?.location || null,
          protection: c.content?.protection || null,
          latitude: c.metadata?.lat ?? null,
          longitude: c.metadata?.lng ?? null,
          source_url: "https://openbeta.io",
          raw_data: { fa: c.fa || null, grades: c.grades || {}, type: c.type || {} },
          imported_at: new Date().toISOString(),
        }));
        const { error: routeError } = await admin.from("climb_guide_routes").upsert(routeRows, { onConflict: "source_uuid" });
        if (routeError) throw routeError;
      }
      imported.push({
        uuid: area.uuid, area_name: area.area_name, pathTokens: area.pathTokens || [],
        totalClimbs: Number(area.totalClimbs || climbs.length),
        metadata: area.metadata || {}, climbs: climbs.map((c: any) => ({
          uuid: c.uuid, name: c.name, grades: c.grades || {}, type: c.type || {},
          length: c.length, boltsCount: c.boltsCount, safety: c.safety,
          content: c.content || {}, metadata: c.metadata || {},
        })),
      });
    }
    return json({ source: "OpenBeta", licence: "CC0 (climbing data; excludes photos)", importedAreas: imported.length,
      importedRoutes: imported.reduce((n: number, a: any) => n + a.climbs.length, 0), areas: imported });
  } catch (error) {
    console.error("openbeta-catalog:", error);
    return json({ error: "catalog_import_failed", message: error instanceof Error ? error.message : "Unknown error" }, 502);
  }
});
