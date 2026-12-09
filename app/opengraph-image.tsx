import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Kesarin Tech | Software Development, AI Solutions & Automation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// Fully static (build-time rendered) — also required for `output: "export"`.
export const dynamic = "force-static";

// The official dark-background logo (transparent PNG), read once at build time.
const logoData = await readFile(join(process.cwd(), "public/brand/kesarin-logo-dark.png"), "base64");
const logoSrc = `data:image/png;base64,${logoData}`;

// Statically generated at build time. Social preview for LinkedIn, X, WhatsApp, Slack.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(135deg, #070d19 0%, #0e172a 55%, #0f2942 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        {/* soft brand glow behind the logo */}
        <div
          style={{
            position: "absolute",
            left: 700,
            top: 70,
            width: 480,
            height: 480,
            borderRadius: 999,
            background: "radial-gradient(circle, rgba(249,115,22,0.18) 0%, rgba(249,115,22,0) 70%)",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 80px", width: 700 }}>
          <div
            style={{
              display: "flex",
              fontSize: 18,
              letterSpacing: 3,
              color: "#f97316",
              fontWeight: 700,
            }}
          >
            ENGINEERING-FIRST SOFTWARE &amp; AI COMPANY
          </div>
          <div style={{ marginTop: 20, fontSize: 60, fontWeight: 800, lineHeight: 1.08, display: "flex", flexWrap: "wrap" }}>
            Engineering Intelligent Software &amp; AI Solutions.
          </div>
          <div style={{ marginTop: 28, fontSize: 24, color: "#94a3b8", lineHeight: 1.4 }}>
            Custom software · Web applications · AI &amp; workflow automation
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 500 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> */}
          <img src={logoSrc} width={416} height={470} alt="" />
        </div>
      </div>
    ),
    { ...size },
  );
}
