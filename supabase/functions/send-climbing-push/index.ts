import { createClient } from "npm:@supabase/supabase-js@2.119.2";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://verticalhorizons.ch",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const origin = req.headers.get("origin");
  if (origin && origin !== "https://verticalhorizons.ch") return json({ error: "origin_not_allowed" }, 403);
  try {
    const publicKey = Deno.env.get("VAPID_PUBLIC_KEY") || "";
    const privateKey = Deno.env.get("VAPID_PRIVATE_KEY") || "";
    const subject = Deno.env.get("VAPID_SUBJECT") || "mailto:contact@verticalhorizons.ch";
    if (!publicKey || !privateKey) return json({ error: "push_not_configured" }, 503);

    const auth = req.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer ")) return json({ error: "authentication_required" }, 401);
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const publishableKeys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
    const publishableKey = publishableKeys.default || Deno.env.get("SUPABASE_ANON_KEY");
    const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    const secretKey = secretKeys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!publishableKey || !secretKey) return json({ error: "server_keys_missing" }, 500);

    const userClient = createClient(supabaseUrl, publishableKey, { global: { headers: { Authorization: auth } } });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) return json({ error: "invalid_session" }, 401);
    const { data: member, error: memberError } = await userClient.rpc("is_climbing_beta_member");
    if (memberError || !member) return json({ error: "beta_membership_required" }, 403);

    const body = await req.json();
    const messageId = String(body?.messageId || "");
    const meetupId = String(body?.meetupId || "");
    const admin = createClient(supabaseUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
    let ids: string[] = [];
    let payloadTitle = "Vertical Horizons";
    let payloadBody = "Tienes una nueva actividad en Climbing.";
    let payloadUrl = "/my-progress/climbing/index.html";
    let payloadTag = "vh-climbing";

    if (messageId) {
      if (!/^[0-9a-f-]{36}$/i.test(messageId)) return json({ error: "invalid_message_id" }, 400);
      const { data: message, error: messageError } = await admin.from("climb_messages")
        .select("id,conversation_id,sender_id").eq("id", messageId).maybeSingle();
      if (messageError || !message || message.sender_id !== user.id) return json({ error: "message_not_found" }, 404);
      const { data: recipients, error: recipientsError } = await admin.from("climb_conversation_members")
        .select("user_id").eq("conversation_id", message.conversation_id).neq("user_id", user.id);
      if (recipientsError) throw recipientsError;
      ids = (recipients || []).map((r: { user_id: string }) => r.user_id);
      payloadTitle = "Nuevo mensaje de Vertical Horizons";
      payloadBody = "Tienes un nuevo mensaje. Abre Vertical Horizons para verlo.";
      payloadUrl += "?chat=" + message.conversation_id;
      payloadTag = "climb-message-" + message.conversation_id;
    } else if (meetupId) {
      if (!/^[0-9a-f-]{36}$/i.test(meetupId)) return json({ error: "invalid_meetup_id" }, 400);
      const { data: meetup, error: meetupError } = await admin.from("climb_meetups")
        .select("id,user_id").eq("id", meetupId).maybeSingle();
      if (meetupError || !meetup) return json({ error: "meetup_not_found" }, 404);
      const { data: attendee, error: attendeeError } = await admin.from("climb_meetup_attendees")
        .select("user_id").eq("meetup_id", meetupId).eq("user_id", user.id).maybeSingle();
      if (attendeeError || !attendee) return json({ error: "attendee_not_found" }, 403);
      if (meetup.user_id !== user.id) ids = [meetup.user_id];
      payloadTitle = "Nueva persona en tu quedada";
      payloadBody = "Alguien se ha unido a una de tus quedadas.";
      payloadUrl += "?view=meetups";
      payloadTag = "climb-meetup-" + meetupId;
    } else {
      return json({ error: "messageId_or_meetupId_required" }, 400);
    }
    if (!ids.length) return json({ sent: 0, reason: "no_recipients" });
    const { data: subscriptions, error: subscriptionsError } = await admin.from("climb_push_subscriptions")
      .select("id,user_id,endpoint,p256dh,auth_secret").in("user_id", ids);
    if (subscriptionsError) throw subscriptionsError;
    if (!subscriptions?.length) return json({ sent: 0, reason: "no_subscriptions" });

    webpush.setVapidDetails(subject, publicKey, privateKey);
    const payload = JSON.stringify({
      title: payloadTitle,
      body: payloadBody,
      url: payloadUrl,
      tag: payloadTag,
    });
    let sent = 0;
    await Promise.all((subscriptions || []).map(async (sub: any) => {
      try {
        await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth_secret } }, payload, { TTL: 3600 });
        sent++;
      } catch (error) {
        const status = (error as any)?.statusCode;
        if (status === 404 || status === 410) await admin.from("climb_push_subscriptions").delete().eq("id", sub.id);
        else console.warn("Push delivery failed:", status || error);
      }
    }));
    return json({ sent, recipients: subscriptions.length });
  } catch (error) {
    console.error("send-climbing-push:", error);
    return json({ error: "push_delivery_failed", message: error instanceof Error ? error.message : "Unknown error" }, 500);
  }
});
