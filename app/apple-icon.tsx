// Ícono para la pantalla de inicio de iOS (PNG 180×180), con el mismo dibujo que app/icon.svg:
// el bloque verde con la «Q» de «Qué hay» y la pastilla terracota de «AYACUCHO», sobre crema.
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#fbf7f0" }}>
        <svg viewBox="-2 -2 36 36" width="180" height="180">
          <g transform="rotate(-6 16 16)">
            <rect x="1.5" y="2.5" width="27" height="24" rx="6" fill="#1f4d3a" />
            <circle cx="14" cy="13.6" r="6.2" fill="none" stroke="#fbf7f0" strokeWidth="3.6" />
            <path d="M17.6 17.4 21.4 21.2" fill="none" stroke="#fbf7f0" strokeWidth="3.6" strokeLinecap="round" />
            <rect x="11.5" y="23" width="19.5" height="7.5" rx="3.75" fill="#b8461b" stroke="#fbf7f0" strokeWidth="1.4" />
          </g>
        </svg>
      </div>
    ),
    size,
  );
}
