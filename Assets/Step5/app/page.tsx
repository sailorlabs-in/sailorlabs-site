'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { Check, Copy, Crosshair, Eye, Layers3, Radio, Ruler, Terminal, Waves } from 'lucide-react'

const SceneContainer = dynamic(
  () => import('@/components/canvas/SceneContainer').then((m) => m.SceneContainer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[540px] w-full items-center justify-center font-mono sl-text-xs text-cyan">
        Initializing WebGL 3D Pipeline...
      </div>
    ),
  }
)

function WebGLScenePreview() {
  return (
    <section>
      <SectionLabel index="00">3D WebGL Ocean Environment &amp; Origami Vessel</SectionLabel>
      <div className="sl-card relative overflow-hidden border border-border p-0">
        <div className="relative h-[560px] w-full">
          <SceneContainer showTelemetry={true} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-surface p-4 font-mono sl-text-xs">
          <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
            <span>
              <strong className="text-foreground">Ocean Mesh:</strong> 100x100 Plane (20,000 tris)
            </span>
            <span>
              <strong className="text-foreground">Origami Boat:</strong> Procedural Facets (36 tris, PBR Parchment)
            </span>
            <span>
              <strong className="text-foreground">Bioluminescent Plankton:</strong> 250 Instanced Nodes
            </span>
          </div>
          <div className="text-cyan">
            GPU Wave Displacement · Analytical Gerstner Octaves · Buoyancy Hook
          </div>
        </div>
      </div>
    </section>
  )
}

interface ColorTokenItem {
  name: string
  token: string
  tokenVar: string
  role: string
}

const colors: ColorTokenItem[] = [
  { name: 'Deep Abyss', token: 'var(--sl-abyss)', tokenVar: '--sl-abyss', role: 'Canvas / 950' },
  { name: 'Deep Sea', token: 'var(--sl-deep-sea)', tokenVar: '--sl-deep-sea', role: 'Canvas / 900' },
  { name: 'Surface', token: 'var(--sl-surface-base)', tokenVar: '--sl-surface-base', role: 'Surface / 800' },
  { name: 'Bioluminescent Cyan', token: 'var(--sl-cyan)', tokenVar: '--sl-cyan', role: 'Primary / 400' },
  { name: 'Amber Beacon', token: 'var(--sl-amber-beacon)', tokenVar: '--sl-amber-beacon', role: 'Signal / 500' },
  { name: 'Parchment Text', token: 'var(--sl-parchment)', tokenVar: '--sl-parchment', role: 'Text / 50' },
]

function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-center gap-3 font-mono sl-text-xs uppercase tracking-widest text-cyan">
      <span className="text-amber">{index}</span>
      <span>{children}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

