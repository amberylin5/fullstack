import React, { useState, useEffect, useCallback, useRef } from 'react';
import html2pdf from 'html2pdf.js';

function AdminDashboard() {
  const reportRef = useRef();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [debugInfo, setDebugInfo] = useState('Component mounted');

  const [data, setData] = useState({
    topCustomers: [
      { name: 'John Doe', totalOrders: 15 },
      { name: 'Jane Brown', totalOrders: 12 },
      { name: 'Mike Johnson', totalOrders: 10 },
      { name: 'Sarah Wilson', totalOrders: 8 },
      { name: 'Tom Davis', totalOrders: 7 }
    ],
    topBikeParts: [
      { name: 'Brakes', enquiries: 15 },
      { name: 'Chains', enquiries: 12 },
      { name: 'Tires', enquiries: 8 }
    ],
    topBikeModels: [
      { name: 'Mountain Pro', enquiries: 25, color: '#4f46e5' },
      { name: 'City Cruiser', enquiries: 18, color: '#f59e0b' },
      { name: 'Speed Demon', enquiries: 12, color: '#8b5cf6' }
    ],
    requiredParts: [
      { name: 'Brake Pads', totalSold: 45 },
      { name: 'Chain Links', totalSold: 38 },
      { name: 'Tire Tubes', totalSold: 32 },
      { name: 'Gear Cables', totalSold: 28 },
      { name: 'Handlebar Grips', totalSold: 25 },
      { name: 'Pedals', totalSold: 22 },
      { name: 'Seat Posts', totalSold: 18 },
      { name: 'Wheel Spokes', totalSold: 15 },
      { name: 'Derailleur', totalSold: 12 },
      { name: 'Cranks', totalSold: 10 }
    ],
    insights: {
      customers: 'Loading insights...',
      parts: 'Loading insights...',
      models: 'Loading insights...',
      required: 'Loading insights...'
    },
    prediction: {
      customers: 'Loading predictions...',
      parts: 'Loading predictions...',
      models: 'Loading predictions...',
      required: 'Loading predictions...'
    }
  });

  const fetchInsights = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setDebugInfo('Fetching insights and predictions...');

    try {
      const response = await fetch('/api/dashboard/insights/summary');
      if (!response.ok) {
        throw new Error(`API Error ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      setData(prev => ({
        ...prev,
        insights: {
          customers: result.summary?.customers || 'No customer insight available',
          parts: result.summary?.parts || 'No parts insight available',
          models: result.summary?.models || 'No models insight available',
          required: result.summary?.required || 'No required parts insight available'
        },
        prediction: {
          customers: result.prediction?.customers || 'No customer prediction available',
          parts: result.prediction?.parts || 'No parts prediction available',
          models: result.prediction?.models || 'No models prediction available',
          required: result.prediction?.required || 'No required parts prediction available'
        }
      }));

      setLastUpdated(new Date());
      setDebugInfo('Data updated successfully!');
    } catch (err) {
      console.error('❌ Failed to load insights:', err);
      const errorMessage = `Failed to load AI insights: ${err.message}`;
      setError(errorMessage);
      setDebugInfo(errorMessage);

      setData(prev => ({
        ...prev,
        insights: {
          customers: 'AI insights temporarily unavailable',
          parts: 'AI insights temporarily unavailable',
          models: 'AI insights temporarily unavailable',
          required: 'AI insights temporarily unavailable'
        },
        prediction: {
          customers: 'AI predictions temporarily unavailable',
          parts: 'AI predictions temporarily unavailable',
          models: 'AI predictions temporarily unavailable',
          required: 'AI predictions temporarily unavailable'
        }
      }));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInsights();
    const interval = setInterval(fetchInsights, 300000); // 5 min auto-refresh
    return () => clearInterval(interval);
  }, [fetchInsights]);

  
  const handleGeneratePDF = () => {
    try {
      const element = reportRef.current;
      const opt = {
        margin: 10,
        filename: `dashboard-report-${new Date().toISOString().split('T')[0]}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.error('PDF generation error:', err);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const handleRefreshInsights = () => {
    console.log('🔄 Manual refresh triggered');
    fetchInsights();
  };

  const DonutChart = ({ data }) => {
    const total = data.reduce((sum, item) => sum + item.enquiries, 0);
    let cumulativePercentage = 0;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <svg width="250" height="250" viewBox="0 0 42 42" style={{ transform: 'rotate(-90deg)', marginBottom: '20px' }}>
          <circle
            cx="21"
            cy="21"
            r="15.5"
            fill="transparent"
            stroke="#e5e7eb"
            strokeWidth="3"
          />
          {data.map((item, index) => {
            const percentage = (item.enquiries / total) * 100;
            const strokeDasharray = `${percentage} ${100 - percentage}`;
            const strokeDashoffset = -cumulativePercentage;
            cumulativePercentage += percentage;

            return (
              <circle
                key={index}
                cx="21"
                cy="21"
                r="15.5"
                fill="transparent"
                stroke={item.color}
                strokeWidth="3"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dasharray 0.3s ease-in-out' }}
              />
            );
          })}
        </svg>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px', fontSize: '14px' }}>
          {data.map((item, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ width: '16px', height: '16px', backgroundColor: item.color, marginRight: '8px', borderRadius: '3px' }}></div>
              <span>{item.name}: {item.enquiries} ({Math.round((item.enquiries / total) * 100)}%)</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const styles = {
    container: {
      padding: '40px',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f8f9fa',
      minHeight: '100vh'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '30px'
    },
    title: {
      fontSize: '32px',
      fontWeight: 'bold',
      margin: 0,
      color: '#1f2937'
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px'
    },
    pdfButton: {
      backgroundColor: '#4f46e5',
      color: 'white',
      border: 'none',
      padding: '12px 24px',
      borderRadius: '6px',
      fontSize: '14px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'background-color 0.2s'
    },
    refreshButton: {
      backgroundColor: isLoading ? '#6b7280' : '#10b981',
      color: 'white',
      border: 'none',
      padding: '12px 24px',
      borderRadius: '6px',
      fontSize: '14px',
      cursor: isLoading ? 'not-allowed' : 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'background-color 0.2s'
    },
    debugPanel: {
      backgroundColor: '#f3f4f6',
      padding: '16px',
      borderRadius: '8px',
      marginBottom: '20px',
      fontSize: '12px',
      fontFamily: 'monospace',
      border: '1px solid #d1d5db'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '24px',
      gridAutoRows: '1fr'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      display: 'flex',
      flexDirection: 'column',
      minHeight: '450px',
      position: 'relative'
    },
    cardTitle: {
      fontSize: '18px',
      fontWeight: '600',
      marginBottom: '20px',
      borderBottom: '2px solid #e5e7eb',
      paddingBottom: '8px',
      color: '#1f2937'
    },
    cardContent: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column'
    },
    barItem: {
      display: 'flex',
      alignItems: 'center',
      marginBottom: '16px'
    },
    barLabel: {
      width: '100px',
      fontSize: '14px',
      fontWeight: '500',
      marginRight: '16px'
    },
    bar: {
      height: '32px',
      color: 'white',
      padding: '0 12px',
      borderRadius: '6px',
      lineHeight: '32px',
      minWidth: '60px',
      textAlign: 'center',
      fontSize: '14px',
      fontWeight: 'bold',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    caption: {
      fontSize: '12px',
      textAlign: 'right',
      marginTop: '16px',
      color: '#666',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end'
    },
    list: {
      paddingLeft: '20px',
      lineHeight: '1.8',
      fontSize: '14px',
      listStyleType: 'disc'
    },
    twoColumn: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: '24px',
      flex: 1
    },
    column: {
      width: '48%'
    },
    numberedList: {
      paddingLeft: '0',
      lineHeight: '1.8',
      fontSize: '14px',
      listStyleType: 'none',
      margin: 0
    },
    numberedItem: {
      marginBottom: '8px',
      display: 'flex',
      alignItems: 'center'
    },
    numberBadge: {
      backgroundColor: '#e5e7eb',
      borderRadius: '50%',
      width: '24px',
      height: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: '8px',
      fontSize: '12px',
      fontWeight: 'bold'
    },
    insight: {
      fontStyle: 'italic',
      marginTop: 'auto',
      paddingTop: '16px',
      fontSize: '13px',
      color: '#555',
      borderTop: '1px solid #e5e7eb'
    },
    loadingIndicator: {
      position: 'absolute',
      top: '10px',
      right: '10px',
      fontSize: '12px',
      color: '#6b7280'
    },
    timestamp: {
      fontSize: '12px',
      color: '#6b7280',
      textAlign: 'right',
      marginTop: '8px'
    },
    errorMessage: {
      color: '#ef4444',
      fontSize: '13px',
      marginTop: '8px'
    }
  };

  const getMaxEnquiries = () => {
    return Math.max(...data.topBikeParts.map(item => item.enquiries));
  };

  // Debug: Log component render
  console.log('🎨 Dashboard component rendering...', { isLoading, error, debugInfo });

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Admin Dashboard</h1>
        <div style={styles.buttonGroup}>
          <button 
            onClick={handleRefreshInsights} 
            style={styles.refreshButton}
            disabled={isLoading}
          >
            {isLoading ? '🔄 Loading...' : '🔄 Refresh Insights'}
          </button>
          <button 
            onClick={handleGeneratePDF} 
            style={styles.pdfButton}
            disabled={isLoading}
          >
            📄 Generate PDF Report
          </button>
        </div>
      </div>

      {/* Debug Panel - Shows real-time status */}
      <div style={styles.debugPanel}>
        <strong>🐛 Debug Info:</strong><br />
        Status: {isLoading ? 'Loading' : 'Ready'}<br />
        Last Updated: {lastUpdated ? lastUpdated.toLocaleString() : 'Never'}<br />
        Debug: {debugInfo}<br />
        {error && <span style={{ color: 'red' }}>Error: {error}</span>}
      </div>

      {error && (
        <div style={{ 
          backgroundColor: '#fef3cd', 
          padding: '12px', 
          borderRadius: '6px', 
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          ⚠️ {error}
        </div>
      )}

      <div ref={reportRef} style={styles.grid}>
        {/* Top Customers Card */}
        <div style={styles.card}>
          {isLoading && <div style={styles.loadingIndicator}>🔄 Loading...</div>}
          <h2 style={styles.cardTitle}>Top 5 Customers</h2>
          <div style={styles.cardContent}>
            <ul style={styles.list}>
              {data.topCustomers.map((item, index) => (
                <li key={index}>
                  <strong>{item.name}</strong> - {item.totalOrders} orders
                </li>
              ))}
            </ul>
            <p style={styles.insight}>
              <strong>AI Insight:</strong> {data.insights.customers}
            </p>
            <p style={styles.insight}>
              <strong>AI Prediction:</strong> {data.prediction.customers}
            </p>
            {lastUpdated && (
              <div style={styles.timestamp}>
                Last updated: {lastUpdated.toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>

        {/* Top Bike Parts Card */}
        <div style={styles.card}>
          {isLoading && <div style={styles.loadingIndicator}>🔄 Loading...</div>}
          <h2 style={styles.cardTitle}>Top 3 Bike Part Categories Enquired</h2>
          <div style={styles.cardContent}>
            <div style={{ flex: 1 }}>
              {data.topBikeParts.map((item, index) => {
                const maxWidth = 300;
                const width = Math.max((item.enquiries / getMaxEnquiries()) * maxWidth, 80);
                return (
                  <div style={styles.barItem} key={index}>
                    <div style={styles.barLabel}>{item.name}</div>
                    <div style={{
                      ...styles.bar,
                      width: `${width}px`,
                      backgroundColor: ['#8b5cf6', '#06b6d4', '#dc2626'][index % 3]
                    }}>
                      {item.enquiries} enquiries
                    </div>
                  </div>
                );
              })}
              <div style={styles.caption}>Number of enquiries →</div>
            </div>
            <p style={styles.insight}>
              <strong>AI Insight:</strong> {data.insights.parts}
            </p>
            <p style={styles.insight}>
              <strong>AI Prediction:</strong> {data.prediction.parts}
            </p>
            {lastUpdated && (
              <div style={styles.timestamp}>
                Last updated: {lastUpdated.toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>

        {/* Top Bike Models Card */}
        <div style={styles.card}>
          {isLoading && <div style={styles.loadingIndicator}>🔄 Loading...</div>}
          <h2 style={styles.cardTitle}>Top 3 Bike Models Enquired</h2>
          <div style={styles.cardContent}>
            <div style={{ flex: 1 }}>
              <DonutChart data={data.topBikeModels} />
            </div>
            <p style={styles.insight}>
              <strong>AI Insight:</strong> {data.insights.models}
            </p>
            <p style={styles.insight}>
              <strong>AI Prediction:</strong> {data.prediction.models}
            </p>
            {lastUpdated && (
              <div style={styles.timestamp}>
                Last updated: {lastUpdated.toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>

        {/* Top Required Parts Card */}
        <div style={styles.card}>
          {isLoading && <div style={styles.loadingIndicator}>🔄 Loading...</div>}
          <h2 style={styles.cardTitle}>Top 10 Parts Required</h2>
          <div style={styles.cardContent}>
            <div style={styles.twoColumn}>
              <div style={styles.column}>
                <ul style={styles.numberedList}>
                  {data.requiredParts.slice(0, 5).map((item, index) => (
                    <li key={index} style={styles.numberedItem}>
                      <div style={styles.numberBadge}>{index + 1}</div>
                      {item.name} - {item.totalSold} sold
                    </li>
                  ))}
                </ul>
              </div>
              <div style={styles.column}>
                <ul style={styles.numberedList}>
                  {data.requiredParts.slice(5, 10).map((item, index) => (
                    <li key={index + 5} style={styles.numberedItem}>
                      <div style={styles.numberBadge}>{index + 6}</div>
                      {item.name} - {item.totalSold} sold
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p style={styles.insight}>
              <strong>AI Insight:</strong> {data.insights.required}
            </p>
            <p style={styles.insight}>
              <strong>AI Prediction:</strong> {data.prediction.required}
            </p>
            {lastUpdated && (
              <div style={styles.timestamp}>
                Last updated: {lastUpdated.toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;