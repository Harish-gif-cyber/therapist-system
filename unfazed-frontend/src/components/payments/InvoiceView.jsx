import React from 'react';
import { Download, FileText, CheckCircle2 } from 'lucide-react';
import Button from '../common/Button';

export default function InvoiceView({ payment, onClose }) {
  if (!payment) return null;

  const downloadUrl = `http://localhost:5000/api/payments/invoices/${payment.invoice_number}`;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
      <div className="flex justify-between items-start border-b border-slate-100 pb-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
            Tax Invoice (GST)
          </span>
          <h3 className="font-bold text-slate-900 text-lg mt-1">{payment.invoice_number}</h3>
          <p className="text-xs text-slate-500">Issued on {new Date(payment.createdAt).toLocaleDateString()}</p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-black text-slate-900">₹{payment.amount}</span>
          <span className="block text-xs text-emerald-600 font-semibold uppercase">{payment.status}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-xs text-slate-600 bg-slate-50 p-4 rounded-xl">
        <div>
          <strong className="block text-slate-800 mb-1">Transaction Details</strong>
          <p>Razorpay ID: {payment.gateway_transaction_id || 'N/A'}</p>
          <p>Gateway Order: {payment.gateway_order_id || 'N/A'}</p>
          <p>Mode: {payment.payment_method || 'Online UPI / Card'}</p>
        </div>
        <div>
          <strong className="block text-slate-800 mb-1">Tax Classification</strong>
          <p>SAC Code: 999312</p>
          <p>GST Rate: 18% (CGST 9% + SGST 9%)</p>
          <p>Net Platform Credit: ₹{payment.net_amount}</p>
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-2">
        <a
          href={downloadUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-medium rounded-lg text-xs shadow-sm transition-colors"
        >
          <Download className="w-3.5 h-3.5 mr-1.5" />
          Download Official PDF
        </a>
      </div>
    </div>
  );
}
