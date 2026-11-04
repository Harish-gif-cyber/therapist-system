import React from 'react';
import { User, Calendar, ShieldCheck, Tag, ArrowUpDown, ChevronRight } from 'lucide-react';

export default function ClientTable({ clients = [], onSelectClient, onSort, currentSort }) {
  if (clients.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
        <User className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <h4 className="font-semibold text-slate-800 text-sm">No clients found</h4>
        <p className="text-xs text-slate-500 mt-1">Add a new client or share your public link to intake clients.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4 cursor-pointer hover:text-slate-800" onClick={() => onSort?.('name')}>
                <div className="flex items-center space-x-1">
                  <span>Client Name</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3.5 px-4">Contact</th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-slate-800" onClick={() => onSort?.('status')}>
                <div className="flex items-center space-x-1">
                  <span>Status</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3.5 px-4">Tags</th>
              <th className="py-3.5 px-4">Intake & Consent</th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-slate-800" onClick={() => onSort?.('last_session')}>
                <div className="flex items-center space-x-1">
                  <span>Last Session</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {clients.map((client) => {
              const hasConsent = Boolean(client.consent?.agreed);
              const hasIntake = Boolean(client.intake?.presenting_concern);

              return (
                <tr
                  key={client._id}
                  onClick={() => onSelectClient(client)}
                  className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm">{client.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    <div>{client.email}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{client.phone || 'No phone'}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        client.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : client.status === 'prospective'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {client.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1">
                      {(client.tags || []).slice(0, 2).map((t, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium">
                          {t}
                        </span>
                      ))}
                      {(client.tags || []).length > 2 && (
                        <span className="text-[10px] text-slate-400">+{client.tags.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-1.5">
                      {hasConsent ? (
                        <span className="inline-flex items-center text-emerald-600 font-medium">
                          <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Consent Signed
                        </span>
                      ) : (
                        <span className="text-amber-600 font-medium">Pending Consent</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {client.last_session ? (
                      new Date(client.last_session).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    ) : (
                      <span className="text-slate-400">No sessions yet</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button className="text-teal-700 hover:text-teal-900 font-semibold inline-flex items-center">
                      <span>View</span>
                      <ChevronRight className="w-4 h-4 ml-0.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
