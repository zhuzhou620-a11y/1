
import React, { useState, useEffect } from 'react';

const ScrollButtons: React.FC = () => {
  const [showTop, setShowTop] = useState(false);

  // 获取当前可见且可滚动的容器
  const getActiveScrollContainer = () => {
    const main = document.querySelector('main');
    if (!main) return null;
    // 查找当前显示的（block）且具有滚动条的子元素
    const activeTool = main.querySelector('.block.overflow-y-auto') as HTMLElement;
    return activeTool;
  };

  const handleScroll = () => {
    const container = getActiveScrollContainer();
    if (container) {
      setShowTop(container.scrollTop > 300);
    }
  };

  useEffect(() => {
    // 轮询或通过事件监听滚动状态
    const main = document.querySelector('main');
    if (main) {
      main.addEventListener('scroll', handleScroll, true);
    }
    return () => main?.removeEventListener('scroll', handleScroll, true);
  }, []);

  const scrollTo = (direction: 'top' | 'bottom') => {
    const container = getActiveScrollContainer();
    if (container) {
      container.scrollTo({
        top: direction === 'top' ? 0 : container.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="fixed bottom-10 right-10 flex flex-col gap-3 z-[60] animate-in fade-in slide-in-from-bottom-5 duration-500">
      {/* 向上按钮 */}
      <button
        onClick={() => scrollTo('top')}
        className={`w-14 h-14 rounded-2xl glass border border-white/20 flex items-center justify-center text-slate-500 hover:text-emerald-600 hover:border-emerald-500/30 transition-all duration-300 shadow-2xl active:scale-90 group ${showTop ? 'opacity-100' : 'opacity-0 pointer-events-none translate-y-2'}`}
        aria-label="回到顶部"
      >
        <i className="fa-solid fa-arrow-up text-lg group-hover:-translate-y-1 transition-transform"></i>
      </button>

      {/* 向下按钮 */}
      <button
        onClick={() => scrollTo('bottom')}
        className="w-14 h-14 rounded-2xl glass border border-white/20 flex items-center justify-center text-slate-500 hover:text-emerald-600 hover:border-emerald-500/30 transition-all duration-300 shadow-2xl active:scale-90 group"
        aria-label="移到底部"
      >
        <i className="fa-solid fa-arrow-down text-lg group-hover:translate-y-1 transition-transform"></i>
      </button>
      
      {/* 装饰性提示 */}
      <div className="absolute -left-20 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden lg:block">
         <span className="bg-slate-900 text-white text-[10px] font-black px-3 py-1.5 rounded-lg whitespace-nowrap shadow-xl">快速导航</span>
      </div>
    </div>
  );
};

export default ScrollButtons;
