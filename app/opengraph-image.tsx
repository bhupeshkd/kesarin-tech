import { ImageResponse } from "next/og";

export const alt = "Kesarin Tech — Intelligent Software & AI Automation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// Fully static (build-time rendered) — also required for `output: "export"`.
export const dynamic = "force-static";

// Statically generated at build time. Social preview for LinkedIn, X, WhatsApp, Slack.
export default function OpengraphImage() {
  const nodes = [
    [930, 140], [1040, 220], [1080, 360], [1010, 480], [880, 520], [770, 430], [760, 280], [850, 180], [960, 330],
  ];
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
        {/* constellation */}
        {nodes.map(([x, y], i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: i % 3 === 0 ? 22 : 14,
              height: i % 3 === 0 ? 22 : 14,
              borderRadius: 999,
              background: i % 3 === 0 ? "#f97316" : "#38bdf8",
              boxShadow: i % 3 === 0 ? "0 0 40px #f97316" : "0 0 24px #38bdf8",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 790,
            top: 170,
            width: 300,
            height: 300,
            borderRadius: 999,
            border: "2px solid rgba(56,189,248,0.35)",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", padding: "72px 80px", width: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: "#0f2942",
                border: "2px solid #38bdf8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
                fontWeight: 800,
              }}
            >
              KT
            </div>
            <div style={{ fontSize: 34, fontWeight: 700 }}>Kesarin Tech</div>
          </div>

          <div
            style={{
              marginTop: 56,
              display: "flex",
              fontSize: 18,
              letterSpacing: 3,
              color: "#f97316",
              fontWeight: 700,
            }}
          >
            ENGINEERING-FIRST SOFTWARE &amp; AI STUDIO
          </div>
          <div style={{ marginTop: 20, fontSize: 60, fontWeight: 800, lineHeight: 1.08, display: "flex", flexWrap: "wrap" }}>
            Intelligent Software &amp; AI Automations That Scale.
          </div>
          <div style={{ marginTop: 28, fontSize: 24, color: "#94a3b8", lineHeight: 1.4 }}>
            Custom AI agents · CRM pipelines · High-performance web apps
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
