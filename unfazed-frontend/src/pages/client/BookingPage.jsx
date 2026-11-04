import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import Hero from '../../components/profile/Hero';
import About from '../../components/profile/About';
import ServiceCard from '../../components/profile/ServiceCard';
import Calendar from '../../components/scheduling/Calendar';
import SlotPicker from '../../components/scheduling/SlotPicker';
import CheckoutForm from '../../components/payments/CheckoutForm';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Sparkles,
  Mail,
  AlertCircle,
  Shield,
  Heart,
} from 'lucide-react';

export default function BookingPage() {
  const { slug } = useParams();
  const [therapist, setTherapist] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Booking state
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState('details'); // 'details' | 'payment' | 'confirmed'

  // Booking form inputs
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);

  // Inquiry form
  const [inquiryMsg, setInquiryMsg] = useState('');
  const [inquirySent, setInquirySent] = useState(false);

  const bookingSectionRef = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, [slug]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axiosInstance.get(`/therapists/public/${slug}`);
      if (res.data.success) {
        setTherapist(res.data.therapist);
        setPackages(res.data.packages || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Therapist profile not found.');
    } finally {
      setLoading(false);
    }
  };

  const scrollToBooking = () => {
    bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSlotPicked = (slot) => {
    setSelectedSlot(slot);
    setSelectedPackage(null);
    setBookingStep('details');
    setIsBookingModalOpen(true);
  };

  const handleSelectPackage = (pkg) => {
    setSelectedPackage(pkg);
    setBookingStep('details');
    setIsBookingModalOpen(true);
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    try {
      setBookingLoading(true);
      setBookingError(null);

      // Call booking endpoint
      const res = await axiosInstance.post(`/scheduling/book/${slug}`, {
        client_name: clientName,
        client_email: clientEmail,
        client_phone: clientPhone,
        start_time: selectedSlot.start_time,
        duration_minutes: selectedSlot.duration_minutes || 60,
      });

      if (res.data.success) {
        setConfirmedBookingData(res.data);
        // Move to advance checkout payment step
        setBookingStep('payment');
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setBookingError('This slot was just taken. Please select another slot.');
      } else {
        setBookingError(err.response?.data?.message || 'Failed to book session.');
      }
    } finally {
      setBookingLoading(false);
    }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post(`/therapists/public/${slug}/inquiry`, {
        name: clientName,
        email: clientEmail,
        phone: clientPhone,
        message: inquiryMsg,
      });
      setInquirySent(true);
      setTimeout(() => {
        setIsInquiryModalOpen(false);
        setInquirySent(false);
        setInquiryMsg('');
      }, 2500);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-xs text-slate-500">Loading profile...</div>;
  }

  if (error || !therapist) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center max-w-md space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900">Profile Not Found</h2>
          <p className="text-xs text-slate-500">
            The therapist link <code className="text-teal-700 font-mono">/{slug}</code> does not exist or has been modified.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <Hero
        therapist={therapist}
        onBookClick={scrollToBooking}
        onInquiryClick={() => setIsInquiryModalOpen(true)}
      />

      {/* About & Clinical Focus */}
      <About therapist={therapist} />

      {/* Packages & Service Cards */}
      <ServiceCard
        packages={packages}
        fee={therapist.consultation_fee}
        onSelectSingleSession={scrollToBooking}
        onSelectPackage={handleSelectPackage}
      />

      {/* Interactive Scheduling Section */}
      <div ref={bookingSectionRef} className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-100">
              Live Appointment Booking
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
              Select Your Preferred Date & Time
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Select an open slot. You will receive an instant calendar invite and access to your private Client Portal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <Calendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />
            <SlotPicker
              therapistSlug={slug}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              onSlotSelected={handleSlotPicked}
            />
          </div>
        </div>
      </div>

      {/* Booking / Checkout Flow Modal */}
      <Modal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        title={
          bookingStep === 'payment'
            ? 'Complete Payment & Confirmation'
            : selectedPackage
            ? `Purchase ${selectedPackage.title}`
            : 'Confirm Your Therapy Appointment'
        }
        maxWidth="max-w-lg"
      >
        {bookingStep === 'details' && (
          <form onSubmit={handleCreateBooking} className="space-y-4">
            {bookingError && (
              <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl flex items-center">
                <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            <div className="bg-teal-50/70 p-3.5 rounded-xl border border-teal-100 text-xs space-y-1">
              <span className="font-bold text-teal-900 block">Appointment Summary</span>
              {selectedSlot ? (
                <div className="text-teal-800 space-y-0.5 text-[11px]">
                  <p>
                    <strong>Date & Time:</strong>{' '}
                    {new Date(selectedSlot.start_time).toLocaleString('en-IN', {
                      dateStyle: 'full',
                      timeStyle: 'short',
                    })}
                  </p>
                  <p><strong>Duration:</strong> {selectedSlot.duration_minutes} minutes</p>
                  <p><strong>Fee:</strong> ₹{selectedSlot.fee} (incl. GST)</p>
                </div>
              ) : selectedPackage ? (
                <div className="text-teal-800 space-y-0.5 text-[11px]">
                  <p><strong>Package:</strong> {selectedPackage.title} ({selectedPackage.total_sessions} sessions)</p>
                  <p><strong>Total:</strong> ₹{selectedPackage.price}</p>
                </div>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Your Full Name
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Priya Nair"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address (for calendar invite & portal access)
              </label>
              <input
                type="email"
                required
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="priya@example.com"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                WhatsApp Phone Number (for reminders)
              </label>
              <input
                type="tel"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <Button type="submit" className="w-full" loading={bookingLoading}>
                Proceed to Secure Confirmation
              </Button>
            </div>
          </form>
        )}

        {bookingStep === 'payment' && confirmedBookingData && (
          <CheckoutForm
            amount={selectedSlot ? selectedSlot.fee : selectedPackage?.price || therapist.consultation_fee}
            itemTitle={selectedSlot ? 'Individual Clinical Session' : selectedPackage?.title}
            sessionId={confirmedBookingData.session?._id}
            clientId={confirmedBookingData.client?.id}
            therapistId={therapist.id}
            clientName={clientName}
            clientEmail={clientEmail}
            onPaymentSuccess={() => setBookingStep('confirmed')}
          />
        )}

        {bookingStep === 'confirmed' && (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Your Appointment is Confirmed!</h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
              We have dispatched your meeting link and receipt to <strong className="text-slate-800">{clientEmail}</strong>.
            </p>
            {confirmedBookingData?.client?.id && (
              <div className="pt-2">
                <a
                  href={`/portal/${confirmedBookingData.client.id}`}
                  className="inline-flex items-center px-4 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold shadow-md hover:bg-teal-800 transition-colors"
                >
                  Open Client Portal & Intake Form
                </a>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Confidential Inquiry Modal */}
      <Modal
        isOpen={isInquiryModalOpen}
        onClose={() => setIsInquiryModalOpen(false)}
        title={`Send Confidential Message to ${therapist.name}`}
      >
        {inquirySent ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h4 className="font-bold text-slate-800 text-sm">Message Delivered Privately</h4>
            <p className="text-xs text-slate-500">The therapist will reply directly to your email shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleInquirySubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Your name"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Confidential Inquiry
              </label>
              <textarea
                rows={4}
                required
                value={inquiryMsg}
                onChange={(e) => setInquiryMsg(e.target.value)}
                placeholder="What challenges or therapy goals would you like to discuss?"
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
            <Button type="submit" className="w-full">
              Send Message
            </Button>
          </form>
        )}
      </Modal>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 text-xs border-t border-slate-800">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-3">
          <p className="font-semibold text-slate-200">
            {therapist.name} • Private Psychological Practice
          </p>
          <p>
            Powered by <strong>UNFAZED</strong> — Healthcare Operating System for Mental Health Professionals in India.
          </p>
          <p className="text-[11px] text-slate-500">
            If you are experiencing an acute medical or psychiatric emergency, please dial 112 or reach out to the Vandrevala Foundation Helpline (+91 9999 666 555).
          </p>
        </div>
      </footer>
    </div>
  );
}
