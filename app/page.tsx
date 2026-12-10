// Home provisoria (etapa 1): sirve para validar tipografías y design tokens.
// Se reemplaza por la home completa en la etapa 3.

export default function Home() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-20">
      <p className="text-sm font-semibold tracking-widest text-terracota uppercase">Muy pronto</p>
      <h1 className="font-display mt-3 max-w-3xl text-5xl leading-[1.02] font-bold text-bosque sm:text-6xl lg:text-7xl">
        ¿Qué hacemos en <em className="text-terracota">Ayacucho</em>?
      </h1>
      <p className="mt-6 max-w-xl text-lg text-tinta-suave">
        Eventos, shows, ferias, teatro, deportes, actividades infantiles y gastronomía. Todo lo que pasa en
        la ciudad, en un solo lugar.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        <span className="rounded-full bg-bosque px-4 py-2 font-medium text-crema">Hoy</span>
        {["Este finde", "Este mes", "Gratis"].map((c) => (
          <span key={c} className="rounded-full border border-linea bg-white px-4 py-2 font-medium">
            {c}
          </span>
        ))}
      </div>

      <section aria-label="Muestra de componentes" className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <article className="rounded-card bg-white p-6 shadow-card">
          <div className="inline-flex flex-col items-center rounded-xl bg-white px-3 py-2 text-center shadow-card">
            <span className="text-xs font-semibold">SÁB</span>
            <span className="font-display text-3xl leading-none font-bold">13</span>
            <span className="text-xs font-semibold">DIC</span>
          </div>
          <h2 className="font-display mt-4 text-2xl font-semibold">La Banda del Pueblo</h2>
          <p className="mt-1 text-tinta-suave">Plaza San Martín</p>
          <span className="mt-4 inline-block rounded-full bg-bosque-claro px-3 py-1 text-sm font-semibold text-bosque">
            Gratis
          </span>
        </article>
        <article className="rounded-card bg-white p-6 shadow-card">
          <span className="inline-flex items-center gap-1 rounded-full bg-terracota px-3 py-1 text-sm font-semibold text-white">
            ★ Destacado
          </span>
          <h2 className="font-display mt-4 text-2xl font-semibold">El amor es un cuento</h2>
          <p className="mt-1 text-tinta-suave">Teatro Español</p>
          <span className="mt-4 inline-block rounded-full bg-terracota-claro px-3 py-1 text-sm font-semibold text-terracota-600">
            $5.000
          </span>
        </article>
        <article className="rounded-card bg-bosque p-6 text-crema shadow-card">
          <h2 className="font-display text-3xl font-bold italic">Fiesta de la Tradición</h2>
          <p className="mt-2 text-crema/80">Así se ven los títulos en cursiva sobre fondo verde.</p>
        </article>
      </section>
    </div>
  );
}
