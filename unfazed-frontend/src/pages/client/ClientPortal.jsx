import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import ChatWindow from '../../components/chat/ChatWindow';
import Button from '../../components/common/Button';
import {
  Calendar,
  FileText,
  ShieldCheck,
  Video,
  CheckCircle,
  Clock,
  Sparkles,
  AlertCircle,
  MessageSquare,
  Lock,
} from 'lucide-react';

export default function ClientPortal() {
  const { clientId } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('sessions'); // 'sessions' | 'intake' | 'notes' | 'chat'

  // Intake Form State
  const [presentingConcern, setPresentingConcern] = useState('');
  const [therapyGoals, setTherapyGoals] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [age, setAge] = useState('');
  const [occupation, setOccupation] = useState('');
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [signatureName, setSignatureName] = useState('');
  const [submittingIntake, setSubmittingIntake] = useState(false);
  const [intakeSavedMsg, setIntakeSavedMsg] = useState(null);

  useEffect(() => {
    fetchPortalData();
  }, [clientId, token]);

  const fetchPortalData = async () => {
    try {
      setLoading(true);
      setError(null);
      const url = clientId ? `/clients/portal/data/${clientId}` : `/clients/portal/data`;
      const res = await axiosInstance.get(url, { params: { token } });
      if (res.data.success) {
        setData(res.data);
        const intake = res.data.client?.intake || {};
        const consent = res.data.client?.consent || {};
        setPresentingConcern(intake.presenting_concern || '');
        setTherapyGoals(intake.goals_for_therapy || '');
        setMedicalHistory(intake.history || '');
        setAge(intake.demographics?.age || '');
        setOccupation(intake.demographics?.occupation || '');
        setConsentAgreed(Boolean(consent.agreed));
        setSignatureName(consent.client_signature_name || res.data.client?.name || '');
      }
    } catch (err) {
      setError('Unable to load client portal. Please check your link.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveIntake = async (e) => {
    e.preventDefault();
    if (!consentAgreed) {
      alert('You must review and agree to the digital informed consent.');
      return;
    }

    try {
      setSubmittingIntake(true);
      const res = await axiosInstance.post(`/clients/portal/${clientId || data.client.id}/intake`, {
        name: signatureName,
        intake: {
          presenting_concern: presentingConcern,
          goals_for_therapy: therapyGoals,
          history: medicalHistory,
          demographics: {
            age: Number(age) || undefined,
            occupation,
          },
        },
        consent: {
          agreed: consentAgreed,
          client_signature_name: signatureName,
          terms_version: 'v1.0-2025',
        },
      });

      if (res.data.success) {
        setIntakeSavedMsg('Intake form & digital consent saved successfully!');
        setTimeout(() => setIntakeSavedMsg(null), 3000);
        fetchPortalData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingIntake(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-xs text-slate-500">Loading Client Portal...</div>;
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center max-w-md space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900">Portal Access Expired</h2>
          <p className="text-xs text-slate-500">{error || 'Please request an updated access link.'}</p>
        </div>
      </div>
    );
  }

  const { client, therapist, sessions = [], sharedNotes = [], packages = [] } = data;
  const roomId = `${therapist._id}_${client.id}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Banner */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center font-bold text-sm">
              U
            </span>
            <div>
              <span className="font-extrabold text-sm text-slate-900">Client Care Portal</span>
              <span className="text-[11px] text-slate-400 block -mt-0.5">with {therapist?.name}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-500 hidden sm:inline">Signed in as:</span>
            <span className="font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-100">
              {client.name}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex space-x-2 border-b border-slate-200 pb-2 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('sessions')}
            className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center whitespace-nowrap ${
              activeTab === 'sessions'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 mr-1.5" />
            Appointments ({sessions.length})
          </button>
          <button
            onClick={() => setActiveTab('intake')}
            className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center whitespace-nowrap ${
              activeTab === 'intake'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
            Intake & Digital Consent
            {client.consent?.agreed && <CheckCircle className="w-3 h-3 ml-1.5 text-emerald-300" />}
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center whitespace-nowrap ${
              activeTab === 'notes'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5 mr-1.5" />
            Shared Reflections & Exercises ({sharedNotes.length})
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center whitespace-nowrap ${
              activeTab === 'chat'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
            Live Practice Chat
          </button>
        </div>

        {/* TAB 1: SESSIONS */}
        {activeTab === 'sessions' && (
          <div className="space-y-6">
            {/* Multi-Session Package Balances */}
            {packages.length > 0 && (
              <div className="bg-gradient-to-r from-teal-50 to-emerald-50 rounded-2xl p-5 border border-teal-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-teal-800 uppercase tracking-wider">Active Package Credit</span>
                  <h4 className="font-extrabold text-slate-900 text-base mt-0.5">{packages[0].package_id?.title}</h4>
                  <p className="text-xs text-slate-600">
                    {packages[0].remaining_sessions} of {packages[0].total_sessions} sessions remaining (Valid until {new Date(packages[0].expires_at).toLocaleDateString()})
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-teal-800">{packages[0].remaining_sessions}</span>
                  <span className="block text-[10px] text-slate-500 font-semibold uppercase">Sessions Left</span>
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-900 text-base">Your Scheduled Appointments</h3>
              {sessions.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">No upcoming appointments scheduled.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {sessions.map((session) => (
                    <div key={session._id} className="py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                      <div>
                        <span className="font-bold text-slate-900 text-sm block">
                          {new Date(session.start_time).toLocaleDateString('en-IN', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </span>
                        <div className="flex items-center space-x-2 text-xs text-slate-500 mt-1">
                          <Clock className="w-3.5 h-3.5 text-teal-600" />
                          <span>{new Date(session.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <span>•</span>
                          <span>{session.duration_minutes} minutes</span>
                          <span>•</span>
                          <span className="font-semibold text-emerald-600 uppercase">{session.payment_status}</span>
                        </div>
                      </div>

                      {session.status === 'scheduled' && (
                        <a
                          href={session.meeting_link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
                        >
                          <Video className="w-3.5 h-3.5 mr-1.5" />
                          Join Video Call
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: INTAKE & DIGITAL CONSENT */}
        {activeTab === 'intake' && (
          <form onSubmit={handleSaveIntake} className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-6">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Clinical Intake & Medical Consent</h3>
              <p className="text-xs text-slate-500 mt-1">
                Please complete before your initial consultation to help {therapist?.name} personalize your care.
              </p>
            </div>

            {intakeSavedMsg && (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl flex items-center border border-emerald-200">
                <CheckCircle className="w-4 h-4 mr-2 text-emerald-600 flex-shrink-0" />
                <span>{intakeSavedMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Age
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 28"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Occupation / Work
                </label>
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g. Software Engineer"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                What brings you to therapy today? (Presenting Concerns)
              </label>
              <textarea
                rows={3}
                value={presentingConcern}
                onChange={(e) => setPresentingConcern(e.target.value)}
                placeholder="Describe what has been causing you stress, anxiety, or emotional difficulty..."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Goals for Therapy
              </label>
              <textarea
                rows={2}
                value={therapyGoals}
                onChange={(e) => setTherapyGoals(e.target.value)}
                placeholder="What outcomes or coping mechanisms would you like to achieve?"
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            {/* Compliance Digital Consent Record */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <span className="font-bold text-slate-900 text-xs block">
                Audited Digital Informed Consent (Mental Healthcare Act 2017)
              </span>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                By ticking this box, I confirm that I am entering into therapy voluntarily. I understand that all information shared during sessions is confidential, except in circumstances where there is an imminent risk of self-harm or harm to others as mandated by law.
              </p>
              <label className="flex items-start space-x-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={consentAgreed}
                  onChange={(e) => setConsentAgreed(e.target.checked)}
                  className="mt-0.5 rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <span className="text-xs font-semibold text-slate-800">
                  I have read, understood, and digitally signed this informed consent agreement.
                </span>
              </label>
              <div className="pt-2">
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Electronic Signature (Type Full Name)
                </label>
                <input
                  type="text"
                  required
                  value={signatureName}
                  onChange={(e) => setSignatureName(e.target.value)}
                  className="w-full sm:w-72 text-xs p-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono"
                />
              </div>
            </div>

            <Button type="submit" loading={submittingIntake}>
              Save Intake & Digital Consent
            </Button>
          </form>
        )}

        {/* TAB 3: SHARED NOTES (ROLE-RESTRICTED GUARANTEE) */}
        {activeTab === 'notes' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Shared Clinical Reflections & Action Plans</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                These notes and exercises were published directly by {therapist?.name} for your personal review.
              </p>
            </div>

            {sharedNotes.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <FileText className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs">No shared reflections published yet.</p>
                <p className="text-[11px] text-slate-400">Notes shared by your therapist after sessions will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {sharedNotes.map((note) => (
                  <div key={note._id} className="p-5 bg-teal-50/40 rounded-2xl border border-teal-100 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <h4 className="font-bold text-teal-900 text-sm">{note.title}</h4>
                      <span className="text-slate-400 text-[11px]">{new Date(note.session_date).toLocaleDateString()}</span>
                    </div>
                    <div
                      className="text-xs text-slate-700 prose prose-sm max-w-none leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: note.content }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: LIVE CHAT */}
        {activeTab === 'chat' && (
          <ChatWindow
            roomId={roomId}
            currentRole="client"
            currentUserName={client.name}
          />
        )}
      </div>
    </div>
  );
}
