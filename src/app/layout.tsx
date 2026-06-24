import type { Metadata } from 'next'
import './globals.css'
import { ToastProvider } from '@/components/ui/toast'

export const metadata: Metadata = {
  title: 'KirayaBook — Property Management',
  description: 'Modern rental management for small landlords, PG owners, and property managers',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  )
}
