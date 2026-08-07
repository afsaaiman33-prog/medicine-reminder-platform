import { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdherence = async () => {
      const token = localStorage.getItem('token');
      try {
        const response = await axios.get('http://127.0.0.1:5000/adherence', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setData(response.data);
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };
    fetchAdherence();
  }, []);

  if (loading) return <div className="text-center py-10">⏳ Loading...</div>;
  if (!data) return <div className="text-center py-10">No data available</div>;

  const pieData = [
    { name: 'Taken', value: data.taken },
    { name: 'Missed', value: data.missed }
  ];

  const COLORS = ['#22c55e', '#ef4444'];

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">📊 Adherence Report</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <p className="text-sm text-gray-500">Total Doses</p>
          <p className="text-3xl font-bold">{data.total_doses}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <p className="text-sm text-gray-500">Taken</p>
          <p className="text-3xl font-bold text-green-600">{data.taken}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <p className="text-sm text-gray-500">Missed</p>
          <p className="text-3xl font-bold text-red-600">{data.missed}</p>
        </div>
      </div>

      {/* Adherence Percentage */}
      <div className="bg-white rounded-xl shadow p-6 text-center mb-6">
        <p className="text-sm text-gray-500">Adherence Percentage</p>
        <p className="text-5xl font-bold text-blue-600">{data.adherence_percentage}%</p>
      </div>

      {/* Pie Chart */}
      <div className="bg-white rounded-xl shadow p-6 mb-6 flex justify-center">
        <PieChart width={300} height={300}>
          <Pie
            data={pieData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={80}
            label
          >
            {pieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </div>

      {/* Bar Chart */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Doses Breakdown</h2>
        <BarChart width={400} height={250} data={pieData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#8884d8" />
        </BarChart>
      </div>
    </div>
  );
}

export default Reports;