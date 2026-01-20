
import React, { useState, useRef } from 'react';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface MagicEraserToolProps {
  onPreview: (url: string) => void;
}

/**
 * MagicEraserTool 组件
 * 核心功能：识别并消除图片中的文字、Logo、水印及杂物。
 */
const MagicEraserTool: React.FC<MagicEraserToolProps> = ({ onPreview }) => {
  const [image, setImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  
  const gemini = GeminiService.getInstance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolDef = TOOLS.find(t => t.id === ToolType.MAGIC_ERASER);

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

  const handleMagicErase = async () => {
    if (!image) return;
    setIsProcessing(true);
    
    // Optimized prompt for text removal and inpainting
    const instruction = `Magic Erase task: Detect and remove ALL text, logos, watermarks, and distracting objects from this image. Inpaint the removed areas naturally to match the surrounding background texture and lighting. The goal is a clean, professional version of the original image. ${customPrompt}`;

    try {
      const result = await gemini.editImage(image, instruction);
      if (result) setResultImage(result);
    } catch (err) {
      console.error("擦除失败:", err);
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
              智能识别图片文字，实现发丝级无痕擦除。无论是水印还是各类干扰元素，AI 都能为您还原纯净画面。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* 左侧控制区 */}
          <div className="lg:col-span-4 space-y-6">
            <div 
              onClick={() => !image && fileInputRef.current?.click()}
              className={`aspect-[4/3] glass rounded-[32px] border-2 border-dashed flex flex-col items-center justify-center p-4 transition-all cursor-pointer group overflow-hidden relative ${
                image ? 'border-orange-500/50' : 'border-white/10 hover:border-orange-500/30'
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
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-2xl group-hover:scale-110 group-hover:text-orange-400 transition-all">
                    <i className="fa-solid fa-file-image"></i>
                  </div>
                  <p className="font-bold">上传待处理图片</p>
                </div>
              )}
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
            </div>

            <div className="space-y-4">
               <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">高级微调</h4>
               <textarea 
                 placeholder="指定要删除的具体内容（可选，例如：仅删除右上角的水印）"
                 value={customPrompt}
                 onChange={(e) => setCustomPrompt(e.target.value)}
                 className="w-full h-24 bg-slate-900 border border-white/5 rounded-2xl p-4 text-sm text-white focus:ring-2 focus:ring-orange-500 outline-none resize-none placeholder:text-slate-600 transition-all"
               />
            </div>

            <button
              onClick={handleMagicErase}
              disabled={!image || isProcessing}
              className={`w-full py-5 rounded-2xl font-black text-lg shadow-2xl transition-all flex items-center justify-center gap-3 ${
                !image || isProcessing
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-orange-600 hover:bg-orange-500 text-white shadow-orange-600/20 hover:-translate-y-1'
              }`}
            >
              {isProcessing ? (
                <><i className="fa-solid fa-spinner fa-spin"></i> 正在深度擦除...</>
              ) : (
                <><i className="fa-solid fa-sparkles"></i> 一键清除内容</>
              )}
            </button>
          </div>

          {/* 右侧预览区 */}
          <div className="lg:col-span-8">
            <div className="glass rounded-[48px] border border-white/5 bg-slate-900/20 p-8 flex items-center justify-center relative min-h-[600px] overflow-hidden group">
              {resultImage ? (
                <div className="w-full h-full flex flex-col items-center gap-6">
                   <div className="relative w-full flex-1 rounded-3xl overflow-hidden shadow-2xl bg-black/40">
                     <img src={resultImage} onClick={() => onPreview(resultImage)} className="w-full h-full object-contain cursor-zoom-in" alt="Erased Result" />
                     <div className="absolute top-4 left-4 px-3 py-1 bg-orange-500 rounded-lg text-[10px] font-bold text-white shadow-lg">
                       处理完成
                     </div>
                   </div>
                   <div className="flex gap-4">
                     <button 
                       onClick={() => {
                         const link = document.createElement('a');
                         link.href = resultImage;
                         link.download = `erased-${Date.now()}.png`;
                         link.click();
                       }}
                       className="px-8 py-3 bg-white text-slate-950 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all flex items-center gap-2"
                     >
                       <i className="fa-solid fa-download"></i> 保存作品
                     </button>
                     <button onClick={() => setResultImage(null)} className="px-8 py-3 glass text-white rounded-xl font-bold text-sm hover:bg-white/10 transition-all">
                       重置
                     </button>
                   </div>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center max-w-sm gap-6">
                  <div className="w-24 h-24 rounded-full bg-orange-500/5 border border-orange-500/10 flex items-center justify-center relative">
                     <i className="fa-solid fa-eraser text-4xl text-slate-800"></i>
                     {isProcessing && (
                       <div className="absolute inset-0 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                     )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-white">等待处理</h3>
                    <p className="text-sm text-slate-500">
                      上传带干扰内容的图片，AI 将为您完美擦除多余元素，还原最纯净的视觉表达。
                    </p>
                  </div>
                </div>
              )}

              {/* 加载动画 */}
              {isProcessing && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center z-20">
                   <div className="relative mb-8">
                     <div className="w-24 h-24 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin"></div>
                     <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fa-solid fa-wand-magic-sparkles text-orange-400 text-2xl animate-pulse"></i>
                     </div>
                   </div>
                   <p className="text-white font-black text-2xl">正在重构背景像素...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MagicEraserTool;
