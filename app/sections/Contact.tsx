'use client';

import { Mail, MapPin, Phone } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FaFacebookF, FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa6';
import { sendEmail } from '../actions';
import FadeIn from '../components/FadeIn';
import LiveProjectButton from '../components/LiveProjectButton';
import { siteConfig } from '../config/site';
import { RESUME_HREF } from '../data/content';
import { validateContactForm, type ContactFormData } from '../lib/validation';

type Errors = Partial<Record<keyof ContactFormData, string>>;
type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'success' | 'error'; message: string };

const SOCIALS = [
  { href: siteConfig.links.facebook, label: 'Facebook', Icon: FaFacebookF },
  { href: 'https://www.instagram.com/ron.gzls/', label: 'Instagram', Icon: FaInstagram },
  { href: siteConfig.links.linkedin, label: 'LinkedIn', Icon: FaLinkedinIn },
  { href: siteConfig.links.github, label: 'GitHub', Icon: FaGithub },
];

const FIELDS: { name: keyof ContactFormData; label: string; type: 'text' | 'email' | 'textarea'; autoComplete?: string }[] = [
  { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Your email', type: 'email', autoComplete: 'email' },
  { name: 'subject', label: 'Subject', type: 'text' },
  { name: 'message', label: 'Message', type: 'textarea' },
];

const INPUT =
  'w-full rounded-2xl border bg-[#D7E2EA]/5 px-5 py-4 text-base text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 transition-colors duration-200 focus:border-[#D7E2EA] focus:outline-none';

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
    <section id="contact" className="bg-[#0C0C0C] px-5 pb-20 pt-24 sm:px-8 sm:pt-32 md:px-10 md:pb-28 md:pt-40">
      <FadeIn
        as="h2"
        y={40}
        className="hero-heading mb-12 text-center font-black uppercase leading-none tracking-tight sm:mb-16 md:mb-20"
        style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
      >
        Contact
      </FadeIn>

      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <FadeIn className="flex flex-col gap-8">
          <p className="max-w-md font-light leading-relaxed text-[#D7E2EA]/80" style={{ fontSize: 'clamp(1rem, 1.6vw, 1.25rem)' }}>
            Have a project in mind, or a role you think I would fit? Send a message and I will reply as soon as I can.
          </p>
          <ul className="flex list-none flex-col gap-4 text-[#D7E2EA]">
            <li className="flex items-center gap-4">
              <Mail aria-hidden="true" className="size-5 shrink-0" />
              <a href={`mailto:${siteConfig.contact.email}`} className="break-all transition-opacity duration-200 hover:opacity-70">
                {siteConfig.contact.email}
              </a>
            </li>
            <li className="flex items-center gap-4">
              <Phone aria-hidden="true" className="size-5 shrink-0" />
              <a href="tel:+639859065880" className="transition-opacity duration-200 hover:opacity-70">
                +63 985 906 5880
              </a>
            </li>
            <li className="flex items-center gap-4">
              <MapPin aria-hidden="true" className="size-5 shrink-0" />
              <span>Tingub, Mandaue City</span>
            </li>
          </ul>
          <ul className="flex list-none flex-wrap gap-3">
            {SOCIALS.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-12 items-center justify-center rounded-full border-2 border-[#D7E2EA] text-[#D7E2EA] transition-colors duration-200 hover:bg-[#D7E2EA]/10"
                >
                  <Icon aria-hidden="true" className="size-4" />
                </a>
              </li>
            ))}
          </ul>
          <div>
            <LiveProjectButton href={RESUME_HREF} label="Resume" />
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            {FIELDS.map((field) => {
              const error = errors[field.name];
              const shared = {
                id: `contact-${field.name}`,
                name: field.name,
                required: true,
                'aria-invalid': error ? true : undefined,
                'aria-describedby': error ? `contact-${field.name}-error` : undefined,
                className: `${INPUT} ${error ? 'border-[#FF8A8A]' : 'border-[#D7E2EA]/25'}`,
              };
              return (
                <div key={field.name} className="flex flex-col gap-2">
                  <label htmlFor={shared.id} className="text-xs font-medium uppercase tracking-widest text-[#D7E2EA]/70 sm:text-sm">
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

            <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="submit"
                disabled={sending}
                className="rounded-full px-8 py-3 text-xs font-medium uppercase tracking-widest text-white transition-[filter,opacity] duration-200 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:px-10 sm:py-3.5 sm:text-sm md:px-12 md:py-4 md:text-base"
                style={{
                  background: 'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
                  // The white ring is a shadow, not an outline, so the keyboard focus outline stays visible.
                  boxShadow: '0 0 0 2px #FFFFFF inset, 0px 4px 4px rgba(181, 1, 167, 0.25), 4px 4px 12px #7721B1 inset',
                }}
              >
                {sending ? 'Sending…' : 'Send Message'}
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
        </FadeIn>
      </div>
    </section>
  );
}
