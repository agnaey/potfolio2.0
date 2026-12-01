import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { profileConfig } from '../../data/profile';

export interface NavItem {
  id: string;
  label: string;
}

export const navItems: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

export function Navigation() {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 32);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)));

      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      for (let i = navItems.length - 1; i >= 0; i--) {
        const el = document.getElementById(navItems[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(navItems[i].id);
          break;
        }
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'bg-[#060709]/82 backdrop-blur-xl border-b border-slate-300/10 py-3.5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-10">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="group flex items-center gap-3 text-sm font-semibold tracking-[0.22em] text-white uppercase"
        >
          <img
            src="favicon.svg"
            alt="AV monogram logo"
            className="h-7 w-7 rounded-lg shadow-[0_0_16px_rgba(56,189,248,0.22)] transition-transform duration-300 group-hover:scale-110"
          />
          <span className="font-display">
            {profileConfig.firstName}
            <span className="text-slate-400 font-normal"> {profileConfig.lastName}</span>
          </span>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`relative px-4 py-2 text-xs font-medium tracking-[0.16em] uppercase transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0.5 left-4 right-4 h-[1.5px] bg-gradient-to-r from-transparent via-[#38bdf8] to-transparent" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-300/15 bg-slate-900/60 p-2 text-slate-200 hover:border-[#38bdf8]/50 transition-colors"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-b border-slate-300/10 bg-[#080a0f]/95 backdrop-blur-xl px-6 py-4">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`rounded-lg px-4 py-3 text-xs font-medium tracking-[0.18em] uppercase transition-colors ${
                    isActive
                      ? 'bg-slate-800/60 text-[#38bdf8] border border-[#38bdf8]/25'
                      : 'text-slate-300 hover:bg-slate-900/60'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      )}
      {/* Subtle Scroll Progress Line */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-[1.5px] bg-gradient-to-r from-[#38bdf8] via-slate-200 to-[#38bdf8] transition-[width] duration-150 ease-out"
        style={{ width: `${scrollProgress}%` }}
      />
    </header>
  );
}
