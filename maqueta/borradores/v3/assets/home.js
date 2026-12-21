/* Que hay Ayacucho — Maqueta HTML · Home · búsqueda predictiva del hero
   Patrón «combobox con listbox» de ARIA 1.2 (APG): el foco queda siempre en el input y la opción activa
   se indica con aria-activedescendant.
   - Sugiere desde 2 letras, sin distinguir mayúsculas ni tildes, sobre los próximos eventos y los lugares de datos.js.
   - Máximo 6 sugerencias (hasta 4 eventos y completa con lugares), más «Ver todos los resultados» en la agenda.
   - Teclado: ↓/↑ recorren (y abren la lista), Enter abre la opción activa (sin opción activa, busca en la agenda),
     Escape cierra (y con la lista cerrada, borra el texto), Tab cierra. Inicio/Fin quedan para el cursor del texto. */
(function () {
  const input = document.getElementById("buscar-q");
  const form = document.getElementById("buscador");
  const panel = document.getElementById("sugerencias-panel");
  const lista = document.getElementById("sugerencias");
  const vacio = document.getElementById("sugerencias-vacio");
  const estado = document.getElementById("sugerencias-estado");
  if (!input || !window.QH_DATOS || !window.QH) return;

  const { proximos, lugares } = QH_DATOS;
  const MIN = 2, MAX = 6, MAX_EVENTOS = 4;
  const normalizar = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

  // Índice: texto normalizado donde se busca + datos para pintar la opción.
  const indice = [
    ...proximos.map((e) => ({
      tipo: "evento", titulo: e.titulo, url: QH.urlEvento(e), icono: "calendar-days",
      detalle: `${QH.fechaLarga(e.fechaInicio)} · ${QH.nombreLugar(e)}`,
      texto: normalizar([e.titulo, e.categoria.nombre, e.lugar && e.lugar.nombre].join(" ")),
    })),
    ...lugares.map((l) => ({
      tipo: "lugar", titulo: l.nombre, url: QH.urlLugar(l), icono: "map-pin",
      detalle: l.cantidadProximosEventos ? `Lugar · ${l.cantidadProximosEventos} próximo${l.cantidadProximosEventos > 1 ? "s" : ""}` : "Lugar",
      texto: normalizar([l.nombre, l.direccion].join(" ")),
    })),
  ];

  /** Resalta la primera coincidencia en el título (comparando sin tildes; mismo largo porque NFD sólo agrega marcas que se quitan). */
  function resaltar(titulo, q) {
    // Se mapea cada carácter del título a su versión sin tilde para ubicar la coincidencia en el original.
    const plano = Array.from(titulo).map((c) => normalizar(c) || c);
    const unido = plano.join("").toLowerCase();
    const pos = unido.indexOf(q);
    if (pos < 0) return QH.esc(titulo);
    // Convierte la posición del texto plano a índices del arreglo de caracteres.
    let acum = 0, ini = -1, fin = -1;
    for (let i = 0; i < plano.length; i++) {
      if (ini < 0 && acum >= pos) ini = i;
      acum += plano[i].length;
      if (ini >= 0 && acum >= pos + q.length) { fin = i + 1; break; }
    }
    if (ini < 0 || fin < 0) return QH.esc(titulo);
    const chars = Array.from(titulo);
    return QH.esc(chars.slice(0, ini).join("")) + "<mark>" + QH.esc(chars.slice(ini, fin).join("")) + "</mark>" + QH.esc(chars.slice(fin).join(""));
  }

  function buscar(q) {
    // Primero los que empiezan con lo escrito (en alguna palabra), después los que lo contienen.
    const puntaje = (it) => (normalizar(it.titulo).startsWith(q) ? 0 : (" " + normalizar(it.titulo)).includes(" " + q) ? 1 : 2);
    const coinciden = indice.filter((it) => it.texto.includes(q)).sort((a, b) => puntaje(a) - puntaje(b));
    // Hasta 4 eventos para dejar lugar a los lugares; si no hay lugares, se completa con más eventos.
    let elegidos = [], nEventos = 0;
    for (const it of coinciden) {
      if (elegidos.length === MAX) break;
      if (it.tipo === "evento" && nEventos === MAX_EVENTOS) continue;
      elegidos.push(it);
      if (it.tipo === "evento") nEventos++;
    }
    if (elegidos.length < MAX) elegidos.push(...coinciden.filter((it) => !elegidos.includes(it)).slice(0, MAX - elegidos.length));
    elegidos = elegidos.sort((a, b) => puntaje(a) - puntaje(b));
    return { items: elegidos, total: coinciden.length };
  }

  let opciones = [];   // <li role="option">
  let activa = -1;

  function abrir(abierto) {
    panel.hidden = !abierto;
    input.setAttribute("aria-expanded", String(abierto && opciones.length > 0));
    form.classList.toggle("con-sugerencias", abierto);
    if (!abierto) marcar(-1);
  }

  function marcar(i) {
    activa = i;
    opciones.forEach((op, j) => op.setAttribute("aria-selected", String(j === i)));
    if (i >= 0) {
      input.setAttribute("aria-activedescendant", opciones[i].id);
      opciones[i].scrollIntoView({ block: "nearest" });
    } else {
      input.removeAttribute("aria-activedescendant");
    }
  }

  function pintar() {
    const crudo = input.value.trim();
    const q = normalizar(crudo);
    if (q.length < MIN) {
      opciones = []; lista.innerHTML = ""; vacio.hidden = true; estado.textContent = "";
      abrir(false);
      return;
    }
    const { items, total } = buscar(q);
    if (!items.length) {
      opciones = []; lista.innerHTML = "";
      vacio.hidden = false;
      vacio.innerHTML = `No encontramos eventos ni lugares con «${QH.esc(crudo)}». Probá con otra palabra o mirá la <a href="agenda.html">agenda completa</a>.`;
      estado.textContent = `Sin sugerencias para ${crudo}.`;
      abrir(true);
      return;
    }
    vacio.hidden = true;
    const verTodos = { tipo: "todos", titulo: `Ver todos los resultados de «${crudo}»`, detalle: "En la agenda", icono: "search", url: `agenda.html?q=${encodeURIComponent(crudo)}` };
    lista.innerHTML = [...items, verTodos].map((it, i) => `
      <li id="sug-${i}" role="option" aria-selected="false" class="sugerencia sugerencia-${it.tipo}" data-url="${QH.esc(it.url)}">
        <span class="sugerencia-icono"><i data-lucide="${it.icono}"></i></span>
        <span class="sugerencia-texto">
          <span class="sugerencia-titulo">${it.tipo === "todos" ? QH.esc(it.titulo) : resaltar(it.titulo, q)}</span>
          <span class="sugerencia-detalle">${it.tipo === "evento" ? "Evento · " : ""}${QH.esc(it.detalle)}</span>
        </span>
      </li>`).join("");
    opciones = Array.from(lista.querySelectorAll('[role="option"]'));
    QH.iconos();
    estado.textContent = `${items.length} ${items.length === 1 ? "sugerencia" : "sugerencias"}${total > items.length ? ` de ${total}` : ""}. Usá las flechas para elegir.`;
    abrir(true);
  }

  const ir = (op) => { if (op) location.href = op.dataset.url; };

  input.addEventListener("input", pintar);
  input.addEventListener("focus", () => {
    // En el celular el buscador está abajo del hero: se sube para que las sugerencias entren en pantalla.
    if (matchMedia("(max-width: 767px)").matches) form.scrollIntoView({ block: "start" });
    if (input.value.trim().length >= MIN) pintar();
  });
  input.addEventListener("keydown", (ev) => {
    const abierta = !panel.hidden;
    switch (ev.key) {
      case "ArrowDown":
        ev.preventDefault();
        if (!abierta) { pintar(); if (opciones.length) marcar(0); return; }
        if (opciones.length) marcar(activa < opciones.length - 1 ? activa + 1 : 0);
        break;
      case "ArrowUp":
        ev.preventDefault();
        if (!abierta) { pintar(); if (opciones.length) marcar(opciones.length - 1); return; }
        if (opciones.length) marcar(activa > 0 ? activa - 1 : opciones.length - 1);
        break;
      case "Enter":
        if (abierta && activa >= 0) { ev.preventDefault(); ir(opciones[activa]); }
        break; // sin opción activa, el form busca en la agenda
      case "Escape":
        if (abierta) { ev.preventDefault(); abrir(false); }
        else if (input.value) { ev.preventDefault(); input.value = ""; pintar(); }
        break;
      case "Tab":
        abrir(false);
        break;
    }
  });
  // Mouse / toque: mousedown evita que el input pierda el foco antes del click.
  lista.addEventListener("mousedown", (ev) => { if (ev.target.closest('[role="option"]')) ev.preventDefault(); });
  lista.addEventListener("click", (ev) => ir(ev.target.closest('[role="option"]')));
  lista.addEventListener("mousemove", (ev) => {
    const op = ev.target.closest('[role="option"]');
    if (op) { const i = opciones.indexOf(op); if (i !== activa) marcar(i); }
  });
  // Click o foco fuera del buscador: se cierra.
  document.addEventListener("pointerdown", (ev) => { if (!form.contains(ev.target)) abrir(false); });
  form.addEventListener("focusout", (ev) => { if (!form.contains(ev.relatedTarget)) abrir(false); });
})();
