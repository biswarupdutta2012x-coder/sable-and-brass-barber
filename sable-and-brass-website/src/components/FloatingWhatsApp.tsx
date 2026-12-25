import { business } from '../config';
import { generalWhatsAppUrl } from '../lib/booking';
import { WhatsApp } from './Icons';

export function FloatingWhatsApp() {
  return (
    <a
      href={generalWhatsAppUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
      aria-label={`Chat with ${business.name} on WhatsApp`}
    >
      <span className="whatsapp-float__tooltip" aria-hidden="true">
        Chat on WhatsApp
      </span>
      <WhatsApp size={28} />
    </a>
  );
}
