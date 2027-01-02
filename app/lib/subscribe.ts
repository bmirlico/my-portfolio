const ENDPOINT =
  import.meta.env.VITE_NEWSLETTER_SUBSCRIBE_URL || "https://thelearningmachine.dev/api/newsletter/subscribe";

export type SubscribeResult = "ok" | "already" | "invalid" | "error";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function subscribe(email: string): Promise<SubscribeResult> {
  if (!EMAIL_RE.test(email)) return "invalid";
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const body = (await res.json().catch(() => ({}))) as { alreadySubscribed?: boolean };
    if (res.status === 400) return "invalid";
    if (!res.ok) return "error";
    return body.alreadySubscribed ? "already" : "ok";
  } catch {
    return "error";
  }
}
