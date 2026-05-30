import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Spinner from '../components/Spinner';

const StatCard = ({ title, value, icon, color }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-center gap-4`}>
    <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{title}</p>
      <p className="text-2xl font-bold text-slate-800 mt-0.5">{value}</p>
    </div>
  </div>
);

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [carsRes, servicesRes, recordsRes, paymentsRes] = await Promise.all([
          api.get('/cars'),
          api.get('/services'),
          api.get('/servicerecords'),
          api.get('/payments'),
        ]);

        const totalPaid = paymentsRes.data.reduce((sum, p) => sum + p.AmountPaid, 0);

        setStats({
          cars: carsRes.data.length,
          services: servicesRes.data.length,
          records: recordsRes.data.length,
          payments: totalPaid,
        });
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome to SmartPark Car Repair Management System</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Total Cars Registered"
          value={stats?.cars ?? 0}
          icon="🚗"
          color="bg-blue-50"
        />
        <StatCard
          title="Total Services Available"
          value={stats?.services ?? 0}
          icon="🔧"
          color="bg-green-50"
        />
        <StatCard
          title="Total Service Records"
          value={stats?.records ?? 0}
          icon="📋"
          color="bg-purple-50"
        />
        <StatCard
          title="Total Payments Collected"
          value={`RWF ${(stats?.payments ?? 0).toLocaleString()}`}
          icon="💳"
          color="bg-orange-50"
        />
      </div>

  
    </div>
  );
};

export default DashboardPage;
