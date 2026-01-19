
import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { InventoryStats, PurchaseRecord, Location } from '../types';
import { LOCATIONS } from '../constants';

interface DashboardProps {
  records: PurchaseRecord[];
}

const COLORS = ['#6366f1', '#ec4899', '#f59e0b'];

const Dashboard: React.FC<DashboardProps> = ({ records }) => {
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(firstDayOfMonth);
  const [endDate, setEndDate] = useState(lastDayOfMonth);

  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const d = new Date(r.purchaseDate);
      if (startDate && d < new Date(startDate)) return false;
      if (endDate && d > new Date(endDate)) return false;
      return true;
    });
  }, [records, startDate, endDate]);

  const stats = useMemo(() => {
    const s: InventoryStats = {
      totalSpent: 0,
      totalQuantity: 0,
      locationDistribution: { Fuzhou: 0, 'A-Jian': 0, 'Overseas Warehouse': 0 },
      monthlyFlow: []
    };

    if (records.length === 0) return s;

    const monthlyMap = new Map<string, { amount: number, sortKey: string }>();
    
    records.forEach(r => {
      const dateObj = new Date(r.purchaseDate);
      const monthLabel = dateObj.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      const sortKey = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
      
      const existing = monthlyMap.get(monthLabel) || { amount: 0, sortKey };
      monthlyMap.set(monthLabel, { amount: existing.amount + r.totalAmount, sortKey });
    });

    filteredRecords.forEach(r => {
      s.totalSpent += r.totalAmount;
      const qty = r.variations.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
      s.totalQuantity += qty;
      s.locationDistribution[r.location] += qty;
    });

    s.monthlyFlow = Array.from(monthlyMap.entries())
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => a.sortKey.localeCompare(b.sortKey));

    return s;
  }, [records, filteredRecords]);

  const pieData = LOCATIONS.map((loc) => ({
    name: loc,
    value: stats.locationDistribution[loc]
  }));

  const totalUnits = stats.totalQuantity || 1;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap gap-6 items-center">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Filter by Period</span>
          <p className="text-xs text-slate-500 italic">Default view is current month</p>
        </div>
        <div className="flex items-center gap-3">
           <label className="text-xs font-bold text-slate-700">From:</label>
           <input type="date" className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" value={startDate} onChange={e => setStartDate(e.target.value)} />
        </div>
        <div className="flex items-center gap-3">
           <label className="text-xs font-bold text-slate-700">To:</label>
           <input type="date" className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" value={endDate} onChange={e => setEndDate(e.target.value)} />
        </div>
        {(startDate !== firstDayOfMonth || endDate !== lastDayOfMonth) && (
          <button onClick={() => {setStartDate(firstDayOfMonth); setEndDate(lastDayOfMonth);}} className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors px-3 py-1.5 rounded-lg border border-indigo-100 hover:bg-indigo-50">Reset to Current Month</button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Total Expenses</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.totalSpent.toLocaleString('en-US')} RMB</h3>
          <div className="mt-2 text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full inline-block uppercase">Filtered View</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Filtered Units In</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.totalQuantity.toLocaleString()} units</h3>
          <div className="mt-2 text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block uppercase">Inventory Volume</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Order Velocity</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{filteredRecords.length} records</h3>
          <div className="mt-2 text-[10px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full inline-block uppercase">Transaction Count</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h4 className="text-slate-800 font-black text-lg mb-6">Monthly Cash Flow</h4>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyFlow}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(val: number) => [val.toLocaleString('en-US') + ' RMB', 'Purchases']}
                />
                <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h4 className="text-slate-800 font-black text-lg mb-6">Stock Distribution</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-72">
            <div className="flex flex-col justify-center">
              <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-white border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2 font-black text-slate-400 uppercase tracking-widest">Warehouse</th>
                      <th className="px-3 py-2 font-black text-slate-400 uppercase tracking-widest text-right">Units</th>
                      <th className="px-3 py-2 font-black text-slate-400 uppercase tracking-widest text-right">%</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pieData.map((d, i) => (
                      <tr key={d.name} className="hover:bg-white">
                        <td className="px-3 py-2 flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                          <span className="font-semibold text-slate-700">{d.name}</span>
                        </td>
                        <td className="px-3 py-2 text-right font-bold text-slate-600">{d.value}</td>
                        <td className="px-3 py-2 text-right text-slate-400">
                          {((d.value / totalUnits) * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-[10px] font-black fill-slate-500 uppercase">Capacity</text>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
