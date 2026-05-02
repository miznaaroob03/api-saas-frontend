import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
const data = [{name: '12am', uv: 400}, {name: '4am', uv: 3000}, {name: '8am', uv: 2000}, {name: '12pm', uv: 2780}];

export const TrafficView = () => (
  <ResponsiveContainer width="100%" height={300}>
    <LineChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Line type="monotone" dataKey="uv" stroke="#8884d8" strokeWidth={3} /></LineChart>
  </ResponsiveContainer>
);