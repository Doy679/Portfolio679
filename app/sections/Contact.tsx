'use client';

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { sendEmail } from '../actions';
import { siteConfig } from '../config/site';
import { RESUME_HREF } from '../data/content';
import { PROFILE, SECTIONS } from '../data/profile';
import { validateContactForm, type ContactFormData } from '../lib/validation';
import Reveal from '../shell/Reveal';
import SectionHeader from '../shell/SectionHeader';

type Errors = Partial<Record<keyof ContactFormData, string>>;
type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'success' | 'error'; message: string };

const FIELDS: { name: keyof ContactFormData; label: string; type: 'text' | 'email' | 'textarea'; autoComplete?: string }[] = [
  { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Your email', type: 'email', autoComplete: 'email' },
  { name: 'subject', label: 'Subject', type: 'text' },
  { name: 'message', label: 'Message', type: 'textarea' },
];

const DETAILS = [
  { label: 'Email', value: siteConfig.contact.email, href: `mailto:${siteConfig.contact.email}` },
  { label: 'Phone', value: '+63 985 906 5880', href: 'tel:+639859065880' },
  { label: 'Based in', value: PROFILE.location },
];

const INPUT =
  'w-full border bg-transparent px-4 py-3.5 text-base text-mist placeholder:text-mist/35 transition-colors duration-200 focus:border-mist focus:outline-none';

export default function Contact() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (clearTimer.current) clearTimeout(clearTimer.current);
    },
    [],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const data: ContactFormData = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      subject: String(formData.get('subject') ?? ''),
      message: String(formData.get('message') ?? ''),
    };

    if (clearTimer.current) clearTimeout(clearTimer.current);
    const check = validateContactForm(data);
    if (!check.isValid) {
      setErrors(check.errors);
      setStatus({ kind: 'error', message: 'Please fix the highlighted fields.' });
      return;
    }

    setErrors({});
    setStatus({ kind: 'sending' });
    try {
      const result = await sendEmail(formData);
      if (result.success) {
        form.reset();
        setStatus({ kind: 'success', message: 'Message sent. I will get back to you soon.' });
        clearTimer.current = setTimeout(() => setStatus({ kind: 'idle' }), 6000);
      } else {
        setErrors(result.fieldErrors ?? {});
        // The server's error text can carry mail-server details, so it is never shown to visitors.
        setStatus({
          kind: 'error',
          message: result.fieldErrors
            ? 'Please fix the highlighted fields.'
            : 'The message could not be sent. Please try again later or email me directly.',
        });
      }
    } catch {
      setStatus({ kind: 'error', message: 'Network error. Please try again in a moment.' });
    }
  };

  const sending = status.kind === 'sending';

  return (
    <section id="contact" aria-label="Contact" className="py-16 sm:py-20">
      <SectionHeader section={SECTIONS[5]} note={PROFILE.availability} />

      <div className="mt-10 grid gap-x-16 gap-y-12 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Reveal className="ed-name-box min-w-0">
          <h3 className="font-semibold leading-[0.95] tracking-[-0.04em] text-mist" style={{ fontSize: 'clamp(2.5rem, 15cqw, 5.5rem)' }}>
            Let’s build <span className="text-mist/30">something.</span>
          </h3>
          <p className="mt-6 max-w-[30rem] text-base font-light leading-relaxed text-mist/70 sm:text-lg">
            Have a project in mind, or a role you think I would fit? Send a message and I will reply as soon as I can.
          </p>

          <dl className="mt-9 border-t border-mist/10">
            {DETAILS.map((detail) => (
              <div key={detail.label} className="grid items-baseline gap-1 border-b border-mist/10 py-3.5 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-4">
                <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-mist/50">{detail.label}</dt>
                <dd className="min-w-0 text-[15px] text-mist sm:text-base">
                  {detail.href ? (
                    <a href={detail.href} className="break-words underline-offset-4 transition-colors duration-200 hover:underline">
                      {detail.value}
                    </a>
                  ) : (
                    detail.value
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <a
            href={RESUME_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-8 inline-flex h-12 items-center gap-3 border border-mist/25 px-6 text-[15px] font-medium tracking-tight text-mist transition-colors duration-200 hover:border-mist/70"
          >
            Resume
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </Reveal>

        <Reveal delay={0.08}>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            {FIELDS.map((field) => {
              const error = errors[field.name];
              const shared = {
                id: `contact-${field.name}`,
                name: field.name,
                required: true,
                'aria-invalid': error ? true : undefined,
                'aria-describedby': error ? `contact-${field.name}-error` : undefined,
                className: `${INPUT} ${error ? 'border-[#FF8A8A]' : 'border-mist/20'}`,
              };
              return (
                <div key={field.name} className="flex flex-col gap-2">
                  <label htmlFor={shared.id} className="font-mono text-[11px] uppercase tracking-[0.18em] text-mist/60">
                    {field.label}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea {...shared} rows={5} className={`${shared.className} resize-y`} />
                  ) : (
                    <input {...shared} type={field.type} autoComplete={field.autoComplete} />
                  )}
                  {error ? (
                    <p id={`contact-${field.name}-error`} className="text-sm text-[#FF8A8A]">
                      {error}
                    </p>
                  ) : null}
                </div>
              );
            })}

            <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="submit"
                disabled={sending}
                className="group inline-flex h-12 items-center gap-3 bg-mist px-6 text-[15px] font-medium tracking-tight text-ink transition-colors duration-200 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sending ? 'Sending…' : 'Send message'}
                <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
              <p
                role="status"
                aria-live="polite"
                className={`min-h-6 text-sm ${status.kind === 'error' ? 'text-[#FF8A8A]' : 'text-[#9BE7B4]'}`}
              >
                {status.kind === 'success' || status.kind === 'error' ? status.message : ''}
              </p>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
