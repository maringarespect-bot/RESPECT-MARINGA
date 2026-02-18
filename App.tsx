
import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Store, MapPin, Sparkles, Trash2, Image as ImageIcon, Loader2, Search } from 'lucide-react';
import { Business, GeolocationState } from './types';
import { generateBusinessInsights } from './services/gemini';

const App: React.FC = () => {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [userLocation, setUserLocation] = useState<GeolocationState>({ lat: -25.7479, lng: 28.2293 });

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn("Geolocation error:", error.message);
        }
      );
    }
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiEnhance = async () => {
    if (!name || !address) {
      alert("Please provide at least a name and address for AI enhancement.");
      return;
    }
    setIsGenerating(true);
    const insights = await generateBusinessInsights(name, address);
    if (insights) {
      // We could use this to auto-fill or just store for later
      alert(`AI Suggestion:\nCategory: ${insights.category}\nDescription: ${insights.description}`);
      return insights;
    }
    setIsGenerating(false);
    return null;
  };

  const handleSave = async () => {
    if (!name || !address) return;
    
    setIsGenerating(true);
    const insights = await generateBusinessInsights(name, address);
    
    const newBusiness: Business = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      address,
      description: insights?.description || "A new business in the directory.",
      category: insights?.category || "General",
      imageUrl: image || `https://picsum.photos/seed/${name}/400/300`,
      location: {
        lat: userLocation.lat + (Math.random() - 0.5) * 0.01,
        lng: userLocation.lng + (Math.random() - 0.5) * 0.01
      },
      createdAt: Date.now()
    };

    setBusinesses(prev => [newBusiness, ...prev]);
    resetForm();
    setIsGenerating(false);
  };

  const resetForm = () => {
    setName('');
    setAddress('');
    setImage(null);
    setShowForm(false);
  };

  const removeBusiness = (id: string) => {
    setBusinesses(prev => prev.filter(b => b.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 px-4 py-4 md:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Store className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">BizGrow</h1>
          </div>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full font-medium flex items-center gap-2 transition-all shadow-md active:scale-95"
          >
            {showForm ? <Trash2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? "Cancel" : "Add Business"}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-8 space-y-8">
        {showForm && (
          <section className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="p-6 border-b border-gray-50 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">New Business Registration</h2>
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                <Sparkles className="w-3 h-3" />
                AI-Ready
              </div>
            </div>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Business Name</label>
                  <input 
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Skyline Coffee"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Full Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="123 Main Street, City"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Business Image</label>
                  <label className="group flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-2xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all">
                    {image ? (
                      <img src={image} alt="Preview" className="w-full h-full object-cover rounded-2xl" />
                    ) : (
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <ImageIcon className="w-10 h-10 mb-3 text-gray-400 group-hover:text-blue-500 transition-colors" />
                        <p className="mb-2 text-sm text-gray-500 font-medium">Click to upload photo</p>
                        <p className="text-xs text-gray-400">PNG, JPG or WebP</p>
                      </div>
                    )}
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>

              <div className="space-y-4 flex flex-col">
                <div className="flex-1 bg-gray-100 rounded-2xl relative overflow-hidden flex items-center justify-center border border-gray-200 min-h-[200px]">
                  <div className="absolute inset-0 bg-[url('https://picsum.photos/id/10/800/600')] bg-cover opacity-30 grayscale" />
                  <div className="relative z-10 text-center p-6">
                    <MapPin className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-gray-700">Live Map Selection</p>
                    <p className="text-xs text-gray-500 mt-1 max-w-[200px] mx-auto">Clicking save will pin this business near your current coordinates.</p>
                  </div>
                </div>

                <div className="pt-4 space-y-3">
                  <button 
                    onClick={handleSave}
                    disabled={isGenerating || !name || !address}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
                  >
                    {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Store className="w-5 h-5" />}
                    Generate Smart Directory Entry
                  </button>
                  <p className="text-[10px] text-center text-gray-400 uppercase tracking-widest font-bold">Powered by Gemini AI</p>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">Marketplace Directory</h2>
            <div className="flex items-center gap-4">
               <div className="hidden md:flex items-center bg-white border border-gray-200 px-3 py-1.5 rounded-full shadow-sm">
                  <Search className="w-4 h-4 text-gray-400 mr-2" />
                  <input type="text" placeholder="Filter businesses..." className="bg-transparent border-none outline-none text-sm w-40" />
               </div>
               <span className="text-sm font-medium text-gray-500 bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm">
                {businesses.length} Total
               </span>
            </div>
          </div>

          {businesses.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
              <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Store className="text-gray-300 w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-gray-700">No businesses yet</h3>
              <p className="text-gray-400 max-w-xs mx-auto mt-2">Start growing your local ecosystem by adding your first business entry above.</p>
              <button 
                onClick={() => setShowForm(true)}
                className="mt-6 text-blue-600 font-bold text-sm hover:underline"
              >
                + Register New Business
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {businesses.map((biz) => (
                <article 
                  key={biz.id} 
                  className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all border border-gray-100 flex flex-col group overflow-hidden animate-in zoom-in-95 duration-200"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={biz.imageUrl} 
                      alt={biz.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                    <div className="absolute top-4 left-4">
                      <span className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-blue-600 shadow-sm">
                        {biz.category}
                      </span>
                    </div>
                    <button 
                      onClick={() => removeBusiness(biz.id)}
                      className="absolute top-4 right-4 bg-white/20 hover:bg-red-500 backdrop-blur-md p-2 rounded-full text-white transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-bold text-gray-900 leading-tight">{biz.name}</h3>
                    </div>
                    
                    <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-3">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{biz.address}</span>
                    </div>

                    <p className="text-gray-600 text-sm line-clamp-2 mb-4 leading-relaxed">
                      {biz.description}
                    </p>

                    <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Active</span>
                      </div>
                      <button className="text-blue-600 font-bold text-xs hover:text-blue-800 transition-colors">
                        View Profile →
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="bg-white border-t border-gray-100 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 grayscale opacity-50">
            <Store className="w-4 h-4" />
            <span className="text-sm font-bold tracking-tight">BizGrow Directory v1.0</span>
          </div>
          <p className="text-xs text-gray-400 font-medium">Built with React, Tailwind and Gemini Intelligence</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
