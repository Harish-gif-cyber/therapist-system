import React from 'react';
import { Award, Clock, Globe, Shield, Calendar, MapPin, IndianRupee } from 'lucide-react';
import Button from '../common/Button';

export default function Hero({ therapist, onBookClick, onInquiryClick }) {
  if (!therapist) return null;

  return (
    <div className="bg-gradient-to-b from-teal-50/70 via-slate-50 to-white pt-12 pb-16 border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* Avatar / Portrait */}
          <div className="relative group">
            <div className="w-36 h-36 md:w-44 md:h-44 rounded-3xl overflow-hidden shadow-xl ring-4 ring-white border border-teal-100 flex-shrink-0">
              <img
                src={therapist.avatar || 'https://images.unsplash.com/photo-1594824813637-c737976e1966?w=400'}
                alt={therapist.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1.5 rounded-full ring-4 ring-white shadow-md">
              <Shield className="w-4 h-4" />
            </div>
          </div>

          {/* Details */}
          <div className="flex-1 text-center md:text-left space-y-4">
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-teal-100/80 text-teal-800 text-xs font-semibold rounded-full mb-2">
                <span>RCI Verified Practitioner</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {therapist.name}
              </h1>
              <p className="text-base sm:text-lg font-medium text-teal-800 mt-1">
                {therapist.title || 'Licensed Clinical Psychologist'}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{therapist.credentials}</p>
            </div>

            {/* Badges / Highlights */}
            <div className="flex flex-wrap justify-center md:justify-start gap-3 text-xs text-slate-600">
              <div className="flex items-center bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
                <Clock className="w-4 h-4 text-teal-600 mr-1.5" />
                <span>{therapist.experience_years || 8}+ Years Experience</span>
              </div>
              <div className="flex items-center bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
                <IndianRupee className="w-4 h-4 text-teal-600 mr-1" />
                <span>₹{therapist.consultation_fee || 1500} / 50-min session</span>
              </div>
              <div className="flex items-center bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
                <Globe className="w-4 h-4 text-teal-600 mr-1.5" />
                <span>{(therapist.languages || ['English', 'Hindi']).join(', ')}</span>
              </div>
              <div className="flex items-center bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
                <MapPin className="w-4 h-4 text-teal-600 mr-1.5" />
                <span>Online & In-Person</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row justify-center md:justify-start gap-3">
              <Button size="lg" onClick={onBookClick} className="shadow-lg shadow-teal-700/20">
                <Calendar className="w-4 h-4 mr-2" />
                Book a Session
              </Button>
              <Button size="lg" variant="outline" onClick={onInquiryClick}>
                Send Confidential Inquiry
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
