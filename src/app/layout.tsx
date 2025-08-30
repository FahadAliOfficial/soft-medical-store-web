import '../app/globals.css'
import type { Metadata } from 'next'
import React from 'react'

export const metadata: Metadata = {
  title: 'PharmaCare Management System',
  description: 'Comprehensive Pharmacy Management System',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full bg-gray-50">
      <body className="min-h-full antialiased">
        {children}
      </body>
    </html>
  )
}
