'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { Play, Copy, Check, Terminal, Cpu, Database, ArrowRight, Zap, RefreshCw } from 'lucide-react';

export interface FlowNode {
  id: string;
  name: string;
  role: string;
  kind: 'ingress' | 'transform' | 'egress';
  routeOrMeta: string;
  status: 'idle' | 'pulsing' | 'completed' | 'error';
  metadata: Record<string, unknown>;
}

const INITIAL_NODES: FlowNode[] = [
  {
    id: 'edge-1',
    name: 'Incoming Webhook',
    role: 'INGRESS GATEWAY',
    kind: 'ingress',
    routeOrMeta: 'POST /v1/telemetry',
    status: 'idle',
    metadata: {
      route: '/v1/telemetry',
      method: 'POST',
      rateLimit: '10k-rps',
      signature: 'sha256=9f8a12e8c2...',
      sourceIp: '192.0.2.42',
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'SailorRelay/1.0' }
    }
  },
  {
    id: 'edge-2',
    name: 'Sanitize & Enrich',
    role: 'V8 ISOLATE WORKER',
    kind: 'transform',
    routeOrMeta: 'map + validate payload',
    status: 'idle',
    metadata: {
      engine: 'V8-Isolate',
      memoryCapMB: 128,
      p99LatencyMs: 1.4,
      allocations: '0 heap GC',
      schemaValidation: 'Zod-Zero-Overhead',
      enrichment: ['geo_ip', 'token_bucket', 'atoll_routing']
    }
  },
  {
    id: 'edge-3',
    name: 'Local Dev Server',
    role: 'RUNTIME SINK',
    kind: 'egress',
    routeOrMeta: 'localhost:3000 / ClickHouse',
    status: 'idle',
    metadata: {
      target: 'http://localhost:3000/api/hook',
      storageTable: 'sailor_signals',
      batchSize: 2500,
      compression: 'zstd',
      ackStatus: 200,
      deliveredAt: '2026-09-04T21:45:00.000Z'
    }
  }
];

const SAMPLE_RESPONSE_PAYLOAD = {
  event: 'user.created',
  id: 'usr_8f2a91',
  email: 'captain@sailorlabs.dev',
  timestamp: '2026-09-04T21:45:00.000Z',
  metadata: {
    source: 'relayflow',
    cluster: 'atoll-alpha-reach',
    latency_ms: 42,
    status: 'DELIVERED_200_OK'
  }
};

