import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import About from '../../sections/About';
import KineticType from '../../sections/about-variants/KineticType';
import ParticleField from '../../sections/about-variants/ParticleField';
import PortraitEcho from '../../sections/about-variants/PortraitEcho';
import StudioStage from '../../sections/about-variants/StudioStage';

// Temporary comparison pages for the About background options. Not linked or indexed.
export const metadata: Metadata = { title: 'About background preview', robots: { index: false, follow: false } };

const VARIANTS = {
  portrait: PortraitEcho,
  type: KineticType,
  particles: ParticleField,
  stage: StudioStage,
} as const;

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(VARIANTS).map((variant) => ({ variant }));
}

export default async function AboutLab({ params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  if (!(variant in VARIANTS)) notFound();
  const Backdrop = VARIANTS[variant as keyof typeof VARIANTS];
  return (
    <main className="bg-[#0C0C0C]" style={{ overflowX: 'clip' }}>
      <div className="h-[30svh]" />
      <About backdrop={<Backdrop />} />
      <div className="h-[30svh]" />
    </main>
  );
}
