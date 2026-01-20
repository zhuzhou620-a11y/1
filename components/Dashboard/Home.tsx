import React from 'react';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface HomeProps {
  onSelectTool: (tool: ToolType) => void;
}

const Home: React.FC<HomeProps> = ({ onSelectTool }) => {
  return (
    <div className="p-6 lg:p-12 overflow-y-auto h-full scrollbar-hide">
      {/* 紧凑型 Hero Section */}
      <div className="relative mb-10 rounded-[40px] overflow-hidden min-h-[240px] lg:min-h-[280px] flex flex-col md:flex-row bg-white border border-slate-100 soft-shadow">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-emerald-50/30 to-transparent pointer-events-none"></div>
        
        <div className="relative z-10 w-full flex flex-col md:flex-row items-center p-8 lg:p-14 gap-10">
          <div className="flex-1 text-center md:text-left">
            <div className="inline-block px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] mb-4 border border-emerald-100">
              Fresh AI Studio
            </div>
            <h1 className="text-3xl lg:text-5xl font-black mb-4 tracking-tight leading-tight text-slate-900">
              极致简约的 <span className="text-emerald-500">视觉创作</span>
            </h1>
            <p className="text-sm lg:text-lg text-slate-400 font-semibold max-w-lg mb-8 leading-relaxed mx-auto md:mx-0">
              闲妖集 AI 提供高精度、低延迟的图像处理工具，让每一次点击都充满灵感。
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <button 
                onClick={() => onSelectTool(ToolType.MAGIC_ERASER)}
                className="px-8 py-3.5 bg-emerald-600 text-white rounded-2xl font-black hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-100 active:scale-95 text-sm"
              >
                快速开始
              </button>
            </div>
          </div>

          <div className="hidden md:block w-40 h-40 lg:w-48 lg:h-48 bg-emerald-50 rounded-[40px] rotate-6 flex items-center justify-center border border-emerald-100 shadow-inner">
             <i className="fa-solid fa-wand-magic-sparkles text-6xl text-emerald-500/50"></i>
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between px-3">
        <h2 className="text-lg font-black text-slate-800 flex items-center gap-3">
          <div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div> 核心工具集
        </h2>
        <button className="text-[11px] font-black text-slate-400 hover:text-emerald-500 transition-colors uppercase tracking-[0.2em]">
          查看全部 <i className="fa-solid fa-angle-right ml-1"></i>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {TOOLS.map((tool) => (
          <div 
            key={tool.id}
            onClick={() => onSelectTool(tool.id)}
            className="group relative p-7 bg-white rounded-[32px] border border-slate-50 hover:border-emerald-200 transition-all duration-300 cursor-pointer hover:-translate-y-1.5 soft-shadow"
          >
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tool.color} flex items-center justify-center text-white text-xl mb-6 shadow-md group-hover:scale-110 transition-all`}>
              <i className={`fa-solid ${tool.icon}`}></i>
            </div>
            <h3 className="text-base font-black mb-2 text-slate-900 group-hover:text-emerald-600 transition-colors">{tool.label}</h3>
            <p className="text-slate-400 font-bold leading-relaxed text-xs line-clamp-2">
              {tool.description}
            </p>
            <div className="mt-6 flex items-center text-[10px] font-black text-emerald-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all">
              立即进入 <i className="fa-solid fa-arrow-right-long ml-2"></i>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;