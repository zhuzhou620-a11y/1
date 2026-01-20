
import React, { useState, useRef } from 'react';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface ImageRefinementToolProps {
  onPreview: (url: string) => void;
}

const ImageRefinementTool: React.FC<ImageRefinementToolProps> = ({ onPreview }) => {
  const [image, setImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mode, setMode] = useState<'portrait' | 'product'>('portrait');
  const [strength, setStrength] = useState(50);
  
  const gemini = GeminiService.getInstance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolDef = TOOLS.find(t => t.id === ToolType.IMAGE_REFINEMENT);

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

  const handleRefine = async () => {
    if (!image) return;
    setIsProcessing(true);
    const inst = mode === 'portrait' ? `Portrait retouch, smooth skin, strength ${strength}` : `Product polish, remove dust, strength ${strength}`;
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
              {image ? <img src={image} onClick={() => onPreview(image)} className="w-full h-full object-contain cursor-zoom-in" alt="Original" /> : <span className="text-slate-500">上传待精修图片</span>}
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
            </div>
            <button onClick={handleRefine} disabled={!image || isProcessing} className="w-full py-5 rounded-2xl font-black text-lg bg-indigo-600 text-white">{isProcessing ? '精修中...' : '开始精修'}</button>
          </div>

          <div className="lg:col-span-8 flex flex-col min-h-[600px] glass rounded-[40px] border border-white/5 bg-slate-900/20 p-8 items-center justify-center relative overflow-hidden">
            {resultImage ? (
              <div className="w-full flex flex-col items-center gap-6">
                <img src={resultImage} onClick={() => onPreview(resultImage)} className="max-w-full max-h-[500px] object-contain cursor-zoom-in rounded-3xl shadow-2xl" alt="Refined" />
                <button onClick={() => { const l=document.createElement('a'); l.href=resultImage; l.download='refined.png'; l.click(); }} className="px-8 py-3 bg-white text-slate-950 rounded-xl font-bold">下载作品</button>
              </div>
            ) : (
              <div className="flex flex-col items-center text-slate-600 gap-6"><i className="fa-solid fa-magnifying-glass-chart text-4xl"></i><p>等候精修结果</p></div>
            )}
            {isProcessing && <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center z-20"><div className="w-20 h-20 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div><p className="text-white font-black">正在深度修复...</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageRefinementTool;
