import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import NoteEditor from '../../components/notes/NoteEditor';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { FileText, Lock, Share2, Plus, Sparkles, Filter, Calendar } from 'lucide-react';

export default function Notes() {
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      fetchNotesForClient(selectedClientId);
    }
  }, [selectedClientId, filterType]);

  const fetchClients = async () => {
    try {
      const res = await axiosInstance.get('/clients');
      if (res.data.success && res.data.clients.length > 0) {
        setClients(res.data.clients);
        setSelectedClientId(res.data.clients[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNotesForClient = async (cId) => {
    try {
      setLoading(true);
      const params = {};
      if (filterType !== 'all') params.type = filterType;

      const res = await axiosInstance.get(`/notes/client/${cId}`, { params });
      if (res.data.success) {
        setNotes(res.data.notes || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenNewNote = () => {
    setEditingNote(null);
    setIsEditorOpen(true);
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
    setIsEditorOpen(true);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center">
            <FileText className="w-6 h-6 text-teal-700 mr-2.5" />
            Clinical Documentation Hub
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Maintain HIPAA-grade private clinical notes and securely publish homework/reflections to clients.
          </p>
        </div>

        <Button size="sm" onClick={handleOpenNewNote} disabled={!selectedClientId}>
          <Plus className="w-4 h-4 mr-1.5" />
          Write Clinical Note
        </Button>
      </div>

      {/* Select Client & Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex-shrink-0">
            Select Client:
          </label>
          <select
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            className="text-xs py-2 px-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-teal-500 font-semibold"
          >
            {clients.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.email})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="text-slate-400">Visibility:</span>
          {['all', 'private', 'shared'].map((v) => (
            <button
              key={v}
              onClick={() => setFilterType(v)}
              className={`px-3 py-1.5 rounded-xl font-semibold capitalize transition-all ${
                filterType === v
                  ? 'bg-teal-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Notes List */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-500">Loading documentation...</div>
      ) : notes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">No clinical notes recorded for this client.</p>
          <p className="text-xs text-slate-400">
            Click "Write Clinical Note" to author freeform, SOAP, or DAP documentation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => {
            const isPrivate = note.type === 'private';

            return (
              <div
                key={note._id}
                onClick={() => handleEditNote(note)}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow cursor-pointer space-y-3"
              >
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center space-x-2.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                        isPrivate
                          ? 'bg-slate-100 text-slate-700 border border-slate-200'
                          : 'bg-teal-50 text-teal-800 border border-teal-200'
                      }`}
                    >
                      {isPrivate ? <Lock className="w-3.5 h-3.5 mr-1" /> : <Share2 className="w-3.5 h-3.5 mr-1" />}
                      {isPrivate ? 'Private Note (Hidden from client)' : 'Shared with Client'}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                      {note.format} template
                    </span>
                  </div>

                  <div className="text-xs text-slate-400 flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1" />
                    <span>{new Date(note.session_date).toLocaleDateString()}</span>
                  </div>
                </div>

                <h3 className="font-bold text-slate-900 text-base">{note.title}</h3>

                {/* Display content or structured template summary */}
                {note.format === 'freeform' ? (
                  <div
                    className="text-xs text-slate-600 prose prose-sm max-w-none line-clamp-3"
                    dangerouslySetInnerHTML={{ __html: note.content || '<em>No text</em>' }}
                  />
                ) : note.format === 'soap' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    <div>
                      <strong className="text-teal-900 font-bold block mb-0.5">S (Subjective):</strong>
                      <p className="text-slate-600 line-clamp-2">{note.soap_data?.subjective || '—'}</p>
                    </div>
                    <div>
                      <strong className="text-teal-900 font-bold block mb-0.5">O (Objective):</strong>
                      <p className="text-slate-600 line-clamp-2">{note.soap_data?.objective || '—'}</p>
                    </div>
                    <div>
                      <strong className="text-teal-900 font-bold block mb-0.5">A (Assessment):</strong>
                      <p className="text-slate-600 line-clamp-2">{note.soap_data?.assessment || '—'}</p>
                    </div>
                    <div>
                      <strong className="text-teal-900 font-bold block mb-0.5">P (Plan):</strong>
                      <p className="text-slate-600 line-clamp-2">{note.soap_data?.plan || '—'}</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    <div>
                      <strong className="text-teal-900 font-bold block mb-0.5">D (Description):</strong>
                      <p className="text-slate-600 line-clamp-2">{note.dap_data?.description || '—'}</p>
                    </div>
                    <div>
                      <strong className="text-teal-900 font-bold block mb-0.5">A (Assessment):</strong>
                      <p className="text-slate-600 line-clamp-2">{note.dap_data?.assessment || '—'}</p>
                    </div>
                    <div>
                      <strong className="text-teal-900 font-bold block mb-0.5">P (Plan):</strong>
                      <p className="text-slate-600 line-clamp-2">{note.dap_data?.plan || '—'}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Editor Modal */}
      <Modal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        title={editingNote ? 'Edit Clinical Documentation' : 'New Clinical Note'}
        maxWidth="max-w-3xl"
      >
        <NoteEditor
          clientId={selectedClientId}
          initialNote={editingNote}
          onSaveSuccess={() => {
            setIsEditorOpen(false);
            fetchNotesForClient(selectedClientId);
          }}
          onCancel={() => setIsEditorOpen(false)}
        />
      </Modal>
    </div>
  );
}
