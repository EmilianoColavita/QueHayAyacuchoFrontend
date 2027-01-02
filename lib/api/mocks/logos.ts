// Logos de prueba de los comercios inventados (USE_MOCKS=true): SVG livianos en data URI, con
// los colores de cada comercio (no los de la marca del sitio). Son rectangulares (16:10), como
// el bloque de «Comercios que auspician»; en la tarjeta en línea se recortan a un cuadrado, así que
// el texto va dentro del cuadrado central (x de 30 a 130).

const svg = (fondo: string, contenido: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="${fondo}"/>${contenido}</svg>`,
  )}`;

const serif = "font-family='Georgia,serif' text-anchor='middle'";
const sans = "font-family='Arial,Helvetica,sans-serif' text-anchor='middle'";
const mono = "font-family='Courier New,monospace' text-anchor='middle'";

export const logosMock = {
  donTano: svg(
    "#C0392B",
    `<text x="80" y="38" ${serif} font-size="20" fill="#FBEFD9" letter-spacing="2" font-weight="700">DON</text>` +
      `<text x="80" y="70" ${serif} font-size="32" fill="#FBEFD9" letter-spacing="1" font-weight="700">TANO</text>` +
      `<text x="80" y="86" ${serif} font-size="9" fill="#FBEFD9" letter-spacing="2" font-weight="700">PIZZERÍA</text>`,
  ),
  elAncla: svg(
    "#1E3A5F",
    `<text x="80" y="32" ${sans} font-size="14" fill="#F2C94C" font-weight="800">EL</text>` +
      `<text x="80" y="64" ${sans} font-size="26" fill="#F2C94C" font-weight="800">ANCLA</text>` +
      `<text x="80" y="82" ${sans} font-size="10" font-weight="600" fill="#F2C94C">ferretería</text>`,
  ),
  remisYa: svg(
    "#FFD166",
    `<text x="80" y="40" ${sans} font-size="22" fill="#1A1A1A" font-weight="800">REMÍS</text>` +
      `<text x="80" y="76" ${sans} font-size="34" fill="#1A1A1A" font-weight="800">YA</text>` +
      `<rect x="40" y="82" width="80" height="5" fill="#1A1A1A"/>`,
  ),
  pampaFria: svg(
    "#2B2118",
    `<circle cx="80" cy="50" r="40" fill="none" stroke="#E9A23B" stroke-width="3"/>` +
      `<text x="80" y="46" ${serif} font-size="19" fill="#E9A23B" font-weight="700">PAMPA</text>` +
      `<text x="80" y="70" ${serif} font-size="19" fill="#E9A23B" font-weight="700">FRÍA</text>`,
  ),
  vestiteBien: svg(
    "#F8D7E0",
    `<text x="80" y="46" ${sans} font-size="24" font-weight="600" fill="#4A1F2E">vestite</text>` +
      `<text x="80" y="74" ${sans} font-size="24" font-weight="600" fill="#4A1F2E">bien</text>`,
  ),
  poloSur: svg(
    "#E3F2FD",
    `<text x="80" y="42" ${sans} font-size="24" fill="#1565C0" font-weight="800">POLO</text>` +
      `<text x="80" y="68" ${sans} font-size="24" fill="#1565C0" font-weight="800">SUR</text>` +
      `<path d="M36 78q11-7 22 0t22 0t22 0t22 0M36 86q11-7 22 0t22 0t22 0t22 0" fill="none" stroke="#1565C0" stroke-width="2.5"/>`,
  ),
  laParada: svg(
    "#2E7D32",
    `<text x="80" y="38" ${sans} font-size="18" fill="#FFFFFF" font-weight="800">LA</text>` +
      `<text x="80" y="66" ${sans} font-size="22" fill="#FFFFFF" font-weight="800">PARADA</text>` +
      `<text x="80" y="84" ${sans} font-size="10" font-weight="600" fill="#FFFFFF">kiosco</text>`,
  ),
  raiz: svg(
    "#EFE6D2",
    `<circle cx="80" cy="50" r="38" fill="#D9C9A3"/>` +
      `<text x="80" y="56" ${serif} font-size="28" font-weight="400" fill="#5B6B3A">raíz</text>` +
      `<text x="80" y="72" ${serif} font-size="9" font-weight="400" fill="#5B6B3A" letter-spacing="1">estudio</text>`,
  ),
  opticaCentro: svg(
    "#0F1B2D",
    `<circle cx="80" cy="50" r="40" fill="none" stroke="#4A90E2" stroke-width="3"/>` +
      `<text x="80" y="46" ${mono} font-size="16" fill="#FFFFFF" font-weight="700">ÓPTICA</text>` +
      `<text x="80" y="70" ${mono} font-size="16" fill="#FFFFFF" font-weight="700">CENTRO</text>`,
  ),
  elRodeo: svg(
    "#6B3E26",
    `<text x="80" y="36" ${sans} font-size="10" font-weight="700" fill="#F3E3C3" letter-spacing="3">ALMACÉN</text>` +
      `<text x="80" y="66" ${serif} font-size="21" fill="#F3E3C3" font-weight="700">El Rodeo</text>` +
      `<rect x="50" y="76" width="60" height="2" fill="#F3E3C3"/>`,
  ),
} as const;
