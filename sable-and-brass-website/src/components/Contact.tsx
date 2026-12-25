import { business } from '../config';
import { generalWhatsAppUrl } from '../lib/booking';
import { getMonogram } from '../lib/brand';
import { ArrowUpRight, Clock, MapPin, Phone, WhatsApp } from './Icons';
import { Reveal } from './Reveal';

export function Contact() {
  const { address, map } = business;

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="section-head">
          <Reveal>
            <p className="eyebrow">Visit the Atelier</p>
            <h2 id="contact-title" className="section-title">
              Find your
              <br />
              <em>chair.</em>
            </h2>
          </Reveal>
          <Reveal delay={100} className="section-head__aside">
            <p>
              Come in for a cut, stay for the calm. Walk-ins are welcome when a chair is free —
              booking ahead is the surest way to get your preferred time.
            </p>
          </Reveal>
        </div>

        <div className="contact__grid">
          <Reveal className="contact__info">
            <div className="contact-block">
              <span className="contact-block__icon" aria-hidden="true">
                <MapPin size={20} />
              </span>
              <div>
                <h3 className="contact-block__title">The address</h3>
                <p className="contact-block__text">
                  {address.line1}
                  <br />
                  {address.line2}
                </p>
                {business.isDemo && (
                  <p className="contact-block__placeholder">Placeholder address — add your exact location.</p>
                )}
              </div>
            </div>

            <div className="contact-block">
              <span className="contact-block__icon" aria-hidden="true">
                <Phone size={20} />
              </span>
              <div>
                <h3 className="contact-block__title">Call or message</h3>
                <p className="contact-block__text">
                  <a href={business.phoneHref} className="contact-link">
                    {business.phoneDisplay}
                  </a>
                </p>
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-link contact-link--whatsapp"
                >
                  <WhatsApp size={16} />
                  Chat on WhatsApp
                </a>
                {business.isDemo && (
                  <p className="contact-block__placeholder">Placeholder phone number — replace before launch.</p>
                )}
              </div>
            </div>

            <div className="contact-block">
              <span className="contact-block__icon" aria-hidden="true">
                <Clock size={20} />
              </span>
              <div className="contact-block__hours-wrap">
                <h3 className="contact-block__title">Opening hours</h3>
                <dl className="hours-list">
                  {business.hoursDisplay.map((entry) => (
                    <div key={entry.days} className="hours-list__row">
                      <dt>{entry.days}</dt>
                      <dd>{entry.time}</dd>
                    </div>
                  ))}
                </dl>
                <p className="contact-block__note">{business.hoursNote}</p>
                {business.isDemo && (
                  <p className="contact-block__placeholder">Placeholder hours — confirm and update before launch.</p>
                )}
              </div>
            </div>

            <div className="contact__actions">
              <a
                href={map.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--gold"
              >
                <MapPin size={17} />
                Get Directions
                <ArrowUpRight size={16} />
              </a>
              <a href="#booking" className="btn btn--ghost">
                Book Appointment
                <ArrowUpRight size={16} />
              </a>
            </div>
          </Reveal>

          <Reveal delay={120} className="contact__map-wrap">
            <div className="contact__map">
              <iframe
                title={`Google Map showing the area around ${business.fullName} in ${business.city}`}
                src={map.embedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="contact__map-badge">
                <span className="contact__map-badge-mark" aria-hidden="true">
                  {getMonogram(business.name)}
                </span>
                <span>
                  <strong>{business.fullName}</strong>
                  <small>
                    {business.isDemo ? `${business.city} · Map shows placeholder city` : address.line2}
                  </small>
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