function Palette({ onCopy }: { onCopy: (value: string) => void }) {
  return (
    <section>
      <SectionLabel index="01">Color palette</SectionLabel>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {colors.map((color) => (
          <button
            key={color.tokenVar}
            onClick={() => onCopy(color.tokenVar)}
            className="group sl-card overflow-hidden text-left"
          >
            <div className="h-28" style={{ backgroundColor: color.token }} />
            <div className="flex flex-col gap-1 p-3">
              <span className="sl-text-xs font-medium text-foreground">{color.name}</span>
              <span className="font-mono sl-text-xs text-cyan">{color.tokenVar}</span>
              <span className="font-mono sl-text-xs uppercase tracking-wider text-muted-foreground">{color.role}</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}

function TypePreview() {
  return (
    <section>
      <SectionLabel index="02">Type scale / specimen</SectionLabel>
      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_0.8fr]">
        <div className="sl-card p-5">
          <p className="mb-5 font-mono sl-text-xs uppercase tracking-wider text-muted-foreground">Space Grotesk / headings</p>
          <div className="flex flex-col gap-3">
            <span className="font-heading sl-text-fluid-5xl leading-none text-foreground">Navigate deeper.</span>
            <span className="font-heading sl-text-fluid-4xl leading-none text-cyan">Make waves.</span>
          </div>
        </div>
        <div className="sl-card p-5">
          <p className="mb-5 font-mono sl-text-xs uppercase tracking-wider text-muted-foreground">Inter / body</p>
          <div className="flex flex-col gap-3 text-foreground">
            <p className="sl-text-lg leading-relaxed">Signal clarity through every layer of your product.</p>
            <p className="sl-text-base leading-relaxed text-muted-foreground">Precision tools for teams building at the edge of possibility.</p>
            <p className="sl-text-sm leading-relaxed text-muted-foreground">Small text stays legible, quiet, and useful.</p>
          </div>
        </div>
        <div className="sl-card p-5">
          <p className="mb-5 font-mono sl-text-xs uppercase tracking-wider text-muted-foreground">JetBrains Mono / HUD</p>
          <div className="flex flex-col gap-3 font-mono sl-text-xs text-cyan">
            <span className="sl-badge-mono w-fit">SYS_READY</span>
            <span className="sl-badge-mono w-fit border-amber/40 text-amber">LATENCY 14ms</span>
            <span className="sl-badge-mono w-fit border-border text-muted-foreground">v0.8.4 // stable</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function MagneticButtons() {
  const [active, setActive] = useState(false)
  return (
    <div className="sl-card p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="font-heading sl-text-xl text-foreground">Magnetic CTAs</h3>
          <p className="mt-1 sl-text-sm text-muted-foreground">Responsive states, tactile feedback.</p>
        </div>
        <Crosshair className="text-cyan" size={20} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => setActive(!active)}
          className={`sl-btn sl-btn-primary ${active ? 'ring-2 ring-cyan/30 ring-offset-2 ring-offset-surface' : ''}`}
        >
          <Waves size={15} />
          Launch sequence
        </button>
        <button className="sl-btn sl-btn-secondary">
          Inspect tokens
        </button>
        <button disabled className="sl-btn sl-btn-disabled">
          Offline state
        </button>
      </div>
      <div className="mt-5 flex gap-2 font-mono sl-text-xs text-muted-foreground">
        <span className="text-cyan">●</span> default
        <span className="ml-3 text-cyan">●</span> hover
        <span className="ml-3 text-amber">●</span> active
        <span className="ml-3 text-muted-foreground/40">●</span> disabled
      </div>
    </div>
  )
}

function CopyBadge({ onCopy }: { onCopy: (value: string) => void }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    onCopy('$ npm i @sailorlabs/core')
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }
  return (
    <button
      onClick={copy}
      className="sl-surface-sunken flex w-full items-center justify-between gap-3 p-3 text-left font-mono sl-text-xs text-cyan transition-colors hover:border-cyan/50"
    >
      <span className="flex items-center gap-2">
        <Terminal size={14} className="text-muted-foreground" />
        $ npm i @sailorlabs/core
      </span>
      {copied ? <Check size={16} className="text-cyan" /> : <Copy size={14} className="text-muted-foreground" />}
    </button>
  )
}

function AtomicMatrix({ onCopy }: { onCopy: (value: string) => void }) {
  return (
    <section>
      <SectionLabel index="03">Atomic matrix</SectionLabel>
      <div className="grid gap-3 lg:grid-cols-2">
        <MagneticButtons />
        <div className="sl-card p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-heading sl-text-xl text-foreground">Copy badge</h3>
              <p className="mt-1 sl-text-sm text-muted-foreground">Instant feedback, no friction.</p>
            </div>
            <Copy size={20} className="text-cyan" />
          </div>
          <CopyBadge onCopy={onCopy} />
          <p className="mt-4 font-mono sl-text-xs uppercase tracking-wider text-muted-foreground">Click to copy command</p>
        </div>
        <div className="sl-card-glass p-5">
          <div className="mb-6 flex items-start justify-between">
            <div>
              <h3 className="font-heading sl-text-xl text-foreground">Oceanic glass</h3>
              <p className="mt-1 sl-text-sm text-muted-foreground">Layered surface with a cyan edge.</p>
            </div>
            <Layers3 size={20} className="text-cyan" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="sl-surface-sunken p-3">
              <span className="font-mono sl-text-xs uppercase text-muted-foreground">Depth</span>
              <p className="mt-2 font-heading sl-text-2xl text-cyan">−042m</p>
            </div>
            <div className="sl-surface-sunken p-3">
              <span className="font-mono sl-text-xs uppercase text-muted-foreground">Pressure</span>
              <p className="mt-2 font-heading sl-text-2xl text-foreground">
                1.04<span className="sl-text-sm text-muted-foreground"> atm</span>
              </p>
            </div>
          </div>
        </div>
        <div className="sl-card p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-heading sl-text-xl text-foreground">Telemetry</h3>
              <p className="mt-1 sl-text-sm text-muted-foreground">Live system signal indicators.</p>
            </div>
            <Radio size={20} className="text-cyan" />
          </div>
          <div className="flex flex-wrap gap-6">
            <div>
              <p className="mb-2 font-mono sl-text-xs uppercase tracking-wider text-muted-foreground">Signal</p>
              <div className="flex items-center gap-2 font-mono sl-text-sm text-foreground">
                <span className="size-2 rounded-full bg-cyan" style={{ boxShadow: 'var(--sl-glow-cyan-sm)' }} />
                Nominal
              </div>
            </div>
            <div>
              <p className="mb-2 font-mono sl-text-xs uppercase tracking-wider text-muted-foreground">Relay</p>
              <div className="flex items-center gap-2 font-mono sl-text-sm text-foreground">
                <span className="size-2 rounded-full bg-amber" style={{ boxShadow: 'var(--sl-glow-amber-sm)' }} />
                Standby
              </div>
            </div>
            <div>
              <p className="mb-2 font-mono sl-text-xs uppercase tracking-wider text-muted-foreground">Depth</p>
              <div className="font-mono sl-text-sm text-cyan">
                08.4<span className="text-muted-foreground"> / 10.0</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Page() {
  const [inspector, setInspector] = useState(false)
  const [toast, setToast] = useState('')
  const onCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {}
    setToast(`${value} copied to clipboard`)
    setTimeout(() => setToast(''), 2200)
  }

  return (
    <main className={inspector ? 'inspector-on min-h-screen' : 'min-h-screen'}>
      <div className="mx-auto max-w-[1400px] px-5 py-8 md:px-10 md:py-12">
        <header className="mb-14 flex flex-col gap-8 border-b border-border pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-6 flex items-center gap-3 font-mono sl-text-xs uppercase tracking-widest text-cyan">
              <span className="flex size-7 items-center justify-center rounded-full border border-cyan/40">
                <Waves size={14} />
              </span>
              SailorLabs <span className="text-muted-foreground">/</span> Core system
            </div>
            <h1 className="max-w-3xl font-heading sl-text-fluid-6xl leading-none tracking-tight text-foreground">
              Design for the<br />
              <span className="text-cyan">open ocean.</span>
            </h1>
            <p className="mt-6 max-w-xl sl-text-base leading-relaxed text-muted-foreground">
              A precision interface system for explorers, builders, and teams charting unknown waters.
            </p>
          </div>
          <div className="flex items-center gap-3 font-mono sl-text-xs">
            <button
              onClick={() => setInspector(!inspector)}
              aria-pressed={inspector}
              className={`flex items-center gap-2 rounded-sm border px-3 py-2 transition-colors ${
                inspector
                  ? 'border-cyan bg-cyan/10 text-cyan'
                  : 'border-border text-muted-foreground hover:border-cyan/50 hover:text-cyan'
              }`}
            >
              <Eye size={14} />
              Inspector {inspector ? 'on' : 'off'}
            </button>
            <span className="hidden border-l border-border pl-3 text-muted-foreground md:inline">v0.8.4</span>
          </div>
        </header>

        <div className="flex flex-col gap-14">
          <WebGLScenePreview />
          <Palette onCopy={onCopy} />
          <TypePreview />
          <AtomicMatrix onCopy={onCopy} />
        </div>

        <footer className="mt-16 flex flex-col gap-3 border-t border-border pt-5 font-mono sl-text-xs uppercase tracking-wider text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Built for depth / SailorLabs</span>
          <span className="flex items-center gap-2">
            <Ruler size={12} className="text-cyan" /> Grid: 4px / 8px
          </span>
        </footer>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-sm border border-cyan/40 bg-surface px-4 py-3 font-mono sl-text-xs text-cyan shadow-2xl"
        >
          <Check size={15} />
          {toast}
        </div>
      )}
    </main>
  )
}
