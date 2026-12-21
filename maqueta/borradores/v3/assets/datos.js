/* Que hay Ayacucho — Maqueta HTML · datos de ejemplo
   Copia simplificada de lib/api/mocks/datos.ts (contrato de lib/api/types.ts).
   Las fechas se calculan relativas a HOY, con varios eventos en el próximo finde.
   Sin datos reales de personas: organizadores e Instagram son institucionales o de ejemplo. */
(function () {
  const img = (id, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

  const categorias = [
    { id: 1, slug: "musica", nombre: "Música", icono: "music" },
    { id: 2, slug: "teatro", nombre: "Teatro", icono: "drama" },
    { id: 3, slug: "ferias", nombre: "Ferias", icono: "store" },
    { id: 4, slug: "deportes", nombre: "Deportes", icono: "trophy" },
    { id: 6, slug: "gastronomia", nombre: "Gastronomía", icono: "utensils" },
    // Como el backend (Flyway V6): «Infantil» pasó a «Otros».
    { id: 7, slug: "otros", nombre: "Otros", icono: "sparkles" },
  ];

  const lugares = [
    { id: 1, slug: "teatro-espanol", nombre: "Teatro Español", direccion: "Alem 1050, Ayacucho", latitud: -37.1512, longitud: -58.4871, imagenUrl: img("1580809361436-42a7ec204889"), googleMapsUrl: null, instagram: "teatroespanolayacucho",
      descripcion: "Sala histórica de la ciudad, con más de cien años de funciones de teatro, música y danza. Platea, palcos y una acústica que sorprende." },
    { id: 2, slug: "bar-la-estacion", nombre: "Bar La Estación", direccion: "Av. Solanet y Rivadavia, Ayacucho", latitud: -37.1478, longitud: -58.4826, imagenUrl: img("1572116469696-31de0f17cc34"), googleMapsUrl: null, instagram: "barlaestacion",
      descripcion: "Bar frente a las vías con música en vivo los fines de semana, peñas y buena picada." },
    { id: 3, slug: "centro-cultural-municipal", nombre: "Centro Cultural Municipal", direccion: "Sarmiento 949, Ayacucho", latitud: -37.1506, longitud: -58.4889, imagenUrl: img("1555396273-367ea4eb4db5"), googleMapsUrl: null, instagram: "culturaayacucho",
      descripcion: "Talleres, muestras, charlas y espectáculos organizados por la Dirección de Cultura." },
    { id: 4, slug: "plaza-san-martin", nombre: "Plaza San Martín", direccion: "Plaza principal, frente a la Municipalidad", latitud: -37.1517, longitud: -58.4857, imagenUrl: null, googleMapsUrl: null, instagram: null,
      descripcion: "El corazón de la ciudad. Escenario de ferias, fiestas populares y música al aire libre." },
    { id: 5, slug: "predio-ferial", nombre: "Predio Ferial", direccion: "Ruta 74, acceso a Ayacucho", latitud: -37.1601, longitud: -58.4692, imagenUrl: img("1553284965-83fd3e82fa5a"), googleMapsUrl: null, instagram: null,
      descripcion: "Sede de la Fiesta Nacional del Ternero y de las grandes celebraciones criollas." },
    // Sin eventos próximos a propósito: sirve para probar el estado vacío del detalle de lugar.
    { id: 6, slug: "biblioteca-popular", nombre: "Biblioteca Popular", direccion: "Calle de ejemplo 100, Ayacucho", latitud: -37.1523, longitud: -58.4879, imagenUrl: null, googleMapsUrl: null, instagram: null,
      descripcion: "Biblioteca con sala de lectura, préstamo de libros y actividades culturales." },
  ];

  const cultura = { nombre: "Dirección de Cultura de Ayacucho", instagram: "culturaayacucho" };

  // dia: offset desde hoy (negativo = pasado) o "vie" | "sab" | "dom" del próximo finde.
  // Sin "inicio" => horaAConfirmar. "dias" => evento de varios días.
  const semillas = [
    { slug: "muestra-anual-de-danzas", titulo: "Muestra anual de danzas", dia: -4, inicio: "20:00", fin: "22:00", precio: 2000, gratis: false, imagenUrl: img("1533174072545-7a4b6ad7a6c3"), destacado: false, categoria: "teatro", lugar: "teatro-espanol", organizador: cultura, linkEntradas: null,
      descripcion: "Cierre de año de los talleres municipales de danza." },
    { slug: "pena-folklorica-de-bienvenida", titulo: "Peña folklórica de bienvenida", dia: 0, inicio: "21:00", fin: "01:00", precio: 3000, gratis: false, imagenUrl: img("1460723237483-7a6dc9d0b212"), destacado: false, categoria: "musica", lugar: "bar-la-estacion", organizador: null, linkEntradas: null,
      descripcion: "Guitarreada, empanadas y baile hasta tarde. Traé tu instrumento." },
    { slug: "rock-en-la-estacion", titulo: "Rock en La Estación", dia: "vie", inicio: "23:00", fin: "02:00", precio: 4000, gratis: false, imagenUrl: img("1516450360452-9312f5e86fc7"), destacado: false, categoria: "musica", lugar: "bar-la-estacion", organizador: null, linkEntradas: "https://example.com/entradas",
      descripcion: "Tres bandas de la zona en una noche de rock bien arriba." },
    { slug: "la-banda-del-pueblo", titulo: "La Banda del Pueblo", dia: "sab", inicio: "20:30", fin: "22:30", precio: null, gratis: true, imagenUrl: img("1501386761578-eac5c94b800a"), destacado: false, categoria: "musica", lugar: "plaza-san-martin", organizador: cultura, linkEntradas: null,
      descripcion: "Concierto al aire libre de la banda municipal, con repertorio popular y folklórico. Traé tu reposera." },
    { slug: "el-amor-es-un-cuento", titulo: "El amor es un cuento", dia: "sab", inicio: "21:00", fin: "22:30", precio: 5000, gratis: false, imagenUrl: img("1503095396549-807759245b35"), destacado: true, categoria: "teatro", lugar: "teatro-espanol", organizador: { nombre: "Elenco Teatro Español", instagram: "teatroespanolayacucho" }, linkEntradas: "https://example.com/entradas",
      descripcion: "Comedia romántica del elenco estable del Teatro Español. Una historia de pueblo, cartas perdidas y segundas oportunidades." },
    { slug: "feria-de-emprendedores", titulo: "Feria de Emprendedores", dia: "dom", inicio: "16:00", fin: "21:00", precio: null, gratis: true, imagenUrl: img("1488459716781-31db52582fe9"), destacado: true, categoria: "ferias", lugar: "plaza-san-martin", organizador: cultura, linkEntradas: null,
      descripcion: "Más de 40 puestos de productores y emprendedores locales: comida, artesanías, ropa y plantas." },
    { slug: "tarde-de-juegos", titulo: "Tarde de Juegos", dia: "dom", inicio: "17:00", fin: "19:30", precio: null, gratis: true, imagenUrl: img("1503454537195-1dcabb73ffb9"), destacado: false, categoria: "otros", lugar: "centro-cultural-municipal", organizador: cultura, linkEntradas: null,
      descripcion: "Inflables, juegos de kermés y merienda para chicos y chicas de 3 a 10 años." },
    { slug: "torneo-de-futbol-infantil", titulo: "Torneo de fútbol infantil", dia: 3, precio: null, gratis: true, imagenUrl: img("1574629810360-7efbbe195018"), destacado: false, categoria: "deportes", lugar: null, organizador: null, linkEntradas: null,
      descripcion: "Categorías 2014 a 2018. Inscripción en el lugar." },
    { slug: "cena-de-campo-y-vinos", titulo: "Cena de campo y vinos", dia: 6, inicio: "21:00", fin: "00:30", precio: 18000, gratis: false, imagenUrl: img("1414235077428-338989a2e8c0"), destacado: false, categoria: "gastronomia", lugar: "centro-cultural-municipal", organizador: null, linkEntradas: "https://example.com/entradas",
      descripcion: "Menú de cinco pasos con productos de la zona y degustación de vinos." },
    { slug: "la-casa-de-bernarda-alba-elenco-local", titulo: "“La casa de Bernarda Alba” — elenco local", dia: 8, inicio: "21:00", fin: "22:45", precio: 5000, gratis: false, imagenUrl: null, destacado: false, categoria: "teatro", lugar: "teatro-espanol", organizador: null, linkEntradas: null,
      descripcion: "Versión del clásico de Lorca a cargo del taller de teatro de adultos." },
    { slug: "fiesta-de-la-tradicion", titulo: "Fiesta de la Tradición", dia: 10, dias: 3, inicio: "10:00", fin: "23:00", precio: null, gratis: true, imagenUrl: img("1553284965-83fd3e82fa5a"), destacado: true, categoria: "ferias", lugar: "predio-ferial", organizador: cultura, linkEntradas: null,
      descripcion: "Tres días de jineteadas, desfile de agrupaciones gauchas, peñas, patio de comidas y artesanos." },
    { slug: "bicicleteada-nocturna", titulo: "Bicicleteada nocturna", dia: 12, inicio: "20:00", fin: "22:00", precio: null, gratis: true, imagenUrl: img("1517649763962-0c623066013b"), destacado: false, categoria: "deportes", lugar: "plaza-san-martin", organizador: null, linkEntradas: null,
      descripcion: "Recorrido de 12 km por la ciudad. Llevá luces y casco." },
    { slug: "festival-de-verano", titulo: "Festival de Verano", dia: 18, inicio: "19:00", fin: "01:00", precio: 6000, gratis: false, imagenUrl: img("1470229722913-7c0e2dbbafd3"), destacado: false, categoria: "musica", lugar: "predio-ferial", organizador: null, linkEntradas: "https://example.com/entradas",
      descripcion: "Bandas regionales, food trucks y feria de diseño." },
    { slug: "titeres-en-la-plaza", titulo: "Títeres en la plaza", dia: 24, inicio: "18:30", fin: "19:30", precio: null, gratis: true, imagenUrl: null, destacado: false, categoria: "otros", lugar: "plaza-san-martin", organizador: null, linkEntradas: null,
      descripcion: "Función de títeres para toda la familia." },
    { slug: "noche-de-tango", titulo: "Noche de tango", dia: 27, inicio: "21:30", fin: "00:30", precio: 3500, gratis: false, imagenUrl: img("1514525253161-7a46d19cd819"), destacado: false, categoria: "musica", lugar: "teatro-espanol", organizador: null, linkEntradas: null,
      descripcion: "Orquesta típica en vivo y clase abierta para principiantes." },
  ];

  // ── Fechas relativas a hoy ──
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const sumar = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  // Próximo finde: viernes a domingo (si hoy es sáb/dom, el finde en curso).
  const dow = hoy.getDay(); // 0 dom … 6 sáb
  const offViernes = dow === 0 ? -2 : dow === 6 ? -1 : 5 - dow;
  const viernes = sumar(hoy, offViernes);
  const finde = { vie: viernes, sab: sumar(viernes, 1), dom: sumar(viernes, 2) };

  const conHora = (d, hhmm) => { const [h, m] = hhmm.split(":").map(Number); const x = new Date(d); x.setHours(h, m, 0, 0); return x; };

  const cat = (slug) => { const c = categorias.find((x) => x.slug === slug); return { slug: c.slug, nombre: c.nombre, icono: c.icono }; };
  const lug = (slug) => lugares.find((x) => x.slug === slug) || null;

  const eventos = semillas.map((s, i) => {
    const base = typeof s.dia === "number" ? sumar(hoy, s.dia) : finde[s.dia];
    let fechaInicio, fechaFin, horaAConfirmar = false;
    if (!s.inicio) {
      horaAConfirmar = true; fechaInicio = conHora(base, "00:00"); fechaFin = conHora(base, "23:59");
    } else {
      fechaInicio = conHora(base, s.inicio);
      const finDia = s.dias ? sumar(base, s.dias - 1) : base;
      fechaFin = s.fin ? conHora(finDia, s.fin) : null;
      if (fechaFin && fechaFin <= fechaInicio) fechaFin = sumar(fechaFin, 1); // cruza medianoche
    }
    return { id: i + 1, slug: s.slug, titulo: s.titulo, fechaInicio, fechaFin, horaAConfirmar, precio: s.precio, gratis: s.gratis, imagenUrl: s.imagenUrl,
      destacado: s.destacado, categoria: cat(s.categoria), lugar: s.lugar ? lug(s.lugar) : null, descripcion: s.descripcion, linkEntradas: s.linkEntradas, organizador: s.organizador };
  }).sort((a, b) => a.fechaInicio - b.fechaInicio);

  const ahora = new Date();
  const yaPaso = (e) => (e.fechaFin || e.fechaInicio) < ahora;
  const proximos = eventos.filter((e) => !yaPaso(e));

  lugares.forEach((l) => {
    l.proximosEventos = proximos.filter((e) => e.lugar && e.lugar.slug === l.slug);
    l.cantidadProximosEventos = l.proximosEventos.length;
  });

  window.QH_DATOS = { categorias, lugares, eventos, proximos, finde, hoy, yaPaso };
})();
