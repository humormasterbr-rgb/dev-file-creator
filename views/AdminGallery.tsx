
import React, { useState } from 'react';
import { useAppContext } from '../store';

export const AdminGallery: React.FC = () => {
  const { settings, saveSettings } = useAppContext();
  const [newUrl, setNewUrl] = useState('');

  const handleAdd = async () => {
    if (!newUrl) return;
    const banner = { id: Date.now().toString(), imageUrl: newUrl, active: true };
    await saveSettings({ ...settings, banners: [...settings.banners, banner] });
    setNewUrl('');
  };

  const handleDelete = async (id: string) => {
    await saveSettings({ ...settings, banners: settings.banners.filter(b => b.id !== id) });
  };

  return (
    <div className="p-6">
      <header className="mb-10">
        <h1 className="text-2xl font-black text-gray-800 uppercase tracking-tight">Galeria de Mídia</h1>
        <p className="text-gray-500">Gerencie as imagens usadas em banners e produtos.</p>
      </header>

      <div className="bg-white p-6 rounded-2xl border shadow-sm mb-8">
        <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Adicionar nova URL de imagem</label>
        <div className="flex gap-4">
          <input 
            type="text" 
            value={newUrl}
            onChange={e => setNewUrl(e.target.value)}
            className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-gray-200"
            placeholder="https://exemplo.com/imagem.jpg"
          />
          <button onClick={handleAdd} className="bg-gray-900 text-white px-8 rounded-xl font-bold text-xs uppercase">Adicionar</button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {settings.banners.map(img => (
          <div key={img.id} className="group relative aspect-square bg-gray-100 rounded-2xl overflow-hidden border">
            <img src={img.imageUrl} className="w-full h-full object-cover" alt="Galeria" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button 
                onClick={() => handleDelete(img.id)}
                className="bg-red-600 text-white p-3 rounded-full hover:scale-110 transition-transform"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              </button>
            </div>
          </div>
        ))}
        {settings.banners.length === 0 && <p className="col-span-full py-20 text-center text-gray-300 italic">Nenhuma imagem na galeria.</p>}
      </div>
    </div>
  );
};
