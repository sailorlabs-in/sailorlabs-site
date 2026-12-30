import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SailorLabs',
    short_name: 'SailorLabs',
    start_url: '/',
    display: 'browser',
    background_color: '#cfe2ff',
    theme_color: '#0a66ff',
    icons: [192, 512].map((n) => ({ src: `/app-icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })),
  };
}
