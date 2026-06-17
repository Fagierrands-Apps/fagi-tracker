import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Rider Tracker Dashboard',
  description: 'Real-time GPS tracking dashboard',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
