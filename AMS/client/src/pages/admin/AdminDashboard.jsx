import React, { useState, useEffect, useCallback } from 'react';
import apiService from '../../services/api';

const AdminDashboard = () => {
  const [data, setData] = useState({
    topCustomers: [],
    topCategories: [],
    topModels: [],
    topParts: [],
    isLoading: true,
    error: null
  });

  const updateData = useCallback(() => {
    setData(prev => ({ ...prev, isLoading: true, error: null }));

    const fetchWithFallback = async (endpoint, fallback = []) => {
      try {
        const res = await apiService.get(`/api/dashboard${endpoint}`);
        const json = await res.json();
        // Defensive: if not array, fallback
        return Array.isArray(json) ? json : fallback;
      } catch (error) {
        console.error(`Failed to fetch ${endpoint}:`, error);
        return fallback;
      }
    };

    Promise.all([
      fetchWithFallback('/top-customers', []),
      fetchWithFallback('/top-categories', []),
      fetchWithFallback('/top-models', []),
      fetchWithFallback('/top-parts', [])
    ])
      .then(([customers, categories, models, parts]) => {
        const pieColors = ['#4f46e5', '#f59e0b', '#8b5cf6'];

        setData({
          topCustomers: customers.map(customer => ({
            name: customer.name,
            orders: customer.totalOrders
          })),
          topCategories: categories.map((category, idx) => ({
            name: category?.firstname,
            enquiries: category?.enquiries,
            avgPriority: category?.avgPriority,
            newEnquiries: category?.newEnquiries,
            color: pieColors[idx % pieColors.length]
          })),
          topModels: models.map((model, idx) => ({
            name: model?.model,
            enquiries: model?.enquiries,
            activeEnquiries: model?.activeEnquiries,
            urgentEnquiries: model?.urgentEnquiries,
            color: pieColors[idx % pieColors.length]
          })),
          topParts: parts.map(part => ({
            name: part.partName,
            totalSold: part.totalSold
          })),
          isLoading: false,
          error: null
        });
      })
      .catch((err) => {
        console.error("Dashboard fetch error:", err);
        setData(prev => ({
          ...prev,
          isLoading: false,
          error: err.message
        }));
      });
  }, []);

  useEffect(() => {
    updateData();
    const interval = setInterval(updateData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [updateData]);

  const styles = {
    container: {
      padding: '40px',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f8f9fa',
      minHeight: '100vh'
    },
    title: {
      fontSize: '32px',
      fontWeight: 'bold',
      marginBottom: '30px'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '30px'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
    },
    cardTitle: {
      fontSize: '20px',
      fontWeight: '600',
      marginBottom: '20px'
    },
    barItem: {
      display: 'flex',
      alignItems: 'center',
      marginBottom: '10px'
    },
    barLabel: {
      width: '100px',
      fontSize: '14px'
    },
    bar: {
      height: '20px',
      backgroundColor: '#8b5cf6',
      color: 'white',
      padding: '0 8px',
      borderRadius: '4px',
      lineHeight: '20px',
      minWidth: '30px'
    },
    caption: {
      fontSize: '12px',
      textAlign: 'right',
      marginTop: '8px',
      color: '#666'
    },
    list: {
      paddingLeft: '20px',
      lineHeight: '1.8',
      fontSize: '14px'
    },
    listItem: {
      marginBottom: '8px'
    },
    twoColumn: {
      display: 'flex',
      justifyContent: 'space-between'
    },
    pieChartWrapper: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    },
    loading: {
      textAlign: 'center',
      padding: '20px'
    },
    error: {
      color: '#dc2626',
      padding: '20px',
      backgroundColor: '#fee2e2',
      borderRadius: '8px',
      margin: '20px 0'
    }
  };

  const DonutChart = ({ data }) => {
    if (!data?.length) return <p style={{ fontSize: '14px', color: '#888' }}>No data available.</p>;

    const total = data.reduce((sum, item) => sum + item.enquiries, 0);
    let currentAngle = 0;
    const radius = 80;
    const center = 100;
    const circumference = 2 * Math.PI * radius;

    return (
      <div style={styles.pieChartWrapper}>
        <svg width="200" height="200" viewBox="0 0 200 200">
          <circle cx={center} cy={center} r={radius} fill="none" stroke="#eee" strokeWidth="25" />
          {data.map((item, index) => {
            const value = item.enquiries;
            const percentage = value / total;
            const arcLength = circumference * percentage;
            const offset = circumference * (1 - currentAngle);
            const color = item.color || ['#4f46e5', '#f59e0b', '#8b5cf6'][index % 3];

            currentAngle += percentage;

            return (
              <circle
                key={index}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth="25"
                strokeDasharray={`${arcLength} ${circumference}`}
                strokeDashoffset={offset}
                style={{ transformOrigin: '100px 100px', transform: 'rotate(-90deg)' }}
              />
            );
          })}
        </svg>
        <div style={{ marginTop: '10px' }}>
          {data.map((item, index) => (
            <div key={index} style={{ fontSize: '13px', marginBottom: '4px' }}>
              <span style={{
                display: 'inline-block',
                width: '10px',
                height: '10px',
                backgroundColor: item.color,
                marginRight: '6px',
                borderRadius: '50%'
              }}></span>
              {item.name}: {item.enquiries} ({((item.enquiries / total) * 100).toFixed(1)}%)
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (data.isLoading) {
    return (
      <div style={styles.container}>
        <h1 style={styles.title}>Dashboard</h1>
        <div style={styles.loading}>Loading dashboard data...</div>
      </div>
    );
  }

  if (data.error) {
    return (
      <div style={styles.container}>
        <h1 style={styles.title}>Dashboard</h1>
        <div style={styles.error}>
          Error loading dashboard data: {data.error}
          <button onClick={updateData} style={{ marginLeft: '10px', padding: '5px 10px' }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Dashboard</h1>

      <div style={styles.grid}>
        {/* Top 5 Customers */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Top 5 Customers</h2>
          <ul style={styles.list}>
            {data.topCustomers.length > 0 ? (
              data.topCustomers.map((item, index) => (
                <li key={index} style={styles.listItem}>
                  {item.name} ({item.orders} orders)
                </li>
              ))
            ) : (
              <li>No customer data available</li>
            )}
          </ul>
          <div style={{marginTop: '12px', fontStyle: 'italic', color: '#555'}}>
            <b>AI Insight:</b> These customers are your most loyal buyers. Consider offering them exclusive deals or loyalty rewards to further boost retention and sales.
          </div>
        </div>

        {/* Top 3 Bike Part Categories Enquired */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Top 3 Categories</h2>
          {data.topCategories.map((item, index) => (
            <div style={styles.barItem} key={index}>
              <div style={styles.barLabel}>{item.name}</div>
              <div
                style={{
                  ...styles.bar,
                  width: `${item.enquiries * 20}px`,
                  backgroundColor: item.color
                }}
              >
                {item.enquiries}
              </div>
            </div>
          ))}
          <p style={styles.caption}>
            Avg Priority: {
              data.topCategories[0] && !isNaN(Number(data.topCategories[0].avgPriority))
                ? Number(data.topCategories[0].avgPriority).toFixed(1)
                : 'N/A'
            } |
            New: {data.topCategories[0]?.newEnquiries || 0}
          </p>
          <div style={{marginTop: '12px', fontStyle: 'italic', color: '#555'}}>
            <b>AI Insight:</b> The most enquired categories indicate current market trends. Stock up on these parts and run targeted promotions to maximize conversions.
          </div>
        </div>

        {/* Top 3 Bike Models Enquired */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Top 3 Bike Models</h2>
          <DonutChart data={data.topModels} />
          <div style={{ marginTop: '10px' }}>
            {data.topModels.map((model, index) => (
              <div key={index} style={{ fontSize: '13px', marginBottom: '4px' }}>
                <span style={{
                  display: 'inline-block',
                  width: '10px',
                  height: '10px',
                  backgroundColor: model.color,
                  marginRight: '6px',
                  borderRadius: '50%'
                }}></span>
                Active: {model.activeEnquiries} | Urgent: {model.urgentEnquiries}
              </div>
            ))}
          </div>
          <div style={{marginTop: '12px', fontStyle: 'italic', color: '#555'}}>
            <b>AI Insight:</b> These bike models are in high demand. Consider collaborating with manufacturers or running model-specific campaigns to attract more customers.
          </div>
        </div>

        {/* Top 10 Parts Required */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Top 10 Parts</h2>
          <div style={styles.twoColumn}>
            <ul style={styles.list}>
              {data.topParts.slice(0, 5).map((item, index) => (
                <li key={index} style={styles.listItem}>
                  {index + 1}. {item.name} ({item.totalSold})
                </li>
              ))}
            </ul>
            <ul style={styles.list}>
              {data.topParts.slice(5, 10).map((item, index) => (
                <li key={index + 5} style={styles.listItem}>
                  {index + 6}. {item.name} ({item.totalSold})
                </li>
              ))}
            </ul>
          </div>
          <div style={{marginTop: '12px', fontStyle: 'italic', color: '#555'}}>
            <b>AI Insight:</b> These parts are frequently required. Ensure adequate inventory and consider bundling them for upselling opportunities.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;