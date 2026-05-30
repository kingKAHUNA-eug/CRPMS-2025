import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

const initialForm = { ServiceCode: '', ServiceName: '', ServicePrice: '' };

const ServicesPage = () => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchServices = async () => {
    try {
      const res = await api.get('/services');
      setServices(res.data);
    } catch {
      showToast('Failed to load services', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchServices(); }, []);

  const validate = () => {
    const errs = {};
    if (!form.ServiceCode.trim()) errs.ServiceCode = 'Service code is required';
    if (!form.ServiceName.trim()) errs.ServiceName = 'Service name is required';
    if (!form.ServicePrice) errs.ServicePrice = 'Service price is required';
    else if (isNaN(form.ServicePrice) || Number(form.ServicePrice) < 0)
      errs.ServicePrice = 'Enter a valid price';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);
    try {
      await api.post('/services', { ...form, ServicePrice: Number(form.ServicePrice) });
      showToast('Service added successfully');
      setForm(initialForm);
      fetchServices();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add service', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
      errors[field] ? 'border-red-400 bg-red-50' : 'border-slate-300'
    }`;

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Service Management</h1>
        <p className="text-slate-500 mt-1">Add new services and view all available repair services</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">Add New Service</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Service Code</label>
              <input
                type="text"
                value={form.ServiceCode}
                onChange={(e) => setForm({ ...form, ServiceCode: e.target.value })}
                className={inputClass('ServiceCode')}
                placeholder="e.g. SVC007"
              />
              {errors.ServiceCode && <p className="mt-1 text-xs text-red-600">{errors.ServiceCode}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Service Name</label>
              <input
                type="text"
                value={form.ServiceName}
                onChange={(e) => setForm({ ...form, ServiceName: e.target.value })}
                className={inputClass('ServiceName')}
                placeholder="e.g. Brake Repair"
              />
              {errors.ServiceName && <p className="mt-1 text-xs text-red-600">{errors.ServiceName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Service Price (RWF)</label>
              <input
                type="number"
                value={form.ServicePrice}
                onChange={(e) => setForm({ ...form, ServicePrice: e.target.value })}
                className={inputClass('ServicePrice')}
                placeholder="e.g. 25000"
                min="0"
              />
              {errors.ServicePrice && <p className="mt-1 text-xs text-red-600">{errors.ServicePrice}</p>}
            </div>
          </div>

          <div className="mt-5">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-60 flex items-center gap-2"
            >
              {submitting ? <><Spinner size="sm" /> Adding...</> : '+ Add Service'}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">
          All Services
          <span className="ml-2 text-sm font-normal text-slate-400">({services.length})</span>
        </h2>

        {loading ? (
          <div className="flex justify-center py-10"><Spinner /></div>
        ) : services.length === 0 ? (
          <p className="text-slate-400 text-center py-10">No services found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-left">
                  <th className="px-4 py-3 font-semibold rounded-tl-lg">#</th>
                  <th className="px-4 py-3 font-semibold">Service Code</th>
                  <th className="px-4 py-3 font-semibold">Service Name</th>
                  <th className="px-4 py-3 font-semibold rounded-tr-lg">Price (RWF)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((svc, idx) => (
                  <tr key={svc._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-mono text-blue-700">{svc.ServiceCode}</td>
                    <td className="px-4 py-3 font-medium">{svc.ServiceName}</td>
                    <td className="px-4 py-3 font-semibold text-green-700">
                      RWF {svc.ServicePrice.toLocaleString()}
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

export default ServicesPage;
