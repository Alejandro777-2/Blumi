// Usage: npm run qr -- https://blumi-demo.vercel.app  →  writes qr.png
import QRCode from 'qrcode'

const url = process.argv[2]
if (!url || !/^https?:\/\//.test(url)) {
  console.error('Usage: npm run qr -- <https://url>')
  process.exit(1)
}
await QRCode.toFile('qr.png', url, { width: 1024, margin: 2, color: { dark: '#0E2748', light: '#FFFFFF' } })
console.log(`qr.png -> ${url}`)
