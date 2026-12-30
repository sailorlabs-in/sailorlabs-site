'use client';

import React, { useState, useMemo, useCallback } from 'react';
import {
  Boxes,
  Terminal,
  Copy,
  Check,
  Code2,
  Cpu,
  Layers,
  Sparkles,
  ExternalLink,
  Search,
  Zap,
  Filter,
  ArrowRight
} from 'lucide-react';

export interface DevPackage {
  id: string;
  name: string;
  package: string;
  category: 'graphics' | 'state' | 'utilities';
  bundleSize: string;
  description: string;
  version: string;
  stars: string;
  tags: string[];
  features: string[];
}

const DEV_PACKAGES: DevPackage[] = [
  {
    id: 'relayflow',
    name: 'RelayFlow',
    package: '@sailorlabs/relayflow',
    category: 'state',
    bundleSize: '3.2 KB',
    description: 'Sub-microsecond event orchestration and reactive streaming pipeline with deterministic replay log.',
    version: 'v1.2.0',
    stars: '1.4k',
    tags: ['EVENT-BUS', 'STREAMING', '0-DEP'],
    features: ['Sub-microsecond dispatch', 'Deterministic replay log', 'Full TypeScript inference']
  },
  {
    id: 'abyssal-state',
    name: 'Abyssal State',
    package: '@sailorlabs/abyssal-state',
    category: 'state',
    bundleSize: '1.8 KB',
    description: 'Zero-allocation finite state machine engine with snapshotting, graph validation, and time-travel debugging.',
    version: 'v0.8.4',
    stars: '920',
    tags: ['FSM', 'TIME-TRAVEL', 'ZERO-GC'],
    features: ['Zero heap allocations per transition', 'Compile-time transition graph verification', 'Lightweight (<1.8kb)']
  },
  {
    id: 'origami-gl',
    name: 'Origami GL',
    package: '@sailorlabs/origami-gl',
    category: 'graphics',
    bundleSize: '4.6 KB',
    description: 'Procedural mathematical fold geometry and wave buoyancy simulation for Three.js and WebGL.',
    version: 'v2.0.1',
    stars: '2.1k',
    tags: ['WEBGL', 'ORIGAMI', 'PHYSICS'],
    features: ['Analytical Gerstner wave solver', 'Raycast unprojection on arbitrary planes', 'Crease-preserving normals']
  },
  {
    id: 'fluid-canvas',
    name: 'Fluid Canvas',
    package: '@sailorlabs/fluid-canvas',
    category: 'graphics',
    bundleSize: '1.8 KB',
    description: '60 FPS water mesh displacement and wave turbulence solver for any React or Vanilla canvas.',
    version: 'v1.0.3',
    stars: '840',
    tags: ['CANVAS', 'WATER-MESH', '60FPS'],
    features: ['Smooth 60 FPS water turbulence', 'Zero external physics engines', 'Supports mobile touch ripples']
  },
  {
    id: 'mono-badge',
    name: 'Mono Badge',
    package: '@sailorlabs/mono-badge',
    category: 'utilities',
    bundleSize: '2.4 KB',
    description: 'Precision monospace developer badges with terminal status indicators and WCAG AAA compliance.',
    version: 'v1.1.0',
    stars: '650',
    tags: ['UI', 'MONOSPACE', 'ACCESSIBLE'],
    features: ['WCAG AAA relative luminance', 'Bioluminescent pulsing beacons', 'Microscopic 2.4 KB footprint']
  },
  {
    id: 'crypto-store',
    name: 'Crypto Store',
    package: '@sailorlabs/crypto-store',
    category: 'utilities',
    bundleSize: '3.1 KB',
    description: 'Client-side AES-GCM encrypted memory and localStorage store with zero external dependencies.',
    version: 'v0.9.2',
    stars: '1.1k',
    tags: ['SECURITY', 'ENCRYPTION', 'ZERO-DEP'],
    features: ['Web Crypto API native primitives', 'Automated key derivation (PBKDF2)', 'Zero plain-text memory leaks']
  },
  {
    id: 'dom-telemetry',
    name: 'DOM Telemetry',
    package: '@sailorlabs/dom-telemetry',
    category: 'utilities',
    bundleSize: '1.2 KB',
    description: 'Lightweight FPS, DOM mutation, and frame-drop observer for continuous web application profiling.',
    version: 'v1.0.1',
    stars: '790',
    tags: ['PERFORMANCE', 'FPS', 'OBSERVER'],
    features: ['Hardware-accelerated RAF monitoring', 'Zero performance degradation (<0.1ms)', 'Custom event dispatch']
  }
];

