import React, { useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Button from '../common/Button';
import SoapTemplate from './SoapTemplate';
import UpgradeModal from '../common/UpgradeModal';
import useEntitlement from '../../hooks/useEntitlement';
import { Lock, Share2, Sparkles, AlertCircle, FileText } from 'lucide-react';

export default function NoteEditor({
  clientId,
  sessionId = null,
  initialNote = null,
  onSaveSuccess,
  onCancel,
}) {
  const { canAccess } = useEntitlement();
  const [title, setTitle] = useState(initialNote?.title || '');
  const [type, setType] = useState(initialNote?.type || 'private'); // 'private' or 'shared'
  const [format, setFormat] = useState(initialNote?.format || 'freeform'); // 'freeform', 'soap', 'dap'
  const [content, setContent] = useState(initialNote?.content || '');
  const [soapData, setSoapData] = useState(initialNote?.soap_data || {});
  const [dapData, setDapData] = useState(initialNote?.dap_data || {});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  const soapEntitlement = canAccess('soap_dap_templates');

  const handleFormatChange = (newFormat) => {
    if ((newFormat === 'soap' || newFormat === 'dap') && !soapEntitlement.allowed) {
      setUpgradeModalOpen(true);
      return;
    }
    setFormat(newFormat);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      const payload = {
        client_id: clientId,
        session_id: sessionId,
        title: title || `${format.toUpperCase()} Session Note`,
        type,
        format,
        content,
        soap_data: format === 'soap' ? soapData : undefined,
        dap_data: format === 'dap' ? dapData : undefined,
      };

      let res;
      if (initialNote?._id) {
        res = await axiosInstance.put(`/notes/${initialNote._id}`, payload);
      } else {
        res = await axiosInstance.post('/notes', payload);
      }

      if (res.data.success) {
        if (onSaveSuccess) onSaveSuccess(res.data.note);
      }
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.upgradeRequired) {
        setUpgradeModalOpen(true);
      } else {
        setError(err.response?.data?.message || 'Failed to save clinical note.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
        {error && (
          <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl flex items-center">
            <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Title Input */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Note Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Session 3 - Cognitive Restructuring & Coping Strategies"
            className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            required
          />
        </div>

        {/* Note Visibility: Private vs Shared (CRITICAL REQUIREMENT) */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Visibility & Client Access
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label
              className={`p-3 rounded-xl border cursor-pointer flex items-start space-x-3 transition-all ${
                type === 'private'
                  ? 'border-teal-600 bg-teal-50/50 ring-1 ring-teal-500'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="noteType"
                value="private"
                checked={type === 'private'}
                onChange={() => setType('private')}
                className="mt-1 text-teal-600 focus:ring-teal-500"
              />
              <div>
                <span className="font-bold text-xs text-slate-800 flex items-center">
                  <Lock className="w-3.5 h-3.5 mr-1 text-teal-700" />
                  Private Clinician Note
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  Strictly hidden from client portal. Visible only to you in your dashboard.
                </p>
              </div>
            </label>

            <label
              className={`p-3 rounded-xl border cursor-pointer flex items-start space-x-3 transition-all ${
                type === 'shared'
                  ? 'border-teal-600 bg-teal-50/50 ring-1 ring-teal-500'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="noteType"
                value="shared"
                checked={type === 'shared'}
                onChange={() => setType('shared')}
                className="mt-1 text-teal-600 focus:ring-teal-500"
              />
              <div>
                <span className="font-bold text-xs text-slate-800 flex items-center">
                  <Share2 className="w-3.5 h-3.5 mr-1 text-teal-700" />
                  Shared with Client
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  Published to the client's private portal as homework, exercises, or reflections.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Note Template Format Selector */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Template Format
            </label>
            {!soapEntitlement.allowed && (
              <span className="text-[11px] text-amber-700 flex items-center bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                <Sparkles className="w-3 h-3 mr-1" />
                SOAP/DAP locked in Starter plan
              </span>
            )}
          </div>
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => handleFormatChange('freeform')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border ${
                format === 'freeform'
                  ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
            >
              Freeform Clinical Notes
            </button>
            <button
              type="button"
              onClick={() => handleFormatChange('soap')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border flex items-center ${
                format === 'soap'
                  ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
            >
              <span>SOAP Template</span>
              {!soapEntitlement.allowed && <Lock className="w-3 h-3 ml-1.5 opacity-60" />}
            </button>
            <button
              type="button"
              onClick={() => handleFormatChange('dap')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border flex items-center ${
                format === 'dap'
                  ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
            >
              <span>DAP Template</span>
              {!soapEntitlement.allowed && <Lock className="w-3 h-3 ml-1.5 opacity-60" />}
            </button>
          </div>
        </div>

        {/* Content Body Based on Format */}
        {format === 'freeform' ? (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Clinical Observations & Notes
            </label>
            <textarea
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write detailed notes, homework assigned, behavioral goals..."
              className="w-full text-xs p-3.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none font-mono"
            />
          </div>
        ) : (
          <SoapTemplate
            format={format}
            data={format === 'soap' ? soapData : dapData}
            onChange={(newData) => {
              if (format === 'soap') setSoapData(newData);
              else setDapData(newData);
            }}
          />
        )}

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
          {onCancel && (
            <Button variant="outline" type="button" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={loading}>
            Save {type === 'shared' ? 'and Publish' : 'Private Note'}
          </Button>
        </div>
      </form>

      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        featureName="SOAP & DAP Clinical Templates"
        reason="Structured clinical documentation (SOAP / DAP) is exclusive to Professional and Practice tiers."
      />
    </>
  );
}
