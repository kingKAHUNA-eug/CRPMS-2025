import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

const initialForm = {
  ServiceRecord: '',
  AmountPaid: '',
  PaymentDate: '',
};

const PaymentsPage = () => {
  const { user } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [payments, setPayments] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [previewPayNumber, setPreviewPayNumber] = useState('');

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchAll = useCallback(async () => {
    try {
      const [payRes, recRes] = await Promise.all([
        api.get('/payments'),
        api.get('/servicerecords'),
      ]);
      setPayments(payRes.data);
      setRecords(recRes.data);

      const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const seq = String(payRes.data.length + 1).padStart(4, '0');
      setPreviewPayNumber(`PAY-${today}-${seq}`);
    } catch {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Auto-fill amount when service record is selected
  const handleRecordChange = (e) => {
    const recordId = e.target.value;
    const selected = records.find((r) => r._id === recordId);
    setForm({
      ...form,
      ServiceRecord: recordId,
      AmountPaid: selected?.Service?.ServicePrice?.toString() || '',
    });
  };

  const validate = () => {
    const errs = {};
    if (!form.ServiceRecord) errs.ServiceRecord = 'Service record is required';
    if (!form.AmountPaid) errs.AmountPaid = 'Amount paid is required';
    else if (isNaN(form.AmountPaid) || Number(form.AmountPaid) <= 0)
      errs.AmountPaid = 'Enter a valid amount';
    if (!form.PaymentDate) errs.PaymentDate = 'Payment date is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);
    try {
      await api.post('/payments', {
        ServiceRecord: form.ServiceRecord,
        AmountPaid: Number(form.AmountPaid),
        PaymentDate: form.PaymentDate,
      });
      showToast('Payment recorded successfully');
      setForm(initialForm);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to record payment', 'error');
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
        <h1 className="text-2xl font-bold text-slate-800">Payments</h1>
        <p className="text-slate-500 mt-1">Record payments and view payment history</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">Record New Payment</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Payment Number (read-only) */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Payment Number</label>
              <input
                type="text"
                value={previewPayNumber}
                readOnly
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            {/* Service Record dropdown */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Service Record</label>
              <select
                value={form.ServiceRecord}
                onChange={handleRecordChange}
                className={inputClass('ServiceRecord')}
              >
                <option value="">-- Select Record --</option>
                {records.map((rec) => (
                  <option key={rec._id} value={rec._id}>{rec.RecordNumber}</option>
                ))}
              </select>
              {errors.ServiceRecord && <p className="mt-1 text-xs text-red-600">{errors.ServiceRecord}</p>}
            </div>

            {/* Amount Paid */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Amount Paid (RWF)</label>
              <input
                type="number"
                value={form.AmountPaid}
                onChange={(e) => setForm({ ...form, AmountPaid: e.target.value })}
                className={inputClass('AmountPaid')}
                placeholder="Auto-filled from service"
                min="0"
              />
              {errors.AmountPaid && <p className="mt-1 text-xs text-red-600">{errors.AmountPaid}</p>}
            </div>

            {/* Payment Date */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Payment Date</label>
              <input
                type="date"
                value={form.PaymentDate}
                onChange={(e) => setForm({ ...form, PaymentDate: e.target.value })}
                className={inputClass('PaymentDate')}
              />
              {errors.PaymentDate && <p className="mt-1 text-xs text-red-600">{errors.PaymentDate}</p>}
            </div>

            {/* Received By (auto-filled) */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Received By</label>
              <input
                type="text"
                value={user?.Username || ''}
                readOnly
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="mt-5">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-60 flex items-center gap-2"
            >
              {submitting ? <><Spinner size="sm" /> Recording...</> : '+ Record Payment'}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">
          Payment History
          <span className="ml-2 text-sm font-normal text-slate-400">({payments.length})</span>
        </h2>

        {loading ? (
          <div className="flex justify-center py-10"><Spinner /></div>
        ) : payments.length === 0 ? (
          <p className="text-slate-400 text-center py-10">No payments recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-left">
                  <th className="px-4 py-3 font-semibold rounded-tl-lg">#</th>
                  <th className="px-4 py-3 font-semibold">Payment Number</th>
                  <th className="px-4 py-3 font-semibold">Record Number</th>
                  <th className="px-4 py-3 font-semibold">Car Plate</th>
                  <th className="px-4 py-3 font-semibold">Service</th>
                  <th className="px-4 py-3 font-semibold">Amount (RWF)</th>
                  <th className="px-4 py-3 font-semibold">Payment Date</th>
                  <th className="px-4 py-3 font-semibold rounded-tr-lg">Received By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((pay, idx) => (
                  <tr key={pay._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-mono text-blue-700 text-xs">{pay.PaymentNumber}</td>
                    <td className="px-4 py-3 font-mono text-xs">{pay.ServiceRecord?.RecordNumber || '—'}</td>
                    <td className="px-4 py-3 font-medium">{pay.ServiceRecord?.Car?.PlateNumber || '—'}</td>
                    <td className="px-4 py-3">{pay.ServiceRecord?.Service?.ServiceName || '—'}</td>
                    <td className="px-4 py-3 font-semibold text-green-700">
                      RWF {pay.AmountPaid.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      {pay.PaymentDate ? new Date(pay.PaymentDate).toLocaleDateString('en-GB') : '—'}
                    </td>
                    <td className="px-4 py-3">{pay.ReceivedBy}</td>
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

export default PaymentsPage;
