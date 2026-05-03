import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import axios from 'axios';

export const UsageView = () => {
  const [usageData, setUsageData] = useState([
    { name: 'Used', value: 0 },
    { name: 'Free', value: 100 },
  ]);

  useEffect(() => {
    const fetchUsage = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // 1. Check if token exists
        console.log("Current Token:", token); 

        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/usage`, {
          headers: { 'x-auth-token': token }
        });

        // 2. See what the backend is actually sending
        console.log("Backend Response Data:", res.data);

        const usedCount = res.data.totalRequests || 0;
        
        setUsageData([
          { name: 'Used', value: usedCount },
          { name: 'Free', value: Math.max(0, 100 - usedCount) },
        ]);
      } catch (err) {
        console.error("Error fetching usage:", err);
      }
    };

    fetchUsage();
  }, []);

  const COLORS = ['#646cff', '#eeeeee'];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={usageData}
          innerRadius={60}
          outerRadius={80}
          paddingAngle={5}
          dataKey="value"
        >
          {usageData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
};