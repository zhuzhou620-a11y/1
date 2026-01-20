import React, { useState } from 'react';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface LogoGenToolProps {
  onPreview: (url: string) => void;
}

const LOGO_STYLES = [
  { id: 'minimal', name: '极简', icon: 'fa-leaf', prompt: 'minimalist clean vector logo, simple geometric shapes, flat design' },
  { id: 'tech', name: '科技', icon: 'fa-microchip', prompt: 'futuristic technology logo, sharp lines, neon blue' },
  { id: 'luxury', name: '尊奢', icon: 'fa-crown', prompt: 'luxury premium brand logo, elegant typography' },
  { id: 'retro', name: '复古', icon: 'fa-clock', prompt: 'vintage badge logo, retro typography' },
];

const LogoGenTool: React.FC<LogoGenToolProps> = ({ onPreview }) => {
  const [brandName, setBrandName] = useState('');
  const [industry, setIndustry] = useState('');
  const [selectedStyle, setSelectedStyle] = useState(LOGO_STYLES[0].id);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const gemini = GeminiService.getInstance();
  const toolDef = TOOLS.find(t => t.id === ToolType.LOGO_GEN);

  const handleGenerate = async () => {
    if (!brandName.trim()) return;
    setIsGenerating(true);
    const style = LOGO_STYLES.find(s => s.id === selectedStyle);
    const prompt = `Logo Design: brand "${brandName}", Industry: ${industry || 'General'}, Style: ${style?.prompt}. Clean vector, white background, high-end.`;

    try {
      const result = await gemini.generateImage(prompt, '1:1');
      if (result) setResultImage(result);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="h-[calc(100vh-48px)] overflow-y-auto bg-transparent p-4 lg:p-6 scrollbar-hide">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${toolDef?.color} flex items-center justify-center text-white shadow-sm`}>
            <i className={`fa-solid ${toolDef?.icon} text-sm`}></i>
          </div>
          <h2 className="text-xl font-bold text-slate-800">{toolDef?.label}</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 soft-shadow space-y-5">
               <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-2 block">品牌名称</label>
                    <input 
                      type="text" 
                      placeholder="输入品牌名称" 
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs text-slate-800 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-2 block">行业关键词</label>
                    <input 
                      type="text" 
                      placeholder="例如：科技、美食" 
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs text-slate-800 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
               </div>

               <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase mb-3 block">视觉风格</label>
                  <div className="grid grid-cols-2 gap-2">
                    {LOGO_STYLES.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => setSelectedStyle(style.id)}
                        className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2 ${
                          selectedStyle === style.id 
                          ? 'border-emerald-500 bg-emerald-50' 
                          : 'border-slate-50 bg-slate-50 hover:bg-white'
                        }`}
                      >
                        <i className={`fa-solid ${style.icon} text-xs ${selectedStyle === style.id ? 'text-emerald-500' : 'text-slate-400'}`}></i>
                        <span className={`text-[10px] font-bold ${selectedStyle === style.id ? 'text-emerald-700' : 'text-slate-500'}`}>{style.name}</span>
                      </button>
                    ))}
                  </div>
               </div>

               <button
                  onClick={handleGenerate}
                  disabled={!brandName.trim() || isGenerating}
                  className="w-full py-3.5 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-100 disabled:opacity-50 transition-all"
                >
                  {isGenerating ? '处理中...' : '生成 LOGO'}
                </button>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="bg-white rounded-[40px] border border-slate-100 soft-shadow p-8 flex items-center justify-center relative min-h-[400px] lg:min-h-[500px]">
              {resultImage ? (
                <div className="flex flex-col items-center gap-6">
                  <img src={resultImage} onClick={() => onPreview(resultImage)} className="max-w-full max-h-[350px] rounded-2xl shadow-lg border border-slate-100 cursor-zoom-in" alt="Result" />
                  <div className="flex gap-3">
                    <button onClick={() => { const l=document.createElement('a'); l.href=resultImage; l.download='logo.png'; l.click(); }} className="px-6 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold">下载</button>
                    <button onClick={() => setResultImage(null)} className="px-6 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold">重置</button>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-3 opacity-30">
                  <i className="fa-solid fa-signature text-5xl"></i>
                  <p className="text-xs font-bold">等待生成品牌标识</p>
                </div>
              )}
              {isGenerating && (
                <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center rounded-[40px]">
                   <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogoGenTool;