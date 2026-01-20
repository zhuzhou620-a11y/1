
import React, { useState, useRef } from 'react';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface ClayModelRenderToolProps {
  onPreview: (url: string) => void;
}

const MATERIAL_PRESETS = [
  { id: 'mirror_reflection', name: '镜面反射', color: 'bg-indigo-50', prompt: 'perfectly polished chrome mirror surface, sharp crystal clear reflections, zero roughness, high metallic gloss, ray-traced reflections, premium finish' },
  { id: 'brushed_metal', name: '拉丝金属', color: 'bg-slate-300', prompt: 'brushed titanium metal, anisotropic reflections, high-end industrial design' },
  { id: 'frosted_glass', name: '磨砂玻璃', color: 'bg-sky-100', prompt: 'premium frosted translucent glass, subtle refraction, soft internal light' },
  { id: 'carbon_fiber', name: '碳纤维', color: 'bg-slate-800', prompt: 'woven carbon fiber texture, clear coat glossy finish, high-tech automotive material' },
  { id: 'matte_plastic', name: '哑光亲肤', color: 'bg-slate-100', prompt: 'soft-touch matte plastic, smooth surface, Apple-style minimalist material' },
  { id: 'gold_plating', name: '真金镀层', color: 'bg-amber-400', prompt: '24k polished gold plating, brilliant metallic reflections, luxury jewelry finish' },
  { id: 'ceramics', name: '精密陶瓷', color: 'bg-white', prompt: 'polished white ceramic, high-gloss finish, smooth clay-like elegant texture' },
];

