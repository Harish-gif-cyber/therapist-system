import React from 'react';
import { Mail, Phone, Calendar, IndianRupee, FileText, ShieldCheck, Tag, ExternalLink } from 'lucide-react';
import Button from '../common/Button';

export default function ClientCard({ clientData, onAddNote, onBookSession }) {
  if (!clientData) return null;
  const { client, sessions = [], payments = [], notes = [], packages = [] } = clientData;

  const portalLink = client.access_token
    ? `${window.location.origin}/portal/${client._id}?token=${client.access_token}`
    : `${window.location.origin}/portal/${client._id}`;

  return (
    <div className="space-y-6">
      {/* Header Profile Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center font-extrabold text-xl">
            {client.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold text-slate-900">{client.name}</h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {client.status}
              </span>
            </div>
            <div className="flex items-center space-x-4 text-xs text-slate-500 mt-1">
              <span className="flex items-center">
                <Mail className="w-3.5 h-3.5 mr-1" /> {client.email}
              </span>
              {client.phone && (
                <span className="flex items-center">
                  <Phone className="w-3.5 h-3.5 mr-1" /> {client.phone}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <a
            href={portalLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center px-3 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors border border-teal-200"
          >
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
            Client Portal Link
          </a>
          <Button size="sm" onClick={onAddNote}>
            <FileText className="w-3.5 h-3.5 mr-1.5" />
            Write Note
          </Button>
        </div>
      </div>

      {/* Tabs / Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Intake & Consent */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center">
            <ShieldCheck className="w-4 h-4 text-teal-600 mr-2" />
            Intake & Digital Consent
          </h3>

          <div className="bg-slate-50 p-3.5 rounded-xl text-xs space-y-2 border border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-400">Consent Form:</span>
              <span className={client.consent?.agreed ? 'text-emerald-700 font-semibold' : 'text-amber-600'}>
                {client.consent?.agreed ? 'Signed & Verified' : 'Pending Signature'}
              </span>
            </div>
            {client.consent?.timestamp && (
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Timestamp:</span>
                <span>{new Date(client.consent.timestamp).toLocaleString()}</span>
              </div>
            )}
            {client.consent?.ip_address && (
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Audited IP:</span>
                <span className="font-mono">{client.consent.ip_address}</span>
              </div>
            )}
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 block font-medium">Presenting Concerns</span>
              <p className="text-slate-700 mt-1 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                {client.intake?.presenting_concern || 'No presenting concern filled yet.'}
              </p>
            </div>
            {client.intake?.goals_for_therapy && (
              <div>
                <span className="text-slate-400 block font-medium">Goals for Therapy</span>
                <p className="text-slate-700 mt-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  {client.intake.goals_for_therapy}
                </p>
              </div>
            )}
            {client.intake?.history && (
              <div>
                <span className="text-slate-400 block font-medium">Psychological History</span>
                <p className="text-slate-700 mt-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  {client.intake.history}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Middle Column: Sessions History */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-900 text-sm flex items-center">
              <Calendar className="w-4 h-4 text-teal-600 mr-2" />
              Session History ({sessions.length})
            </h3>
          </div>

          {sessions.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No sessions recorded yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {sessions.map((s) => (
                <div key={s._id} className="p-3 bg-slate-50 hover:bg-slate-100/70 rounded-xl text-xs space-y-1 border border-slate-100">
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>{new Date(s.start_time).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase ${
                      s.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                      s.status === 'no_show' ? 'bg-rose-100 text-rose-800' : 'bg-teal-100 text-teal-800'
                    }`}>
                      {s.status}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>{new Date(s.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({s.duration_minutes} min)</span>
                    <span>₹{s.fee} • {s.payment_status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Payments & Invoices */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center">
            <IndianRupee className="w-4 h-4 text-teal-600 mr-2" />
            Billing & Invoices ({payments.length})
          </h3>

          {payments.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No payment transactions yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {payments.map((p) => (
                <div key={p._id} className="p-3 bg-slate-50 rounded-xl text-xs space-y-1.5 border border-slate-100">
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>₹{p.amount}</span>
                    <span className="text-[11px] text-emerald-600 font-semibold uppercase">{p.status}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>{p.invoice_number || 'INV-PENDING'}</span>
                    <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                  </div>
                  {p.invoice_pdf_path && (
                    <a
                      href={`http://localhost:5000/api/payments/invoices/${p.invoice_number}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-teal-700 hover:underline inline-block font-medium"
                    >
                      Download GST Tax Invoice (PDF)
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
