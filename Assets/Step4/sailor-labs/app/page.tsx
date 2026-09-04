'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  Box,
  Check,
  ChevronDown,
  Code2,
  ExternalLink,
  Github,
  Layers3,
  Menu,
  MoveUpRight,
  Package,
  Play,
  Radio,
  RotateCcw,
  Send,
  Settings2,
  Sparkles,
  TerminalSquare,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react'

const sections = [
  { id: 'top', label: 'The Lab' },
  { id: 'manifesto', label: 'Manifesto' },
  { id: 'docks', label: 'Research Docks' },
  { id: 'packages', label: 'Packages' },
  { id: 'builder', label: 'Builder Log' },
  { id: 'terminal', label: 'Horizon' },
]

const packages = [
  ['@sailor/sonar', 'Perceptual event streams', '2.4.1'],
  ['@sailor/tide', 'Reactive state currents', '1.8.0'],
  ['@sailor/depth', 'Spatial data primitives', '0.9.6'],
  ['@sailor/wake', 'Motion with intention', '3.1.2'],
]

const experiments = [
  { code: '01', title: 'SONAR', eyebrow: 'SIGNAL PROCESSING', description: 'Hear the shape of your data. A perceptual layer for events that refuses to flatten the world.', icon: Radio, accent: 'cyan' },
  { code: '02', title: 'TIDE', eyebrow: 'STATE ORCHESTRATION', description: 'State that moves like water. Predictable currents for interfaces with a pulse.', icon: Layers3, accent: 'blue' },
  { code: '03', title: 'WAKE', eyebrow: 'MOTION SYSTEMS', description: 'A physics-minded motion kit for transitions that explain themselves.', icon: Zap, accent: 'violet' },
]

