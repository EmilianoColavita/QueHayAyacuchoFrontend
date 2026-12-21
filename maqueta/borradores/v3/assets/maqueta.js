/* Que hay Ayacucho — Maqueta HTML · shell compartido
   - Pinta el header y el footer en <div data-header></div> y <div data-footer></div>.
   - Expone helpers de formato (fechas en hora de Argentina, precio) y de render (tarjetas).
   - Íconos: lucide (UMD, por CDN), con <i data-lucide="nombre"></i>; QH.iconos() los reemplaza.
   - Selector de estados de la maqueta: elementos con data-estado="nombre" (varios: "a|b"; los nombres pueden tener espacios)
     y un <div data-selector-estados="a,b,c">.
   Sin módulos ES para que funcione abriendo el archivo con doble clic (file://). */
(function () {
  const TZ = "America/Argentina/Buenos_Aires";
  const fmt = (opts) => new Intl.DateTimeFormat("es-AR", { timeZone: TZ, ...opts });
  const sinPunto = (s) => s.replace(".", "");

  const QH = {
    paginas: {
      home: "index.html", agenda: "agenda.html", evento: "evento.html", lugares: "lugares.html", lugar: "lugar.html", publicar: "publicar.html",
    },

    // ── Fechas ──
    partesBadge(d) {
      return {
        diaSemana: sinPunto(fmt({ weekday: "short" }).format(d)).toUpperCase().slice(0, 3),
        numero: fmt({ day: "numeric" }).format(d),
        mes: sinPunto(fmt({ month: "short" }).format(d)).toUpperCase().slice(0, 3),
      };
    },
    hora(d) { return fmt({ hour: "2-digit", minute: "2-digit", hour12: false }).format(d); },
    horaEvento(e) { return e.horaAConfirmar ? "Hora a confirmar" : `${QH.hora(e.fechaInicio)} h`; },
    fechaLarga(d) { const s = fmt({ weekday: "long", day: "numeric", month: "long" }).format(d); return s.charAt(0).toUpperCase() + s.slice(1); },
    rangoEvento(e) {
      const ini = QH.fechaLarga(e.fechaInicio);
      if (e.horaAConfirmar) return `${ini} · Hora a confirmar`;
      if (!e.fechaFin) return `${ini} · ${QH.hora(e.fechaInicio)} h`;
      const mismoDia = fmt({ dateStyle: "short" }).format(e.fechaInicio) === fmt({ dateStyle: "short" }).format(e.fechaFin);
      const durHoras = (e.fechaFin - e.fechaInicio) / 36e5;
      const horario = `${QH.hora(e.fechaInicio)} a ${QH.hora(e.fechaFin)} h`;
      if (mismoDia) return `${ini} · ${horario}`;
      // Hasta 24 h cuenta como un solo día, pero si cruza la medianoche se aclara cuándo termina.
      if (durHoras <= 24) return `${ini} · ${horario} (termina el ${fmt({ weekday: "long" }).format(e.fechaFin)})`;
      return `${QH.rangoDias(e.fechaInicio, e.fechaFin)} · de ${horario}`;
    },
    /** «Del lunes 21 al miércoles 23 de diciembre» (o «… de diciembre al viernes 1 de enero»), sin comas. */
    rangoDias(a, b) {
      const p = (d) => Object.fromEntries(fmt({ weekday: "long", day: "numeric", month: "long" }).formatToParts(d).map((x) => [x.type, x.value]));
      const x = p(a), y = p(b);
      const desde = x.month === y.month ? `${x.weekday} ${x.day}` : `${x.weekday} ${x.day} de ${x.month}`;
      return `Del ${desde} al ${y.weekday} ${y.day} de ${y.month}`;
    },
    /** yyyy-MM-dd en hora de Argentina, para <time datetime>. */
    diaISO(d) { const o = Object.fromEntries(fmt({ year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d).map((x) => [x.type, x.value])); return `${o.year}-${o.month}-${o.day}`; },

    /** Eventos que caen entre dos días (Date, inclusive), con el criterio del backend:
        hasta 24 h cuenta sólo el día de inicio; más de 24 h, todos los días que abarca. */
    eventosEnRango(eventos, desde, hasta) {
      const d0 = new Date(desde); d0.setHours(0, 0, 0, 0);
      const d1 = new Date(hasta); d1.setHours(23, 59, 59, 999);
      return eventos.filter((e) => {
        const fin = e.fechaFin || e.fechaInicio;
        const largo = (fin - e.fechaInicio) / 36e5 > 24;
        return largo ? e.fechaInicio <= d1 && fin >= d0 : e.fechaInicio >= d0 && e.fechaInicio <= d1;
      });
    },

    // ── Formato ──
    precio(e) { return e.gratis ? "Gratis" : e.precio == null ? "Consultar" : "$" + e.precio.toLocaleString("es-AR"); },
    urlComoLlegar(l) { return l.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${l.latitud},${l.longitud}`; },
    urlInstagram(u) { return `https://www.instagram.com/${u}`; },
    urlEvento(e) { return `${QH.paginas.evento}?slug=${encodeURIComponent(e.slug)}`; },
    urlLugar(l) { return `${QH.paginas.lugar}?slug=${encodeURIComponent(l.slug)}`; },
    param(n) { return new URLSearchParams(location.search).get(n); },
    esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },

    // ── Fragmentos ──
    imagen(url, alt, clase = "") {
      return url
        ? `<img src="${url}" alt="${QH.esc(alt)}" loading="lazy" class="${clase}">`
        : `<div class="placeholder ${clase}" role="img" aria-label="Sin imagen: ${QH.esc(alt)}"><i data-lucide="image"></i></div>`;
    },
    badgeFecha(d) {
      const p = QH.partesBadge(d);
      return `<time class="badge-fecha" datetime="${QH.diaISO(d)}"><span class="sr-only">${QH.fechaLarga(d)}</span><span class="dia-semana" aria-hidden="true">${p.diaSemana}</span><span class="numero" aria-hidden="true">${p.numero}</span><span class="mes" aria-hidden="true">${p.mes}</span></time>`;
    },
    etiquetaPrecio(e) { return `<span class="etiqueta ${e.gratis ? "etiqueta-gratis" : "etiqueta-precio"}">${QH.precio(e)}</span>`; },
    etiquetaDestacado() { return `<span class="etiqueta etiqueta-destacado"><i data-lucide="star"></i>Destacado</span>`; },
    nombreLugar(e) { return e.lugar ? e.lugar.nombre : "Lugar a confirmar"; },

    /** Tarjeta clásica: foto arriba, datos abajo. */
    tarjetaEvento(e) {
      return `<a class="tarjeta tarjeta-evento" href="${QH.urlEvento(e)}">
        <div class="foto">${QH.imagen(e.imagenUrl, e.titulo)}${QH.badgeFecha(e.fechaInicio)}${e.destacado ? QH.etiquetaDestacado() : ""}</div>
        <div class="cuerpo">
          <h3>${QH.esc(e.titulo)}</h3>
          <p class="meta"><i data-lucide="map-pin"></i>${QH.esc(QH.nombreLugar(e))}</p>
          <p class="meta"><i data-lucide="clock"></i>${QH.horaEvento(e)}</p>
          <div class="pie"><span class="etiqueta etiqueta-categoria">${e.categoria.nombre}</span>${QH.etiquetaPrecio(e)}</div>
        </div></a>`;
    },
    /** Tarjeta póster: foto a sangre, texto blanco sobre degradé. */
    tarjetaPoster(e) {
      return `<a class="tarjeta-poster" href="${QH.urlEvento(e)}">
        ${QH.imagen(e.imagenUrl, e.titulo)}${QH.badgeFecha(e.fechaInicio)}${e.destacado ? QH.etiquetaDestacado() : ""}
        <div class="texto"><h3>${QH.esc(e.titulo)}</h3>
          <p class="meta"><i data-lucide="map-pin"></i>${QH.esc(QH.nombreLugar(e))}</p>
          <div>${QH.etiquetaPrecio(e)}</div></div></a>`;
    },

    // ── Shell ──
    // v3 (#24): logo nuevo (cartel antiguo «AYACUCHO»), en imagen con fondo transparente. Dos versiones según el fondo:
    // «fondo-claro» (Que hay en verde) para la barra crema (también el panel con ola del Home), y «fondo-oscuro»
    // (Que hay en crema, sierras aclaradas) para el footer verde, donde el verde original no se leía.
    logoImg(fondo) {
      const base = `assets/img/logo-fondo-${fondo}`;
      return `<img class="logo-img" src="${base}-640.png" srcset="${base}-320.webp 320w, ${base}-640.webp 640w"
        sizes="(min-width: 1024px) 10rem, 7.5rem" width="640" height="291" alt="Que hay Ayacucho" decoding="async">`;
    },
    logo(variante = "") {
      return `<a href="${QH.paginas.home}" class="logo ${variante}">${QH.logoImg(variante === "claro" ? "oscuro" : "claro")}</a>`;
    },
    iconoInstagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>`,
    iconoWhatsapp: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>`,

    header(activa) {
      const nav = [["agenda", "Agenda"], ["lugares", "Lugares"]];
      const links = nav.map(([k, t]) => `<a href="${QH.paginas[k]}" ${activa === k ? 'aria-current="page"' : ""}>${t}</a>`).join("");
      // v3: sin lupa (la búsqueda está en el hero del Home y en la agenda). La navegación va pegada al logo y
      // a la derecha queda sólo «Publicá tu evento» (o el menú en el celular).
      return `<a href="#contenido" class="sr-only">Saltar al contenido</a>
      <header class="header"><div class="contenedor">
        ${QH.logo()}
        <nav class="nav-principal" aria-label="Principal">${links}</nav>
        <div class="acciones">
          <a class="btn btn-primario btn-publicar" href="${QH.paginas.publicar}"><i data-lucide="plus"></i>Publicá tu evento</a>
          <button class="btn btn-icono btn-menu" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu-mobile"><i data-lucide="menu"></i></button>
        </div></div></header>
      <nav id="menu-mobile" class="menu-mobile" aria-label="Menú">
        ${nav.map(([k, t]) => `<a class="item" href="${QH.paginas[k]}">${t}</a>`).join("")}
        <a class="btn btn-primario" href="${QH.paginas.publicar}">Publicá tu evento</a>
      </nav>`;
    },
    footer() {
      return `<footer class="footer"><div class="contenedor">
        ${QH.logo("claro")}
        <nav aria-label="Pie"><a href="${QH.paginas.agenda}">Agenda</a><a href="${QH.paginas.lugares}">Lugares</a><a href="${QH.paginas.publicar}">Publicá tu evento</a><a href="#">Contacto</a></nav>
        <div class="redes"><a href="#" aria-label="Instagram de Que hay Ayacucho">${QH.iconoInstagram}</a>
          <span class="hecho">Hecho en Ayacucho <i data-lucide="heart"></i></span></div>
      </div></footer>`;
    },

    // Los íconos son decorativos: el texto o el aria-label del botón ya dicen qué son.
    iconos() { if (window.lucide) window.lucide.createIcons({ attrs: { "aria-hidden": "true" } }); },

    /** Selector flotante para ver cada estado de la pantalla (vacío, cargando, error, éxito…). */
    selectorEstados() {
      const cont = document.querySelector("[data-selector-estados]");
      if (!cont) return;
      const estados = cont.dataset.selectorEstados.split(",").map((s) => s.trim());
      const inicial = QH.param("estado") || estados[0];
      cont.className = "maqueta-estados";
      cont.id = "maqueta-estados";
      cont.innerHTML = `<span>Estado:</span>` + estados.map((s) => `<button type="button" data-ir="${s}">${s}</button>`).join("");
      // En mobile el selector se pliega en un botón «Estados» (va afuera para no mezclarse con los data-ir de cada página).
      cont.insertAdjacentHTML("beforebegin", `<button type="button" class="maqueta-estados-toggle" aria-expanded="false" aria-controls="maqueta-estados"><i data-lucide="layers"></i>Estados</button>`);
      const toggle = cont.previousElementSibling;
      const plegar = (abierto) => { cont.classList.toggle("abierto", abierto); toggle.setAttribute("aria-expanded", String(abierto)); };
      toggle.addEventListener("click", () => plegar(!cont.classList.contains("abierto")));
      cont.addEventListener("click", (ev) => { if (ev.target.closest("[data-ir]")) plegar(false); });
      const mostrar = (est) => {
        document.querySelectorAll("[data-estado]").forEach((el) => el.classList.toggle("estado-visible", el.dataset.estado.split("|").map((x) => x.trim()).includes(est)));
        cont.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ir === est)));
      };
      cont.addEventListener("click", (ev) => { const b = ev.target.closest("[data-ir]"); if (b) mostrar(b.dataset.ir); });
      mostrar(inicial);
    },

    /** v3: en el Home la barra arranca como un panel crema con ola sobre el video y se vuelve una barra sólida
     *  entera apenas se hace scroll (o al abrir el menú). En las demás pantallas es sólida siempre. */
    headerSobreHero() {
      const header = document.querySelector(".header"), hero = document.querySelector(".hero");
      if (!header || !hero) return;
      header.classList.add("header-sobre-hero");
      // Sólida apenas se scrollea: si no, el texto del hero pasa por debajo del botón «Publicá tu evento».
      const actualizar = () => header.classList.toggle("solido", window.scrollY > 24);
      actualizar();
      window.addEventListener("scroll", actualizar, { passive: true });
      window.addEventListener("resize", actualizar);
    },

    /** Llamar al final de cada página: QH.iniciar("agenda"). */
    iniciar(activa) {
      const h = document.querySelector("[data-header]"); if (h) h.outerHTML = QH.header(activa);
      const f = document.querySelector("[data-footer]"); if (f) f.outerHTML = QH.footer();
      QH.headerSobreHero();
      const btn = document.querySelector(".btn-menu"), menu = document.getElementById("menu-mobile");
      if (btn && menu) {
        const abrir = (abierto) => {
          menu.classList.toggle("abierto", abierto);
          document.body.classList.toggle("menu-abierto", abierto); // bloquea el scroll de atrás
          btn.setAttribute("aria-expanded", String(abierto));
          btn.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
        };
        btn.addEventListener("click", () => abrir(!menu.classList.contains("abierto")));
        document.addEventListener("keydown", (ev) => {
          if (ev.key === "Escape" && menu.classList.contains("abierto")) { abrir(false); btn.focus(); }
        });
        // Si se agranda la ventana con el menú abierto, que no quede el scroll bloqueado.
        matchMedia("(min-width: 900px)").addEventListener("change", (mq) => { if (mq.matches) abrir(false); });
      }
      QH.selectorEstados();
      QH.iconos();
    },
  };

  window.QH = QH;
})();
