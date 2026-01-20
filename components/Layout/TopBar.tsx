import React, { useState, useEffect } from 'react';

const TopBar: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="h-16 glass border-b border-slate-100 fixed top-0 left-20 lg:left-64 right-0 z-40 px-8 flex items-center justify-between transition-all">
      <div className="flex items-center gap-8">
        <nav className="flex items-center gap-8">
          <a href="#" className="text-emerald-600 font-extrabold text-sm border-b-2 border-emerald-500 pb-5 pt-5 -mb-px">控制面板</a>
          <a href="#" className="text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors">素材库</a>
        </nav>
      </div>

      <div className="flex items-center gap-6">
        {deferredPrompt && (
          <button 
            onClick={handleInstallClick}
            className="flex items-center gap-2.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl border border-emerald-100 text-xs font-black transition-all"
          >
            <i className="fa-solid fa-cloud-arrow-down"></i>
            安装应用
          </button>
        )}
        
        <button className="p-2.5 text-slate-400 hover:text-emerald-600 bg-slate-50 rounded-xl transition-all">
          <i className="fa-solid fa-bell text-lg"></i>
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-slate-100">
           <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shadow-sm">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
           </div>
           <div className="hidden xl:block">
              <p className="text-xs font-black text-slate-800 leading-none">访客访客</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;