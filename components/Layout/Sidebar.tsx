import React from 'react';
import { ToolType } from '../../types';
import { TOOLS } from '../../constants';

interface SidebarProps {
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTool, setActiveTool }) => {
  return (
    <div className="w-20 lg:w-64 h-screen glass border-r border-slate-100 flex flex-col items-center py-8 fixed left-0 top-0 z-50 transition-all duration-300">
      <div 
        className="mb-10 flex items-center gap-3 px-6 w-full justify-center lg:justify-start cursor-pointer group"
        onClick={() => setActiveTool(ToolType.HOME)}
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-100 group-hover:scale-105 transition-all">
          <i className="fa-solid fa-leaf text-white text-lg"></i>
        </div>
        <span className="hidden lg:block font-extrabold text-xl tracking-tighter text-slate-800">
          闲妖集
        </span>
      </div>

      <nav className="flex-1 w-full space-y-2 px-4 overflow-y-auto scrollbar-hide">
        <button
          onClick={() => setActiveTool(ToolType.HOME)}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 group ${
            activeTool === ToolType.HOME
              ? 'bg-emerald-50 text-emerald-600 border border-emerald-100/50'
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
          }`}
        >
          <div className={`w-6 flex justify-center text-lg ${activeTool === ToolType.HOME ? 'text-emerald-500' : ''}`}>
            <i className="fa-solid fa-house-chimney"></i>
          </div>
          <span className="hidden lg:block font-bold text-sm">首页</span>
        </button>

        <div className="py-4 px-4">
          <span className="hidden lg:block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">功能中心</span>
          <div className="lg:hidden h-[1px] bg-slate-100 w-full"></div>
        </div>

        {TOOLS.map((tool) => (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 group ${
              activeTool === tool.id
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100/50'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
          }`}
          >
            <div className={`w-6 flex justify-center text-lg transition-all group-hover:scale-110 ${
              activeTool === tool.id ? 'text-emerald-500' : ''
            }`}>
              <i className={`fa-solid ${tool.icon}`}></i>
            </div>
            <span className="hidden lg:block font-bold text-sm truncate">{tool.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto px-4 w-full pt-6 border-t border-slate-50">
        <button className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-400 hover:bg-slate-50 hover:text-slate-800 transition-all font-bold text-sm">
          <i className="fa-solid fa-gear w-6 text-center text-lg"></i>
          <span className="hidden lg:block">设置</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;