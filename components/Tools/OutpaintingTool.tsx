
import React, { useState, useRef } from 'react';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface OutpaintingToolProps {
  onPreview: (url: string) => void;
}

const OutpaintingTool: React.FC<OutpaintingToolProps> = ({ onPreview }) => {
  const [image, setImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [targetRatio, setTargetRatio] = useState<'16:9' | '4:3' | '1:1' | '21:9'>('16:9');
  
  const gemini = GeminiService.getInstance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolDef = TOOLS.find(t => t.id === ToolType.OUTPAINTING);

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

  const handleOutpaint = async () => {
    if (!image) return;
    setIsProcessing(true);
    
    // 指令引导 Gemini 进行扩图补全
    const instruction = `Outpainting task: Extend the scene of this image to a ${targetRatio} aspect ratio. Imagine and generate the surroundings naturally, maintaining the same artistic style, lighting, texture, and content continuity. The original image should be the central focus, and the new areas should blend seamlessly.`;

    try {
      const result = await gemini.editImage(image, instruction);
      if (result) setResultImage(result);
    } catch (err) {
      console.error("扩图失败:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] overflow-y-auto bg-slate-950 p-6 lg:p-10 scrollbar-hide">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 items-start mb-10">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${toolDef?.color} flex items-center justify-center text-white shadow-lg`}>
                <i className={`fa-solid ${toolDef?.icon}`}></i>
              </div>
              <h2 className="text-4xl font-black tracking-tight">{toolDef?.label}</h2>
            </div>
            <p className="text-slate-400 text-lg">
              突破画面边界。AI 智能感知场景，为您无缝补全背景，让构图从此不再受限。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* 左侧控制区 */}
          <div className="lg:col-span-4 space-y-6">
            <div 
              onClick={() => !image && fileInputRef.current?.click()}
              className={`aspect-square glass rounded-[32px] border-2 border-dashed flex flex-col items-center justify-center p-4 transition-all cursor-pointer group overflow-hidden relative ${
                image ? 'border-emerald-500/50' : 'border-white/10 hover:border-emerald-500/30'
              }`}
            >
              {image ? (
                <div className="relative w-full h-full">
                  <img src={image} onClick={() => onPreview(image)} className="w-full h-full object-contain cursor-zoom-in" alt="Original" />
                  <button 
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    className="absolute bottom-4 right-4 p-3 bg-black/60 text-white rounded-xl backdrop-blur-md"
                  >
                    <i className="fa-solid fa-rotate"></i> 重选
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 text-slate-500">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-2xl group-hover:scale-110 group-hover:text-emerald-400 transition-all">
                    <i className="fa-solid fa-file-image"></i>
                  </div>
                  <p className="font-bold">上传原始图片</p>
                </div>
              )}
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
            </div>

            <div className="space-y-4">
               <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">目标画幅</h4>
               <div className="grid grid-cols-2 gap-3">
                  {(['16:9', '4:3', '1:1', '21:9'] as const).map((ratio) => (
                    <button 
                      key={ratio}
                      onClick={() => setTargetRatio(ratio)}
                      className={`py-3 rounded-xl border text-sm font-bold transition-all ${
                        targetRatio === ratio 
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' 
                          : 'border-white/5 bg-slate-900/50 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
               </div>
            </div>

            <button
              onClick={handleOutpaint}
              disabled={!image || isProcessing}
              className={`w-full py-5 rounded-2xl font-black text-lg shadow-2xl transition-all flex items-center justify-center gap-3 ${
                !image || isProcessing
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20 hover:-translate-y-1'
              }`}
            >
              {isProcessing ? (
                <><i className="fa-solid fa-spinner fa-spin"></i> 正在延伸视野...</>
              ) : (
                <><i className="fa-solid fa-wand-magic-sparkles"></i> 开始智能扩图</>
              )}
            </button>
          </div>

          {/* 右侧预览区 */}
          <div className="lg:col-span-8">
            <div className="glass rounded-[48px] border border-white/5 bg-slate-900/20 p-8 flex items-center justify-center relative min-h-[600px] overflow-hidden group">
              {resultImage ? (
                <div className="w-full h-full flex flex-col items-center gap-6">
                   <div className="relative w-full flex-1 rounded-3xl overflow-hidden shadow-2xl bg-black/40">
                     <img src={resultImage} onClick={() => onPreview(resultImage)} className="w-full h-full object-contain cursor-zoom-in" alt="Outpainted Result" />
                     <div className="absolute top-4 left-4 px-3 py-1 bg-emerald-500 rounded-lg text-[10px] font-bold text-white shadow-lg">
                       视野已扩展
                     </div>
                   </div>
                   <div className="flex gap-4">
                     <button 
                       onClick={() => {
                         const link = document.createElement('a');
                         link.href = resultImage;
                         link.download = `outpaint-${Date.now()}.png`;
                         link.click();
                       }}
                       className="px-8 py-3 bg-white text-slate-950 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all flex items-center gap-2"
                     >
                       <i className="fa-solid fa-download"></i> 保存高清图
                     </button>
                     <button onClick={() => setResultImage(null)} className="px-8 py-3 glass text-white rounded-xl font-bold text-sm hover:bg-white/10 transition-all">
                       重置
                     </button>
                   </div>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center max-w-sm gap-6">
                  <div className="w-24 h-24 rounded-full bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center relative">
                     <i className="fa-solid fa-maximize text-4xl text-slate-800"></i>
                     {isProcessing && (
                       <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                     )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-white">等待处理</h3>
                    <p className="text-sm text-slate-500">
                      选择一张图片并设定目标比例，AI 将为您智能补全画面边缘，创造更广阔的视觉空间。
                    </p>
                  </div>
                </div>
              )}

              {/* 加载动画 */}
              {isProcessing && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center z-20">
                   <div className="relative mb-8">
                     <div className="w-24 h-24 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
                     <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fa-solid fa-expand text-emerald-400 text-2xl animate-pulse"></i>
                     </div>
                   </div>
                   <p className="text-white font-black text-2xl">正在智能感知并延伸场景...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OutpaintingTool;
