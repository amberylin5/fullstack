// src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import axios from 'axios';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(BarElement, CategoryScale, LinearScale, ArcElement, Tooltip, Legend);

const AdminDashboard = () => {
  const [topCustomers, setTopCustomers] = useState([]);
  const [topCategories, setTopCategories] = useState([]);
  const [topModels, setTopModels] = useState([]);
  const [topParts, setTopParts] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          customersRes,
          categoriesRes,
          modelsRes,
          partsRes
        ] = await Promise.all([
          axios.get('/api/dashboard/top-customers'),
          axios.get('/api/dashboard/top-categories'),
          axios.get('/api/dashboard/top-models'),
          axios.get('/api/dashboard/top-parts'),
        ]);

        // Pre-clean: force all labels to strings
        setTopCustomers(
          customersRes.data.map(c => ({ ...c, name: String(c.name) }))
        );
        setTopCategories(
          categoriesRes.data.map(c => ({ ...c, category: String(c.category) }))
        );
        setTopModels(
          modelsRes.data.map(m => ({ ...m, model: String(m.model) }))
        );
        setTopParts(
          partsRes.data.map(p => ({ ...p, part_name: String(p.part_name) }))
        );
      } catch (err) {
        console.error('Dashboard data fetch error:', err);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Chart 1 */}
      {topCustomers.length > 0 && (
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Top 5 Customers</h2>

          {console.log('Customer Labels:', topCustomers.map(c => c.name))}
          {console.log('Customer Data:', topCustomers.map(c => c.totalOrders))}

          <Bar
            data={{
              labels: topCustomers.map(c => String(c.name)), // Force string
              datasets: [{
                label: 'Orders',
                data: topCustomers.map(c => c.totalOrders),
                backgroundColor: 'rgba(75, 192, 192, 0.6)'
              }]
            }}
          />
        </div>
      )}


      {/* Chart 2 */}
      {topCategories.length > 0 && (
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Top 3 Bike Part Categories</h2>
          <Bar
            data={{
              labels: topCategories.map(c => c.category),
              datasets: [{
                label: 'Enquiries',
                data: topCategories.map(c => c.enquiries),
                backgroundColor: 'rgba(153, 102, 255, 0.6)'
              }]
            }}
          />
        </div>
      )}

      {/* Chart 3 */}
      {topModels.length > 0 && (
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Top 3 Bike Models Enquired</h2>
          <Doughnut
            data={{
              labels: topModels.map(m => m.model),
              datasets: [{
                label: 'Enquiries',
                data: topModels.map(m => m.enquiries),
                backgroundColor: ['#36A2EB', '#FF6384', '#FFCE56']
              }]
            }}
          />
        </div>
      )}

      {/* Chart 4 */}
      {topParts.length > 0 && (
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Top 10 Parts Required</h2>
          <Bar
            data={{
              labels: topParts.map(p => p.part_name),
              datasets: [{
                label: 'Sales',
                data: topParts.map(p => p.totalSold),
                backgroundColor: 'rgba(255, 159, 64, 0.6)'
              }]
            }}
          />
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
