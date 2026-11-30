import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'VunaChemistry',
    short_name: 'VunaChemistry',
    description: 'Where Connection Becomes Chemistry. Campus dating for Veritas University students.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFAF7',
    theme_color: '#76153D',
    icons: [
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/favicon.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