const ClayModelRenderTool: React.FC<ClayModelRenderToolProps> = ({ onPreview }) => {
  const [image, setImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(MATERIAL_PRESETS[0].id);
  const [customMaterial, setCustomMaterial] = useState('');
  
  const gemini = GeminiService.getInstance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolDef = TOOLS.find(t => t.id === ToolType.CLAY_MODEL_RENDER);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setResultImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRender = async () => {
    if (!image) return;
    setIsProcessing(true);
    
    const material = MATERIAL_PRESETS.find(m => m.id === selectedMaterial);
    const instruction = `3D Product Visualization: Using the provided clay model or product photo as base structure, render it with ${customMaterial || material?.prompt}. 
    Environment: Studio lighting, soft ambient occlusion, clean white infinite background. 
    Output: Photorealistic Octane render style, 8k resolution, sharp details, consistent geometry. No extra text or logos.`;

    try {
      const result = await gemini.editImage(image, instruction);
      if (result) setResultImage(result);
    } catch (err) {
      console.error("渲染失败:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] overflow-y-auto bg-transparent p-6 lg:p-10 scrollbar-hide">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 items-start mb-10">
          <div className="flex-1">
            <h2 className="text-3xl font-black text-slate-800 flex items-center gap-4">
               <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${toolDef?.color} flex items-center justify-center text-white shadow-md`}>
                 <i className={`fa-solid ${toolDef?.icon} text-xl`}></i>
               </div>
               {toolDef?.label}
            </h2>
            <p className="text-sm font-semibold text-slate-400 mt-3">赋予白模灵魂。通过 AI 神经网络，为您的 3D 构想实时渲染物理精准的材质纹理。</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <div 
              onClick={() => !image && fileInputRef.current?.click()}
              className={`aspect-square bg-white rounded-[40px] border-2 border-dashed flex flex-col items-center justify-center p-6 transition-all cursor-pointer group overflow-hidden relative soft-shadow ${image ? 'border-emerald-500/30' : 'border-slate-100 hover:border-emerald-300'}`}
            >
              {image ? (
                <div className="relative w-full h-full">
                  <img src={image} onClick={() => onPreview(image)} className="w-full h-full object-contain cursor-zoom-in rounded-[32px]" alt="Model Source" />
                  <button onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }} className="absolute bottom-4 right-4 p-3.5 bg-white/90 text-slate-800 rounded-2xl shadow-xl backdrop-blur-md"><i className="fa-solid fa-rotate text-sm"></i></button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 text-slate-400">
                  <i className="fa-solid fa-cube text-5xl opacity-30"></i>
                  <p className="font-black text-xs uppercase tracking-widest">点击上传产品白模</p>
                </div>
              )}
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
            </div>

            <div className="bg-white rounded-[32px] p-8 border border-slate-100 soft-shadow space-y-6">
               <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">材质预设</h4>
                  <div className="grid grid-cols-3 gap-3">
                    {MATERIAL_PRESETS.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setSelectedMaterial(m.id)}
                        className={`group flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${selectedMaterial === m.id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-50 bg-slate-50 hover:bg-white'}`}
                      >
                        <div className={`w-8 h-8 rounded-full ${m.color} shadow-inner border border-black/5 group-hover:scale-110 transition-transform`}></div>
                        <span className={`text-[10px] font-black ${selectedMaterial === m.id ? 'text-emerald-700' : 'text-slate-500'}`}>{m.name}</span>
                      </button>
                    ))}
                  </div>
               </div>

               <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">自定义描述</h4>
                  <textarea 
                    placeholder="例如：蓝色哑光铝合金，边缘带有倒角高光..." 
                    value={customMaterial}
                    onChange={(e) => setCustomMaterial(e.target.value)}
                    className="w-full h-24 bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm text-slate-800 font-medium focus:ring-1 focus:ring-emerald-500 outline-none resize-none transition-all"
                  />
               </div>

               <button
                  onClick={handleRender}
                  disabled={!image || isProcessing}
                  className="w-full py-4.5 rounded-[24px] font-black text-base bg-slate-900 hover:bg-slate-800 text-white shadow-2xl disabled:opacity-50 transition-all flex items-center justify-center gap-3"
                >
                  {isProcessing ? <><i className="fa-solid fa-spinner fa-spin"></i> 正在处理渲染</> : <><i className="fa-solid fa-wand-sparkles"></i> 开始物理渲染</>}
                </button>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="bg-white rounded-[56px] border border-slate-100 soft-shadow p-10 flex items-center justify-center relative min-h-[500px] lg:min-h-[650px] overflow-hidden">
              {resultImage ? (
                <div className="flex flex-col items-center gap-8 w-full">
                  <div className="relative w-full max-w-[550px] aspect-square bg-slate-50 rounded-[48px] border border-slate-100 p-10 shadow-inner">
                    <img src={resultImage} onClick={() => onPreview(resultImage)} className="w-full h-full object-contain cursor-zoom-in drop-shadow-2xl rounded-3xl" alt="Render Result" />
                    <div className="absolute top-6 left-6 px-4 py-1.5 bg-slate-900 rounded-xl text-[10px] font-black text-white uppercase tracking-[0.2em]">OCTANE RENDER ENGINE</div>
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => { const l=document.createElement('a'); l.href=resultImage; l.download='3d-render.png'; l.click(); }} className="px-10 py-3.5 bg-emerald-600 text-white rounded-2xl text-sm font-black shadow-xl shadow-emerald-100">保存高清作品</button>
                    <button onClick={() => setResultImage(null)} className="px-10 py-3.5 bg-slate-100 text-slate-500 rounded-2xl text-sm font-black">重置画布</button>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-5 opacity-20 group">
                  <i className="fa-solid fa-cube text-8xl group-hover:rotate-45 transition-transform duration-1000"></i>
                  <p className="text-sm font-black uppercase tracking-[0.3em]">等待 3D 材质映射...</p>
                </div>
              )}
              {isProcessing && (
                <div className="absolute inset-0 bg-white/70 backdrop-blur-md flex flex-col items-center justify-center rounded-[56px] z-20">
                   <div className="w-16 h-16 border-4 border-slate-900 border-t-transparent rounded-full animate-spin mb-6"></div>
                   <p className="text-sm font-black uppercase text-slate-900 tracking-[0.4em] animate-pulse">Computing Shader Paths...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClayModelRenderTool;
