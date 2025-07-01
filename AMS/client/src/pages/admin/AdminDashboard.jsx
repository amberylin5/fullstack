import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Users, ShoppingCart, Bike, Package, RefreshCw } from 'lucide-react';

const AdminDashboard = () => {
  const [data, setData] = useState({
    topCustomers: [],
    topBikeParts: [],
    topBikeModels: [],
    requiredParts: []
  });
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isLoading, setIsLoading] = useState(false);

  const generateTopCustomers = useCallback(() => {
    const customers = ['johndoe', 'janebrown', 'alex_smith', 'best.dealer', 'mr.cars', 'bike_expert', 'speed_racer'];
    return customers.sort(() => 0.5 - Math.random()).slice(0, 5).map((name, index) => ({
      name,
      orders: Math.floor(Math.random() * 50) + 20 - index * 2,
      value: Math.floor(Math.random() * 50) + 20 - index * 2
    }));
  }, []);

  const generateTopBikeParts = useCallback(() => {
    const parts = ['Headlight', 'Water Pump', 'Battery', 'Brake Pad', 'Chain', 'Tire'];
    return parts.sort(() => 0.5 - Math.random()).slice(0, 3).map((name, index) => ({
      name,
      enquiries: Math.floor(Math.random() * 40) + 25 - index * 3,
      value: Math.floor(Math.random() * 40) + 25 - index * 3
    }));
  }, []);

  const generateTopBikeModels = useCallback(() => {
    const models = ['Honda CBR', 'Yamaha R15', 'KTM Duke', 'Bajaj Pulsar', 'Royal Enfield', 'TVS Apache'];
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#d084d0'];
    return models.sort(() => 0.5 - Math.random()).slice(0, 3).map((name, index) => ({
      name,
      enquiries: Math.floor(Math.random() * 35) + 20 - index * 2,
      color: colors[index]
    }));
  }, []);

  const generateRequiredParts = useCallback(() => {
    const parts = ['Cylinder Head Cover', 'Cylinder Head', 'Cam Chain', 'Starting Clutch', 'A.C Generator Cover', 'Water Pump', 'Starter Motor', 'Crankcase', 'Piston', 'ABS Modulator', 'Brake Disc', 'Air Filter'];
    return parts.sort(() => 0.5 - Math.random()).slice(0, 10).map((name, index) => ({
      name,
      required: Math.floor(Math.random() * 30) + 15 - index,
      priority: index < 3 ? 'High' : index < 6 ? 'Medium' : 'Low'
    }));
  }, []);

  const updateData = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      setData({
        topCustomers: generateTopCustomers(),
        topBikeParts: generateTopBikeParts(),
        topBikeModels: generateTopBikeModels(),
        requiredParts: generateRequiredParts()
      });
      setLastUpdated(new Date());
      setIsLoading(false);
    }, 1000);
  }, [generateTopCustomers, generateTopBikeParts, generateTopBikeModels, generateRequiredParts]);

  useEffect(() => {
    updateData();
    const interval = setInterval(updateData, 30000);
    return () => clearInterval(interval);
  }, [updateData]);

  const StatCard = ({ title, icon: Icon, children }) => (
    <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        <Icon className="h-6 w-6 text-indigo-600" />
      </div>
      {children}
    </div>
  );

  const BarChart = ({ data, dataKey, nameKey, color = '#3b82f6' }) => {
    const maxValue = Math.max(...data.map(item => item[dataKey]));
    return (
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="flex items-center">
            <div className="w-24 text-sm font-medium text-gray-700 truncate">{item[nameKey]}</div>
            <div className="flex-1 mx-3">
              <div className="bg-gray-200 rounded-full h-6 relative">
                <div className="rounded-full h-6 flex items-center justify-end pr-2 text-xs font-bold text-white" style={{ width: `${(item[dataKey] / maxValue) * 100}%`, backgroundColor: color }}>{item[dataKey]}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const PieChart = ({ data }) => {
    const total = data.reduce((sum, item) => sum + item.enquiries, 0);
    let currentAngle = 0;

    return (
      <div className="flex flex-col items-center">
        <svg width="200" height="200" viewBox="0 0 100 100" className="mb-4">
          {data.map((item, index) => {
            const percentage = (item.enquiries / total) * 100;
            const angle = (percentage / 100) * 360;
            const x1 = 50 + 45 * Math.cos((Math.PI * currentAngle) / 180);
            const y1 = 50 + 45 * Math.sin((Math.PI * currentAngle) / 180);
            const endAngle = currentAngle + angle;
            const x2 = 50 + 45 * Math.cos((Math.PI * endAngle) / 180);
            const y2 = 50 + 45 * Math.sin((Math.PI * endAngle) / 180);
            const largeArc = angle > 180 ? 1 : 0;
            const d = `M50,50 L${x1},${y1} A45,45 0 ${largeArc} 1 ${x2},${y2} Z`;
            currentAngle += angle;
            return <path key={index} d={d} fill={item.color} />;
          })}
        </svg>
        <div className="space-y-1">
          {data.map((item, index) => (
            <div key={index} className="flex items-center text-sm">
              <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
              {item.name}: {item.enquiries} ({((item.enquiries / total) * 100).toFixed(1)}%)
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <button onClick={updateData} disabled={isLoading} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <StatCard title="Top 5 Customers" icon={Users}>
            <BarChart data={data.topCustomers} dataKey="orders" nameKey="name" />
          </StatCard>

          <StatCard title="Top 3 Bike Part Categories" icon={ShoppingCart}>
            <BarChart data={data.topBikeParts} dataKey="enquiries" nameKey="name" color="#10b981" />
          </StatCard>

          <StatCard title="Top 3 Bike Models Enquired" icon={Bike}>
            <PieChart data={data.topBikeModels} />
          </StatCard>

          <StatCard title="Top 10 Parts Required" icon={Package}>
            <ul className="divide-y divide-gray-200">
              {data.requiredParts.map((item, index) => (
                <li key={index} className="py-2 flex justify-between items-center">
                  <span>{index + 1}. {item.name}</span>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${item.priority === 'High' ? 'bg-red-100 text-red-700' : item.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{item.priority}</span>
                </li>
              ))}
            </ul>
          </StatCard>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
