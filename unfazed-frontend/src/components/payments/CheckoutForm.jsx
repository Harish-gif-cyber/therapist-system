import React, { useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Button from '../common/Button';
import { ShieldCheck, IndianRupee, AlertCircle, CheckCircle } from 'lucide-react';

export default function CheckoutForm({
  amount,
  itemTitle = 'Therapy Session',
  sessionId = null,
  packageId = null,
  clientId,
  therapistId,
  clientName,
  clientEmail,
  onPaymentSuccess,
  onCancel,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handlePay = async () => {
    try {
      setLoading(true);
      setError(null);

      // 1. Create order on backend
      const orderRes = await axiosInstance.post('/payments/orders', {
        amount,
        sessionId,
        packageId,
        clientId,
        therapistId,
      });

      if (!orderRes.data.success) {
        throw new Error(orderRes.data.message || 'Failed to initiate order.');
      }

      const { order, paymentId, keyId } = orderRes.data;

      // 2. Razorpay Checkout Handler (supports both real Razorpay popup and test simulator)
      if (window.Razorpay && keyId && !keyId.includes('mock')) {
        const options = {
          key: keyId,
          amount: order.amount,
          currency: order.currency || 'INR',
          name: 'Unfazed Therapy',
          description: itemTitle,
          order_id: order.id,
          prefill: {
            name: clientName,
            email: clientEmail,
          },
          theme: {
            color: '#0f766e',
          },
          handler: async function (response) {
            await verifyBackendPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              paymentId,
            });
          },
          modal: {
            ondismiss: function () {
              setLoading(false);
            },
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // Fast simulator confirmation for testing/demo without requiring live Razorpay popup
        setTimeout(async () => {
          await verifyBackendPayment({
            razorpay_order_id: order.id,
            razorpay_payment_id: `pay_sim_${Date.now()}`,
            razorpay_signature: `sig_sim_${Date.now()}`,
            paymentId,
          });
        }, 1000);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Payment processing failed.');
      setLoading(false);
    }
  };

  const verifyBackendPayment = async (verificationPayload) => {
    try {
      const verifyRes = await axiosInstance.post('/payments/verify', verificationPayload);
      if (verifyRes.data.success) {
        setSuccess(true);
        if (onPaymentSuccess) {
          onPaymentSuccess(verifyRes.data);
        }
      }
    } catch (err) {
      setError('Payment verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const taxable = Math.round((amount / 1.18) * 100) / 100;
  const gst = Math.round((amount - taxable) * 100) / 100;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="font-bold text-slate-900 text-base">Secure Advance Checkout</h3>
        <p className="text-xs text-slate-500 mt-0.5">{itemTitle}</p>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl flex items-center">
          <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success ? (
        <div className="p-6 bg-emerald-50 text-emerald-800 rounded-2xl text-center space-y-2">
          <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
          <h4 className="font-bold text-base">Payment Confirmed!</h4>
          <p className="text-xs text-emerald-700">
            A GST tax invoice has been generated and emailed to your address.
          </p>
        </div>
      ) : (
        <>
          {/* Price Breakdown */}
          <div className="space-y-2 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="flex justify-between text-slate-600">
              <span>Taxable Value (Mental Health Care SAC 999312)</span>
              <span>₹{taxable.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST (18% - CGST 9% + SGST 9%)</span>
              <span>₹{gst.toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-slate-900 text-sm">
              <span>Total Payable</span>
              <span className="text-teal-800">₹{amount}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-teal-600 flex-shrink-0" />
            <span>256-bit encrypted Razorpay UPI / Card / NetBanking</span>
          </div>

          <div className="flex space-x-3 pt-2">
            {onCancel && (
              <Button variant="outline" className="w-1/2" onClick={onCancel} disabled={loading}>
                Cancel
              </Button>
            )}
            <Button
              className="w-full"
              loading={loading}
              onClick={handlePay}
            >
              Pay ₹{amount} Now
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
