import React from 'react';
import { CheckCircle2, HeartHandshake, ShieldCheck, MapPin } from 'lucide-react';

export default function About({ therapist }) {
  if (!therapist) return null;

  return (
    <div className="py-12 bg-white border-b border-slate-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Bio & Approach */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">About My Practice</h2>
              <p className="mt-3 text-slate-600 leading-relaxed text-sm whitespace-pre-line">
                {therapist.bio ||
                  'I provide empathetic, trauma-informed psychological care focused on practical tools and deep emotional healing.'}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
                Clinical Focus & Specializations
              </h3>
              <div className="flex flex-wrap gap-2">
                {(therapist.specializations || []).map((spec, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-100"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-teal-600" />
                    {spec}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 flex items-start space-x-3 text-xs text-slate-600">
              <HeartHandshake className="w-5 h-5 text-teal-700 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-800 font-semibold block mb-0.5">Confidential & Safe Space</strong>
                All conversations, clinical notes, and records are held under strict confidentiality standards as governed by the Mental Healthcare Act and the Rehabilitation Council of India.
              </div>
            </div>
          </div>

          {/* Practice Location & Credentials Card */}
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm mb-4 flex items-center">
                <ShieldCheck className="w-4 h-4 text-teal-600 mr-2" />
                Practice Details
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Qualifications</span>
                  <span className="text-slate-700 font-semibold">{therapist.credentials}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Clinic & Telehealth</span>
                  <span className="text-slate-700 flex items-start mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1 flex-shrink-0 mt-0.5" />
                    {therapist.clinic_address || 'Online Video Consultations across India'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Direct Telephone</span>
                  <span className="text-slate-700">{therapist.phone || '+91 Practice Desk'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Consultation Fee</span>
                  <span className="text-slate-900 font-bold text-sm">₹{therapist.consultation_fee || 1500}</span>
                  <span className="text-slate-500"> / session (incl. GST)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
