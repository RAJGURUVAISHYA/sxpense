import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "radial-gradient(circle at top, rgba(16,185,129,0.18), transparent 38%), linear-gradient(180deg, #fafaf9 0%, #f4f4f5 100%)",
          padding: "56px",
          color: "#09090b",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div
            style={{
              width: "92px",
              height: "92px",
              borderRadius: "30px",
              border: "1px solid rgba(9,9,11,0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#ffffff",
            }}
          >
            <svg width="48" height="48" viewBox="0 0 40 40" fill="none">
              <path
                d="M27.6 10.4H17.2c-3 0-5.4 2.4-5.4 5.4 0 1.7.8 3.2 2.1 4.2l8.2 5.8c1.1.8 1.8 2 1.8 3.3 0 2.2-1.8 4-4 4h-7.5"
                stroke="#09090b"
                strokeWidth="2.7"
                strokeLinecap="round"
              />
              <path
                d="M14 10.2 26 29.8"
                stroke="#10b981"
                strokeWidth="2.7"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 600,
              letterSpacing: "-0.06em",
            }}
          >
            {siteConfig.name}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 78,
              lineHeight: 1,
              fontWeight: 600,
              letterSpacing: "-0.08em",
              maxWidth: "950px",
            }}
          >
            Minimal expense tracking and bill splitting.
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: "#3f3f46",
              maxWidth: "860px",
            }}
          >
            Cleaner personal budgets, shared group spending, and faster settlement clarity.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 24,
            color: "#52525b",
          }}
        >
          <div>Developed with love by ipixl</div>
          <div>ipixl.in</div>
        </div>
      </div>
    ),
    size
  );
}
