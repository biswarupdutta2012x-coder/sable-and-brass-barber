import { useCallback, useState } from 'react';
import { About } from './components/About';
import { Booking, type BookingIncomingRequest } from './components/Booking';
import { Contact } from './components/Contact';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Gallery } from './components/Gallery';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Testimonials } from './components/Testimonials';

export default function App() {
  const [bookingRequest, setBookingRequest] = useState<BookingIncomingRequest | null>(null);

  const handleBookService = useCallback((serviceId: string) => {
    setBookingRequest((previous) => ({
      serviceId,
      token: (previous?.token ?? 0) + 1,
    }));
  }, []);

  return (
    <div className="page">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <Header />

      <main id="main-content">
        <Hero />
        <About />
        <Services onBook={handleBookService} />
        <Gallery />
        <Booking request={bookingRequest} />
        <Testimonials />
        <Contact />
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
