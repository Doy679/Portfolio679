import LivingPortrait from './portrait/LivingPortrait';

export default function Home() {
  return (
    <main style={{ overflowX: 'clip', background: '#0C0C0C', minHeight: '200vh' }}>
      <div style={{ width: 'min(600px, 92vw)', margin: '40px auto' }}>
        <LivingPortrait alt="Portrait of Rondether Gonzales" />
      </div>
    </main>
  );
}
