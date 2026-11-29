// Configure NEWSLETTER_WEBHOOK_URL on the hosting provider to enable signup.
// Send server-side to an HTTPS automation/list-management endpoint; do not
// expose its URL or bearer token in a NEXT_PUBLIC_ environment variable.
export async function POST(request) {
  const webhook = process.env.NEWSLETTER_WEBHOOK_URL;
  if (!webhook) {
    return Response.json(
      { error: "Newsletter subscriptions are not currently available." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  try {
    const endpoint = new URL(webhook);
    if (endpoint.protocol !== "https:") throw new Error("HTTPS webhook required");
  } catch {
    return Response.json(
      { error: "Newsletter configuration needs attention." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (Number(request.headers.get("content-length") || 0) > 4096) {
    return Response.json({ error: "Invalid submission." }, { status: 413 });
  }
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid submission." }, { status: 400 });
  }
  const email = typeof payload?.email === "string" ? payload.email.trim() : "";
  // Honeypot field blocks basic bots without sending contact data to third parties.
  if (payload?.website) return Response.json({ ok: true });
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  try {
    const headers = { "Content-Type": "application/json" };
    if (process.env.NEWSLETTER_WEBHOOK_TOKEN) {
      headers.Authorization = `Bearer ${process.env.NEWSLETTER_WEBHOOK_TOKEN}`;
    }
    const response = await fetch(webhook, {
      method: "POST",
      headers,
      body: JSON.stringify({ email, source: "corruptionfiles.com" }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Newsletter provider rejected submission");
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json(
      { error: "Subscription could not be completed. Please try again later." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
