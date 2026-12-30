'use client';

import React, { useState } from 'react';
import { HeroSection } from '@/components/sections/HeroSection';
import { ProductsSection } from '@/components/sections/ProductsSection';
import { PackagesSection } from '@/components/sections/PackagesSection';
import {
  Terminal,
  Copy,
  Check,
  ExternalLink,
  Layers,
  ArrowRight,
  Code2,
  Cpu,
  Boxes,
  Sliders,
  ChevronDown,
} from 'lucide-react';

interface FleetProject {
  id: string;
  name: string;
  package: string;
  description: string;
  stars: string;
  version: string;
  tags: string[];
  features: string[];
}

const FLEET_PROJECTS: FleetProject[] = [
  {
    id: 'relayflow',
    name: 'RelayFlow',
    package: '@sailorlabs/relayflow',
    description:
      'Zero-dependency micro-event orchestration and state streaming for distributed TypeScript workflows.',
    stars: '1.4k',
    version: 'v1.2.0',
    tags: ['0-DEPENDENCY', 'EVENT-BUS', 'STREAMING'],
    features: ['Sub-microsecond dispatch', 'Deterministic replay log', 'Full TypeScript inference'],
  },
  {
    id: 'abyssal-state',
    name: 'Abyssal State',
    package: '@sailorlabs/abyssal-state',
    description:
      'Zero-allocation finite state machine engine with snapshotting and time-travel debugging.',
    stars: '920',
    version: 'v0.8.4',
    tags: ['FSM', 'TIME-TRAVEL', 'ZERO-GC'],
    features: ['Zero heap allocations per transition', 'Compile-time transition graph verification', 'Lightweight (<1.8kb)'],
  },
  {
    id: 'origami-gl',
    name: 'Origami GL',
    package: '@sailorlabs/origami-gl',
    description:
      'Procedural mathematical fold geometry and wave buoyancy simulation for Three.js and WebGL.',
    stars: '2.1k',
    version: 'v2.0.1',
    tags: ['WEBGL', 'ORIGAMI', 'PHYSICS'],
    features: ['Analytical Gerstner wave solver', 'Raycast unprojection on arbitrary planes', 'Crease-preserving normals'],
  },
];

