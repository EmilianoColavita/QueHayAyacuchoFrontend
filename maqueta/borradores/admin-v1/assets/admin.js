/* Que hay Ayacucho — Maqueta del panel · shell compartido (window.QA)
   - Pinta la barra lateral en <div data-lateral></div> y la barra del celular en <div data-barra-movil></div>.
   - Helpers de formato (fechas en hora de Argentina, precio, estados) y de interacción (diálogos, toast).
   - Selector de estados de la maqueta: elementos con data-estado="a|b" y un <div data-selector-estados="a,b">.
   Sin módulos ES para que ande con doble clic (file://). */
(function () {
  const TZ = "America/Argentina/Buenos_Aires";
  const fmt = (opts) => new Intl.DateTimeFormat("es-AR", { timeZone: TZ, ...opts });
  const sinPunto = (s) => s.replace(".", "");
  const D = () => window.QA_DATOS;

  const NAV = [
    { id: "inicio", href: "index.html", icono: "layout-dashboard", texto: "Inicio" },
    { id: "propuestas", href: "propuestas.html", icono: "inbox", texto: "Propuestas", contador: () => D().propuestas.length },
    { id: "eventos", href: "eventos.html", icono: "calendar-days", texto: "Eventos" },
    { id: "noticias", href: "noticias.html", icono: "newspaper", texto: "Noticias" },
    { id: "lugares", href: "lugares.html", icono: "map-pin", texto: "Lugares" },
    { id: "categorias", href: "categorias.html", icono: "tags", texto: "Categorías" },
  ];

  const ESTADOS = {
    PUBLICADO: { clase: "estado-publicado", texto: "Publicado" },
    PENDIENTE: { clase: "estado-pendiente", texto: "Pendiente" },
    RECHAZADO: { clase: "estado-rechazado", texto: "Rechazado" },
  };
  const ORIGENES = { ADMIN: "Cargado por admin", FORMULARIO: "Publicá tu evento", INSTAGRAM: "Instagram" };

  const QA = {
    // ── Formato ──
    partesBadge(d) {
      return { dia: sinPunto(fmt({ weekday: "short" }).format(d)).toUpperCase().slice(0, 3), numero: fmt({ day: "numeric" }).format(d), mes: sinPunto(fmt({ month: "short" }).format(d)).toUpperCase().slice(0, 3) };
    },
    hora(d) { return fmt({ hour: "2-digit", minute: "2-digit", hour12: false }).format(d); },
    fechaCorta(d) { return sinPunto(fmt({ weekday: "short", day: "numeric", month: "short" }).format(d)); },
    fechaLarga(d) { const s = fmt({ weekday: "long", day: "numeric", month: "long" }).format(d); return s.charAt(0).toUpperCase() + s.slice(1); },
    fechaHora(d) { return `${QA.fechaCorta(d)} · ${QA.hora(d)} h`; },
    /** Nunca «00:00» con horaAConfirmar. */
    cuando(e) {
      if (e.horaAConfirmar) return `${QA.fechaCorta(e.fechaInicio)} · Hora a confirmar`;
      return `${QA.fechaCorta(e.fechaInicio)} · ${QA.hora(e.fechaInicio)} h`;
    },
    rango(e) {
      const ini = QA.fechaLarga(e.fechaInicio);
      if (e.horaAConfirmar) return `${ini} · Hora a confirmar`;
      if (!e.fechaFin) return `${ini} · ${QA.hora(e.fechaInicio)} h`;
      const dias = (e.fechaFin - e.fechaInicio) / 864e5;
      if (dias > 1) return `${ini} al ${QA.fechaLarga(e.fechaFin).toLowerCase()} · ${QA.hora(e.fechaInicio)} a ${QA.hora(e.fechaFin)} h`;
      return `${ini} · ${QA.hora(e.fechaInicio)} a ${QA.hora(e.fechaFin)} h`;
    },
    diaISO(d) { const o = Object.fromEntries(fmt({ year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d).map((x) => [x.type, x.value])); return `${o.year}-${o.month}-${o.day}`; },
    hace(d) {
      const min = Math.round((Date.now() - d) / 6e4);
      if (min < 60) return `hace ${min} min`;
      const h = Math.round(min / 60); if (h < 24) return `hace ${h} h`;
      const dias = Math.round(h / 24); return dias === 1 ? "ayer" : `hace ${dias} días`;
    },
    precio(e) {
      if (e.gratis) return `<span class="etiqueta etiqueta-gratis">Gratis</span>`;
      if (e.precio == null) return `<span class="suave chico">Sin precio</span>`;
      return `<span class="etiqueta etiqueta-precio">$${e.precio.toLocaleString("es-AR")}</span>`;
    },
    estado(est) { const x = ESTADOS[est]; return `<span class="estado ${x.clase}">${x.texto}</span>`; },
    /** Noticias: PUBLICADO + fecha futura = programada; PENDIENTE/RECHAZADO = oculta. */
    estadoNoticia(n) {
      if (n.visible) return `<span class="estado estado-publicado">Publicada</span>`;
      if (n.estado === "PUBLICADO") return `<span class="estado estado-programada">Programada</span>`;
      return n.estado === "PENDIENTE" ? `<span class="estado estado-oculta">Borrador</span>` : `<span class="estado estado-rechazado">Oculta</span>`;
    },
    origen(o) { return ORIGENES[o]; },
    miniatura(url, alt = "") {
      return url ? `<img class="miniatura" src="${url}" alt="${alt}" loading="lazy">` : `<span class="miniatura" role="img" aria-label="Sin imagen"><i data-lucide="image-off"></i></span>`;
    },
    param(n) { return new URLSearchParams(location.search).get(n); },

    // ── Shell ──
    lateral(activa) {
      const links = NAV.map((n) => {
        const c = n.contador ? n.contador() : 0;
        return `<a href="${n.href}"${n.id === activa ? ' aria-current="page"' : ""}><i data-lucide="${n.icono}"></i>${n.texto}${c ? `<span class="contador" aria-label="${c} pendientes">${c}</span>` : ""}</a>`;
      }).join("");
      return `
      <aside class="lateral" id="lateral" aria-label="Menú del panel">
        <a class="logo" href="index.html"><img src="assets/img/logo-fondo-oscuro-320.webp" srcset="assets/img/logo-fondo-oscuro-320.webp 1x, assets/img/logo-fondo-oscuro-640.webp 2x" width="320" height="145" alt="Que hay Ayacucho · Inicio del panel"></a>
        <p class="rol">Panel de administración</p>
        <nav class="nav" aria-label="Secciones">${links}</nav>
        <div class="pie nav">
          <a href="../v3/index.html" target="_blank" rel="noopener"><i data-lucide="external-link"></i>Ver el sitio<span class="sr-only"> (se abre en otra pestaña)</span></a>
          <div class="usuario"><span class="avatar" aria-hidden="true">A</span><span>admin@example.com</span></div>
          <a href="login.html"><i data-lucide="log-out"></i>Salir</a>
        </div>
      </aside>
      <div class="velo-lateral" hidden></div>`;
    },
    barraMovil() {
      const c = D().propuestas.length;
      return `
      <header class="barra-movil">
        <button type="button" class="btn btn-icono" aria-label="Abrir menú" aria-expanded="false" aria-controls="lateral" data-abrir-menu><i data-lucide="menu"></i></button>
        <a href="index.html"><img src="assets/img/logo-fondo-claro-320.webp" width="320" height="145" alt="Que hay Ayacucho · Inicio del panel"></a>
        ${c ? `<a class="btn btn-chico btn-primario contador-movil" href="propuestas.html"><i data-lucide="inbox"></i>${c}<span class="sr-only"> propuestas pendientes</span></a>` : ""}
      </header>`;
    },
    menu() {
      const btn = document.querySelector("[data-abrir-menu]"), lat = document.getElementById("lateral"), velo = document.querySelector(".velo-lateral");
      if (!btn || !lat) return;
      const abrir = (si) => {
        lat.classList.toggle("abierta", si); velo.hidden = !si;
        btn.setAttribute("aria-expanded", String(si)); btn.setAttribute("aria-label", si ? "Cerrar menú" : "Abrir menú");
        if (si) lat.querySelector("a").focus();
      };
      btn.addEventListener("click", () => abrir(!lat.classList.contains("abierta")));
      velo.addEventListener("click", () => abrir(false));
      document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && lat.classList.contains("abierta")) { abrir(false); btn.focus(); } });
      matchMedia("(min-width: 1024px)").addEventListener("change", (mq) => { if (mq.matches) abrir(false); });
    },

    // ── Interacción ──
    toast(texto, accion) {
      document.querySelectorAll(".toast").forEach((t) => t.remove());
      const t = document.createElement("div");
      t.className = "toast"; t.setAttribute("role", "status");
      t.innerHTML = `<i data-lucide="check-circle-2"></i><span>${texto}</span>${accion ? `<button type="button">${accion}</button>` : ""}`;
      document.body.appendChild(t); QA.iconos();
      setTimeout(() => t.remove(), 5000);
    },
    /** Botones con data-abrir-dialogo="id" abren <dialog id>; data-cerrar-dialogo lo cierra. */
    dialogos() {
      document.addEventListener("click", (ev) => {
        const a = ev.target.closest("[data-abrir-dialogo]");
        if (a) { const d = document.getElementById(a.dataset.abrirDialogo); if (d) { d.showModal(); d.dispatchEvent(new CustomEvent("abrir", { detail: a })); } }
        const c = ev.target.closest("[data-cerrar-dialogo]");
        if (c) c.closest("dialog").close();
      });
    },
    iconos() { if (window.lucide) window.lucide.createIcons({ attrs: { "aria-hidden": "true" } }); },

    selectorEstados() {
      const cont = document.querySelector("[data-selector-estados]");
      if (!cont) return;
      const estados = cont.dataset.selectorEstados.split(",").map((s) => s.trim());
      const inicial = QA.param("estado") || estados[0];
      cont.className = "maqueta-estados"; cont.id = "maqueta-estados";
      cont.setAttribute("aria-label", "Estados de la maqueta");
      cont.innerHTML = `<span>Estado:</span>` + estados.map((s) => `<button type="button" data-ir="${s}">${s}</button>`).join("");
      cont.insertAdjacentHTML("beforebegin", `<button type="button" class="maqueta-estados-toggle" aria-expanded="false" aria-controls="maqueta-estados"><i data-lucide="layers"></i>Estados</button>`);
      const toggle = cont.previousElementSibling;
      const plegar = (si) => { cont.classList.toggle("abierto", si); toggle.setAttribute("aria-expanded", String(si)); };
      toggle.addEventListener("click", () => plegar(!cont.classList.contains("abierto")));
      const mostrar = (est) => {
        document.querySelectorAll("[data-estado]").forEach((el) => el.classList.toggle("estado-visible", el.dataset.estado.split("|").map((x) => x.trim()).includes(est)));
        cont.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ir === est)));
      };
      cont.addEventListener("click", (ev) => { const b = ev.target.closest("[data-ir]"); if (b) { mostrar(b.dataset.ir); plegar(false); } });
      mostrar(inicial);
    },

    /** Al final de cada página: QA.iniciar("eventos"). */
    iniciar(activa) {
      const l = document.querySelector("[data-lateral]"); if (l) l.outerHTML = QA.lateral(activa);
      const b = document.querySelector("[data-barra-movil]"); if (b) b.outerHTML = QA.barraMovil();
      QA.menu(); QA.dialogos(); QA.selectorEstados(); QA.iconos();
    },
  };

  window.QA = QA;
})();
