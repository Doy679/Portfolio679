import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Kanit } from 'next/font/google'
import './globals.css'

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
    default: 'Rondether Gonzales | Junior Frontend Developer',
    template: '%s | Rondether Gonzales'
  },
  description: 'Aspiring Junior Frontend Developer specializing in React, Next.js, and high-performance web animations. Explore my portfolio of digital solutions.',
  icons: {
    icon: '/Favicon.jpeg',
    shortcut: '/favicon.ico',
    apple: '/Favicon.jpeg',
  },
  keywords: ['Frontend Developer', 'React Developer', 'Web Development', 'Next.js', 'GSAP Animations', 'Portfolio'],
  authors: [{ name: 'Rondether Gonzales' }],
  creator: 'Rondether Gonzales',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rgonzales.netlify.app/',
    title: 'Rondether Gonzales | Junior Frontend Developer',
    description: 'Explore high-performance digital experiences and web solutions.',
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
    title: 'Rondether Gonzales | Junior Frontend Developer',
    description: 'Building the future of the web with React and Next.js.',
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
    <html lang="en" className={`${kanit.variable} ${mono.variable}`}>
      <body className={`${kanit.className} antialiased`}>{children}</body>
    </html>
  )
}
