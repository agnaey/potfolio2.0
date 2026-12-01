import { FormEvent, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Mail,
  Copy,
  Check,
  Github,
  Linkedin,
  Facebook,
  Instagram,
  Send,
  Phone,
} from 'lucide-react';
import { profileConfig } from '../../data/profile';

gsap.registerPlugin(ScrollTrigger);

export function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [mailtoLaunched, setMailtoLaunched] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.contact-reveal',
        { y: 44, opacity: 0, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.15,
          stagger: 0.16,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
            end: 'bottom top',
            toggleActions: 'play none none reset',
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const socialIcons = {
    github: Github,
    linkedin: Linkedin,
    facebook: Facebook,
    instagram: Instagram,
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profileConfig.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSentSuccess(false);
    setMailtoLaunched(false);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError('Please fill in your name, email, and message.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSending(true);
    try {
      const response = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(profileConfig.email)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            message: trimmedMessage,
            _subject: `Portfolio Inquiry from ${trimmedName}`,
            _template: 'table',
          }),
        }
      );

      const data = (await response.json()) as { success?: string | boolean; message?: string };
      if (!response.ok || (data.success !== true && data.success !== 'true')) {
        throw new Error(data.message || 'Could not send message via form service.');
      }

      setSentSuccess(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      const subject = encodeURIComponent(`Portfolio Inquiry from ${trimmedName}`);
      const body = encodeURIComponent(
        `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\nMessage:\n${trimmedMessage}`
      );
      window.location.href = `mailto:${profileConfig.email}?subject=${subject}&body=${body}`;
      setMailtoLaunched(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" ref={sectionRef} className="relative py-16 sm:py-28 px-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="contact-reveal mb-12 space-y-4">
          <span className="font-mono-tech text-xs tracking-[0.26em] text-[#38bdf8] uppercase">
            05 // Connect
          </span>
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white">
            {profileConfig.contact.headline}
          </h2>
          <p className="max-w-xl text-base sm:text-lg text-slate-300">
            {profileConfig.contact.supportingText}
          </p>
          <div className="chrome-rule mt-2 max-w-xs" />
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Direct Channels */}
          <div className="contact-reveal lg:col-span-5 space-y-6">
            <div className="surface-architectural rounded-2xl p-7 space-y-6">
              <div>
                <p className="font-mono-tech text-[11px] tracking-[0.2em] text-slate-400 uppercase mb-2">
                  Direct Email
                </p>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-300/15 bg-[#07090d] px-4 py-3">
                  <a
                    href={`mailto:${profileConfig.email}`}
                    className="inline-flex items-center gap-2.5 text-sm text-slate-100 hover:text-[#38bdf8] truncate transition-colors"
                  >
                    <Mail className="h-4 w-4 text-[#38bdf8] shrink-0" />
                    <span className="truncate">{profileConfig.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300/15 px-2.5 py-1 text-[11px] font-mono-tech text-slate-300 hover:border-[#38bdf8]/50 hover:text-white transition-colors cursor-pointer shrink-0"
                    aria-label="Copy email address"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#38bdf8]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <p className="font-mono-tech text-[11px] tracking-[0.2em] text-slate-400 uppercase mb-2">
                  Phone
                </p>
                <a
                  href={`tel:${profileConfig.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2.5 text-sm text-slate-200 hover:text-[#38bdf8] transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#38bdf8]" />
                  <span>{profileConfig.phone}</span>
                </a>
              </div>

              <div className="chrome-rule" />

              <div>
                <p className="font-mono-tech text-[11px] tracking-[0.2em] text-slate-400 uppercase mb-3">
                  Profiles
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {profileConfig.socials.map((social) => {
                    const Icon = socialIcons[social.id];
                    return (
                      <a
                        key={social.id}
                        href={social.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2.5 rounded-xl border border-slate-300/15 bg-[#080a0f] px-4 py-3 text-xs font-medium tracking-[0.12em] text-slate-200 uppercase transition-all hover:border-[#38bdf8]/60 hover:text-[#38bdf8]"
                      >
                        <Icon className="h-4 w-4" />
                        <span>{social.label}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Functional Mailto Composer */}
          <div className="contact-reveal lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="surface-architectural rounded-2xl p-7 sm:p-9 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label
                    htmlFor="contact-name"
                    className="block font-mono-tech text-[11px] tracking-[0.18em] text-slate-400 uppercase"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Agnaey Viswanath"
                    required
                    className="w-full rounded-xl border border-slate-300/15 bg-[#07090d] px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-colors focus:border-[#38bdf8]"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-email"
                    className="block font-mono-tech text-[11px] tracking-[0.18em] text-slate-400 uppercase"
                  >
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-xl border border-slate-300/15 bg-[#07090d] px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-colors focus:border-[#38bdf8]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="contact-message"
                  className="block font-mono-tech text-[11px] tracking-[0.18em] text-slate-400 uppercase"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your project, role, or collaboration idea..."
                  required
                  className="w-full rounded-xl border border-slate-300/15 bg-[#07090d] px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-colors focus:border-[#38bdf8] resize-y"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-rose-400 font-medium">
                  {error}
                </p>
              )}

              {sentSuccess && (
                <p role="status" className="text-xs text-[#38bdf8]">
                  Message sent successfully! Thank you for reaching out — I&apos;ll get back to you soon.
                </p>
              )}

              {mailtoLaunched && (
                <p className="text-xs text-[#38bdf8]">
                  Direct delivery was unavailable, so your default email app was opened with a
                  pre-filled draft to <span className="underline">{profileConfig.email}</span>.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-[11px] text-slate-400">
                  Messages are sent directly to my inbox.
                </p>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3 text-xs font-semibold tracking-[0.16em] text-[#060709] uppercase transition-colors hover:bg-[#38bdf8] disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{sending ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
