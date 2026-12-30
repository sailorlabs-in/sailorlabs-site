import { hostname, networkInterfaces } from 'node:os';
import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV === 'development';

// The dev server only answers localhost unless told otherwise, and the page never starts without it. Let in this
// computer's own addresses, so a phone on the same network can open it. Restart after changing networks.
const ownAddresses = () => [
  ...Object.values(networkInterfaces()).flatMap((all) => (all ?? []).filter((one) => one.family === 'IPv4').map((one) => one.address)),
  hostname().toLowerCase(),
  `${hostname().toLowerCase()}.local`,
];

// https: images let the Markdown tool preview remote pictures.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  `connect-src 'self'${dev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const config: NextConfig = {
  // Standalone output is only enabled in Docker so local npm start keeps working cleanly.
  output: process.env.STANDALONE === 'true' ? 'standalone' : undefined,
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root: __dirname },
  allowedDevOrigins: dev ? ownAddresses() : undefined,
  headers: async () => [
    {
      source: '/(.*)',
      headers: [
        { key: 'Content-Security-Policy', value: csp },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    },
  ],
};

export default config;
