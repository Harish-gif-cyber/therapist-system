import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import ClientTable from '../../components/crm/ClientTable';
import ClientCard from '../../components/crm/ClientCard';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import UpgradeModal from '../../components/common/UpgradeModal';
import NoteEditor from '../../components/notes/NoteEditor';
import useEntitlement from '../../hooks/useEntitlement';
import { Users, Plus, Search, Filter, Sparkles, AlertCircle } from 'lucide-react';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [selectedClientData, setSelectedClientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddClientOpen, setIsAddClientOpen] = useState(false);
  const [isWriteNoteOpen, setIsWriteNoteOpen] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [addError, setAddError] = useState(null);
  const [addLoading, setAddLoading] = useState(false);

  const { canAccess, refreshMe } = useEntitlement();

  useEffect(() => {
    fetchClients();
  }, [search, statusFilter]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/clients', {
        params: {
          search: search || undefined,
          status: statusFilter,
        },
      });
      if (res.data.success) {
        setClients(res.data.clients || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectClient = async (client) => {
    try {
      const res = await axiosInstance.get(`/clients/${client._id}`);
      if (res.data.success) {
        setSelectedClientData(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenAddClient = () => {
    // Check entitlement before opening form
    const access = canAccess('create_client');
    if (!access.allowed) {
      setUpgradeReason(access.reason);
      setIsUpgradeOpen(true);
      return;
    }
    setAddError(null);
    setIsAddClientOpen(true);
  };

  const handleAddClientSubmit = async (e) => {
    e.preventDefault();
    try {
      setAddLoading(true);
      setAddError(null);
      const res = await axiosInstance.post('/clients', {
        name: newClientName,
        email: newClientEmail,
        phone: newClientPhone,
      });

      if (res.data.success) {
        setIsAddClientOpen(false);
        setNewClientName('');
        setNewClientEmail('');
        setNewClientPhone('');
        fetchClients();
      }
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.upgradeRequired) {
        setIsAddClientOpen(false);
        setUpgradeReason(err.response?.data?.message);
        setIsUpgradeOpen(true);
      } else {
        setAddError(err.response?.data?.message || 'Failed to create client.');
      }
    } finally {
      setAddLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center">
            <Users className="w-6 h-6 text-teal-700 mr-2.5" />
            Client Directory & CRM
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your patient roster, clinical intakes, digital consent, and history.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {selectedClientData && (
            <Button variant="outline" size="sm" onClick={() => setSelectedClientData(null)}>
              Back to Table
            </Button>
          )}
          <Button size="sm" onClick={handleOpenAddClient}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add Client
          </Button>
        </div>
      </div>

      {/* Selected Client View vs Table View */}
      {selectedClientData ? (
        <ClientCard
          clientData={selectedClientData}
          onAddNote={() => setIsWriteNoteOpen(true)}
        />
      ) : (
        <>
          {/* Filter / Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, phone..."
                className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <span className="text-xs text-slate-400 flex items-center">
                <Filter className="w-3.5 h-3.5 mr-1" /> Status:
              </span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs py-2 px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
              >
                <option value="all">All Clients</option>
                <option value="active">Active Care</option>
                <option value="prospective">Prospective</option>
                <option value="inactive">Inactive / Completed</option>
              </select>
            </div>
          </div>

          <ClientTable clients={clients} onSelectClient={handleSelectClient} />
        </>
      )}

      {/* Add Client Modal */}
      <Modal isOpen={isAddClientOpen} onClose={() => setIsAddClientOpen(false)} title="Register New Client">
        <form onSubmit={handleAddClientSubmit} className="space-y-4">
          {addError && (
            <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl flex items-center">
              <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
              <span>{addError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={newClientName}
              onChange={(e) => setNewClientName(e.target.value)}
              placeholder="e.g. Meera Nair"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={newClientEmail}
              onChange={(e) => setNewClientEmail(e.target.value)}
              placeholder="meera@example.com"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={newClientPhone}
              onChange={(e) => setNewClientPhone(e.target.value)}
              placeholder="+91 98765 00000"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3">
            <Button variant="outline" type="button" onClick={() => setIsAddClientOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={addLoading}>
              Save Client
            </Button>
          </div>
        </form>
      </Modal>

      {/* Write Note Modal */}
      {selectedClientData && (
        <Modal
          isOpen={isWriteNoteOpen}
          onClose={() => setIsWriteNoteOpen(false)}
          title={`Clinical Note — ${selectedClientData.client.name}`}
          maxWidth="max-w-3xl"
        >
          <NoteEditor
            clientId={selectedClientData.client._id}
            onSaveSuccess={() => {
              setIsWriteNoteOpen(false);
              handleSelectClient(selectedClientData.client);
            }}
            onCancel={() => setIsWriteNoteOpen(false)}
          />
        </Modal>
      )}

      {/* Tier Upgrade Modal */}
      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        featureName="Active Client Limit"
        reason={upgradeReason}
      />
    </div>
  );
}
