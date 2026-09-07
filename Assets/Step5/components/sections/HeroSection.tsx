'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import {
  Anchor,
  Check,
  Copy,
  Volume2,
  VolumeX,
  Compass,
  Radio,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Layers,
} from 'lucide-react';
import type { BoatTelemetry } from '../canvas/PaperBoat';

// Dynamically load the WebGL SceneContainer with SSR disabled
const SceneContainer = dynamic(
  () =>
    import('../canvas/SceneContainer').then((m) => m.SceneContainer),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 flex items-center justify-center bg-abyss font-mono text-xs text-cyan tracking-widest uppercase">
        <span className="inline-block w-2 h-2 rounded-full bg-cyan animate-ping mr-3" />
        Initializing Abyssal Ocean Pipeline...
      </div>
    ),
  }
);

export interface HeroSectionProps {
  onDiveClick?: () => void;
  onFleetClick?: () => void;
  className?: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onDiveClick,
  onFleetClick,
  className = '',
}) => {
  // Staggered choreography timeline triggers
  const [timelineStep, setTimelineStep] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [isAudioActive, setIsAudioActive] = useState<boolean>(false);
  const [rippleTrigger, setRippleTrigger] = useState<number>(0);

  // Live telemetry readings fed from R3F Boat physics loop
  const [telemetry, setTelemetry] = useState<BoatTelemetry>({
    heading: 18,
    speed: 0.7,
    x: 0,
    z: 0,
    pitch: 0,
    roll: 0,
  });

  // Audio references
  const ambientAudioRef = useRef<HTMLAudioElement | null>(null);
  const clickAudioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio elements client-side
  useEffect(() => {
    if (typeof window === 'undefined') return;

    ambientAudioRef.current = new Audio('/audio/fopihe-calm-ocean-breeze-325556.mp3');
    ambientAudioRef.current.loop = true;
    ambientAudioRef.current.volume = 0.25;

    clickAudioRef.current = new Audio('/audio/mixkit-liquid-bubble-3000.wav');
    clickAudioRef.current.volume = 0.4;

    return () => {
      if (ambientAudioRef.current) {
        ambientAudioRef.current.pause();
        ambientAudioRef.current = null;
      }
    };
  }, []);

  // Choreography sequence (0s to 3s staggered entrance)
  useEffect(() => {
    const t1 = setTimeout(() => setTimelineStep(1), 300);   // Moonlight horizon
    const t2 = setTimeout(() => setTimelineStep(2), 1000);  // Boat touchdown
    const t3 = setTimeout(() => setTimelineStep(3), 1800);  // Eyebrow & Headline
    const t4 = setTimeout(() => setTimelineStep(4), 2400);  // Supporting copy & badges
    const t5 = setTimeout(() => setTimelineStep(5), 3000);  // HUD & Telemetry fully live

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, []);

  // Toggle ambient audio on user gesture
  const toggleAudio = useCallback(() => {
    if (!ambientAudioRef.current) return;

    if (isAudioActive) {
      ambientAudioRef.current.pause();
      setIsAudioActive(false);
    } else {
      ambientAudioRef.current.play().then(() => {
        setIsAudioActive(true);
      }).catch((err) => {
        console.warn('Audio playback prevented by browser policy:', err);
      });
    }
  }, [isAudioActive]);

  // Handle NPM command copy with tactile micro-sound and GLSL ocean ripple pulse
  const handleCopyCommand = useCallback(() => {
    const npmCommand = 'npm install @sailorlabs/relayflow';
    navigator.clipboard.writeText(npmCommand);
    setCopied(true);

    // Play tactile micro water droplet sound
    if (clickAudioRef.current) {
      clickAudioRef.current.currentTime = 0;
      clickAudioRef.current.play().catch(() => {});
    }

    // Excite the GLSL ocean surface with an expanding ripple wave
    setRippleTrigger((prev) => prev + 1);

    setTimeout(() => {
      setCopied(false);
    }, 2400);
  }, []);

  // Smooth scroll handler targeting Zone 2
  const handleDiveIntoLab = useCallback(() => {
    if (onDiveClick) {
      onDiveClick();
      return;
    }
    const zone2 = document.getElementById('zone-2');
    if (zone2) {
      zone2.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [onDiveClick]);

  return (
    <div
      id="hero-experience"
      className={`relative w-full h-screen min-h-[720px] overflow-hidden bg-abyss text-foreground select-none ${className}`}
    >
      {/* 1. Background 3D WebGL Ocean Canvas */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <SceneContainer
          ripplePulseTrigger={rippleTrigger}
          onVesselTelemetry={setTelemetry}
          showTelemetry={false}
          className="w-full h-full"
        />
      </div>

      {/* 2. Top Naval HUD Navigation Bar */}
      <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 py-5 md:px-12 backdrop-blur-[2px]">
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded border border-cyan/30 bg-surface/80 text-cyan shadow-[0_0_15px_rgba(100,255,218,0.15)]">
            <Anchor className="h-4 w-4 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-sm font-bold tracking-widest text-parchment">
              SAILORLABS
            </span>
            <span className="font-mono text-[10px] text-cyan/70 tracking-wider">
              OPEN OCEAN LAB
            </span>
          </div>
        </div>

        {/* Global Navigation and Audio Controls */}
        <div className="flex items-center gap-4 font-mono text-xs">
          {/* Depth Indicator */}
          <div className="hidden sm:flex items-center gap-2 rounded border border-border bg-surface/60 px-3 py-1.5 text-muted-foreground">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
            <span>DEPTH</span>
            <span className="text-cyan font-bold">004m</span>
          </div>

          {/* Ambient Sound Toggle */}
          <button
            id="hero-sound-toggle"
            onClick={toggleAudio}
            title={isAudioActive ? 'Mute Ocean Breeze' : 'Enable Ocean Breeze Ambient Sound'}
            className={`flex items-center gap-2 rounded border px-3 py-1.5 transition-all duration-200 cursor-pointer ${
              isAudioActive
                ? 'border-cyan/60 bg-cyan/15 text-cyan shadow-[0_0_12px_rgba(100,255,218,0.25)]'
                : 'border-border bg-surface/60 text-muted-foreground hover:border-cyan/40 hover:text-foreground'
            }`}
          >
            {isAudioActive ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isAudioActive ? 'AUDIO ON' : 'AUDIO OFF'}</span>
          </button>
        </div>
      </header>

      {/* 3. Floating Vessel Telemetry Panel (ChatGPT 5.0s–10.0s Spec) */}
      <aside
        id="hero-telemetry-panel"
        className={`absolute top-24 right-6 md:right-12 z-20 hidden lg:flex flex-col gap-2 rounded border border-border/80 bg-surface/80 p-4 font-mono text-[11px] backdrop-blur-md shadow-2xl transition-all duration-700 pointer-events-none ${
          timelineStep >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
        }`}
      >
        <div className="flex items-center justify-between border-b border-border/60 pb-2 text-cyan font-semibold tracking-wider">
          <span className="flex items-center gap-1.5">
            <Radio className="h-3 w-3 animate-spin" />
            TELEMETRY DECK
          </span>
          <span className="text-[9px] text-muted-foreground">LIVE</span>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 pt-1 text-muted-foreground">
          <span>VESSEL:</span>
          <span className="text-parchment font-bold">PAPER_01</span>

          <span>COURSE:</span>
          <span className="text-cyan font-bold">{String(telemetry.heading).padStart(3, '0')}°</span>

          <span>SPEED:</span>
          <span className="text-parchment font-bold">{telemetry.speed.toFixed(1)} kt</span>

          <span>SURFACE Y:</span>
          <span className="text-muted-foreground font-mono">{telemetry.z > 0 ? `+${telemetry.z}` : telemetry.z}m</span>

          <span>SIGNAL:</span>
          <span className="text-cyan font-bold">████████ 100%</span>

          <span>STATUS:</span>
          <span className="text-emerald-400 font-bold">BUOYANT</span>
        </div>
      </aside>

      {/* 4. DOM Hero Content Layer (Staggered Entrance) */}
      <main className="relative z-10 flex h-full flex-col justify-center px-6 md:px-16 lg:px-24 pointer-events-none">
        <div className="max-w-3xl pointer-events-auto">
          {/* Eyebrow badge */}
          <div
            className={`mb-4 inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-cyan/10 px-3.5 py-1 font-mono text-xs tracking-widest text-cyan uppercase shadow-[0_0_12px_rgba(100,255,218,0.15)] transition-all duration-700 ${
              timelineStep >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <Sparkles className="h-3 w-3 text-cyan" />
            SAILORLABS / OPEN OCEAN LAB
          </div>

          {/* Primary & Secondary Headline */}
          <div
            className={`transition-all duration-700 delay-100 ${
              timelineStep >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            <h1 className="font-heading font-black tracking-tight text-parchment leading-none text-5xl sm:text-6xl md:text-7xl lg:text-8xl">
              BUILD.
            </h1>
            <h2 className="font-heading font-black tracking-tight text-parchment/80 leading-tight text-4xl sm:text-5xl md:text-6xl lg:text-7xl mt-1">
              WITHOUT THE SLOP.
            </h2>
          </div>

          {/* Supporting paragraph */}
          <p
            className={`mt-6 max-w-xl font-sans text-base md:text-lg leading-relaxed text-muted-foreground transition-all duration-700 delay-200 ${
              timelineStep >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            Developer tools, experiments, and open software for builders who&apos;d rather
            spend their time building than paying for another subscription.
          </p>

          {/* Value Badges */}
          <div
            className={`mt-6 flex flex-wrap items-center gap-2.5 font-mono text-xs text-parchment/90 transition-all duration-700 delay-300 ${
              timelineStep >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 rounded border border-border/80 bg-surface/70 px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
              OPEN SOURCE
            </span>
            <span className="inline-flex items-center gap-1.5 rounded border border-border/80 bg-surface/70 px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber" />
              0-NONSENSE
            </span>
            <span className="inline-flex items-center gap-1.5 rounded border border-border/80 bg-surface/70 px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
              NPM READY
            </span>
          </div>

          {/* One-Click Terminal Install Badge (ChatGPT Physical Ripple Interaction) */}
          <div
            className={`mt-6 transition-all duration-700 delay-400 ${
              timelineStep >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <div
              id="hero-npm-badge"
              onClick={handleCopyCommand}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleCopyCommand();
              }}
              title="Click to copy npm install command and send ocean ripple"
              className={`group flex items-center justify-between gap-4 max-w-md rounded border px-4 py-2.5 font-mono text-xs transition-all duration-200 cursor-pointer ${
                copied
                  ? 'border-cyan bg-cyan/20 text-cyan shadow-[0_0_20px_rgba(100,255,218,0.3)]'
                  : 'border-border/90 bg-surface/85 text-parchment hover:border-cyan/60 hover:bg-surface'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <span className="text-cyan font-bold select-none">$</span>
                <span className="truncate">npm install @sailorlabs/relayflow</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground group-hover:text-cyan shrink-0">
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-cyan" />
                    <span className="font-semibold text-cyan">COPIED</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 transition-transform group-hover:scale-110" />
                    <span className="hidden sm:inline text-[11px]">COPY</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* CTA Action Buttons */}
          <div
            className={`mt-8 flex flex-wrap items-center gap-4 transition-all duration-700 delay-500 ${
              timelineStep >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {/* Primary CTA */}
            <button
              id="hero-primary-cta"
              onClick={handleDiveIntoLab}
              className="flex items-center gap-2.5 rounded bg-cyan px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-abyss transition-all duration-200 hover:bg-cyan/90 hover:shadow-[0_0_28px_rgba(100,255,218,0.45)] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <span>DIVE INTO THE LAB</span>
              <ChevronDown className="h-4 w-4 animate-bounce" />
            </button>

            {/* Secondary CTA */}
            <button
              id="hero-secondary-cta"
              onClick={onFleetClick || handleDiveIntoLab}
              className="flex items-center gap-2 rounded border border-border bg-surface/70 px-6 py-3.5 font-mono text-xs font-medium tracking-wider text-parchment transition-all duration-200 hover:border-cyan/50 hover:bg-surface hover:text-cyan cursor-pointer"
            >
              <span>VIEW THE FLEET</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </main>

      {/* 5. Bottom Navigation & Scroll Invitation (ChatGPT 8.5s–10.0s Spec) */}
      <footer className="absolute bottom-6 left-0 right-0 z-20 flex flex-col items-center justify-center gap-2 pointer-events-none">
        <div
          onClick={handleDiveIntoLab}
          className="pointer-events-auto flex flex-col items-center gap-1.5 font-mono text-[11px] tracking-widest text-muted-foreground/80 hover:text-cyan transition-colors cursor-pointer"
        >
          <span className="text-[10px] text-cyan/70 font-semibold tracking-widest uppercase">
            01 / 06 SURFACE HARBOR
          </span>
          <div className="flex items-center gap-2 text-parchment/90 font-medium">
            <span>DESCEND INTO THE LAB</span>
            <ChevronDown className="h-3.5 w-3.5 text-cyan animate-bounce" />
          </div>
        </div>
      </footer>
    </div>
  );
};
