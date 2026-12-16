import { ImageResponse } from "next/og";

// Share card for the homepage and any page without its own (course and
// professor pages define theirs). Static, so it's rendered once at build.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Purpleprint: course and professor reviews for Western Engineering";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0A0912",
          padding: 72,
          color: "#EEEDF5",
          fontFamily: "monospace",
        }}
      >
        <div style={{ display: "flex", width: 64, height: 8, background: "#A78BFA" }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 32, letterSpacing: 4, color: "#A29DB6", textTransform: "uppercase" }}>
            Western Engineering
          </div>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700, marginTop: 16 }}>
            Know before you register.
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#A29DB6", marginTop: 24, maxWidth: 900 }}>
            Course and professor reviews, degree roadmaps and prerequisite paths.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#A29DB6", letterSpacing: 2 }}>PURPLEPRINT</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
