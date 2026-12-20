const apiBase = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8080";

export default function App() {
  return (
    <main className="min-h-screen overflow-hidden px-5 py-6 text-white sm:px-10 lg:px-16">
      <header className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/10 bg-white/[0.045] px-5 py-3 shadow-2xl shadow-cyan-950/20 backdrop-blur-2xl">
        <a href="/" className="flex items-center gap-3" aria-label="Nexora Technologies">
          <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-600 font-bold text-slate-950">N.</span>
          <span><strong className="block tracking-[0.18em]">NEXORA</strong><small className="text-[9px] tracking-[0.28em] text-slate-400">TECHNOLOGIES</small></span>
        </a>
        <nav className="hidden items-center gap-8 text-sm text-slate-300 md:flex" aria-label="Primary navigation">
          <a className="transition hover:text-cyan-200" href="#services">Services</a>
          <a className="transition hover:text-cyan-200" href="#approach">Our approach</a>
          <a className="transition hover:text-cyan-200" href="#contact">Contact</a>
        </nav>
        <a href="#contact" className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-300/20">Start a project ↗</a>
      </header>

      <section className="relative mx-auto grid min-h-[78vh] max-w-7xl items-center gap-12 py-20 lg:grid-cols-[1.1fr_.9fr]">
        <div className="pointer-events-none absolute -left-40 top-10 size-96 rounded-full bg-blue-600/15 blur-[120px]" />
        <div className="relative">
          <p className="mb-6 inline-flex items-center gap-3 rounded-full border border-cyan-200/15 bg-cyan-100/[0.04] px-4 py-2 text-xs tracking-[0.18em] text-cyan-100"><span className="size-2 rounded-full bg-cyan-300 shadow-[0_0_16px_#67e8f9]" /> DIGITAL SOLUTIONS · HYDERABAD, INDIA</p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.04] tracking-[-0.06em] sm:text-6xl lg:text-7xl">Technology that helps your business <span className="bg-gradient-to-r from-cyan-200 via-blue-300 to-indigo-300 bg-clip-text text-transparent">move forward.</span></h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300">Nexora Technologies plans and builds business websites and custom web applications around real workflows, customer needs and clear project goals.</p>
          <div className="mt-9 flex flex-wrap gap-4"><a href="#contact" className="rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 font-semibold shadow-lg shadow-blue-950/50 transition hover:-translate-y-0.5">Discuss your project ↗</a><a href="#services" className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-slate-200 backdrop-blur-xl transition hover:bg-white/[0.09]">Explore services ↓</a></div>
        </div>
        <div className="relative mx-auto grid aspect-square w-full max-w-[440px] place-items-center">
          <div className="absolute inset-5 rounded-full border border-cyan-200/15 [transform:rotateX(62deg)_rotateZ(-25deg)]" />
          <div className="absolute inset-12 rounded-full border border-blue-300/20 [transform:rotateX(62deg)_rotateZ(35deg)]" />
          <div className="absolute size-64 rounded-full bg-blue-600/20 blur-3xl" />
          <div className="relative grid size-48 place-items-center rounded-full border border-cyan-100/25 bg-gradient-to-br from-cyan-300/15 via-blue-500/10 to-slate-950/80 shadow-[inset_0_1px_35px_#67e8f922,0_0_90px_#2563eb33] backdrop-blur-2xl"><span className="text-7xl font-semibold tracking-[-0.12em] text-cyan-100">N<span className="text-blue-400">.</span></span></div>
          <div className="absolute bottom-12 right-0 rounded-2xl border border-white/10 bg-slate-900/60 px-5 py-4 shadow-2xl backdrop-blur-2xl"><strong className="block text-sm">Built around your goals</strong><span className="text-xs text-slate-400">Design · Development · Support</span></div>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-7xl border-t border-white/10 py-16">
        <p className="text-xs tracking-[0.2em] text-cyan-200">WHAT WE BUILD</p><h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Useful digital foundations.</h2>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {[["Business websites","Fast, accessible websites that explain your offer and turn visits into enquiries."],["Custom web applications","Purpose-built portals, dashboards and workflows shaped around your operation."],["Automation & integrations","Connect tools and reduce repetitive steps with carefully scoped integrations."]].map(([title,description]) => <article key={title} className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 shadow-xl shadow-black/10 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-cyan-200/25 hover:bg-white/[0.06]"><h3 className="text-xl font-semibold">{title}</h3><p className="mt-3 leading-7 text-slate-400">{description}</p></article>)}
        </div>
      </section>

      <section id="approach" className="mx-auto max-w-7xl py-12"><p className="text-xs tracking-[0.2em] text-cyan-200">OUR APPROACH</p><h2 className="mt-4 max-w-2xl text-3xl font-semibold sm:text-4xl">Clarity before code. Confidence at handover.</h2><p className="mt-4 max-w-2xl leading-7 text-slate-400">We understand the requirement, agree the scope, build in reviewable stages and document the handover.</p></section>

      <section id="contact" className="mx-auto mb-20 max-w-7xl rounded-[2rem] border border-cyan-100/15 bg-gradient-to-br from-cyan-300/[0.09] via-blue-500/[0.06] to-white/[0.025] p-8 backdrop-blur-2xl sm:p-12"><p className="text-xs tracking-[0.2em] text-cyan-200">START A CONVERSATION</p><h2 className="mt-4 text-3xl font-semibold sm:text-4xl">Have a project in mind?</h2><p className="mt-4 max-w-2xl text-slate-300">The existing production enquiry and WhatsApp workflow remains active while this new frontend is developed and tested.</p><a className="mt-7 inline-flex rounded-full bg-cyan-300 px-6 py-3 font-semibold text-slate-950 transition hover:-translate-y-0.5" href="https://wa.me/917330804540?text=Hi%20Nexora%20Technologies%2C%20I%27d%20like%20to%20discuss%20a%20project." target="_blank" rel="noreferrer">Continue on WhatsApp ↗</a></section>

      <footer className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 border-t border-white/10 py-8 text-sm text-slate-500"><span>© {new Date().getFullYear()} Nexora Technologies</span><span>Hyderabad, Telangana, India</span><a href="https://nexoratechnologies.website/privacy-policy">Privacy policy</a></footer>
      <div className="sr-only" aria-live="polite" data-api-base={apiBase}>Modernisation preview. Not connected to the production API yet.</div>
    </main>
  );
}
