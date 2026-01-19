
import React, { useState, useMemo, useEffect } from 'react';
import { PurchaseRecord, ProductVariation, Location, ProductMaster } from '../types';
import { LOCATIONS, PAYERS, ICONS } from '../constants';

interface PurchaseFormProps {
  records: PurchaseRecord[];
  initialData?: PurchaseRecord | null;
  onSave: (record: PurchaseRecord) => void;
  onCancel: () => void;
}

const PurchaseForm: React.FC<PurchaseFormProps> = ({ records, initialData, onSave, onCancel }) => {
  const [productName, setProductName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [unitPrice, setUnitPrice] = useState<string>('');
  const [payer, setPayer] = useState<'Annie' | 'Leo'>('Annie');
  const [location, setLocation] = useState<Location>('Fuzhou');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [variations, setVariations] = useState<ProductVariation[]>([
    { id: crypto.randomUUID(), color: '', size: '', quantity: '', sku: '' }
  ]);

  // Load initial data if editing
  useEffect(() => {
    if (initialData) {
      setProductName(initialData.productName);
      setImageUrl(initialData.imageUrl);
      setUnitPrice(initialData.unitPrice.toString());
      setPayer(initialData.payer);
      setLocation(initialData.location);
      setDate(initialData.purchaseDate);
      setVariations(initialData.variations.map(v => ({ ...v })));
    }
  }, [initialData]);

  const existingProducts = useMemo(() => {
    const products: Record<string, ProductMaster> = {};
    records.forEach(r => {
      if (!products[r.productName]) {
        products[r.productName] = { name: r.productName, imageUrl: r.imageUrl };
      }
    });
    return Object.values(products);
  }, [records]);

  const suggestions = useMemo(() => {
    const term = productName.trim().toLowerCase();
    if (!term) return [];
    return existingProducts.filter(p => p.name.toLowerCase().includes(term));
  }, [productName, existingProducts]);

  const handleSelectSuggestion = (p: ProductMaster) => {
    setProductName(p.name);
    setImageUrl(p.imageUrl);
  };

  const addVariation = () => {
    setVariations([...variations, { id: crypto.randomUUID(), color: '', size: '', quantity: '', sku: '' }]);
  };

  const removeVariation = (id: string) => {
    setVariations(variations.filter(v => v.id !== id));
  };

  const updateVariation = (id: string, field: keyof ProductVariation, value: any) => {
    setVariations(variations.map(v => v.id === id ? { ...v, [field]: value } : v));
  };

  const totalQty = variations.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
  const totalAmount = totalQty * (Math.max(0, Number(unitPrice) || 0));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Math.max(0, Number(unitPrice) || 0);
    if (!productName || totalQty <= 0) return;

    const newRecord: PurchaseRecord = {
      id: initialData?.id || crypto.randomUUID(),
      productName,
      imageUrl: imageUrl || 'https://picsum.photos/200/300?random=' + Math.random(),
      variations: variations.map(v => ({...v, quantity: Math.max(0, Number(v.quantity) || 0)})),
      unitPrice: priceNum,
      totalAmount,
      purchaseDate: date,
      payer,
      location,
    };
    onSave(newRecord);
  };

  return (
    <div className="bg-white rounded-xl shadow-xl p-8 max-w-3xl mx-auto border border-slate-200">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-black text-slate-800 flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-xl text-white">
            {initialData ? <ICONS.Edit className="w-6 h-6" /> : <ICONS.Plus className="w-6 h-6" />}
          </div>
          {initialData ? 'Edit Purchase Record' : 'Add New Purchase'}
        </h2>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round"/></svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2 relative">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Product Name</label>
            <input
              type="text"
              required
              autoComplete="off"
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-indigo-500 outline-none transition-all font-semibold"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g. Vintage Denim Jacket"
            />
            {suggestions.length > 0 && productName !== suggestions[0].name && (
              <div className="absolute z-20 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-2xl max-h-48 overflow-y-auto overflow-x-hidden">
                {suggestions.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="w-full flex items-center gap-4 px-4 py-3 hover:bg-slate-50 text-left transition-colors border-b border-slate-50 last:border-0"
                    onClick={() => handleSelectSuggestion(p)}
                  >
                    <img src={p.imageUrl} className="w-10 h-10 rounded-lg object-cover border border-slate-100" />
                    <span className="text-sm font-bold text-slate-700">{p.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Purchase Image</label>
            <div className="flex items-center gap-4">
              {imageUrl && <img src={imageUrl} className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-sm" />}
              <input
                type="file"
                accept="image/*"
                className="w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 cursor-pointer"
                onChange={(e) => {
                   const file = e.target.files?.[0];
                   if (file) {
                     const reader = new FileReader();
                     reader.onloadend = () => setImageUrl(reader.result as string);
                     reader.readAsDataURL(file);
                   }
                }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Price / Unit (RMB)</label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-indigo-500 outline-none transition-all font-bold text-indigo-600"
              value={unitPrice}
              placeholder="Enter price..."
              onChange={(e) => setUnitPrice(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Paid By</label>
            <select
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-indigo-500 outline-none bg-white font-bold text-slate-700"
              value={payer}
              onChange={(e) => setPayer(e.target.value as 'Annie' | 'Leo')}
            >
              {PAYERS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Warehouse</label>
            <select
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-indigo-500 outline-none bg-white font-bold text-slate-700"
              value={location}
              onChange={(e) => setLocation(e.target.value as Location)}
            >
              {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Purchase Date</label>
          <input
            type="date"
            required
            className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-indigo-500 outline-none transition-all font-semibold"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Variations & SKUs</label>
            <button
              type="button"
              onClick={addVariation}
              className="bg-white px-4 py-1.5 rounded-lg border-2 border-indigo-100 text-indigo-600 text-xs font-black hover:bg-indigo-50 hover:border-indigo-200 transition-all flex items-center gap-2 shadow-sm"
            >
              <ICONS.Plus className="w-3 h-3" /> Add Variant
            </button>
          </div>
          <div className="space-y-3">
            {variations.map((v) => (
              <div key={v.id} className="grid grid-cols-12 gap-3 p-3 bg-white border border-slate-100 rounded-xl shadow-sm items-center group">
                <div className="col-span-3">
                  <input
                    placeholder="Color (e.g. Red)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-100 text-sm focus:border-indigo-300 outline-none"
                    value={v.color}
                    onChange={(e) => updateVariation(v.id, 'color', e.target.value)}
                  />
                </div>
                <div className="col-span-2">
                  <input
                    placeholder="Size"
                    className="w-full px-3 py-2 rounded-lg border border-slate-100 text-sm text-center focus:border-indigo-300 outline-none"
                    value={v.size}
                    onChange={(e) => updateVariation(v.id, 'size', e.target.value)}
                  />
                </div>
                <div className="col-span-4">
                  <input
                    placeholder="SKU Code"
                    className="w-full px-3 py-2 rounded-lg border border-slate-100 text-xs font-mono focus:border-indigo-300 outline-none"
                    value={v.sku}
                    onChange={(e) => updateVariation(v.id, 'sku', e.target.value)}
                  />
                </div>
                <div className="col-span-2">
                  <input
                    type="number"
                    min="0"
                    className="w-full px-3 py-2 rounded-lg border border-slate-100 text-sm text-center font-black text-indigo-600 focus:border-indigo-300 outline-none"
                    value={v.quantity}
                    placeholder="0"
                    onChange={(e) => updateVariation(v.id, 'quantity', e.target.value)}
                  />
                </div>
                <div className="col-span-1 flex justify-center">
                  {variations.length > 1 && (
                    <button type="button" onClick={() => removeVariation(v.id)} className="text-slate-300 hover:text-rose-500 transition-colors p-1">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round"/></svg>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl text-white flex justify-between items-center shadow-lg shadow-indigo-100">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Total Purchase Value</p>
            <p className="text-3xl font-black">
              {totalAmount.toLocaleString('en-US')} <span className="text-sm font-normal text-indigo-100 uppercase">RMB</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Total Units</p>
            <p className="text-2xl font-black">{totalQty} pcs</p>
          </div>
        </div>

        <div className="flex gap-4">
          <button type="button" onClick={onCancel} className="flex-1 px-6 py-4 rounded-2xl border-2 border-slate-100 text-slate-500 font-black hover:bg-slate-50 hover:border-slate-200 transition-all uppercase tracking-widest text-xs">Discard</button>
          <button type="submit" className="flex-2 px-6 py-4 rounded-2xl bg-indigo-600 text-white font-black hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all active:scale-[0.98] uppercase tracking-widest text-xs flex-1">
            {initialData ? 'Update Purchase' : 'Commit Purchase'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PurchaseForm;
