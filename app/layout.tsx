import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FD Calculator App',
  description: 'A simple app to calculate the maturity amount of fixed deposits.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
