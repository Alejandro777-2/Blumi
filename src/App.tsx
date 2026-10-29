// Phase 1 placeholder: verifies tokens, fonts and assets. Screens arrive in phase 2-3.
import happy from './assets/blumi/blumi-happy.webp'

export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <img src={happy} alt="Blumi" className="h-56 w-48 object-contain" />
      <h1 className="font-display text-3xl font-bold text-cyan-light">Blumi MVP</h1>
      <p className="text-sm text-ink-soft">Fase 1: setup listo</p>
    </main>
  )
}
