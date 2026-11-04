import React from 'react';
import { Calendar, Package as PackageIcon, CheckCircle, ArrowRight } from 'lucide-react';
import Button from '../common/Button';

export default function ServiceCard({ packages = [], fee = 1500, onSelectPackage, onSelectSingleSession }) {
  return (
    <div className="py-12 bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Therapy Programs & Packages</h2>
          <p className="mt-2 text-sm text-slate-600">
            Book an individual consultation or save with structured multi-session care bundles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Single Session Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">Single Consultation</h3>
              <p className="text-xs text-slate-500 mt-1">50-minute individual psychological counseling session.</p>
              <div className="mt-4">
                <span className="text-3xl font-extrabold text-slate-900">₹{fee}</span>
                <span className="text-xs text-slate-500 ml-1">/ session</span>
              </div>
              <ul className="mt-4 space-y-2 text-xs text-slate-600">
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-teal-600 mr-2 flex-shrink-0" />
                  Comprehensive initial assessment
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-teal-600 mr-2 flex-shrink-0" />
                  Personalized coping plan
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-teal-600 mr-2 flex-shrink-0" />
                  Shared reflections in Client Portal
                </li>
              </ul>
            </div>
            <Button className="w-full mt-6" onClick={onSelectSingleSession}>
              Choose Time Slot
            </Button>
          </div>

          {/* Bundled Packages */}
          {packages.map((pkg) => (
            <div
              key={pkg._id}
              className={`bg-white rounded-2xl p-6 border-2 flex flex-col justify-between hover:shadow-md transition-all ${
                pkg.total_sessions === 6 ? 'border-teal-600 shadow-md relative' : 'border-slate-200'
              }`}
            >
              {pkg.total_sessions === 6 && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-teal-700 text-white text-[11px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                  Most Popular
                </div>
              )}
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                  <PackageIcon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-slate-900">{pkg.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{pkg.description}</p>
                <div className="mt-4">
                  <span className="text-3xl font-extrabold text-slate-900">₹{pkg.price}</span>
                  <span className="text-xs text-slate-500 ml-1">({pkg.total_sessions} sessions)</span>
                </div>
                <p className="text-xs font-semibold text-emerald-700 mt-1">
                  ₹{pkg.per_session_rate} per session ({pkg.discount_percentage || 15}% savings)
                </p>
                <ul className="mt-4 space-y-2 text-xs text-slate-600">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0" />
                    Valid for {pkg.validity_days || 90} days
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0" />
                    Priority scheduling & slot holds
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0" />
                    GST Tax Invoice issued instantly
                  </li>
                </ul>
              </div>
              <Button
                variant={pkg.total_sessions === 6 ? 'primary' : 'outline'}
                className="w-full mt-6"
                onClick={() => onSelectPackage(pkg)}
              >
                <span>Select {pkg.total_sessions}-Session Bundle</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
