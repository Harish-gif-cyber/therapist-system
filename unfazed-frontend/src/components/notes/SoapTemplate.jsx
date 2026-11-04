import React from 'react';

export default function SoapTemplate({ format = 'soap', data = {}, onChange }) {
  if (format === 'soap') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            S — Subjective (Client's Reported Distress, Symptoms & Affect)
          </label>
          <textarea
            rows={3}
            value={data.subjective || ''}
            onChange={(e) => onChange({ ...data, subjective: e.target.value })}
            placeholder="e.g. Client reports panic sensations during presentation, rated SUD 8/10, sleep interrupted..."
            className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            O — Objective (Clinician's Clinical Observations, Affect & Behavior)
          </label>
          <textarea
            rows={3}
            value={data.objective || ''}
            onChange={(e) => onChange({ ...data, objective: e.target.value })}
            placeholder="e.g. Alert, oriented x3. Speech rapid with psychomotor fidgeting. No perceptual disturbances..."
            className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            A — Assessment (Clinical Synthesis, Hypotheses & Diagnostic Impressions)
          </label>
          <textarea
            rows={3}
            value={data.assessment || ''}
            onChange={(e) => onChange({ ...data, assessment: e.target.value })}
            placeholder="e.g. Generalized Anxiety with situational panic triggers. High introspective insight..."
            className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            P — Plan (Interventions, Assigned Homework & Upcoming Clinical Targets)
          </label>
          <textarea
            rows={3}
            value={data.plan || ''}
            onChange={(e) => onChange({ ...data, plan: e.target.value })}
            placeholder="e.g. Continued diaphragmatic breathing exercises. Assigned thought record worksheet for next Tuesday..."
            className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>
      </div>
    );
  }

  // DAP Format
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
          D — Description (Session Content & Client State)
        </label>
        <textarea
          rows={3}
          value={data.description || ''}
          onChange={(e) => onChange({ ...data, description: e.target.value })}
          placeholder="e.g. Discussed cognitive triggers and reviewed homework completion..."
          className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
          A — Assessment (Progress Evaluation & Response to Interventions)
        </label>
        <textarea
          rows={3}
          value={data.assessment || ''}
          onChange={(e) => onChange({ ...data, assessment: e.target.value })}
          placeholder="e.g. Client demonstrated mastery of relaxation techniques during panic onset..."
          className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
          P — Plan (Treatment Schedule & Goals)
        </label>
        <textarea
          rows={3}
          value={data.plan || ''}
          onChange={(e) => onChange({ ...data, plan: e.target.value })}
          placeholder="e.g. Next session in 7 days to initiate exposure hierarchy..."
          className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
        />
      </div>
    </div>
  );
}
