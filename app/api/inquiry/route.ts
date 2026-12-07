import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Inquiry = {
  name?: string;
  email?: string;
  company?: string;
  service?: string;
  budget?: string;
  brief?: string;
};

/**
 * Receives Project Discovery form submissions.
 * Server-side validation mirrors the client. Wire the TODO below to your CRM
 * (GoHighLevel webhook, Supabase insert, email provider, etc.).
 */
export async function POST(req: Request) {
  let data: Inquiry;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const name = (data.name ?? "").trim();
  const email = (data.email ?? "").trim();
  if (name.length < 2 || !EMAIL_RE.test(email) || (data.brief ?? "").length > 2000) {
    return NextResponse.json({ ok: false, error: "Validation failed" }, { status: 422 });
  }

  const inquiry = {
    name,
    email,
    company: (data.company ?? "").slice(0, 200),
    service: (data.service ?? "").slice(0, 100),
    budget: (data.budget ?? "").slice(0, 50),
    brief: (data.brief ?? "").slice(0, 2000),
    receivedAt: new Date().toISOString(),
  };

  // Forward to a CRM / automation webhook when configured.
  const webhook = process.env.INQUIRY_WEBHOOK_URL;
  if (webhook) {
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inquiry),
      });
    } catch (err) {
      console.error("[inquiry] webhook delivery failed", err);
      return NextResponse.json({ ok: false, error: "Delivery failed" }, { status: 502 });
    }
  } else {
    console.info("[inquiry] received (set INQUIRY_WEBHOOK_URL to forward):", inquiry.email, inquiry.service);
  }

  return NextResponse.json({ ok: true });
}
