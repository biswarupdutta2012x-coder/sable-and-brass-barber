import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { business, navLinks } from '../config';
import { generalWhatsAppUrl } from '../lib/booking';
import { ArrowUpRight, Phone, WhatsApp } from './Icons';
import { Logo } from './Logo';

const DESKTOP_QUERY = '(min-width: 1060px)';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // Solid header after the first scroll.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Highlight the nav link for the section in view.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    // "booking" is tracked too, so no nav link stays highlighted while the
    // appointment section fills the screen.
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]')).filter(
      (section) => section.id === 'booking' || navLinks.some((link) => link.id === section.id),
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setActive(entry.target.id === 'booking' ? '' : entry.target.id);
        });
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Close the mobile menu when the layout becomes desktop-sized.
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => {
      if (query.matches) setOpen(false);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // While the menu is open: lock scroll, close on Escape, trap Tab, and focus the first link.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const firstLink = menuRef.current?.querySelector<HTMLElement>('.mobile-menu__link');
      firstLink?.focus({ preventScroll: true });
    }, 220);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu(true);
        return;
      }
      if (event.key !== 'Tab') return;

      const root = headerRef.current;
      const menu = menuRef.current;
      if (!root || !menu) return;

      const barItems = Array.from(
        root.querySelectorAll<HTMLElement>('.site-header__bar a[href], .site-header__bar button:not([disabled])'),
      );
      const menuItems = Array.from(
        menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      );
      const focusable = [...barItems, ...menuItems].filter((item) => {
        const style = window.getComputedStyle(item);
        return style.visibility !== 'hidden' && style.display !== 'none' && item.getClientRects().length > 0;
      });
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (current === first || !current || !focusable.includes(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closeMenu]);

  return (
    <header
      ref={headerRef}
      className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'menu-open' : ''}`.trim()}
    >
      <div className="site-header__bar">
        <div className="container site-header__inner">
          <Logo onClick={() => closeMenu()} />

          <nav className="primary-nav" aria-label="Primary navigation">
            <ul>
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className={active === link.id ? 'is-active' : ''}
                    aria-current={active === link.id ? 'location' : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-header__actions">
            <a href="#booking" className="btn btn--gold btn--header" onClick={() => closeMenu()}>
              <span className="btn__label-full">Book Appointment</span>
              <span className="btn__label-short">Book</span>
              <ArrowUpRight size={16} />
            </a>
            <button
              ref={toggleRef}
              type="button"
              className="menu-toggle"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((value) => !value)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </div>

      <div
        id="mobile-menu"
        ref={menuRef}
        className="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
      >
        <nav className="mobile-menu__nav" aria-label="Mobile navigation">
          <ul>
            {navLinks.map((link, index) => (
              <li key={link.id} style={{ '--i': index } as CSSProperties}>
                <a
                  href={link.href}
                  className={`mobile-menu__link ${active === link.id ? 'is-active' : ''}`.trim()}
                  onClick={() => closeMenu()}
                >
                  <span className="mobile-menu__num">0{index + 1}</span>
                  <span className="mobile-menu__label">{link.label}</span>
                  <ArrowUpRight size={22} />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mobile-menu__foot">
          <a href="#booking" className="btn btn--gold btn--block" onClick={() => closeMenu()}>
            Book Appointment
            <ArrowUpRight size={18} />
          </a>
          <a
            href={generalWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--ghost btn--block"
          >
            <WhatsApp size={18} />
            Chat on WhatsApp
          </a>
          <a href={business.phoneHref} className="mobile-menu__phone">
            <Phone size={16} />
            {business.phoneDisplay}
          </a>
        </div>
      </div>
    </header>
  );
}
