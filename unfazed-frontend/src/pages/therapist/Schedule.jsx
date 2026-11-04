import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Button from '../../components/common/Button';
import { Calendar, Clock, Check, AlertCircle, Plus, Trash2, Shield } from 'lucide-react';

export default function Schedule() {
  const [availability, setAvailability] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  useEffect(() => {
    fetchScheduleData();
  }, []);

  const fetchScheduleData = async () => {
    try {
      setLoading(true);
      const [availRes, sessRes] = await Promise.all([
        axiosInstance.get('/scheduling/my-availability'),
        axiosInstance.get('/scheduling/therapist-sessions'),
      ]);

      if (availRes.data.success) {
        setAvailability(availRes.data.availability);
      }
      if (sessRes.data.success) {
        setSessions(sessRes.data.sessions || []);
      }
    } catch (err) {
      setErrorMsg('Failed to load schedule settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDay = (dayIndex) => {
    const updated = availability.weekly_schedule.map((day) => {
      if (day.day_of_week === dayIndex) {
        return { ...day, is_active: !day.is_active };
      }
      return day;
    });
    setAvailability({ ...availability, weekly_schedule: updated });
  };

  const handleTimeChange = (dayIndex, slotIndex, field, value) => {
    const updated = availability.weekly_schedule.map((day) => {
      if (day.day_of_week === dayIndex) {
        const slots = [...day.slots];
        slots[slotIndex] = { ...slots[slotIndex], [field]: value };
        return { ...day, slots };
      }
      return day;
    });
    setAvailability({ ...availability, weekly_schedule: updated });
  };

  const handleSaveAvailability = async () => {
    try {
      setSaving(true);
      setSuccessMsg(null);
      setErrorMsg(null);
      const res = await axiosInstance.put('/scheduling/my-availability', availability);
      if (res.data.success) {
        setSuccessMsg('Weekly availability and buffers updated successfully!');
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      setErrorMsg('Failed to update availability.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSessionStatus = async (sessionId, status) => {
    try {
      await axiosInstance.put(`/scheduling/sessions/${sessionId}/status`, { status });
      fetchScheduleData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !availability) {
    return <div className="py-20 text-center text-xs text-slate-500">Loading schedule...</div>;
  }

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center">
          <Calendar className="w-6 h-6 text-teal-700 mr-2.5" />
          Schedule & Availability Management
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Define recurring weekly booking windows, buffer intervals between appointments, and session durations.
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl flex items-center border border-emerald-200">
          <Check className="w-4 h-4 mr-2 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl flex items-center border border-rose-200">
          <AlertCircle className="w-4 h-4 mr-2 text-rose-600 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Weekly Schedule Template */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Weekly Recurring Schedule</h3>
              <p className="text-xs text-slate-500 mt-0.5">Toggle days active/inactive and set consultation hours</p>
            </div>
            <Button size="sm" onClick={handleSaveAvailability} loading={saving}>
              Save Schedule
            </Button>
          </div>

          <div className="space-y-3">
            {availability.weekly_schedule.map((day) => (
              <div
                key={day.day_of_week}
                className={`p-4 rounded-xl border transition-all ${
                  day.is_active ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-100 opacity-60'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-3 w-36">
                    <input
                      type="checkbox"
                      checked={day.is_active}
                      onChange={() => handleToggleDay(day.day_of_week)}
                      className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                    />
                    <span className="font-semibold text-xs text-slate-800">
                      {daysOfWeek[day.day_of_week]}
                    </span>
                  </div>

                  {day.is_active ? (
                    <div className="flex items-center space-x-2 text-xs">
                      {day.slots.map((slot, sIdx) => (
                        <div key={sIdx} className="flex items-center space-x-2">
                          <input
                            type="time"
                            value={slot.start_time}
                            onChange={(e) => handleTimeChange(day.day_of_week, sIdx, 'start_time', e.target.value)}
                            className="p-1.5 border rounded-lg text-xs"
                          />
                          <span className="text-slate-400">to</span>
                          <input
                            type="time"
                            value={slot.end_time}
                            onChange={(e) => handleTimeChange(day.day_of_week, sIdx, 'end_time', e.target.value)}
                            className="p-1.5 border rounded-lg text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Unavailable / Day Off</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Buffer & Durations Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Buffer Time Between Sessions (Minutes)
              </label>
              <select
                value={availability.buffer_minutes}
                onChange={(e) => setAvailability({ ...availability, buffer_minutes: Number(e.target.value) })}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-teal-500"
              >
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes (Recommended)</option>
                <option value={15}>15 minutes</option>
                <option value={20}>20 minutes</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Supported Duration Options
              </label>
              <div className="flex space-x-2 mt-1 text-xs">
                {[30, 45, 60, 90].map((duration) => (
                  <span
                    key={duration}
                    className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 font-semibold border border-teal-200"
                  >
                    {duration}m
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Session Status Controls */}
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 text-base">All Sessions & Status</h3>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs">
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No sessions recorded yet.</p>
            ) : (
              sessions.slice(0, 8).map((session) => (
                <div key={session._id} className="p-3 bg-slate-50 rounded-xl text-xs space-y-2 border border-slate-100">
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>{session.client_id?.name || 'Client'}</span>
                    <span className="text-[10px] uppercase font-semibold text-teal-700">
                      {session.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {new Date(session.start_time).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}{' '}
                    at {new Date(session.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>

                  {/* Status Action Buttons */}
                  <div className="flex space-x-1.5 pt-1">
                    <button
                      onClick={() => handleUpdateSessionStatus(session._id, 'completed')}
                      className="px-2 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded text-[10px] font-semibold transition-colors"
                    >
                      Completed
                    </button>
                    <button
                      onClick={() => handleUpdateSessionStatus(session._id, 'no_show')}
                      className="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded text-[10px] font-semibold transition-colors"
                    >
                      No-Show
                    </button>
                    <button
                      onClick={() => handleUpdateSessionStatus(session._id, 'cancelled')}
                      className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-semibold transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
