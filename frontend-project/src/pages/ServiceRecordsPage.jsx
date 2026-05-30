import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';

const initialForm = { ServiceDate: '', Car: '', Service: '' };

const ServiceRecordsPage = () => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [records, setRecords] = useState([]);
  const [cars, setCars] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [editRecord, setEditRecord] = useState(null);
  const [editForm, setEditForm] = useState(initialForm);
  const [editErrors, setEditErrors] = useState({});
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewRecordNumber, setPreviewRecordNumber] = useState('');

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchAll = useCallback(async () => {
    try {
      const [recRes, carRes, svcRes] = await Promise.all([
        api.get('/servicerecords'),
        api.get('/cars'),
        api.get('/services'),
      ]);
      setRecords(recRes.data);
      setCars(carRes.data);
      setServices(svcRes.data);

      // Generate preview record number
      const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const seq = String(recRes.data.length + 1).padStart(4, '0');
      setPreviewRecordNumber(`REC-${today}-${seq}`);
    } catch {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const validate = (f) => {
    const errs = {};
    if (!f.ServiceDate) errs.ServiceDate = 'Service date is required';
    if (!f.Car) errs.Car = 'Car is required';
    if (!f.Service) errs.Service = 'Service is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);
    try {
      await api.post('/servicerecords', form);
      showToast('Service record created successfully');
      setForm(initialForm);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create record', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (record) => {
    setEditRecord(record);
    setEditForm({
      ServiceDate: record.ServiceDate?.slice(0, 10) || '',
      Car: record.Car?._id || '',
      Service: record.Service?._id || '',
    });
    setEditErrors({});
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(editForm);
    if (Object.keys(errs).length > 0) { setEditErrors(errs); return; }
    setEditErrors({});
    setEditSubmitting(true);
    try {
      await api.put(`/servicerecords/${editRecord._id}`, editForm);
      showToast('Service record updated successfully');
      setEditRecord(null);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update record', 'error');
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/servicerecords/${deleteTarget}`);
      showToast('Service record deleted successfully');
      setDeleteTarget(null);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete record', 'error');
      setDeleteTarget(null);
    }
  };

  const inputClass = (field, errs) =>
    `w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
      errs[field] ? 'border-red-400 bg-red-50' : 'border-slate-300'
    }`;

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {deleteTarget && (
        <ConfirmDialog
          message="Are you sure you want to delete this service record? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Service Records</h1>
        <p className="text-slate-500 mt-1">Create, view, edit and delete service records</p>
      </div>

      {/* Create Form */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">New Service Record</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Record Number (read-only) */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Record Number</label>
              <input
                type="text"
                value={previewRecordNumber}
                readOnly
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            {/* Service Date */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Service Date</label>
              <input
                type="date"
                value={form.ServiceDate}
                onChange={(e) => setForm({ ...form, ServiceDate: e.target.value })}
                className={inputClass('ServiceDate', errors)}
              />
              {errors.ServiceDate && <p className="mt-1 text-xs text-red-600">{errors.ServiceDate}</p>}
            </div>

            {/* Car dropdown */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Car (Plate Number)</label>
              <select
                value={form.Car}
                onChange={(e) => setForm({ ...form, Car: e.target.value })}
                className={inputClass('Car', errors)}
              >
                <option value="">-- Select Car --</option>
                {cars.map((car) => (
                  <option key={car._id} value={car._id}>{car.PlateNumber}</option>
                ))}
              </select>
              {errors.Car && <p className="mt-1 text-xs text-red-600">{errors.Car}</p>}
            </div>

            {/* Service dropdown */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Service</label>
              <select
                value={form.Service}
                onChange={(e) => setForm({ ...form, Service: e.target.value })}
                className={inputClass('Service', errors)}
              >
                <option value="">-- Select Service --</option>
                {services.map((svc) => (
                  <option key={svc._id} value={svc._id}>
                    {svc.ServiceName} — RWF {svc.ServicePrice.toLocaleString()}
                  </option>
                ))}
              </select>
              {errors.Service && <p className="mt-1 text-xs text-red-600">{errors.Service}</p>}
            </div>
          </div>

          <div className="mt-5">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-60 flex items-center gap-2"
            >
              {submitting ? <><Spinner size="sm" /> Creating...</> : '+ Create Record'}
            </button>
          </div>
        </form>
      </div>

      {/* Edit Modal */}
      {editRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">
                Edit Record — {editRecord.RecordNumber}
              </h3>
              <button
                onClick={() => setEditRecord(null)}
                className="text-slate-400 hover:text-slate-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleEditSubmit} noValidate>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Service Date</label>
                  <input
                    type="date"
                    value={editForm.ServiceDate}
                    onChange={(e) => setEditForm({ ...editForm, ServiceDate: e.target.value })}
                    className={inputClass('ServiceDate', editErrors)}
                  />
                  {editErrors.ServiceDate && <p className="mt-1 text-xs text-red-600">{editErrors.ServiceDate}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Car (Plate Number)</label>
                  <select
                    value={editForm.Car}
                    onChange={(e) => setEditForm({ ...editForm, Car: e.target.value })}
                    className={inputClass('Car', editErrors)}
                  >
                    <option value="">-- Select Car --</option>
                    {cars.map((car) => (
                      <option key={car._id} value={car._id}>{car.PlateNumber}</option>
                    ))}
                  </select>
                  {editErrors.Car && <p className="mt-1 text-xs text-red-600">{editErrors.Car}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Service</label>
                  <select
                    value={editForm.Service}
                    onChange={(e) => setEditForm({ ...editForm, Service: e.target.value })}
                    className={inputClass('Service', editErrors)}
                  >
                    <option value="">-- Select Service --</option>
                    {services.map((svc) => (
                      <option key={svc._id} value={svc._id}>
                        {svc.ServiceName} — RWF {svc.ServicePrice.toLocaleString()}
                      </option>
                    ))}
                  </select>
                  {editErrors.Service && <p className="mt-1 text-xs text-red-600">{editErrors.Service}</p>}
                </div>
              </div>

              <div className="flex gap-3 mt-6 justify-end">
                <button
                  type="button"
                  onClick={() => setEditRecord(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-60 flex items-center gap-2"
                >
                  {editSubmitting ? <><Spinner size="sm" /> Saving...</> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">
          All Service Records
          <span className="ml-2 text-sm font-normal text-slate-400">({records.length})</span>
        </h2>

        {loading ? (
          <div className="flex justify-center py-10"><Spinner /></div>
        ) : records.length === 0 ? (
          <p className="text-slate-400 text-center py-10">No service records found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-left">
                  <th className="px-4 py-3 font-semibold rounded-tl-lg">#</th>
                  <th className="px-4 py-3 font-semibold">Record Number</th>
                  <th className="px-4 py-3 font-semibold">Service Date</th>
                  <th className="px-4 py-3 font-semibold">Plate Number</th>
                  <th className="px-4 py-3 font-semibold">Service Name</th>
                  <th className="px-4 py-3 font-semibold">Price (RWF)</th>
                  <th className="px-4 py-3 font-semibold rounded-tr-lg text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec, idx) => (
                  <tr key={rec._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-mono text-blue-700 text-xs">{rec.RecordNumber}</td>
                    <td className="px-4 py-3">
                      {rec.ServiceDate ? new Date(rec.ServiceDate).toLocaleDateString('en-GB') : '—'}
                    </td>
                    <td className="px-4 py-3 font-medium">{rec.Car?.PlateNumber || '—'}</td>
                    <td className="px-4 py-3">{rec.Service?.ServiceName || '—'}</td>
                    <td className="px-4 py-3 text-green-700 font-semibold">
                      {rec.Service?.ServicePrice ? `RWF ${rec.Service.ServicePrice.toLocaleString()}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEdit(rec)}
                          className="px-3 py-1.5 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg text-xs font-medium transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteTarget(rec._id)}
                          className="px-3 py-1.5 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg text-xs font-medium transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceRecordsPage;
