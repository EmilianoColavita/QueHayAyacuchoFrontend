/* Que hay Ayacucho — Maqueta del panel · datos de ejemplo
   Copian la forma de los DTOs del backend (/api/v1/admin/*):
   EventoAdmin, NoticiaAdmin, LugarAdmin, CategoriaAdmin. Fechas relativas a HOY.
   Sin datos reales de personas: emails @example.com, organizadores institucionales o inventados. */
(function () {
  const img = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${Math.round(w * 630 / 1200)}&q=70`;

  // GET /admin/categorias → CategoriaAdmin { id, slug, nombre, icono, cantidadEventos }
  const categorias = [
    { id: 1, slug: "musica", nombre: "Música", icono: "music" },
    { id: 2, slug: "teatro", nombre: "Teatro", icono: "drama" },
    { id: 3, slug: "ferias", nombre: "Ferias", icono: "store" },
    { id: 4, slug: "deportes", nombre: "Deportes", icono: "trophy" },
    { id: 6, slug: "gastronomia", nombre: "Gastronomía", icono: "utensils" },
    { id: 7, slug: "otros", nombre: "Otros", icono: "sparkles" },
  ];

  // GET /admin/lugares → LugarAdmin
  const lugares = [
    { id: 1, slug: "teatro-espanol", nombre: "Teatro Español", direccion: "Alem 1050, Ayacucho", latitud: -37.1512, longitud: -58.4871, imagenUrl: img("1580809361436-42a7ec204889", 600), instagram: "teatroespanolayacucho", googlePlaceId: "ChIJ-ejemplo-teatro", googleMapsUrl: "https://maps.google.com/?cid=1", descripcion: "Sala histórica de la ciudad." },
    { id: 2, slug: "bar-la-estacion", nombre: "Bar La Estación", direccion: "Av. Solanet y Rivadavia, Ayacucho", latitud: -37.1478, longitud: -58.4826, imagenUrl: img("1572116469696-31de0f17cc34", 600), instagram: "barlaestacion", googlePlaceId: "ChIJ-ejemplo-bar", googleMapsUrl: "https://maps.google.com/?cid=2", descripcion: "Bar frente a las vías con música en vivo." },
    { id: 3, slug: "centro-cultural-municipal", nombre: "Centro Cultural Municipal", direccion: "Sarmiento 949, Ayacucho", latitud: -37.1506, longitud: -58.4889, imagenUrl: img("1555396273-367ea4eb4db5", 600), instagram: "culturaayacucho", googlePlaceId: null, googleMapsUrl: null, descripcion: "Talleres, muestras y espectáculos." },
    { id: 4, slug: "plaza-san-martin", nombre: "Plaza San Martín", direccion: "Plaza principal, frente a la Municipalidad", latitud: -37.1517, longitud: -58.4857, imagenUrl: null, instagram: null, googlePlaceId: null, googleMapsUrl: null, descripcion: "El corazón de la ciudad." },
    { id: 5, slug: "predio-ferial", nombre: "Predio Ferial", direccion: "Ruta 74, acceso a Ayacucho", latitud: -37.1601, longitud: -58.4692, imagenUrl: img("1553284965-83fd3e82fa5a", 600), instagram: null, googlePlaceId: null, googleMapsUrl: null, descripcion: "Sede de las grandes celebraciones criollas." },
    { id: 6, slug: "biblioteca-popular", nombre: "Biblioteca Popular", direccion: "Calle de ejemplo 100, Ayacucho", latitud: -37.1523, longitud: -58.4879, imagenUrl: null, instagram: null, googlePlaceId: null, googleMapsUrl: null, descripcion: null },
    // Creado solo por una propuesta (Places de Google): el backend lo crea al recibirla, antes de moderarla.
    { id: 7, slug: "club-social-y-deportivo", nombre: "Club Social y Deportivo", direccion: "Calle de ejemplo 450, Ayacucho", latitud: -37.1490, longitud: -58.4840, imagenUrl: null, instagram: null, googlePlaceId: "ChIJ-ejemplo-club", googleMapsUrl: "https://maps.google.com/?cid=7", descripcion: null },
  ];

  const cultura = { id: 1, nombre: "Dirección de Cultura de Ayacucho", email: null, telefono: null, instagram: "culturaayacucho" };

  // dia: offset desde hoy. llego: horas desde que llegó la propuesta (creadoEn).
  // estado: PUBLICADO | PENDIENTE | RECHAZADO · origen: ADMIN | FORMULARIO | INSTAGRAM
  const semillas = [
    { titulo: "Muestra anual de danzas", dia: -4, inicio: "20:00", fin: "22:00", precio: 2000, imagen: "1533174072545-7a4b6ad7a6c3", cat: "teatro", lugar: 1, org: cultura, estado: "PUBLICADO", origen: "ADMIN" },
    { titulo: "Peña folklórica de bienvenida", dia: 0, inicio: "21:00", fin: "01:00", precio: 3000, imagen: "1460723237483-7a6dc9d0b212", cat: "musica", lugar: 2, estado: "PUBLICADO", origen: "FORMULARIO", contacto: "pena@example.com" },
    { titulo: "Rock en La Estación", dia: 2, inicio: "23:00", fin: "02:00", precio: 4000, imagen: "1516450360452-9312f5e86fc7", cat: "musica", lugar: 2, estado: "PUBLICADO", origen: "ADMIN", entradas: "https://example.com/entradas" },
    { titulo: "La Banda del Pueblo", dia: 3, inicio: "20:30", fin: "22:30", gratis: true, imagen: "1501386761578-eac5c94b800a", cat: "musica", lugar: 4, org: cultura, estado: "PUBLICADO", origen: "ADMIN" },
    { titulo: "El amor es un cuento", dia: 3, inicio: "21:00", fin: "22:30", precio: 5000, imagen: "1503095396549-807759245b35", cat: "teatro", lugar: 1, estado: "PUBLICADO", origen: "ADMIN", destacado: true, destacadoHasta: 4, entradas: "https://example.com/entradas",
      desc: "Comedia romántica del elenco estable del Teatro Español. Una historia de pueblo, cartas perdidas y segundas oportunidades." },
    { titulo: "Feria de Emprendedores", dia: 4, inicio: "16:00", fin: "21:00", gratis: true, imagen: "1488459716781-31db52582fe9", cat: "ferias", lugar: 4, org: cultura, estado: "PUBLICADO", origen: "ADMIN", destacado: true },
    { titulo: "Torneo de fútbol infantil", dia: 5, gratis: true, imagen: "1574629810360-7efbbe195018", cat: "deportes", lugar: null, estado: "PUBLICADO", origen: "FORMULARIO", contacto: "torneo@example.com" },
    { titulo: "Cena de campo y vinos", dia: 8, inicio: "21:00", fin: "00:30", precio: 18000, imagen: "1414235077428-338989a2e8c0", cat: "gastronomia", lugar: 3, estado: "PUBLICADO", origen: "ADMIN" },
    { titulo: "Fiesta de la Tradición", dia: 12, dias: 3, inicio: "10:00", fin: "23:00", gratis: true, imagen: "1553284965-83fd3e82fa5a", cat: "ferias", lugar: 5, org: cultura, estado: "PUBLICADO", origen: "ADMIN", destacado: true },
    { titulo: "Festival de Verano", dia: 18, inicio: "19:00", fin: "01:00", precio: 6000, imagen: "1470229722913-7c0e2dbbafd3", cat: "musica", lugar: 5, estado: "PENDIENTE", origen: "ADMIN" },
    // Cola de moderación (propuestas del formulario «Publicá tu evento»)
    { titulo: "Clases abiertas de folklore", dia: 6, inicio: "19:00", fin: "21:00", gratis: true, imagen: "1504609813442-a8924e83f76e", cat: "otros", lugar: 3, estado: "PENDIENTE", origen: "FORMULARIO", llego: 50, contacto: "taller.folklore@example.com", org: { id: 9, nombre: "Taller de Folklore Raíces", email: "taller.folklore@example.com", telefono: null, instagram: "tallerraices_ejemplo" },
      desc: "Clase abierta y gratuita para todas las edades. No hace falta experiencia: vení con ropa cómoda. Al final, ronda de chacareras con músicos en vivo." },
    { titulo: "Rock en la Estación (2da fecha)", dia: 2, inicio: "23:30", fin: "03:00", precio: 4000, imagen: null, cat: "musica", lugar: 2, estado: "PENDIENTE", origen: "FORMULARIO", llego: 20, contacto: "bandas@example.com", org: { id: 10, nombre: "Colectivo de bandas", email: "bandas@example.com", telefono: null, instagram: null },
      desc: "Segunda fecha del ciclo. Tocan tres bandas de la zona." },
    { titulo: "Campeonato de truco", dia: 9, gratis: false, precio: 2500, imagen: "1529480384838-c1681c84aca5", cat: "otros", lugar: 7, estado: "PENDIENTE", origen: "FORMULARIO", llego: 6, contacto: "club@example.com", org: { id: 11, nombre: "Club Social y Deportivo", email: "club@example.com", telefono: null, instagram: null },
      desc: "Parejas libres. Inscripción en el lugar desde las 20. Premios para los tres primeros puestos." },
    { titulo: "Feria americana solidaria", dia: 10, inicio: "10:00", fin: "18:00", gratis: true, imagen: "1441986300917-64674bd600d8", cat: "ferias", lugar: null, estado: "PENDIENTE", origen: "FORMULARIO", llego: 2, contacto: "solidaria@example.com", org: null,
      desc: "Ropa, libros y juguetes a precios populares. Lo recaudado va para la sala de primeros auxilios del barrio." },
    // Rechazadas
    { titulo: "Venta de celulares usados", dia: 7, gratis: false, precio: null, imagen: null, cat: "otros", lugar: null, estado: "RECHAZADO", origen: "FORMULARIO", llego: 96, contacto: "ventas@example.com", desc: "No es un evento." },
  ];

  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const ahora = new Date();
  const sumar = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const conHora = (d, hhmm) => { const [h, m] = hhmm.split(":").map(Number); const x = new Date(d); x.setHours(h, m, 0, 0); return x; };
  const slugDe = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const catRef = (slug) => { const c = categorias.find((x) => x.slug === slug); return { slug: c.slug, nombre: c.nombre, icono: c.icono }; };

  const eventos = semillas.map((s, i) => {
    const base = sumar(hoy, s.dia);
    let fechaInicio, fechaFin, horaAConfirmar = false;
    if (!s.inicio) { horaAConfirmar = true; fechaInicio = conHora(base, "00:00"); fechaFin = conHora(base, "23:59"); }
    else {
      fechaInicio = conHora(base, s.inicio);
      fechaFin = s.fin ? conHora(s.dias ? sumar(base, s.dias - 1) : base, s.fin) : null;
      if (fechaFin && fechaFin <= fechaInicio) fechaFin = sumar(fechaFin, 1);
    }
    const creadoEn = new Date(ahora - (s.llego ?? 24 * (20 - i)) * 36e5);
    const l = s.lugar ? lugares.find((x) => x.id === s.lugar) : null;
    const destacadoHasta = s.destacadoHasta ? conHora(sumar(hoy, s.destacadoHasta), "23:59") : null;
    return {
      id: 100 + i, slug: slugDe(s.titulo), titulo: s.titulo, descripcion: s.desc ?? null,
      fechaInicio, fechaFin, horaAConfirmar,
      precio: s.gratis ? null : (s.precio ?? null), gratis: !!s.gratis, linkEntradas: s.entradas ?? null,
      imagenUrl: s.imagen ? img(s.imagen) : null, estado: s.estado,
      destacado: !!s.destacado, destacadoHasta, destacadoVigente: !!s.destacado && (!destacadoHasta || destacadoHasta > ahora),
      origen: s.origen, origenRef: null, contactoEmail: s.contacto ?? null,
      categoria: catRef(s.cat), lugar: l ? { id: l.id, slug: l.slug, nombre: l.nombre } : null,
      organizador: s.org ?? null, creadoEn, actualizadoEn: creadoEn,
    };
  });

  const yaPaso = (e) => (e.fechaFin || e.fechaInicio) < ahora;
  // Cola: PENDIENTE, del más viejo al más nuevo según cuándo llegó (como el backend).
  const pendientes = eventos.filter((e) => e.estado === "PENDIENTE").sort((a, b) => a.creadoEn - b.creadoEn);
  const propuestas = pendientes.filter((e) => e.origen === "FORMULARIO");
  const rechazadas = eventos.filter((e) => e.estado === "RECHAZADO");

  categorias.forEach((c) => { c.cantidadEventos = eventos.filter((e) => e.categoria.slug === c.slug).length; });
  lugares.forEach((l) => {
    l.actualizadoEn = sumar(hoy, -l.id * 3);
    l.cantidadEventos = eventos.filter((e) => e.lugar && e.lugar.id === l.id).length; // propuesta: no viene en LugarAdmin
  });

  // GET /admin/noticias → NoticiaAdmin { id, slug, titulo, resumen, contenido, imagenUrl, publicadaEn, estado, visible, actualizadoEn }
  const noticia = (id, titulo, resumen, imagen, diasPublicada, estado) => {
    const publicadaEn = diasPublicada == null ? null : conHora(sumar(hoy, diasPublicada), "09:00");
    const visible = estado === "PUBLICADO" && publicadaEn != null && publicadaEn <= ahora;
    return { id, slug: slugDe(titulo), titulo, resumen, contenido: resumen + "\n\nTexto completo de la noticia de ejemplo.", imagenUrl: imagen ? img(imagen) : null,
      publicadaEn, estado, visible, actualizadoEn: sumar(hoy, Math.min(diasPublicada ?? 0, 0)) };
  };
  const noticias = [
    noticia(1, "Abrió la inscripción a los talleres de verano", "Cerámica, guitarra, teatro y murga para chicos y grandes en el Centro Cultural.", "1452860606245-08befc0ff44b", 3, "PUBLICADO"),
    noticia(2, "Se viene la Fiesta de la Tradición", "Tres días de jineteadas, peñas y artesanos en el Predio Ferial.", "1553284965-83fd3e82fa5a", 0, "PUBLICADO"),
    noticia(3, "El Teatro Español renueva sus butacas", "La sala histórica estrena platea y mejora la accesibilidad.", "1580809361436-42a7ec204889", -2, "PUBLICADO"),
    noticia(4, "Balance de la temporada de ferias", "Más de 40 emprendedores participaron este año.", null, -9, "PUBLICADO"),
    noticia(5, "Convocatoria para bandas locales", "Borrador: falta confirmar fechas con la Dirección de Cultura.", null, null, "PENDIENTE"),
    noticia(6, "Nota duplicada sobre el carnaval", "Se ocultó porque ya estaba publicada.", null, -20, "RECHAZADO"),
  ].sort((a, b) => (b.publicadaEn ?? ahora) - (a.publicadaEn ?? ahora));

  window.QA_DATOS = { categorias, lugares, eventos, pendientes, propuestas, rechazadas, noticias, hoy, ahora, yaPaso, sumar };
})();
