import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

const ReportsPage = () => {
  const [activeTab, setActiveTab] = useState('daily');
  const [toast, setToast] = useState(null);

  // Daily Report state
  const [reportDate, setReportDate] = useState('');
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  // Bill state
  const [payments, setPayments] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState('');
  const [billData, setBillData] = useState(null);
  const [billLoading, setBillLoading] = useState(false);
  const [paymentsLoading, setPaymentsLoading] = useState(true);

  const billRef = useRef(null);
  const reportRef = useRef(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await api.get('/payments');
        setPayments(res.data);
      } catch {
        showToast('Failed to load payments', 'error');
      } finally {
        setPaymentsLoading(false);
      }
    };
    fetchPayments();
  }, []);

  const handleDailyReport = async (e) => {
    e.preventDefault();
    if (!reportDate) { showToast('Please select a date', 'warning'); return; }
    setReportLoading(true);
    setReportData(null);
    try {
      const res = await api.get(`/payments/daily-report?date=${reportDate}`);
      setReportData(res.data);
      if (res.data.payments.length === 0) {
        showToast('No payments found for this date', 'info');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate report', 'error');
    } finally {
      setReportLoading(false);
    }
  };

  const handleBillFetch = async (e) => {
    e.preventDefault();
    if (!selectedPayment) { showToast('Please select a payment', 'warning'); return; }
    setBillLoading(true);
    setBillData(null);
    try {
      const res = await api.get(`/payments/bill/${selectedPayment}`);
      setBillData(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Bill not found', 'error');
    } finally {
      setBillLoading(false);
    }
  };

  const handlePrint = () => window.print();

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-6 no-print">
        <h1 className="text-2xl font-bold text-slate-800">Reports</h1>
        <p className="text-slate-500 mt-1">Generate daily reports and payment bills</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 no-print">
        <button
          onClick={() => setActiveTab('daily')}
          className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-colors ${
            activeTab === 'daily'
              ? 'bg-blue-700 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          📅 Daily Report
        </button>
        <button
          onClick={() => setActiveTab('bill')}
          className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-colors ${
            activeTab === 'bill'
              ? 'bg-blue-700 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          🧾 Bill / Invoice
        </button>
      </div>

      {/* ── DAILY REPORT TAB ── */}
      {activeTab === 'daily' && (
        <div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6 no-print">
            <h2 className="text-lg font-semibold text-slate-700 mb-4">Daily Payment Report</h2>
            <form onSubmit={handleDailyReport} className="flex flex-wrap gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Date</label>
                <input
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={reportLoading}
                className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-60 flex items-center gap-2"
              >
                {reportLoading ? <><Spinner size="sm" /> Generating...</> : 'Generate Report'}
              </button>
              {reportData && (
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors flex items-center gap-2"
                >
                  🖨️ Print Report
                </button>
              )}
            </form>
          </div>

          {reportData && (
            <div ref={reportRef} className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              {/* Print header */}
              <div className="print-only mb-6 text-center border-b pb-4">
                <h1 className="text-2xl font-bold">SmartPark Car Repair</h1>
                <p className="text-slate-600">Rubavu District, Western Province, Rwanda</p>
                <p className="text-slate-500 text-sm mt-1">Daily Payment Report</p>
              </div>

              <div className="flex items-center justify-between mb-4 no-print">
                <h2 className="text-lg font-semibold text-slate-700">
                  Report for: <span className="text-blue-700">{new Date(reportDate).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </h2>
              </div>

              <p className="text-sm text-slate-500 mb-4 print-only">
                Date: {new Date(reportDate).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>

              {reportData.payments.length === 0 ? (
                <p className="text-slate-400 text-center py-10">No payments recorded on this date.</p>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 text-left">
                          <th className="px-4 py-3 font-semibold">#</th>
                          <th className="px-4 py-3 font-semibold">Car Plate</th>
                          <th className="px-4 py-3 font-semibold">Service Name</th>
                          <th className="px-4 py-3 font-semibold">Amount Paid (RWF)</th>
                          <th className="px-4 py-3 font-semibold">Payment Date</th>
                          <th className="px-4 py-3 font-semibold">Received By</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {reportData.payments.map((pay, idx) => (
                          <tr key={pay._id}>
                            <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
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
                      <tfoot>
                        <tr className="bg-blue-50 font-bold">
                          <td colSpan={3} className="px-4 py-3 text-right text-slate-700">Total Collected:</td>
                          <td className="px-4 py-3 text-green-700 text-base">
                            RWF {reportData.total.toLocaleString()}
                          </td>
                          <td colSpan={2}></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── BILL / INVOICE TAB ── */}
      {activeTab === 'bill' && (
        <div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6 no-print">
            <h2 className="text-lg font-semibold text-slate-700 mb-4">Generate Payment Bill</h2>
            <form onSubmit={handleBillFetch} className="flex flex-wrap gap-4 items-end">
              <div className="min-w-[260px]">
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Payment</label>
                {paymentsLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <select
                    value={selectedPayment}
                    onChange={(e) => setSelectedPayment(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Select Payment Number --</option>
                    {payments.map((p) => (
                      <option key={p._id} value={p.PaymentNumber}>{p.PaymentNumber}</option>
                    ))}
                  </select>
                )}
              </div>
              <button
                type="submit"
                disabled={billLoading}
                className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-60 flex items-center gap-2"
              >
                {billLoading ? <><Spinner size="sm" /> Loading...</> : 'Generate Bill'}
              </button>
              {billData && (
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors flex items-center gap-2"
                >
                  🖨️ Print / Download
                </button>
              )}
            </form>
          </div>

          {billData && (
            <div ref={billRef} className="bg-white rounded-xl shadow-sm border border-slate-100 p-8 max-w-2xl">
              {/* Bill Header */}
              <div className="text-center border-b-2 border-blue-700 pb-6 mb-6">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-700 rounded-xl mb-3">
                  <span className="text-white font-bold text-xl">SP</span>
                </div>
                <h1 className="text-2xl font-bold text-slate-800">SmartPark Car Repair</h1>
                <p className="text-slate-500 text-sm mt-1">Rubavu District, Western Province, Rwanda</p>
                <div className="mt-3 inline-block bg-blue-50 border border-blue-200 rounded-lg px-4 py-1">
                  <p className="text-blue-700 font-semibold text-sm">PAYMENT RECEIPT</p>
                </div>
              </div>

              {/* Bill Details */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Bill Number</p>
                  <p className="font-mono font-bold text-blue-700 mt-0.5">{billData.PaymentNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Date of Payment</p>
                  <p className="font-medium mt-0.5">
                    {billData.PaymentDate
                      ? new Date(billData.PaymentDate).toLocaleDateString('en-GB', {
                          year: 'numeric', month: 'long', day: 'numeric',
                        })
                      : '—'}
                  </p>
                </div>
              </div>

              {/* Car Info */}
              <div className="bg-slate-50 rounded-lg p-4 mb-4">
                <p className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-2">Vehicle Information</p>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500 text-xs">Plate Number</p>
                    <p className="font-semibold">{billData.ServiceRecord?.Car?.PlateNumber || '—'}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">Model</p>
                    <p className="font-semibold">{billData.ServiceRecord?.Car?.Model || '—'}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">Type</p>
                    <p className="font-semibold">{billData.ServiceRecord?.Car?.Type || '—'}</p>
                  </div>
                </div>
              </div>

              {/* Service Info */}
              <div className="bg-slate-50 rounded-lg p-4 mb-6">
                <p className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-2">Service Details</p>
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="text-slate-500 text-xs">Service Name</p>
                    <p className="font-semibold">{billData.ServiceRecord?.Service?.ServiceName || '—'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-500 text-xs">Service Price</p>
                    <p className="font-semibold">
                      RWF {billData.ServiceRecord?.Service?.ServicePrice?.toLocaleString() || '—'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Amount */}
              <div className="border-t-2 border-slate-200 pt-4 mb-6">
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold text-slate-700">Total Amount Paid</p>
                  <p className="text-2xl font-bold text-green-700">
                    RWF {billData.AmountPaid.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Received By */}
              <div className="border-t border-slate-100 pt-4 text-sm text-slate-600">
                <p>
                  <span className="font-medium">Received By:</span> {billData.ReceivedBy}
                </p>
                <p className="text-xs text-slate-400 mt-3 text-center">
                  Thank you for choosing SmartPark Car Repair — Rubavu District, Rwanda
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
