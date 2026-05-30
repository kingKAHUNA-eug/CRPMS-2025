import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

const initialForm = {
  PlateNumber: '',
  Type: '',
  Model: '',
  ManufacturingYear: '',
  DriverPhone: '',
  MechanicName: '',
};

const CarsPage = () => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchCars = async () => {
    try {
      const res = await api.get('/cars');
      setCars(res.data);
    } catch {
      showToast('Failed to load cars', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCars(); }, []);

  const validate = () => {
    const errs = {};
    if (!form.PlateNumber.trim()) errs.PlateNumber = 'Plate number is required';
    if (!form.Type.trim()) errs.Type = 'Car type is required';
    if (!form.Model.trim()) errs.Model = 'Car model is required';
    if (!form.ManufacturingYear) errs.ManufacturingYear = 'Manufacturing year is required';
    else if (form.ManufacturingYear < 1900 || form.ManufacturingYear > new Date().getFullYear() + 1)
      errs.ManufacturingYear = 'Enter a valid year';
    if (!form.DriverPhone.trim()) errs.DriverPhone = 'Driver phone is required';
    if (!form.MechanicName.trim()) errs.MechanicName = 'Mechanic name is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);
    try {
      await api.post('/cars', form);
      showToast('Car registered successfully');
      setForm(initialForm);
      fetchCars();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to register car', 'error');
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
        <h1 className="text-2xl font-bold text-slate-800">Car Management</h1>
        <p className="text-slate-500 mt-1">Register new cars and view all registered vehicles</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">Register New Car</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { field: 'PlateNumber', label: 'Plate Number', type: 'text', placeholder: 'e.g. RAB 123A' },
              { field: 'Type', label: 'Car Type', type: 'text', placeholder: 'e.g. Sedan, SUV' },
              { field: 'Model', label: 'Model', type: 'text', placeholder: 'e.g. Toyota Corolla' },
              { field: 'ManufacturingYear', label: 'Manufacturing Year', type: 'number', placeholder: 'e.g. 2018' },
              { field: 'DriverPhone', label: 'Driver Phone', type: 'text', placeholder: 'e.g. 0788123456' },
              { field: 'MechanicName', label: 'Mechanic Name', type: 'text', placeholder: 'Assigned mechanic' },
            ].map(({ field, label, type, placeholder }) => (
              <div key={field}>
                <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
                <input
                  type={type}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  className={inputClass(field)}
                  placeholder={placeholder}
                />
                {errors[field] && <p className="mt-1 text-xs text-red-600">{errors[field]}</p>}
              </div>
            ))}
          </div>

          <div className="mt-5">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-60 flex items-center gap-2"
            >
              {submitting ? <><Spinner size="sm" /> Registering...</> : '+ Register Car'}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">
          All Registered Cars
          <span className="ml-2 text-sm font-normal text-slate-400">({cars.length})</span>
        </h2>

        {loading ? (
          <div className="flex justify-center py-10"><Spinner /></div>
        ) : cars.length === 0 ? (
          <p className="text-slate-400 text-center py-10">No cars registered yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-left">
                  <th className="px-4 py-3 font-semibold rounded-tl-lg">#</th>
                  <th className="px-4 py-3 font-semibold">Plate Number</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Model</th>
                  <th className="px-4 py-3 font-semibold">Year</th>
                  <th className="px-4 py-3 font-semibold">Driver Phone</th>
                  <th className="px-4 py-3 font-semibold rounded-tr-lg">Mechanic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cars.map((car, idx) => (
                  <tr key={car._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-blue-700">{car.PlateNumber}</td>
                    <td className="px-4 py-3">{car.Type}</td>
                    <td className="px-4 py-3">{car.Model}</td>
                    <td className="px-4 py-3">{car.ManufacturingYear}</td>
                    <td className="px-4 py-3">{car.DriverPhone}</td>
                    <td className="px-4 py-3">{car.MechanicName}</td>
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

export default CarsPage;
