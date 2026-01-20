
import React, { useState, useRef } from 'react';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface ProductWhiteBGToolProps {
  onPreview: (url: string) => void;
}

const ProductWhiteBGTool: React.FC<ProductWhiteBGToolProps> = ({ onPreview }) => {
  const [image, setImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [shadowStrength, setShadowStrength] = useState(30);
  
  const gemini = GeminiService.getInstance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolDef = TOOLS.find(t => t.id === ToolType.PRODUCT_WHITE_BG);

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

  const handleGenerate = async () => {
    if (!image) return;
    setIsProcessing(true);
    
    // 影棚级白底主图指令
    const instruction = `E-commerce product photography task: Remove the background of this product image and place it on a perfectly clean, pure solid white background (#FFFFFF). Center the product properly. Add professional studio lighting and a subtle, realistic soft contact shadow at the base to prevent the product from appearing as if it's floating. Output a high-quality 1:1 ratio image suitable for a premium product listing. Shadow strength: ${shadowStrength}%.`;

    try {
      const result = await gemini.editImage(image, instruction);
      if (result) setResultImage(result);
    } catch (err) {
      console.error("生成失败:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] overflow-y-auto bg-slate-950 p-6 lg:p-10 scrollbar-hide">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 items-start mb-8">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${toolDef?.color} flex items-center justify-center text-white shadow-lg`}>
                <i className={`fa-solid ${toolDef?.icon}`}></i>
              </div>
              <h2 className="text-4xl font-black tracking-tight">{toolDef?.label}</h2>
            </div>
            <p className="text-slate-400 text-lg">
              专为电商打造。一键将杂乱背景转化为专业摄影棚白底，提升转化率。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-6">
            <div 
              onClick={() => !image && fileInputRef.current?.click()}
              className={`aspect-square glass rounded-[32px] border-2 border-dashed flex flex-col items-center justify-center p-4 transition-all cursor-pointer group overflow-hidden relative ${
                image ? 'border-slate-500/50' : 'border-white/10 hover:border-slate-500/30'
              }`}
            >
              {image ? (
                <div className="relative w-full h-full">
                  <img src={image} onClick={() => onPreview(image)} className="w-full h-full object-contain cursor-zoom-in" alt="Product" />
                  <button 
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    className="absolute bottom-4 right-4 p-3 bg-black/60 text-white rounded-xl backdrop-blur-md"
                  >
                    <i className="fa-solid fa-rotate"></i> 重选
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 text-slate-500">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-2xl group-hover:scale-110 group-hover:text-white transition-all">
                    <i className="fa-solid fa-camera-retro"></i>
                  </div>
                  <p className="font-bold">上传产品原图</p>
                </div>
              )}
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
            </div>

            <div className="space-y-4">
               <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">阴影强度</h4>
                  <span className="text-[10px] font-black text-slate-400">{shadowStrength}%</span>
               </div>
               <input 
                 type="range" 
                 min="0" 
                 max="100" 
                 value={shadowStrength} 
                 onChange={(e) => setShadowStrength(parseInt(e.target.value))}
                 className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-slate-400"
               />
            </div>

            <button
              onClick={handleGenerate}
              disabled={!image || isProcessing}
              className={`w-full py-5 rounded-2xl font-black text-lg shadow-2xl transition-all flex items-center justify-center gap-3 ${
                !image || isProcessing
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-slate-200 hover:bg-white text-slate-950 shadow-white/5 hover:-translate-y-1'
              }`}
            >
              {isProcessing ? (
                <><i className="fa-solid fa-spinner fa-spin"></i> 正在渲染影棚效果...</>
              ) : (
                <><i className="fa-solid fa-wand-magic-sparkles"></i> 生成白底主图</>
              )}
            </button>
          </div>

          <div className="lg:col-span-8">
            <div className="glass rounded-[48px] border border-white/5 bg-slate-900/20 p-8 flex items-center justify-center relative min-h-[600px] overflow-hidden group">
              {resultImage ? (
                <div className="w-full h-full flex flex-col items-center gap-6">
                   <div className="relative w-full flex-1 rounded-3xl overflow-hidden shadow-2xl bg-white flex items-center justify-center border border-white/10">
                     <img src={resultImage} onClick={() => onPreview(resultImage)} className="w-full h-full object-contain cursor-zoom-in" alt="Main result" />
                     <div className="absolute top-4 left-4 px-3 py-1 bg-slate-950/80 backdrop-blur-md rounded-lg text-[10px] font-bold text-white shadow-lg">
                       STUDIO QUALITY
                     </div>
                   </div>
                   <div className="flex gap-4">
                     <button 
                       onClick={() => {
                         const link = document.createElement('a');
                         link.href = resultImage;
                         link.download = `product-whitebg-${Date.now()}.png`;
                         link.click();
                       }}
                       className="px-8 py-3 bg-white text-slate-950 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all flex items-center gap-2"
                     >
                       <i className="fa-solid fa-download"></i> 保存 1K 高清图
                     </button>
                     <button onClick={() => setResultImage(null)} className="px-8 py-3 glass text-white rounded-xl font-bold text-sm hover:bg-white/10 transition-all">
                       重置
                     </button>
                   </div>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center max-w-sm gap-6">
                  <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center relative">
                     <i className="fa-solid fa-lightbulb text-4xl text-slate-700"></i>
                     {isProcessing && (
                       <div className="absolute inset-0 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                     )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-white">影棚已就绪</h3>
                    <p className="text-sm text-slate-500">
                      上传产品图片，AI 将自动分析其形状与光影，生成一张完美中心化的、带柔和投影的专业级白底电商图。
                    </p>
                  </div>
                </div>
              )}

              {isProcessing && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center z-20">
                   <div className="relative mb-8">
                     <div className="w-24 h-24 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                     <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fa-solid fa-box text-white text-2xl animate-pulse"></i>
                     </div>
                   </div>
                   <p className="text-white font-black text-2xl">正在重塑影棚光影...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductWhiteBGTool;
