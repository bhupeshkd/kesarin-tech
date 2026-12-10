import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Digits only (ignoring +, spaces and dashes): 7–15 digits, per international numbers. */
const PHONE_RE = /^\+?[\d\s-]{7,20}$/;
const phoneDigits = (v: string) => v.replace(/\D/g, "");

type Inquiry = {
  name?: string;
  email?: string;
  phone?: string;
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
  const phone = (data.phone ?? "").trim();
  const company = (data.company ?? "").trim();
  const service = (data.service ?? "").trim();
  const brief = (data.brief ?? "").trim();
  // Same rules as the form: name, a valid email, a service and a brief are
  // required; phone, company and budget are optional (phone validated only
  // when provided).
  const phoneInvalid =
    phone.length > 0 &&
    (!PHONE_RE.test(phone) || phoneDigits(phone).length < 7 || phoneDigits(phone).length > 15);
  if (
    name.length < 2 ||
    phoneInvalid ||
    !EMAIL_RE.test(email) ||
    (company.length > 0 && company.length < 2) ||
    !service ||
    brief.length < 20 ||
    brief.length > 2000
  ) {
    return NextResponse.json({ ok: false, error: "Validation failed" }, { status: 422 });
  }

  const inquiry = {
    name,
    email,
    phone: phone.slice(0, 30),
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
