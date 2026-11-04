import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, FileText, ArrowLeft } from 'lucide-react';
import Button from '../../components/common/Button';

export default function PaymentPage() {
  const [searchParams] = useSearchParams();
  const invoiceNumber = searchParams.get('invoice');
  const amount = searchParams.get('amount');

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-3xl p-8 border border-slate-200 text-center space-y-5 shadow-lg">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Payment Processed Successfully</h2>
          <p className="text-xs text-slate-500 mt-1">Thank you for confirming your appointment.</p>
        </div>

        {invoiceNumber && (
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs space-y-1 text-slate-700">
            <div className="flex justify-between">
              <span>Invoice Number:</span>
              <span className="font-mono font-bold text-slate-900">{invoiceNumber}</span>
            </div>
            {amount && (
              <div className="flex justify-between">
                <span>Amount Paid:</span>
                <span className="font-bold text-teal-800">₹{amount} (incl. GST)</span>
              </div>
            )}
          </div>
        )}

        <div className="space-y-2 pt-2">
          {invoiceNumber && (
            <a
              href={`http://localhost:5000/api/payments/invoices/${invoiceNumber}`}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold transition-colors shadow-xs"
            >
              <FileText className="w-3.5 h-3.5 mr-1.5" />
              Download GST Tax Invoice (PDF)
            </a>
          )}
          <Link
            to="/dashboard"
            className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
