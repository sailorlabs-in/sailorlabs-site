'use client'

import { useMemo, useRef, useState } from 'react'

const payload = `{
  "event": "user.created",
  "id": "usr_8f2a91",
  "email": "captain@sailorlabs.dev",
  "metadata": { "source": "relayflow" }
}`

const markdownSeed = `# Ship faster with SailorLabs

Build **production-ready workflows** without leaving your local loop.

## Why teams choose RelayFlow

- Visualize every event in flight
- Transform payloads with confidence
- Preview changes on your local server

\`\`\`js
const result = await relay.trigger({
  event: "user.created",
  target: "localhost:3000",
});
\`\`\`
`

function CopyButton({ onClick, copied, children }: { onClick: () => void; copied: boolean; children: React.ReactNode }) {
  return <button onClick={onClick} className="inline-flex items-center gap-2 border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-slate-300 transition hover:border-[#64FFDA]/50 hover:text-[#64FFDA]" aria-label={copied ? 'Copied' : undefined}>{copied ? 'Copied' : children}</button>
}

function RelayFlow() {
  const [running, setRunning] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)

  const trigger = () => {
    setRunning(true)
    setRevealed(false)
    window.setTimeout(() => { setRunning(false); setRevealed(true) }, 1250)
  }
  const copy = async () => { await navigator.clipboard?.writeText(payload); setCopied(true); window.setTimeout(() => setCopied(false), 1500) }

  return <section className="panel relative overflow-hidden">
    <div className="panel-header"><div><p className="eyebrow">01 / RelayFlow</p><h2>Visual Node Sandbox</h2></div><span className="status-dot">LIVE PREVIEW</span></div>
    <p className="panel-copy">Trace a webhook from source to local runtime. Trigger a real-time test event through your workflow.</p>
    <div className="node-stage" aria-label="RelayFlow connected node canvas">
      <div className="grid-lines" />
      <svg className="wire-layer" viewBox="0 0 1000 180" preserveAspectRatio="none" aria-hidden="true">
        <path className="wire" d="M185 90 C275 90 300 90 390 90 M610 90 C700 90 725 90 815 90" />
        {running && <><path className="pulse pulse-one" d="M185 90 C275 90 300 90 390 90" /><path className="pulse pulse-two" d="M610 90 C700 90 725 90 815 90" /></>}
      </svg>
      <div className="node node-one"><span className="node-kicker">SOURCE</span><strong>Incoming Webhook</strong><span className="node-meta">POST /events</span></div>
      <div className="node node-two"><span className="node-kicker">PROCESSOR</span><strong>Transform Payload</strong><span className="node-meta">map + validate</span></div>
      <div className="node node-three"><span className="node-kicker">RUNTIME</span><strong>Local Dev Server</strong><span className="node-meta">localhost:3000</span></div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5"><button onClick={trigger} className="cyan-button"><span className={running ? 'button-pulse' : ''} />{running ? 'Event in flight' : 'Trigger Test Event'}</button><span className="font-mono text-[11px] text-slate-500">latency: 42ms · 200 OK</span></div>
    {revealed && <div className="payload-reveal"><div className="flex items-center justify-between border-b border-white/10 pb-3"><span className="eyebrow text-[#64FFDA]">Response payload</span><CopyButton onClick={copy} copied={copied}>Copy JSON</CopyButton></div><pre className="mt-4 overflow-x-auto font-mono text-xs leading-6 text-slate-300"><code>{payload}</code></pre></div>}
  </section>
}

