import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const Dashboard = () => {
  const [activeView, setActiveView] = useState('overview');
  const [usageStats, setUsageStats] = useState({ totalRequests: 0, currentBill: "0.00" });
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingKey, setLoadingKey] = useState(true); // Added for API key loading state
  const location = useLocation();

  // --- FETCH STATS (Usage/Bill) ---
  const fetchStats = useCallback(async () => {
  try {
    const token = localStorage.getItem('token');
    console.log("Current Token in LocalStorage:", token); // DEBUG 1

    if (!token) {
      console.log("No token found!");
      return;
    }

    const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/usage/stats`, {
      headers: { 'x-auth-token': token } 
    });
    
    console.log("Stats received from backend:", res.data); // DEBUG 2
    setUsageStats(res.data);
  } catch (err) {
    console.error("The error is:", err.response?.status); // Should show 401
    console.error("Server says:", err.response?.data);
  } finally {
    setLoading(false);
  }
}, []);

  // --- FETCH API KEY ---
  const fetchApiKey = useCallback(async () => {
    setLoadingKey(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/keys`, {
        headers: { 'x-auth-token': token }
      });
      
      // If the backend returns an array of keys, grab the first one
      if (Array.isArray(res.data) && res.data.length > 0) {
        setApiKey(res.data[0].key);
      } else if (res.data.key) {
        setApiKey(res.data.key);
      }
    } catch (err) {
      console.error("Error fetching API key:", err);
    } finally {
      setLoadingKey(false);
    }
  }, []);

  // Handle Payment Redirects
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const paymentStatus = query.get('payment');

    if (paymentStatus === 'success') {
      alert("🎉 Payment Successful! Thank you for your support.");
      fetchStats(); 
      window.history.replaceState({}, document.title, "/dashboard");
    } else if (paymentStatus === 'cancel') {
      alert("❌ Payment cancelled.");
      window.history.replaceState({}, document.title, "/dashboard");
    }
  }, [location.search, fetchStats]);

  // Initial data load - fetch both stats and key
  useEffect(() => {
    fetchStats();
    fetchApiKey();
  }, [fetchStats, fetchApiKey]);

  const regenerateKey = async () => {
    if (!window.confirm("Warning: Your current API key will stop working immediately. Continue?")) return;

    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(
        `${import.meta.env.VITE_API_URL}/api/keys/regenerate`,
        {},
        { headers: { 'x-auth-token': token } }
      );
      setApiKey(res.data.key);
      alert("Success! Your new API key is active.");
      fetchStats(); 
    } catch (error) {
      console.error("Regeneration error:", error);
      alert("Failed to regenerate key.");
    }
  };

  if (loading) return <div style={styles.loading}>Loading Dashboard...</div>;

  return (
    <div style={styles.container}>
      <nav style={styles.sidebar}>
        <h2 style={styles.logo}>SaaS Gateway</h2>
        <div onClick={() => setActiveView('overview')} style={activeView === 'overview' ? styles.activeLink : styles.link}>📈 Overview</div>
        <div onClick={() => setActiveView('api-keys')} style={activeView === 'api-keys' ? styles.activeLink : styles.link}>🔑 API Keys</div>
        <div onClick={() => setActiveView('billing')} style={activeView === 'billing' ? styles.activeLink : styles.link}>💳 Billing</div>
        <div style={styles.spacer}></div>
        <button onClick={() => { localStorage.removeItem('token'); window.location.href='/'; }} style={styles.logout}>Logout</button>
      </nav>

      <main style={styles.content}>
        <header style={styles.header}>
          <h1>{activeView.toUpperCase()}</h1>
          <div style={styles.userBadge}>👤 Mizna</div>
        </header>

        <div style={styles.panel}>
          {activeView === 'overview' && <OverviewPanel stats={usageStats} />}
          {activeView === 'api-keys' && <ApiKeyPanel apiKey={apiKey} onRegenerate={regenerateKey} loading={loadingKey} />}
          {activeView === 'billing' && <BillingPanel stats={usageStats} />}
        </div>
      </main>
    </div>
  );
};

// --- SUB-COMPONENTS ---

