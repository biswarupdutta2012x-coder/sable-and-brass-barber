import { business, navLinks, services } from '../config';
import { generalWhatsAppUrl } from '../lib/booking';
import { ArrowUpRight, Phone, WhatsApp } from './Icons';
import { Logo } from './Logo';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" aria-labelledby="footer-title">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Logo large />
            <h2 id="footer-title" className="sr-only">
              {business.fullName}
            </h2>
            <p>
              A premium barber atelier in {business.city} where traditional craft meets modern
              grooming. Precision cuts, considered detail and a chair worth slowing down for.
            </p>
            <a href="#booking" className="btn btn--gold">
              Book Appointment
              <ArrowUpRight size={16} />
            </a>
          </div>

          <nav className="site-footer__col" aria-label="Explore">
            <h3 className="site-footer__heading">Explore</h3>
            <ul className="site-footer__links">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
              <li>
                <a href="#booking">Book Appointment</a>
              </li>
            </ul>
          </nav>

          <nav className="site-footer__col" aria-label="Services">
            <h3 className="site-footer__heading">Services</h3>
            <ul className="site-footer__links">
              {services.map((service) => (
                <li key={service.id}>
                  <a href="#services">{service.name}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-footer__col">
            <h3 className="site-footer__heading">Visit</h3>
            <address className="site-footer__address">
              {business.address.line1}
              <br />
              {business.address.line2}
            </address>
            <ul className="site-footer__contact">
              <li>
                <a href={business.phoneHref}>
                  <Phone size={16} />
                  {business.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={generalWhatsAppUrl} target="_blank" rel="noopener noreferrer">
                  <WhatsApp size={16} />
                  WhatsApp us
                </a>
              </li>
            </ul>
            <dl className="site-footer__hours">
              {business.hoursDisplay.map((entry) => (
                <div key={entry.days}>
                  <dt>{entry.days}</dt>
                  <dd>{entry.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>
            © {year} {business.fullName}. All rights reserved.
          </p>
          {business.isDemo && (
            <p className="site-footer__demo">
              Demo website — replace placeholder business details, prices, gallery photos and
              sample reviews before launch.
            </p>
          )}
          <a href="#home" className="site-footer__top-link">
            Back to top
            <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </footer>
  );
}