export const PackagesSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedPkg, setCopiedPkg] = useState<string | null>(null);

  const filteredPackages = useMemo(() => {
    return DEV_PACKAGES.filter((pkg) => {
      const matchesCategory =
        selectedCategory === 'all' || pkg.category === selectedCategory;
      const matchesSearch =
        pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.package.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleCopy = useCallback(async (pkgName: string) => {
    try {
      await navigator.clipboard.writeText(`npm i ${pkgName}`);
      setCopiedPkg(pkgName);
      window.setTimeout(() => setCopiedPkg(null), 2000);
    } catch {
      setCopiedPkg(null);
    }
  }, []);

  return (
    <section
      id="zone-4-packages"
      className="relative z-10 border-t border-white/10 bg-[#040813] px-6 py-24 md:px-16 lg:px-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="flex flex-col items-start gap-4">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#64FFDA]">
            <Boxes className="h-4 w-4" />
            <span>04 / 06 DEVELOPER PACKAGE MATRIX</span>
          </div>

          <h2 className="font-mono text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            Micro-Packages &amp; Lightweight Utilities.
          </h2>

          <p className="max-w-2xl text-base md:text-lg text-slate-300">
            Laser-focused utilities engineered with zero runtime dependencies and hyper-strict bundle budgets. Built for builders who write code that lives in production.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#081528]/80 p-3 backdrop-blur-md">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Packages' },
              { id: 'state', label: 'State & Events' },
              { id: 'graphics', label: 'Graphics & 3D' },
              { id: 'utilities', label: 'Developer Utilities' }
            ].map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`rounded-md border px-3 py-1.5 font-mono text-xs transition-all cursor-pointer ${
                    isActive
                      ? 'border-[#64FFDA] bg-[#0c2b48] text-[#64FFDA] shadow-[0_0_12px_rgba(100,255,218,0.2)] font-bold'
                      : 'border-transparent text-slate-400 hover:border-white/10 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative flex items-center min-w-[220px]">
            <Search className="absolute left-3 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter packages..."
              aria-label="Filter packages"
              className="w-full rounded border border-white/10 bg-[#030914] py-1.5 pl-9 pr-3 font-mono text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-[#64FFDA]/50"
            />
          </div>
        </div>

        {/* Packages Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPackages.map((pkg) => {
            const isCopied = copiedPkg === pkg.package;
            return (
              <div
                key={pkg.id}
                className="group relative flex flex-col justify-between rounded-xl border border-white/10 bg-[#071325]/80 p-6 transition-all duration-300 hover:border-[#64FFDA]/50 hover:bg-[#0a1b33] hover:shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
              >
                <div>
                  {/* Card Top */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2 font-mono text-sm font-bold text-white">
                      <Code2 className="h-4 w-4 text-[#64FFDA]" />
                      <span>{pkg.name}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded border border-[#64FFDA]/30 bg-[#64FFDA]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#64FFDA]">
                        {pkg.bundleSize}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {pkg.version}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="mt-4 text-xs leading-relaxed text-slate-300">
                    {pkg.description}
                  </p>

                  {/* Highlights */}
                  <ul className="mt-4 space-y-1.5 font-mono text-[11px] text-slate-400">
                    {pkg.features.map((feat, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-[#64FFDA]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card Footer */}
                <div className="mt-6 pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap gap-1">
                      {pkg.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-slate-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="font-mono text-xs text-amber-400 font-semibold">
                      ★ {pkg.stars}
                    </span>
                  </div>

                  {/* Copy command box */}
                  <button
                    onClick={() => handleCopy(pkg.package)}
                    title={`Copy npm i ${pkg.package}`}
                    className={`w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono text-xs transition-all cursor-pointer ${
                      isCopied
                        ? 'border-[#64FFDA] bg-[#64FFDA]/20 text-[#64FFDA]'
                        : 'border-white/15 bg-[#030914] text-slate-300 hover:border-[#64FFDA]/40 hover:text-white'
                    }`}
                  >
                    <span className="truncate font-mono text-[11px]">
                      $ npm i {pkg.package}
                    </span>
                    {isCopied ? (
                      <span className="flex items-center gap-1 text-[#64FFDA] shrink-0">
                        <Check className="h-3.5 w-3.5" />
                        <span className="text-[10px]">Copied</span>
                      </span>
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#64FFDA] shrink-0" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Global NPM Bulk Install Banner */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-white/15 bg-gradient-to-r from-[#06152b] via-[#091f3d] to-[#06152b] p-6">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#64FFDA]">
              QUICK LAUNCH ALL PACKAGES
            </span>
            <h4 className="mt-1 font-mono text-base font-bold text-white">
              Install the complete SailorLabs core stack
            </h4>
            <p className="mt-1 font-mono text-xs text-slate-400">
              Combine event routing, zero-alloc state, and fold geometry in one bundle.
            </p>
          </div>

          <button
            onClick={() => handleCopy('@sailorlabs/relayflow @sailorlabs/abyssal-state @sailorlabs/origami-gl')}
            className="flex items-center gap-2 rounded-lg border border-[#64FFDA] bg-[#64FFDA] px-4 py-2.5 font-mono text-xs font-bold text-[#08213b] transition hover:bg-[#52e8c5] hover:shadow-[0_0_20px_rgba(100,255,218,0.4)] cursor-pointer shrink-0"
          >
            {copiedPkg === '@sailorlabs/relayflow @sailorlabs/abyssal-state @sailorlabs/origami-gl' ? (
              <>
                <Check className="h-4 w-4" />
                <span>Command Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy Core Stack NPM</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
export default PackagesSection;
