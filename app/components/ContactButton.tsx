'use client';

import type { ContactMode } from '../portrait/brain';
import { portraitBus } from '../portrait/bus';
import Magnet from './Magnet';

/** The gradient "Contact Me" pill. It jumps to the contact section and tells the portrait when it is hovered or pressed. */
export default function ContactButton({
  label = 'Contact Me',
  className = '',
  href = '#contact',
}: {
  label?: string;
  className?: string;
  /** Pages other than the home page pass "/#contact". */
  href?: string;
}) {
  const signal = (mode: ContactMode) => (event: { currentTarget: HTMLElement }) => {
    const rect = event.currentTarget.getBoundingClientRect();
    portraitBus.emit({ mode, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  return (
    <Magnet className={className}>
      <a
        href={href}
        onPointerEnter={signal('hover')}
        onPointerLeave={signal('none')}
        onPointerDown={signal('press')}
        onPointerUp={signal('hover')}
        onPointerCancel={signal('none')}
        onFocus={signal('hover')}
        onBlur={signal('none')}
        className="inline-block whitespace-nowrap rounded-full px-8 py-3 text-xs font-medium uppercase tracking-widest text-white transition-[filter] duration-200 hover:brightness-110 sm:px-10 sm:py-3.5 sm:text-sm md:px-12 md:py-4 md:text-base"
        style={{
          background: 'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
          // The white ring is a shadow, not an outline, so the keyboard focus outline stays visible.
          boxShadow: '0 0 0 2px #FFFFFF inset, 0px 4px 4px rgba(181, 1, 167, 0.25), 4px 4px 12px #7721B1 inset',
        }}
      >
        {label}
      </a>
    </Magnet>
  );
}
