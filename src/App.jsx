import React, { useState, useEffect } from 'react';
import ISSTracker from './components/ISSTracker';
import NewsSection from './components/NewsSection';
import Analytics from './components/Analytics';
import Chatbot from './components/Chatbot';
import { Sun, Moon, LayoutDashboard, Globe, MessageSquare, Info } from 'lucide-react';
import { Toaster } from 'sonner';

function App() {
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  const [dashboardData, setDashboardData] = useState({
    iss: null,
    news: [],
    issHistory: []
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const handleISSUpdate = (data) => {
    setDashboardData(prev => ({
      ...prev,
      iss: data,
      issHistory: [...prev.issHistory.slice(-29), { time: new Date().toLocaleTimeString(), speed: data.speed }]
    }));
  };

  const handleNewsUpdate = (data) => {
    setDashboardData(prev => ({
      ...prev,
      news: data
    }));
  };

  return (
    <div className="min-h-screen pb-20 font-sans">
      <Toaster position="top-right" richColors />
      
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass border-b-0 mb-8 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            <LayoutDashboard size={22} />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              MISSION CONTROL
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Intelligence Center</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-6 mr-6">
            <a href="#iss" className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">ISS TRACKER</a>
            <a href="#news" className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">NEWS FEED</a>
            <a href="#analytics" className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">ANALYTICS</a>
          </div>
          
          <button 
            onClick={() => setIsDark(!isDark)}
            className="p-3 glass rounded-2xl hover:scale-110 active:scale-95 transition-all text-slate-600 dark:text-slate-300 border-none"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 space-y-12">
        
        {/* Hero Section */}
        <section id="iss" className="space-y-6">
          <div className="flex items-center gap-2">
            <Globe className="text-blue-600" />
            <h2 className="text-2xl font-black uppercase tracking-tight">Orbital Telemetry</h2>
          </div>
          <ISSTracker onDataUpdate={handleISSUpdate} />
        </section>

        {/* Analytics Section */}
        <section id="analytics" className="space-y-6">
          <div className="flex items-center gap-2">
            <Info className="text-indigo-600" />
            <h2 className="text-2xl font-black uppercase tracking-tight">Real-time Insights</h2>
          </div>
          <Analytics issHistory={dashboardData.issHistory} newsData={dashboardData.news} />
        </section>

        {/* News Section */}
        <section id="news" className="space-y-6">
          <NewsSection onNewsUpdate={handleNewsUpdate} />
        </section>

      </main>

      {/* Footer / Copyright */}
      <footer className="mt-20 py-10 border-t border-slate-200 dark:border-slate-800 text-center text-slate-400 text-sm">
        <p>© 2026 Mission Control Dashboard. Data provided by Open-Notify and NewsAPI.</p>
      </footer>

      {/* Chatbot Overlay */}
      <Chatbot dashboardData={dashboardData} />
    </div>
  );
}

export default App;