function SailorScaler() {
  const [position, setPosition] = useState(58)
  const [dragging, setDragging] = useState(false)
  const [fileName, setFileName] = useState('drop a RAW file here')
  const areaRef = useRef<HTMLDivElement>(null)
  const move = (clientX: number) => { const box = areaRef.current?.getBoundingClientRect(); if (box) setPosition(Math.min(94, Math.max(6, ((clientX - box.left) / box.width) * 100))) }
  return <section className="panel overflow-hidden"><div className="panel-header"><div><p className="eyebrow">02 / SailorScaler</p><h2>Offline Asset Compressor</h2></div><span className="local-badge">100% LOCAL</span></div><p className="panel-copy">Compress heavy source assets before they leave your machine. Nothing uploaded. Nothing shared.</p>
    <div ref={areaRef} className="split-visual" onPointerMove={(e) => dragging && move(e.clientX)} onPointerUp={() => setDragging(false)} onPointerLeave={() => setDragging(false)}>
      <div className="image-side original-side"><div className="asset-art raw-art"><div className="mountain mountain-back" /><div className="mountain mountain-front" /><div className="sun" /></div><span className="image-label">ORIGINAL RAW</span></div>
      <div className="image-side compressed-side" style={{ width: `${position}%` }}><div className="asset-art webp-art"><div className="mountain mountain-back" /><div className="mountain mountain-front" /><div className="sun" /></div><span className="image-label">SAILORSCALER WEBP</span></div>
      <button className="split-handle" style={{ left: `${position}%` }} onPointerDown={() => setDragging(true)} aria-label="Drag to compare image sizes"><span /></button>
    </div>
    <div className="metrics"><div><span>Original RAW</span><strong>4.2 MB</strong></div><span className="metric-arrow">→</span><div><span>SailorScaler WebP</span><strong>142 KB <em>(96.6% Saved)</em></strong></div></div>
    <div className="drop-target" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); setFileName(e.dataTransfer.files[0]?.name || 'asset ready to compress') }}><span className="upload-mark">↑</span><span>{fileName}</span><small>offline drop target · .raw .cr2 .nef</small></div>
  </section>
}

function renderMarkdown(source: string) {
  return source.split('```').map((part, index) => index % 2 === 1 ? <pre key={index} className="markdown-code"><code>{part.replace(/^\w+\n/, '')}</code></pre> : <div key={index} dangerouslySetInnerHTML={{ __html: part.replace(/^### (.*)$/gm, '<h3>$1</h3>').replace(/^## (.*)$/gm, '<h2>$1</h2>').replace(/^# (.*)$/gm, '<h1>$1</h1>').replace(/^- (.*)$/gm, '<li>$1</li>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n\n/g, '<br/><br/>').replace(/\n/g, ' ') }} />)
}

function BlogForge() {
  const [markdown, setMarkdown] = useState(markdownSeed)
  const [copied, setCopied] = useState(false)
  const copy = async () => { await navigator.clipboard?.writeText(markdown); setCopied(true); window.setTimeout(() => setCopied(false), 1500) }
  const wordCount = useMemo(() => markdown.trim().split(/\s+/).length, [markdown])
  return <section className="panel overflow-hidden"><div className="panel-header"><div><p className="eyebrow">03 / BlogForge</p><h2>Live Markdown Editor</h2></div><CopyButton onClick={copy} copied={copied}>Copy Static HTML</CopyButton></div><p className="panel-copy">Write once, preview instantly. A lightweight split-editor for static-first publishing.</p>
    <div className="editor"><div className="editor-pane"><div className="pane-bar"><span>MARKDOWN.MD</span><span>{wordCount} words</span></div><textarea value={markdown} onChange={(e) => setMarkdown(e.target.value)} spellCheck={false} aria-label="Markdown editor" /></div><div className="preview-pane"><div className="pane-bar"><span>RENDERED PREVIEW</span><span className="live-label">● LIVE</span></div><article className="markdown-preview">{renderMarkdown(markdown)}</article></div></div>
  </section>
}

export default function Page() {
  return <main className="min-h-screen bg-[#0A192F] text-slate-200"><div className="mx-auto max-w-7xl px-5 py-8 md:px-10 md:py-12"><header className="mb-10 flex flex-col justify-between gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end"><div><div className="brand-lockup"><span className="brand-mark">SL</span><span>SAILOR<span className="text-[#64FFDA]">LABS</span></span></div><h1 className="mt-8 max-w-3xl text-balance font-mono text-3xl font-medium tracking-tight text-white md:text-5xl">Tools for the <span className="text-[#64FFDA]">local-first</span> builder.</h1><p className="mt-4 max-w-xl text-sm leading-6 text-slate-400">Three interactive product previews for moving faster from idea to production.</p></div><div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">Interactive product previews<br/><span className="text-[#64FFDA]">Build / inspect / ship</span></div></header><div className="space-y-7"><RelayFlow /><SailorScaler /><BlogForge /></div><footer className="flex flex-col gap-2 border-t border-white/10 pt-7 text-[11px] uppercase tracking-[0.16em] text-slate-600 sm:flex-row sm:justify-between"><span>SailorLabs / Preview Suite</span><span>Crafted for the curious</span></footer></div></main>
}
