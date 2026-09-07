'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Sliders, Copy, Check, UploadCloud, FileCode, HardDrive, ShieldCheck, Terminal, Image as ImageIcon } from 'lucide-react';

export const SailorScalerDemo: React.FC = () => {
  const [splitRatio, setSplitRatio] = useState<number>(54);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [activeFile, setActiveFile] = useState<{ name: string; size: string; rawBytes: number }>({
    name: 'deep_trench_bathymetry.raw',
    size: '4.2 MB',
    rawBytes: 4299160
  });
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [copiedNpm, setCopiedNpm] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Compute metrics
  const reductionPercent = 96.6;
  const compressedBytes = Math.round(activeFile.rawBytes * (1 - reductionPercent / 100));
  const compressedSize = `${(compressedBytes / 1024).toFixed(1)} KB`;
  const savedBytes = `${((activeFile.rawBytes - compressedBytes) / (1024 * 1024)).toFixed(2)} MB`;

  const updateSplit = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clamped = Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100));
    setSplitRatio(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    updateSplit(e.clientX);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging) {
      updateSplit(e.clientX);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      simulateProcessFile(file.name, file.size);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      simulateProcessFile(file.name, file.size);
    }
  };

  const simulateProcessFile = (name: string, sizeBytes: number) => {
    setIsCompressing(true);
    const formattedSize = sizeBytes > 1024 * 1024
      ? `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`
      : `${(sizeBytes / 1024).toFixed(1)} KB`;

    window.setTimeout(() => {
      setActiveFile({
        name,
        size: formattedSize,
        rawBytes: sizeBytes > 0 ? sizeBytes : 4299160
      });
      setIsCompressing(false);
    }, 450);
  };

  const copyNpmCommand = useCallback(async () => {
    try {
      await navigator.clipboard.writeText('npm i @sailorlabs/sailorscaler');
      setCopiedNpm(true);
      window.setTimeout(() => setCopiedNpm(false), 1800);
    } catch {
      setCopiedNpm(false);
    }
  }, []);

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#061227]/90 p-6 md:p-8 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#64FFDA]">
              02 / SailorScaler
            </span>
            <span className="inline-flex items-center gap-1.5 rounded border border-[#64FFDA]/30 bg-[#64FFDA]/10 px-2 py-0.5 font-mono text-[10px] text-[#64FFDA]">
              <ShieldCheck className="h-3 w-3 text-[#64FFDA]" />
              100% LOCAL WASM
            </span>
          </div>
          <h3 className="mt-2 font-mono text-2xl font-bold tracking-tight text-white">
            Client-Side Asset Optimizer &amp; Image Transformer
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
            Compress heavy source imagery and RAW assets entirely inside your browser using SIMD WebAssembly. Zero bytes leave your machine. Nothing uploaded. Nothing logged.
          </p>
        </div>

        {/* NPM Copy Pill */}
        <button
          onClick={copyNpmCommand}
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-xs transition-all cursor-pointer ${
            copiedNpm
              ? 'border-[#64FFDA] bg-[#64FFDA]/20 text-[#64FFDA]'
              : 'border-white/15 bg-white/[0.04] text-slate-300 hover:border-[#64FFDA]/50 hover:text-[#64FFDA]'
          }`}
          title="Copy npm install command"
        >
          <Terminal className="h-3.5 w-3.5 text-[#64FFDA]" />
          <span>npm i @sailorlabs/sailorscaler</span>
          {copiedNpm ? (
            <Check className="h-3.5 w-3.5 text-[#64FFDA]" />
          ) : (
            <Copy className="h-3.5 w-3.5 opacity-60" />
          )}
        </button>
      </div>

      {/* Split Comparison Stage */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative mt-6 h-72 w-full overflow-hidden rounded-lg border border-white/15 select-none cursor-ew-resize touch-none"
      >
        {/* Compressed Side (Background / Right) */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#091e33] via-[#0b2b48] to-[#041220] overflow-hidden">
          {/* Stylized Ocean Landscape - WebP / Optimized */}
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Bioluminescent Sun */}
            <div className="absolute top-[22%] left-[24%] h-20 w-20 rounded-full bg-[#64FFDA] opacity-80 blur-[2px] shadow-[0_0_60px_rgba(100,255,218,0.6)]" />

            {/* Ocean Horizon & Mountains */}
            <div
              className="absolute -bottom-1/3 left-1/3 h-[90%] w-[90%] rotate-[40deg] skew-x-[-10deg] rounded-3xl opacity-90"
              style={{
                background: 'linear-gradient(135deg, #1e4a6d 0%, #0d273f 100%)'
              }}
            />
            <div
              className="absolute -bottom-1/2 -left-10 h-[90%] w-[90%] rotate-[36deg] skew-x-[-8deg] rounded-3xl opacity-95"
              style={{
                background: 'linear-gradient(135deg, #0f324d 0%, #061927 100%)'
              }}
            />

            {/* Wave Grid Lines */}
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#64FFDA 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            />
          </div>

          <span className="absolute top-4 right-5 z-10 rounded border border-[#64FFDA]/30 bg-[#061426]/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#64FFDA] shadow-md">
            SailorScaler WebP · {compressedSize} (-{reductionPercent}%)
          </span>
        </div>

        {/* Original RAW Side (Clipped Foreground / Left) */}
        <div
          className="absolute inset-0 overflow-hidden border-r-2 border-[#64FFDA] bg-gradient-to-br from-[#1c3852] via-[#122e47] to-[#081b2e]"
          style={{ width: `${splitRatio}%` }}
        >
          {/* Stylized Ocean Landscape - Uncompressed RAW */}
          <div className="absolute inset-0 w-full h-full" style={{ width: containerRef.current?.offsetWidth || '100%' }}>
            {/* RAW Sun - Higher intensity */}
            <div className="absolute top-[22%] left-[24%] h-20 w-20 rounded-full bg-[#ffeed0] opacity-90 blur-[1px] shadow-[0_0_80px_rgba(255,238,208,0.8)]" />

            {/* Mountains with extra raw texture noise */}
            <div
              className="absolute -bottom-1/3 left-1/3 h-[90%] w-[90%] rotate-[40deg] skew-x-[-10deg] rounded-3xl opacity-90"
              style={{
                background: 'linear-gradient(135deg, #32628a 0%, #153755 100%)'
              }}
            />
            <div
              className="absolute -bottom-1/2 -left-10 h-[90%] w-[90%] rotate-[36deg] skew-x-[-8deg] rounded-3xl opacity-95"
              style={{
                background: 'linear-gradient(135deg, #1c4566 0%, #0a243a 100%)'
              }}
            />

            {/* RAW Pixel Noise Grid */}
            <div
              className="absolute inset-0 opacity-40 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#f87171 1px, transparent 1px)',
                backgroundSize: '8px 8px'
              }}
            />
          </div>

          <span className="absolute top-4 left-5 z-10 rounded border border-rose-500/30 bg-[#1c0a0a]/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-rose-300 shadow-md">
            Original RAW · {activeFile.size}
          </span>
        </div>

        {/* Draggable Divider Handle */}
        <div
          className="absolute top-0 bottom-0 z-20 flex -translate-x-1/2 items-center justify-center pointer-events-none"
          style={{ left: `${splitRatio}%` }}
        >
          <div className="h-full w-[2px] bg-[#64FFDA] shadow-[0_0_12px_#64FFDA]" />
          <div className="absolute flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#64FFDA] bg-[#0A192F] text-[#64FFDA] shadow-[0_0_16px_rgba(100,255,218,0.7)]">
            <span className="font-mono text-xs font-bold leading-none select-none">↔</span>
          </div>
        </div>
      </div>

      {/* Metrics Dashboard */}
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-lg border border-white/10 bg-[#091a31] p-4">
        <div>
          <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Source RAW Asset
          </span>
          <strong className="font-mono text-base text-slate-200">{activeFile.size}</strong>
        </div>
        <div>
          <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
            SailorScaler WebP
          </span>
          <strong className="font-mono text-base text-[#64FFDA]">{compressedSize}</strong>
        </div>
        <div>
          <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Bandwidth Spared
          </span>
          <strong className="font-mono text-base text-emerald-400">-{reductionPercent}%</strong>
        </div>
        <div>
          <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Net Savings
          </span>
          <strong className="font-mono text-base text-amber-400">{savedBytes} saved</strong>
        </div>
      </div>

      {/* Interactive Drag-and-Drop Offline Target */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-lg border border-dashed p-4 transition-colors cursor-pointer ${
          isDragOver
            ? 'border-[#64FFDA] bg-[#64FFDA]/10'
            : 'border-[#64FFDA]/35 bg-[#091a31]/60 hover:border-[#64FFDA]/60 hover:bg-[#091a31]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".raw,.cr2,.nef,.png,.jpg,.jpeg,.webp,.avif"
          onChange={handleFileInput}
          className="hidden"
        />

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#64FFDA]/30 bg-[#64FFDA]/10 text-[#64FFDA]">
            <UploadCloud className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-slate-200">
              <span className="font-semibold text-white">{activeFile.name}</span>
              {isCompressing && (
                <span className="text-[10px] text-[#64FFDA] animate-pulse">
                  (Wasm compiling...)
                </span>
              )}
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              Drag &amp; drop any raw image or click to test offline compression
            </span>
          </div>
        </div>

        <span className="rounded border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
          .raw · .cr2 · .nef · .png · .jpg
        </span>
      </div>
    </div>
  );
};
export default SailorScalerDemo;
