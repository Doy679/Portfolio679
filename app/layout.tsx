import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Kanit } from 'next/font/google'
import { PROFILE } from './data/profile'
import { THEME_SCRIPT } from './lib/theme'
import './globals.css'

const TITLE = `${PROFILE.name} | ${PROFILE.role}`
const DESCRIPTION = `${PROFILE.role} based in ${PROFILE.city}, Philippines. ${PROFILE.tagline}`

const kanit = Kanit({
  subsets: ['latin'],
  variable: '--font-kanit',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  weight: ['400', '500'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://rgonzales.netlify.app/'),
  title: {
    default: TITLE,
    template: '%s | Rondether Gonzales'
  },
  description: DESCRIPTION,
  icons: {
    icon: '/Favicon.jpeg',
    shortcut: '/favicon.ico',
    apple: '/Favicon.jpeg',
  },
  keywords: ['Frontend Developer', 'IT Web Systems', 'React Developer', 'Next.js', 'Web Development', 'Cebu', 'Portfolio'],
  authors: [{ name: 'Rondether Gonzales' }],
  creator: 'Rondether Gonzales',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rgonzales.netlify.app/',
    title: TITLE,
    description: DESCRIPTION,
    siteName: 'Rondether Gonzales Portfolio',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Rondether Gonzales Portfolio Preview',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5, // Allow zoom for accessibility but keep it stable
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // The script sets data-theme on <html> before React loads, hence suppressHydrationWarning.
    <html lang="en" className={`${kanit.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className={`${kanit.className} antialiased`}>{children}</body>
    </html>
  )
}