export default function Home() {
  const [copiedPkg, setCopiedPkg] = useState<string | null>(null);
  const [showDesignTokens, setShowDesignTokens] = useState<boolean>(false);

  const handleCopy = (pkgName: string) => {
    navigator.clipboard.writeText(`npm install ${pkgName}`);
    setCopiedPkg(pkgName);
    setTimeout(() => {
      setCopiedPkg(null);
    }, 2000);
  };

  const handleScrollToZone2 = () => {
    document.getElementById('zone-2')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScrollToZone3 = () => {
    document.getElementById('zone-3')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-abyss text-foreground">
      {/* 1. Flagship Hero Experience & First 10-Second Hook */}
      <HeroSection
        onDiveClick={handleScrollToZone2}
        onFleetClick={handleScrollToZone3}
      />

      {/* 2. Zone 2: The Logic Trench */}
      <section
        id="zone-2"
        className="relative z-10 border-t border-border/60 bg-gradient-to-b from-abyss via-surface/40 to-abyss px-6 py-24 md:px-16 lg:px-24"
      >
        <div className="mx-auto max-w-6xl">
          {/* Zone Header */}
          <div className="mb-12 flex flex-col items-start gap-3">
            <div className="flex items-center gap-2 font-mono text-xs text-cyan tracking-widest uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan animate-pulse" />
              <span>02 / 06 ZONE 2: THE LOGIC TRENCH</span>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-parchment">
              Where ideas sink or swim.
            </h2>
            <p className="max-w-2xl font-sans text-base md:text-lg text-muted-foreground">
              A deep-sea workbench of modular, open-source libraries and developer experiments.
              Built for builders who write code that lives in production, not PowerPoint slides.
            </p>
          </div>

          {/* Project Fleet Cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FLEET_PROJECTS.map((project) => (
              <div
                key={project.id}
                className="group relative flex flex-col justify-between rounded-lg border border-border/80 bg-surface/70 p-6 transition-all duration-300 hover:border-cyan/50 hover:bg-surface/90 hover:shadow-[0_8px_30px_rgba(10,25,47,0.8)]"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-3">
                    <div className="flex items-center gap-2 font-mono text-xs text-cyan font-bold">
                      <Code2 className="h-4 w-4" />
                      <span>{project.name}</span>
                    </div>
                    <span className="font-mono text-[10px] rounded bg-surface/80 px-2 py-0.5 text-muted-foreground border border-border/40">
                      {project.version}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="mt-4 font-sans text-sm leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>

                  {/* Feature Highlights */}
                  <ul className="mt-4 space-y-1.5 font-mono text-xs text-parchment/80">
                    {project.features.map((feat, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-cyan" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card Footer & Install Command */}
                <div className="mt-6 pt-4 border-t border-border/50">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[9px] uppercase tracking-wider rounded border border-cyan/20 bg-cyan/5 px-1.5 py-0.5 text-cyan/90"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="font-mono text-xs text-amber font-semibold">
                      ★ {project.stars}
                    </span>
                  </div>

                  {/* Copy command box */}
                  <button
                    onClick={() => handleCopy(project.package)}
                    title="Copy npm command"
                    className={`w-full flex items-center justify-between gap-2 rounded border px-3 py-2 font-mono text-xs transition-colors cursor-pointer ${
                      copiedPkg === project.package
                        ? 'border-cyan bg-cyan/15 text-cyan'
                        : 'border-border/70 bg-abyss/80 text-parchment hover:border-cyan/40 hover:bg-surface'
                    }`}
                  >
                    <span className="truncate font-mono text-[11px]">
                      $ npm i {project.package}
                    </span>
                    {copiedPkg === project.package ? (
                      <Check className="h-3.5 w-3.5 text-cyan shrink-0" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-muted-foreground group-hover:text-cyan shrink-0" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Design System & Token Explorer Toggle */}
          <div className="mt-16 rounded-lg border border-border/80 bg-surface/50 p-6 backdrop-blur-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded border border-border bg-surface text-cyan">
                  <Sliders className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-mono text-sm font-bold text-parchment">
                    Design System &amp; Color Palette Tokens
                  </h3>
                  <p className="font-sans text-xs text-muted-foreground">
                    Inspect the mathematical design tokens, WCAG AAA contrasts, and fluid typography.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowDesignTokens(!showDesignTokens)}
                className="flex items-center gap-2 rounded border border-border bg-surface px-4 py-2 font-mono text-xs text-parchment transition-all hover:border-cyan hover:text-cyan cursor-pointer"
              >
                <span>{showDesignTokens ? 'COLLAPSE TOKENS' : 'INSPECT TOKENS'}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    showDesignTokens ? 'rotate-180 text-cyan' : ''
                  }`}
                />
              </button>
            </div>

            {showDesignTokens && (
              <div className="mt-6 border-t border-border pt-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 font-mono text-xs">
                  <div className="rounded border border-border bg-abyss p-3">
                    <div className="h-10 w-full rounded bg-[var(--sl-abyss)] border border-border/60 mb-2" />
                    <span className="font-bold text-parchment">Deep Abyss</span>
                    <span className="block text-[10px] text-cyan">#030712</span>
                  </div>
                  <div className="rounded border border-border bg-surface p-3">
                    <div className="h-10 w-full rounded bg-[var(--sl-deep-sea)] border border-border/60 mb-2" />
                    <span className="font-bold text-parchment">Deep Sea</span>
                    <span className="block text-[10px] text-cyan">#0A192F</span>
                  </div>
                  <div className="rounded border border-border bg-surface p-3">
                    <div className="h-10 w-full rounded bg-[var(--sl-surface-base)] border border-border/60 mb-2" />
                    <span className="font-bold text-parchment">Surface Base</span>
                    <span className="block text-[10px] text-cyan">#0D203D</span>
                  </div>
                  <div className="rounded border border-border bg-surface p-3">
                    <div className="h-10 w-full rounded bg-[var(--sl-cyan)] mb-2" />
                    <span className="font-bold text-abyss font-semibold">Cyan Glow</span>
                    <span className="block text-[10px] text-cyan">#64FFDA</span>
                  </div>
                  <div className="rounded border border-border bg-surface p-3">
                    <div className="h-10 w-full rounded bg-[var(--sl-amber-beacon)] mb-2" />
                    <span className="font-bold text-parchment">Amber Beacon</span>
                    <span className="block text-[10px] text-amber">#FFB300</span>
                  </div>
                  <div className="rounded border border-border bg-surface p-3">
                    <div className="h-10 w-full rounded bg-[var(--sl-parchment)] mb-2" />
                    <span className="font-bold text-abyss font-semibold">Parchment</span>
                    <span className="block text-[10px] text-parchment">#FAF8F5</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Zone 3 Navigation Link */}
          <div className="mt-16 flex flex-col items-center justify-center text-center font-mono text-xs text-muted-foreground">
            <button
              onClick={handleScrollToZone3}
              className="flex items-center gap-2 rounded-lg border border-cyan/40 bg-cyan/10 px-5 py-2.5 text-cyan hover:bg-cyan/20 transition-all cursor-pointer shadow-[0_0_15px_rgba(100,255,218,0.2)]"
            >
              <span className="uppercase tracking-widest font-bold">
                PROCEED TO ZONE 3: THE PROVING GROUNDS
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <p className="mt-2 text-parchment/70">
              Interactive sandboxes for RelayFlow, SailorScaler, and BlogForge.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Zone 3: The Research Docks (The Proving Grounds) */}
      <ProductsSection />

      {/* 4. Zone 4: Developer Package Matrix */}
      <PackagesSection />

      {/* Global Minimalist Footer */}
      <footer className="border-t border-border/40 bg-abyss py-8 px-6 text-center font-mono text-xs text-muted-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan" />
            <span className="font-bold text-parchment">SAILORLABS</span>
            <span>— OPEN OCEAN LAB</span>
          </div>
          <div className="flex items-center gap-6">
            <span>ALL RIGHTS REVERSED</span>
            <span>MIT LICENSED</span>
            <span>ZERO TRACKING</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
