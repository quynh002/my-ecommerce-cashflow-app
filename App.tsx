
import React, { useState, useEffect } from 'react';
import { PurchaseRecord } from './types';
import { STORAGE_KEY, ICONS } from './constants';
import Dashboard from './components/Dashboard';
import PurchaseForm from './components/PurchaseForm';
import InventoryList from './components/InventoryList';
import { analyzeInventory } from './geminiService';

const App: React.FC = () => {
  const [records, setRecords] = useState<PurchaseRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'add'>('dashboard');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [editingRecord, setEditingRecord] = useState<PurchaseRecord | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setRecords(JSON.parse(saved));
    }
  }, []);

  const handleSaveRecord = (record: PurchaseRecord) => {
    let newRecords;
    if (editingRecord) {
      newRecords = records.map(r => r.id === record.id ? record : r);
    } else {
      newRecords = [record, ...records];
    }
    setRecords(newRecords);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
    setEditingRecord(null);
    setActiveTab('inventory');
  };

  const deleteRecord = (id: string) => {
    if (confirm('Are you sure you want to delete this purchase record?')) {
      const newRecords = records.filter(r => r.id !== id);
      setRecords(newRecords);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
    }
  };

  const handleEditInitiate = (record: PurchaseRecord) => {
    setEditingRecord(record);
    setActiveTab('add');
  };

  const handleAiAnalysis = async () => {
    if (records.length === 0) return;
    setIsAnalyzing(true);
    const insight = await analyzeInventory(records);
    setAiInsight(insight);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-20 md:pb-0">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100 rotate-3">
              <ICONS.Inventory className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tighter leading-none">E-COM <span className="text-indigo-600">FLOW</span></h1>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Strategic Asset Manager</p>
            </div>
          </div>

          <div className="hidden md:flex gap-1 bg-slate-100 p-1.5 rounded-2xl">
            <button onClick={() => { setActiveTab('dashboard'); setEditingRecord(null); }} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'dashboard' ? 'bg-white text-indigo-600 shadow-lg' : 'text-slate-500 hover:text-slate-900'}`}>Insights</button>
            <button onClick={() => { setActiveTab('inventory'); setEditingRecord(null); }} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'inventory' ? 'bg-white text-indigo-600 shadow-lg' : 'text-slate-500 hover:text-slate-900'}`}>Inventory</button>
          </div>

          <button onClick={() => { setEditingRecord(null); setActiveTab('add'); }} className="bg-slate-900 hover:bg-black text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center gap-3">
            <ICONS.Plus className="w-4 h-4" /> New Entry
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 space-y-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="flex justify-between items-end">
               <div>
                  <h2 className="text-4xl font-black text-slate-900 tracking-tight">Purchase Performance</h2>
                  <p className="text-slate-500 font-medium">Monitoring capital allocation (RMB) and stock distribution.</p>
               </div>
               <button onClick={handleAiAnalysis} disabled={isAnalyzing} className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white text-xs font-black uppercase tracking-widest shadow-2xl hover:brightness-110 disabled:opacity-50 transition-all active:scale-95">
                 <ICONS.Sparkles className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
                 {isAnalyzing ? 'Processing...' : 'Generate AI Intel'}
               </button>
            </div>

            {aiInsight && (
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-3xl border border-slate-700 relative overflow-hidden shadow-2xl">
                 <div className="absolute top-0 right-0 p-6 text-slate-700">
                    <ICONS.Sparkles className="w-32 h-32 rotate-12 opacity-10" />
                 </div>
                 <h4 className="text-indigo-400 font-black text-xs uppercase tracking-widest mb-4 relative z-10">Intelligent Analysis</h4>
                 <div className="text-indigo-50 text-sm leading-relaxed space-y-3 whitespace-pre-line z-10 relative opacity-90">{aiInsight}</div>
                 <button onClick={() => setAiInsight(null)} className="mt-6 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-white transition-colors relative z-10">Dismiss Briefing</button>
              </div>
            )}
            <Dashboard records={records} />
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="animate-in fade-in duration-700">
            <InventoryList 
              records={records} 
              onDelete={deleteRecord} 
              onEdit={handleEditInitiate} 
            />
          </div>
        )}

        {activeTab === 'add' && (
          <div className="animate-in slide-in-from-bottom-8 duration-700">
            <PurchaseForm 
              records={records} 
              initialData={editingRecord}
              onSave={handleSaveRecord} 
              onCancel={() => { setActiveTab('dashboard'); setEditingRecord(null); }} 
            />
          </div>
        )}
      </main>

      <nav className="md:hidden bg-white/80 backdrop-blur-xl border-t border-slate-100 fixed bottom-0 left-0 right-0 px-8 py-4 flex justify-around items-center z-40">
        <button onClick={() => { setActiveTab('dashboard'); setEditingRecord(null); }} className={`flex flex-col items-center gap-1.5 ${activeTab === 'dashboard' ? 'text-indigo-600' : 'text-slate-300'}`}>
          <ICONS.Dashboard className="w-6 h-6" /><span className="text-[9px] font-black uppercase tracking-wider">Intel</span>
        </button>
        <button onClick={() => { setEditingRecord(null); setActiveTab('add'); }} className="relative -top-8">
           <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-2xl shadow-indigo-300 ring-8 ring-slate-50">
            <ICONS.Plus className="w-8 h-8" />
          </div>
        </button>
        <button onClick={() => { setActiveTab('inventory'); setEditingRecord(null); }} className={`flex flex-col items-center gap-1.5 ${activeTab === 'inventory' ? 'text-indigo-600' : 'text-slate-300'}`}>
          <ICONS.Inventory className="w-6 h-6" /><span className="text-[9px] font-black uppercase tracking-wider">Log</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
