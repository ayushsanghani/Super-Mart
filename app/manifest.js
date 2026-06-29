export default function manifest() {
  return {
    name: 'Velenja Mart',
    short_name: 'Velenja',
    description: 'Premium local grocery ordering platform. Fast, smooth, and fresh.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#000000',
    icons: [
      {
        src: '/icon',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