export default function Page() {
  const [scroll, setScroll] = useState(0)
  const [sound, setSound] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [command, setCommand] = useState('')
  const [terminalLines, setTerminalLines] = useState(['sailor@horizon:~$ connect --lab', '> handshake accepted', '> looking for a way through...'])

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScroll(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const depth = useMemo(() => String(Math.round(42 + scroll * 1.86)).padStart(4, '0'), [scroll])
  const jump = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
    setMenuOpen(false)
  }
  const runCommand = () => {
    const clean = command.trim()
    if (!clean) return
    setTerminalLines((lines) => [...lines, `sailor@horizon:~$ ${clean}`, clean === 'help' ? '> commands: help / ping / clear / launch' : clean === 'ping' ? '> pong // 12ms' : clean === 'clear' ? '' : clean === 'launch' ? '> trajectory locked. welcome aboard.' : `> unknown command: ${clean}`])
    setCommand('')
  }

  return (
    <main className={reducedMotion ? 'sailor-page motion-reduced' : 'sailor-page'}>
      <header className="hud-top">
        <button className="brand" onClick={() => jump('top')} aria-label="Return to top">
          <span className="boat-mark" aria-hidden="true"><span /><span /><span /></span>
          <span>SAILORLABS<span className="brand-suffix">.IN</span></span>
          <span className="online"><i /> LAB ONLINE</span>
        </button>
        <div className="depth-readout">DEPTH: {depth}m <span>//</span> 60 FPS</div>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <button onClick={() => jump('manifesto')}>Manifesto</button>
          <button onClick={() => jump('docks')}>The Lab</button>
          <button onClick={() => jump('packages')}>Packages</button>
          <a href="https://github.com" target="_blank" rel="noreferrer">GitHub <ExternalLink size={11} /></a>
        </nav>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X size={18} /> : <Menu size={18} />}</button>
      </header>
      {menuOpen && <div className="mobile-nav">{sections.slice(1).map((section) => <button key={section.id} onClick={() => jump(section.id)}>{section.label}<ArrowRight size={14} /></button>)}</div>}

      <div className="scroll-rail" aria-hidden="true"><span style={{ height: `${scroll}%` }} /></div>
      <div className="hud-bottom">
        <div className="hud-controls">
          <button onClick={() => setSound(!sound)} aria-pressed={sound}>{sound ? <Volume2 size={13} /> : <VolumeX size={13} />} SOUND {sound ? 'ON' : 'OFF'}</button>
          <button onClick={() => setReducedMotion(!reducedMotion)} aria-pressed={reducedMotion}><span className="motion-dot" /> REDUCED MOTION {reducedMotion ? 'ON' : 'OFF'}</button>
        </div>
        <div className="telemetry"><span>LAT: 42.10°N</span><span>//</span><span>LON: 71.05°W</span><div className="progress-track"><i style={{ width: `${scroll}%` }} /></div><span>{String(scroll).padStart(3, '0')}%</span></div>
      </div>

      <section id="top" className="hero section-shell">
        <div className="hero-meta mono"><span>EST. 2024 / NORTH ATLANTIC</span><span>FIELD NOTE 001</span></div>
        <div className="hero-content">
          <p className="kicker"><span className="crosshair">+</span> A SMALL LAB FOR LARGE CURRENTS</p>
          <h1>BUILD<br /><em>BEYOND</em><br />THE SURFACE<span className="cyan-dot">.</span></h1>
          <p className="hero-copy">Open tools for developers who want their software to feel less like a machine and more like a living system.</p>
          <div className="button-row"><button className="button-primary" onClick={() => jump('docks')}>Explore the lab <ArrowDownRight size={17} /></button><button className="button-quiet" onClick={() => jump('manifesto')}>Read our manifesto <ArrowRight size={15} /></button></div>
        </div>
        <div className="hero-foot mono"><span>SCROLL TO DESCEND</span><ChevronDown size={15} /><span className="hero-coord">42°21'06.0&quot;N / 71°03'46.0&quot;W</span></div>
        <div className="signal-grid" aria-hidden="true"><span /><span /><span /><span /><span /><span /></div>
      </section>

      <section id="manifesto" className="manifesto section-shell section-pad">
        <div className="section-label"><span>02 / MANIFESTO</span><span>THE WATERLINE</span></div>
        <div className="manifesto-heading"><p className="kicker">WE BELIEVE THE BEST TOOLS</p><h2>SHOULD GIVE<br /><span>MORE THAN</span><br />THEY TAKE.</h2></div>
        <div className="compare-grid">
          <article className="compare-card muted-card"><div className="card-top mono"><span>THE USUAL WAY</span><X size={15} /></div><h3>More abstraction.<br />Less understanding.</h3><p>Layers of ceremony between the person and the thing they are trying to make.</p><div className="card-line" /></article>
          <article className="compare-card active-card"><div className="card-top mono"><span>THE SAILOR WAY</span><Check size={15} /></div><h3>More agency.<br />Less noise.</h3><p>Small, sharp primitives that keep you close to the current. You decide where to go.</p><div className="card-line" /></article>
        </div>
      </section>

      <section id="docks" className="docks section-shell section-pad">
        <div className="section-label"><span>03 / RESEARCH DOCKS</span><span>LIVE EXPERIMENTS</span></div>
        <div className="docks-intro"><h2>TOOLS FROM<br /><span>THE DEEP.</span></h2><p>Our research ships early, often, and with the hatches open. Pull something aboard and see what it does.</p></div>
        <div className="experiment-grid">{experiments.map((experiment) => { const Icon = experiment.icon; return <article className={`experiment-card accent-${experiment.accent}`} key={experiment.code}><div className="experiment-head"><span className="mono">EXP. {experiment.code}</span><Icon size={19} strokeWidth={1.4} /></div><div className="sandbox"><div className="sandbox-top"><span /><span /><span /><small>LIVE SANDBOX</small></div><div className="sandbox-visual"><div className="sonar-ring" /><div className="sonar-ring ring-two" /><div className="sonar-ping" /><span className="mono">{experiment.code === '01' ? 'SIGNAL / 0.84' : experiment.code === '02' ? 'CURRENT / STABLE' : 'VELOCITY / 1.2'}</span></div><button className="sandbox-button">Open sandbox <MoveUpRight size={13} /></button></div><div className="experiment-copy"><p className="kicker">{experiment.eyebrow}</p><h3>{experiment.title}</h3><p>{experiment.description}</p></div></article> })}</div>
      </section>

      <section id="packages" className="packages section-shell section-pad"><div className="section-label"><span>04 / PACKAGES</span><span>NPM / OPEN SOURCE</span></div><div className="packages-intro"><h2>TAKE THE<br /><span>SHORTCUT.</span></h2><p>Composable by design. Familiar at the edges. Unreasonably good in the middle.</p></div><div className="package-grid">{packages.map(([name, desc, version], index) => <article className="package-card" key={name}><div className="package-icon"><Package size={16} /></div><span className="mono package-index">0{index + 1}</span><h3>{name}</h3><p>{desc}</p><div className="package-footer"><span className="mono">v{version}</span><ArrowRight size={15} /></div></article>)}</div><button className="text-link" onClick={() => jump('terminal')}>Browse all packages <ArrowRight size={15} /></button></section>

      <section id="builder" className="builder section-shell section-pad"><div className="section-label"><span>05 / BUILDER LOG</span><span>WHY WE&apos;RE HERE</span></div><div className="builder-grid"><div><p className="kicker">A NOTE FROM THE DECK</p><h2>MAKE THE<br /><em>GOOD</em><br />STUFF.</h2><p className="builder-copy">We started SailorLabs because the gap between a good idea and a good interface was getting wider. The web deserves tools with a point of view — and enough room for yours.</p><button className="text-link">Read the full log <ArrowRight size={15} /></button></div><aside className="log-card"><div className="log-top mono"><span>LOG 001 / OPENING NOTE</span><span>09.04.24</span></div><p>“The horizon is not a destination. It&apos;s a permission to keep going.”</p><div className="metrics"><div><strong>14</strong><span>experiments shipped</span></div><div><strong>8.2k</strong><span>builders aboard</span></div><div><strong>∞</strong><span>routes remaining</span></div></div></aside></div></section>

      <section id="terminal" className="terminal section-shell section-pad"><div className="section-label"><span>06 / HORIZON TERMINAL</span><span>END OF THE KNOWN MAP</span></div><div className="terminal-heading"><p className="kicker">WHEN YOU&apos;RE READY</p><h2>ASK THE<br /><span>HORIZON.</span></h2></div><div className="terminal-window"><div className="terminal-bar"><span className="terminal-lights"><i /><i /><i /></span><span className="mono">HORIZON // TERMINAL</span><span className="mono">CONNECTED</span></div><div className="terminal-body">{terminalLines.map((line, index) => <div key={`${line}-${index}`} className={line.startsWith('>') ? 'terminal-response' : ''}>{line || '\u00a0'}</div>)}<div className="terminal-prompt"><span>sailor@horizon:~$</span><input aria-label="Terminal command" value={command} onChange={(event) => setCommand(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.nativeEvent.isComposing && event.keyCode !== 229) runCommand() }} placeholder="type a command" /><button onClick={runCommand} aria-label="Run command"><Send size={15} /></button></div></div></div><div className="terminal-actions"><button className="button-primary" onClick={() => { setCommand('launch'); runCommand() }}><Play size={15} /> Launch a project</button><button className="button-quiet" onClick={() => setTerminalLines(['sailor@horizon:~$ connect --lab', '> handshake accepted'])}><RotateCcw size={14} /> Reset terminal</button></div></section>

      <footer className="site-footer mono"><span>SAILORLABS.IN</span><span>MADE FOR THE UNMAPPED</span><span>© 2024 — 2026</span></footer>
    </main>
  )
}
