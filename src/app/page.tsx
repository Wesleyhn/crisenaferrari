// Página temporária: sua primeira tarefa é trocar isto pela home de verdade
// (veja legacy/src/pages/Welcome.tsx).
export default function Home() {
  return (
    <main className="container m-auto px-4 py-24">
      <span className="flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase">
        <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
        Fase 1 · Next.js
      </span>
      <h1 className="mt-2 font-display text-8xl font-bold text-c1 max-md:text-5xl">Base pronta.</h1>
      <p className="mt-4 font-mono text-sm text-c5">Agora é com você: porte as páginas de legacy/ para src/app/.</p>
    </main>
  )
}
