// Ícono para la pantalla de inicio de iOS (PNG 180×180), con el mismo dibujo que app/icon.svg:
// la «Q» de «Qué hay» con el destello terracota, sobre el verde bosque.
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#1f4d3a" }}>
        <svg viewBox="0 0 32 32" width="180" height="180" fill="none" strokeLinecap="round">
          <circle cx="14.5" cy="17.5" r="7.2" stroke="#fbf7f0" strokeWidth="4.2" />
          <path d="M18.6 21.6 24 27" stroke="#fbf7f0" strokeWidth="4.2" />
          <path d="M22.4 8.6 21.6 6" stroke="#e8622c" strokeWidth="2.2" />
          <path d="M25.2 9.4 26.6 5.2" stroke="#e8622c" strokeWidth="2.2" />
          <path d="M27 11.6 29.4 10" stroke="#e8622c" strokeWidth="2.2" />
        </svg>
      </div>
    ),
    size,
  );
}
