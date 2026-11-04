import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Button from '../common/Button';
import { Clock, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';

export default function SlotPicker({ therapistSlug, onSlotSelected, selectedDate, setSelectedDate }) {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [error, setError] = useState(null);
  const clientTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';

  // Format date as YYYY-MM-DD
  const formattedDate = selectedDate.toISOString().split('T')[0];

  useEffect(() => {
    fetchSlots();
  }, [formattedDate, therapistSlug]);

  const fetchSlots = async () => {
    try {
      setLoading(true);
      setError(null);
      setSelectedSlot(null);
      const res = await axiosInstance.get(`/scheduling/slots/${therapistSlug}`, {
        params: {
          date: formattedDate,
          clientTimeZone,
        },
      });
      if (res.data.success) {
        setSlots(res.data.slots || []);
      }
    } catch (err) {
      setError('Failed to fetch available time slots.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSlot = (slot) => {
    setSelectedSlot(slot);
    if (onSlotSelected) {
      onSlotSelected(slot);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center">
            <Clock className="w-4 h-4 text-teal-600 mr-2" />
            Available Time Slots
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Times displayed in your local timezone: <strong className="text-slate-700">{clientTimeZone}</strong>
          </p>
        </div>
        <div className="text-xs font-semibold text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-100 self-start sm:self-auto">
          {new Date(formattedDate).toLocaleDateString('en-IN', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })}
        </div>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center items-center">
          <div className="w-8 h-8 border-3 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="py-8 text-center text-xs text-rose-600 flex items-center justify-center">
          <AlertCircle className="w-4 h-4 mr-1.5" />
          {error}
        </div>
      ) : slots.length === 0 ? (
        <div className="py-12 text-center space-y-2">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-medium text-slate-600">No open slots on this date.</p>
          <p className="text-xs text-slate-400">
            Please pick another day or join our waitlist to be notified of openings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 mt-5">
          {slots.map((slot, index) => {
            const timeStr = new Date(slot.start_time).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            });
            const isSelected = selectedSlot?.start_time === slot.start_time;

            return (
              <button
                key={index}
                onClick={() => handleSelectSlot(slot)}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all border text-center ${
                  isSelected
                    ? 'bg-teal-700 text-white border-teal-700 shadow-md ring-2 ring-teal-600/30'
                    : 'bg-slate-50 hover:bg-teal-50/60 text-slate-700 border-slate-200 hover:border-teal-300'
                }`}
              >
                {timeStr}
              </button>
            );
          })}
        </div>
      )}

      {selectedSlot && (
        <div className="mt-5 p-3.5 bg-teal-50 rounded-xl border border-teal-200 flex items-center justify-between text-xs">
          <div className="flex items-center text-teal-900">
            <CheckCircle2 className="w-4 h-4 text-teal-600 mr-2 flex-shrink-0" />
            <span>
              Selected: <strong>{new Date(selectedSlot.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</strong> ({selectedSlot.duration_minutes} min)
            </span>
          </div>
          <span className="font-bold text-teal-900">₹{selectedSlot.fee}</span>
        </div>
      )}
    </div>
  );
}
