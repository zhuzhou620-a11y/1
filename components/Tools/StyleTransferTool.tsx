
import React, { useState, useRef } from 'react';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface StylePreset {
  id: string;
  name: string;
  icon: string;
  instruction: string;
  color: string;
}

const STYLE_PRESETS: StylePreset[] = [
  { id: 'anime', name: '日系动漫', icon: 'fa-clapperboard', instruction: '2D anime style', color: 'from-blue-400 to-indigo-500' },
  { id: 'cyberpunk', name: '赛博朋克', icon: 'fa-bolt', instruction: 'cyberpunk aesthetic', color: 'from-purple-500 to-fuchsia-600' },
  { id: 'oil', name: '经典油画', icon: 'fa-palette', instruction: 'classical oil painting', color: 'from-amber-600 to-orange-700' },
  { id: 'sketch', name: '艺术素描', icon: 'fa-pen-nib', instruction: 'professional pencil sketch', color: 'from-slate-400 to-slate-600' },
  { id: 'ukiyo', name: '浮世绘', icon: 'fa-sun', instruction: 'Japanese Ukiyo-e style', color: 'from-red-500 to-rose-600' },
  { id: 'voxel', name: '3D 像素', icon: 'fa-cube', instruction: '3D voxel art style', color: 'from-emerald-400 to-teal-500' },
  { id: 'watercolor', name: '清透水彩', icon: 'fa-droplet', instruction: 'watercolor painting', color: 'from-sky-400 to-blue-500' },
  { id: 'comic', name: '美式漫威', icon: 'fa-mask', instruction: 'American comic book style', color: 'from-yellow-500 to-orange-500' },
];

interface StyleTransferToolProps {
  onPreview: (url: string) => void;
}

const StyleTransferTool: React.FC<StyleTransferToolProps> = ({ onPreview }) => {
  const [image, setImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<string>(STYLE_PRESETS[0].id);
  const [customPrompt, setCustomPrompt] = useState('');
  
  const gemini = GeminiService.getInstance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolDef = TOOLS.find(t => t.id === ToolType.STYLE_TRANSFER);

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

  const handleProcess = async () => {
    if (!image) return;
    setIsProcessing(true);
    const preset = STYLE_PRESETS.find(p => p.id === selectedStyle);
    const inst = `Style: ${preset?.instruction}. Details: ${customPrompt}`;
    const result = await gemini.editImage(image, inst);
    if (result) setResultImage(result);
    setIsProcessing(false);
  };

  return (
    <div className="h-[calc(100vh-64px)] overflow-y-auto bg-slate-950 p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-10">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${toolDef?.color} flex items-center justify-center text-white`}><i className={`fa-solid ${toolDef?.icon}`}></i></div>
          <h2 className="text-4xl font-black tracking-tight">{toolDef?.label}</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-8">
            <div onClick={() => !image && fileInputRef.current?.click()} className="aspect-[4/3] glass rounded-3xl border-2 border-dashed flex items-center justify-center cursor-pointer relative overflow-hidden">
              {image ? <img src={image} onClick={() => onPreview(image)} className="w-full h-full object-contain cursor-zoom-in" alt="Source" /> : <div className="text-slate-500">上传待转换图片</div>}
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {STYLE_PRESETS.map((p) => (
                <button key={p.id} onClick={() => setSelectedStyle(p.id)} className={`p-4 rounded-2xl border ${selectedStyle === p.id ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400' : 'border-white/5 bg-slate-900/50 text-slate-500'}`}>{p.name}</button>
              ))}
            </div>
            <button onClick={handleProcess} disabled={!image || isProcessing} className="w-full py-5 rounded-2xl font-black text-lg bg-indigo-600 text-white transition-all">{isProcessing ? '处理中...' : '立即生成'}</button>
          </div>

          <div className="lg:col-span-8 flex flex-col glass rounded-[40px] border border-white/5 bg-slate-900/20 p-8 items-center justify-center min-h-[500px] relative overflow-hidden group">
            {resultImage ? (
              <div className="w-full flex flex-col items-center gap-6">
                 <img src={resultImage} onClick={() => onPreview(resultImage)} className="max-w-full max-h-[450px] object-contain cursor-zoom-in rounded-2xl shadow-2xl" alt="Result" />
                 <button onClick={() => { const l=document.createElement('a'); l.href=resultImage; l.download='style.png'; l.click(); }} className="px-8 py-3 bg-white text-slate-950 rounded-xl font-bold">下载作品</button>
              </div>
            ) : (
              <div className="flex flex-col items-center text-slate-600 gap-6"><i className="fa-solid fa-wand-magic-sparkles text-4xl"></i><p>准备就绪</p></div>
            )}
            {isProcessing && <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center z-20"><div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div><p className="text-white">正在艺术化重构...</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StyleTransferTool;