export const RelayFlowSandbox: React.FC = () => {
  const [nodes, setNodes] = useState<FlowNode[]>(INITIAL_NODES);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('edge-2');
  const [isPulsing, setIsPulsing] = useState<boolean>(false);
  const [showPayload, setShowPayload] = useState<boolean>(true);
  const [copiedPayload, setCopiedPayload] = useState<boolean>(false);
  const [copiedNpm, setCopiedNpm] = useState<boolean>(false);

  const activeNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? nodes[1],
    [nodes, selectedNodeId]
  );

  const triggerPipeline = useCallback(() => {
    if (isPulsing) return;
    setIsPulsing(true);

    setNodes((prev) =>
      prev.map((node) => ({ ...node, status: 'pulsing' }))
    );

    window.setTimeout(() => {
      setNodes((prev) =>
        prev.map((node) => ({ ...node, status: 'completed' }))
      );
      setIsPulsing(false);
      setShowPayload(true);
    }, 1250);
  }, [isPulsing]);

  const copyPayload = useCallback(async () => {
    const textToCopy = JSON.stringify(activeNode.metadata, null, 2);
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedPayload(true);
      window.setTimeout(() => setCopiedPayload(false), 1800);
    } catch {
      setCopiedPayload(false);
    }
  }, [activeNode]);

  const copyNpmCommand = useCallback(async () => {
    try {
      await navigator.clipboard.writeText('npm i @sailorlabs/relayflow');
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
              01 / RelayFlow
            </span>
            <span className="inline-flex items-center gap-1.5 rounded border border-[#64FFDA]/30 bg-[#64FFDA]/10 px-2 py-0.5 font-mono text-[10px] text-[#64FFDA]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#64FFDA] animate-pulse" />
              LIVE PREVIEW
            </span>
          </div>
          <h3 className="mt-2 font-mono text-2xl font-bold tracking-tight text-white">
            Visual Event &amp; Webhook Orchestrator
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
            Trace real webhooks from source ingress to your local server. Zero cloud roundtrips, sub-microsecond event routing, and deterministic payload inspection.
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
          <span>npm i @sailorlabs/relayflow</span>
          {copiedNpm ? (
            <Check className="h-3.5 w-3.5 text-[#64FFDA]" />
          ) : (
            <Copy className="h-3.5 w-3.5 opacity-60" />
          )}
        </button>
      </div>

      {/* Visual Canvas Node Stage */}
      <div className="relative mt-6 overflow-hidden rounded-lg border border-white/10 bg-[#091a31] p-6 md:p-8">
        {/* Subtle grid pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(rgba(100,255,218,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(100,255,218,0.12) 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        />

        {/* Dynamic SVG Connecting Wires */}
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 1000 180"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wireGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#64FFDA" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
            <filter id="pulseGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Base Connection Rails */}
          <path
            d="M 180 90 C 270 90, 310 90, 400 90 M 600 90 C 690 90, 730 90, 820 90"
            fill="none"
            stroke="rgba(100, 255, 218, 0.2)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Animated Glowing Pulses */}
          {isPulsing && (
            <>
              <path
                d="M 180 90 C 270 90, 310 90, 400 90"
                fill="none"
                stroke="url(#wireGradient)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="16 16"
                filter="url(#pulseGlow)"
                className="animate-[travel_1.2s_linear_infinite]"
              />
              <path
                d="M 600 90 C 690 90, 730 90, 820 90"
                fill="none"
                stroke="url(#wireGradient)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="16 16"
                filter="url(#pulseGlow)"
                className="animate-[travel_1.2s_linear_infinite]"
                style={{ animationDelay: '0.2s' }}
              />
            </>
          )}
        </svg>

        {/* Nodes Layer */}
        <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {nodes.map((node) => {
            const isSelected = node.id === selectedNodeId;
            return (
              <div
                key={node.id}
                onClick={() => setSelectedNodeId(node.id)}
                className={`relative flex flex-col justify-between rounded-lg border p-4 transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-[#64FFDA] bg-[#0c2240] shadow-[0_0_20px_rgba(100,255,218,0.25)]'
                    : 'border-white/10 bg-[#0a192f]/90 hover:border-white/25 hover:bg-[#0c203b]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold tracking-wider text-[#64FFDA]">
                    {node.role}
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isPulsing
                        ? 'bg-[#64FFDA] animate-ping'
                        : isSelected
                        ? 'bg-[#64FFDA]'
                        : 'bg-slate-500'
                    }`}
                  />
                </div>

                <div className="my-3 flex items-center gap-2.5">
                  {node.kind === 'ingress' && <Zap className="h-4 w-4 text-[#38bdf8]" />}
                  {node.kind === 'transform' && <Cpu className="h-4 w-4 text-[#64FFDA]" />}
                  {node.kind === 'egress' && <Database className="h-4 w-4 text-[#818cf8]" />}
                  <strong className="font-mono text-sm font-semibold text-white">
                    {node.name}
                  </strong>
                </div>

                <div className="font-mono text-[11px] text-slate-400">
                  {node.routeOrMeta}
                </div>

                {isSelected && (
                  <span className="mt-2 font-mono text-[9px] uppercase tracking-widest text-[#64FFDA]/80">
                    Active Inspector Focus
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Pipeline Control Toolbar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
        <div className="flex items-center gap-3">
          <button
            onClick={triggerPipeline}
            disabled={isPulsing}
            className={`flex items-center gap-2.5 rounded-lg border px-5 py-2.5 font-mono text-xs font-bold transition-all cursor-pointer ${
              isPulsing
                ? 'border-[#64FFDA]/40 bg-[#64FFDA]/20 text-[#64FFDA] cursor-not-allowed'
                : 'border-[#64FFDA] bg-[#64FFDA] text-[#08213b] hover:bg-[#52e8c5] hover:shadow-[0_0_24px_rgba(100,255,218,0.4)]'
            }`}
          >
            {isPulsing ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>Propagating Pulse...</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Send Test Webhook</span>
              </>
            )}
          </button>

          <span className="font-mono text-xs text-slate-400">
            P99 Latency: <strong className="text-[#64FFDA]">42ms</strong> · <span className="text-emerald-400">200 OK</span>
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
          <span>Active Node:</span>
          <span className="rounded bg-white/10 px-2 py-0.5 font-bold text-[#64FFDA]">
            {activeNode.id} ({activeNode.kind})
          </span>
        </div>
      </div>

      {/* Real-Time JSON Telemetry Inspector */}
      {showPayload && (
        <div className="mt-5 rounded-lg border border-[#64FFDA]/25 bg-[#081528] p-5 shadow-inner">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#64FFDA]" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#64FFDA]">
                Telemetry Inspector · {activeNode.name}
              </span>
            </div>

            <button
              onClick={copyPayload}
              className="flex items-center gap-1.5 rounded border border-white/15 bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-slate-300 transition hover:border-[#64FFDA]/50 hover:text-[#64FFDA] cursor-pointer"
            >
              {copiedPayload ? (
                <>
                  <Check className="h-3 w-3 text-[#64FFDA]" />
                  <span className="text-[#64FFDA]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>

          <pre className="mt-3 max-h-56 overflow-x-auto rounded bg-[#040a14] p-4 font-mono text-xs leading-relaxed text-[#38bdf8]">
            <code>{JSON.stringify(activeNode.metadata, null, 2)}</code>
          </pre>
        </div>
      )}
    </div>
  );
};
export default RelayFlowSandbox;
