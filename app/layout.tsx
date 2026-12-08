import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { PROFILE } from './data/profile'
import { THEME_SCRIPT } from './lib/theme'
import './globals.css'

const TITLE = `${PROFILE.name} | ${PROFILE.role}`
const DESCRIPTION = `${PROFILE.role} based in ${PROFILE.city}, Philippines. ${PROFILE.tagline}`

// Fonts are files in ./fonts, not fetched from Google while building: a build
// must not depend on what a third-party server answers that minute.
const kanit = localFont({
  src: [
    { path: './fonts/kanit-latin-300.woff2', weight: '300', style: 'normal' },
    { path: './fonts/kanit-latin-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/kanit-latin-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/kanit-latin-600.woff2', weight: '600', style: 'normal' },
    { path: './fonts/kanit-latin-700.woff2', weight: '700', style: 'normal' },
    { path: './fonts/kanit-latin-800.woff2', weight: '800', style: 'normal' },
    { path: './fonts/kanit-latin-900.woff2', weight: '900', style: 'normal' },
  ],
  variable: '--font-kanit',
  display: 'swap',
})

const mono = localFont({
  src: './fonts/jetbrains-mono-latin.woff2',
  variable: '--font-jetbrains',
  weight: '400 500',
  style: 'normal',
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
      <body className={`${kanit.className} antialiased`}>
        {/* First thing in the body, so it still runs before anything is painted.
            It is kept out of the head on purpose: hosts add their own nodes
            there (Netlify adds a comment), and an element of ours next to
            them makes hydration fail and React rebuild the whole document. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {children}
      </body>
    </html>
  )
}