const OverviewPanel = ({ stats }) => {
  const currentRequests = stats.totalRequests || 0;
  const chartData = [
    { time: '12am', req: Math.floor(currentRequests * 0.1) },
    { time: '8am', req: Math.floor(currentRequests * 0.5) },
    { time: 'Now', req: currentRequests }
  ];

  return (
    <div>
      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <h3 style={styles.cardTitle}>API Calls</h3>
          <p style={styles.statValue}>{currentRequests}</p>
        </div>
        <div style={styles.statCard}>
          <h3 style={styles.cardTitle}>Success Rate</h3>
          <p style={styles.statValue}>99.9%</p>
        </div>
        <div style={styles.statCard}>
          <h3 style={styles.cardTitle}>Cost MTD</h3>
          <p style={styles.statValue}>${stats.currentBill || "0.00"}</p>
        </div>
      </div>
      <div style={styles.chartBox}>
        <h4 style={{ marginBottom: '20px' }}>Traffic Flow (Last 24h)</h4>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="req" stroke="#646cff" strokeWidth={3} dot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const BillingPanel = ({ stats }) => {
  const handlePayment = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/payments/create-checkout`,
        {},
        { headers: { 'x-auth-token': token } }
      );
      if (res.data.url) window.location.href = res.data.url;
    } catch (err) {
      console.error("Payment Error:", err);
      alert("Could not start payment.");
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: '40px' }}>
      <h2 style={{ color: '#666' }}>Current Balance</h2>
      <h1 style={{ fontSize: '48px', color: '#646cff', margin: '10px 0' }}>
        ${stats.currentBill || "0.00"}
      </h1>
      <p style={{ color: '#888' }}>
        Accrued from <strong>{stats.totalRequests || 0}</strong> API calls.
      </p>
      <div style={{ marginTop: '30px' }}>
        <button onClick={handlePayment} style={styles.payBtn}>Pay Now</button>
      </div>
    </div>
  );
};

const ApiKeyPanel = ({ apiKey, onRegenerate, loading }) => (
  <div>
    <h4 style={{ marginBottom: '10px' }}>Standard API Keys</h4>
    <div style={styles.keyBox}>
      <code style={{ fontSize: '14px', wordBreak: 'break-all', color: '#646cff' }}>
        {loading ? "Fetching key..." : (apiKey || "No key generated yet")}
      </code>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button 
          style={{ ...styles.copyBtn, opacity: !apiKey ? 0.5 : 1 }} 
          disabled={!apiKey}
          onClick={() => {
            if (apiKey) {
              navigator.clipboard.writeText(apiKey);
              alert('Copied to clipboard!');
            }
          }}
        >Copy</button>
        <button 
          style={{ ...styles.copyBtn, backgroundColor: '#ff4d4f' }} 
          onClick={onRegenerate}
        >Regenerate</button>
      </div>
    </div>
  </div>
);

const styles = {
  container: { display: 'flex', height: '100vh', fontFamily: "'Inter', sans-serif", backgroundColor: '#f4f7fe' },
  sidebar: { width: '260px', backgroundColor: '#fff', padding: '30px', borderRight: '1px solid #e0e6ed', display: 'flex', flexDirection: 'column' },
  logo: { fontSize: '20px', fontWeight: '800', color: '#646cff', marginBottom: '40px', letterSpacing: '-0.5px' },
  link: { padding: '12px 15px', cursor: 'pointer', borderRadius: '10px', color: '#718096', marginBottom: '5px', transition: '0.2s' },
  activeLink: { padding: '12px 15px', cursor: 'pointer', borderRadius: '10px', backgroundColor: '#f0f2ff', color: '#646cff', fontWeight: 'bold' },
  spacer: { flex: 1 },
  content: { flex: 1, padding: '40px', overflowY: 'auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
  userBadge: { backgroundColor: '#fff', padding: '8px 15px', borderRadius: '20px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', fontWeight: '500' },
  panel: { backgroundColor: '#fff', padding: '35px', borderRadius: '20px', boxShadow: '0 10px 25px rgba(0,0,0,0.03)' },
  statsRow: { display: 'flex', gap: '20px', marginBottom: '30px' },
  statCard: { flex: 1, padding: '20px', backgroundColor: '#f8fafc', borderRadius: '15px', border: '1px solid #edf2f7' },
  cardTitle: { fontSize: '14px', color: '#718096', marginBottom: '10px' },
  statValue: { fontSize: '28px', fontWeight: 'bold', color: '#2d3748', margin: 0 },
  chartBox: { marginTop: '10px' },
  keyBox: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1a202c', color: '#a0aec0', padding: '15px', borderRadius: '10px', marginTop: '10px' },
  copyBtn: { background: '#4a5568', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: '600' },
  payBtn: { backgroundColor: '#646cff', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '10px', cursor: 'pointer', fontWeight: '600' },
  logout: { padding: '12px', color: '#e53e3e', border: '1px solid #fed7d7', background: '#fff5f5', borderRadius: '10px', cursor: 'pointer', fontWeight: '600' },
  loading: { height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', color: '#646cff' }
};

export default Dashboard;