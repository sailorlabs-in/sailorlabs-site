'use client';

import React, { useState } from 'react';
import { RelayFlowSandbox } from '../lab/RelayFlowSandbox';
import { SailorScalerDemo } from '../lab/SailorScalerDemo';
import { BlogForgeEditor } from '../lab/BlogForgeEditor';
import { Radio, Compass, Anchor, Terminal, Sparkles, Shield, Cpu, Layers } from 'lucide-react';

interface AtollDock {
  id: 'all' | 'relayflow' | 'sailorscaler' | 'blogforge';
  label: string;
  dockName: string;
  frequency: string;
  badge: string;
}

const ATOLL_DOCKS: AtollDock[] = [
  {
    id: 'all',
    label: 'All Research Atolls',
    dockName: 'Full Archipelago',
    frequency: 'BROADCAST',
    badge: '3 LIVE SANDBOXES'
  },
  {
    id: 'relayflow',
    label: '01 / RelayFlow',
    dockName: 'Alpha Reach',
    frequency: '142.05 MHz',
    badge: 'EVENT STREAM'
  },
  {
    id: 'sailorscaler',
    label: '02 / SailorScaler',
    dockName: 'Bravo Shelf',
    frequency: '148.80 MHz',
    badge: 'LOCAL WASM'
  },
  {
    id: 'blogforge',
    label: '03 / BlogForge',
    dockName: 'Charlie Trench',
    frequency: '156.12 MHz',
    badge: 'STATIC COMPILER'
  }
];

export const ProductsSection: React.FC = () => {
  const [activeAtoll, setActiveAtoll] = useState<AtollDock['id']>('all');

  return (
    <section
      id="zone-3"
      className="relative z-10 border-t border-white/10 bg-gradient-to-b from-[#030712] via-[#071322] to-[#030712] px-6 py-24 md:px-16 lg:px-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="flex flex-col items-start gap-4">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#64FFDA]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#64FFDA] animate-pulse" />
            <span>03 / 06 ZONE 3: THE RESEARCH DOCKS</span>
          </div>

          <h2 className="font-mono text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            The Proving Grounds.
          </h2>

          <p className="max-w-2xl text-base md:text-lg text-slate-300">
            No static mockups. No pitch decks. Real client-side runtimes, zero-alloc state machines, and offline utilities running directly in your browser.
          </p>
        </div>

        {/* Atoll Mooring Beacon Navigation Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#081528]/80 p-3 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2">
            {ATOLL_DOCKS.map((dock) => {
              const isActive = activeAtoll === dock.id;
              return (
                <button
                  key={dock.id}
                  onClick={() => setActiveAtoll(dock.id)}
                  className={`flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-xs transition-all cursor-pointer ${
                    isActive
                      ? 'border-[#64FFDA] bg-[#0c2b48] text-[#64FFDA] shadow-[0_0_15px_rgba(100,255,218,0.25)] font-bold'
                      : 'border-transparent text-slate-400 hover:border-white/10 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isActive ? 'bg-[#64FFDA] shadow-[0_0_8px_#64FFDA]' : 'bg-slate-600'
                    }`}
                  />
                  <span>{dock.label}</span>
                  <span className="hidden sm:inline font-mono text-[9px] opacity-70">
                    [{dock.dockName}]
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Frequency Indicator */}
          <div className="hidden lg:flex items-center gap-3 font-mono text-xs text-slate-400">
            <Radio className="h-3.5 w-3.5 text-[#64FFDA] animate-pulse" />
            <span>
              Mooring Beacon:{' '}
              <strong className="text-[#64FFDA]">
                {ATOLL_DOCKS.find((d) => d.id === activeAtoll)?.frequency}
              </strong>
            </span>
          </div>
        </div>

        {/* Interactive Lab Widgets Grid / Stack */}
        <div className="mt-8 space-y-10">
          {(activeAtoll === 'all' || activeAtoll === 'relayflow') && (
            <div id="atoll-relayflow" className="scroll-mt-24 transition-all">
              <RelayFlowSandbox />
            </div>
          )}

          {(activeAtoll === 'all' || activeAtoll === 'sailorscaler') && (
            <div id="atoll-sailorscaler" className="scroll-mt-24 transition-all">
              <SailorScalerDemo />
            </div>
          )}

          {(activeAtoll === 'all' || activeAtoll === 'blogforge') && (
            <div id="atoll-blogforge" className="scroll-mt-24 transition-all">
              <BlogForgeEditor />
            </div>
          )}
        </div>

        {/* The "No-Fake-Screenshots" Policy Footer Banner */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#050e1c] p-5 font-mono text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-[#64FFDA] shrink-0" />
            <div>
              <strong className="text-white uppercase tracking-wider">
                The No-Fake-Screenshots Policy:
              </strong>{' '}
              <span>
                100% of widgets shown above execute in your browser thread via WebAssembly, DOM, and SVG. Zero cloud emulators.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[#64FFDA] shrink-0">
            <span className="h-2 w-2 rounded-full bg-[#64FFDA]" />
            <span className="text-[11px] font-bold tracking-widest uppercase">Verified Pure Client Execution</span>
          </div>
        </div>
      </div>
    </section>
  );
};
export default ProductsSection;
