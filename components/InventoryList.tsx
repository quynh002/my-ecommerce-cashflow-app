
import React, { useState } from 'react';
import { PurchaseRecord } from '../types';
import { ICONS } from '../constants';

interface InventoryListProps {
  records: PurchaseRecord[];
  onDelete: (id: string) => void;
  onEdit: (record: PurchaseRecord) => void;
}

const InventoryList: React.FC<InventoryListProps> = ({ records, onDelete, onEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRecords = records.filter(r => 
    r.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.payer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <h3 className="text-lg font-bold text-slate-800">Inventory Purchase Log</h3>
        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Search by product or payer..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <svg className="w-5 h-5 absolute left-3 top-2.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-1/4">Product</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date / Payer</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Details (Color/Size/SKU)</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Location</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Total Amount</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-24">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRecords.length > 0 ? filteredRecords.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img src={r.imageUrl} alt={r.productName} className="w-12 h-12 rounded-lg object-cover bg-slate-200" />
                    <div>
                      <p className="font-bold text-slate-900">{r.productName}</p>
                      <p className="text-xs text-slate-500">Price: {r.unitPrice.toLocaleString()} RMB</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-slate-700">{r.purchaseDate}</p>
                  <p className="text-xs text-slate-500">Paid by {r.payer}</p>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-2">
                    {r.variations.map((v, i) => (
                      <div key={i} className="px-2 py-1 bg-slate-100 rounded border border-slate-200 flex flex-col items-center">
                        <span className="text-[10px] font-bold text-slate-800">{v.color}/{v.size} ({v.quantity})</span>
                        {v.sku && <span className="text-[8px] font-mono text-slate-400">{v.sku}</span>}
                      </div>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                    r.location === 'Fuzhou' ? 'bg-blue-100 text-blue-700' :
                    r.location === 'A-Jian' ? 'bg-amber-100 text-amber-700' :
                    'bg-emerald-100 text-emerald-700'
                  }`}>
                    {r.location}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <p className="text-sm font-black text-indigo-600">{r.totalAmount.toLocaleString()} RMB</p>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => onEdit(r)} className="p-2 text-slate-300 hover:text-indigo-600 rounded-lg transition-colors">
                      <ICONS.Edit className="w-5 h-5" />
                    </button>
                    <button onClick={() => onDelete(r.id)} className="p-2 text-slate-300 hover:text-rose-600 rounded-lg transition-colors">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2" strokeLinecap="round"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-sm">No inventory records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryList;
