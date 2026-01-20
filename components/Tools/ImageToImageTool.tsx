
import React, { useState, useRef } from 'react';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface ImageToImageToolProps {
  onPreview: (url: string) => void;
}

const PRESETS = [
  { label: '改变背景', prompt: 'Keep the main subject exactly as is, but change the background to a breathtaking futuristic cyberpunk city at night with neon lights.' },
  { label: '添加物品', prompt: 'Add a cute robotic pet sitting next to the main subject, ensure consistent lighting and shadows.' },
  { label: '改变材质', prompt: 'Re-imagine the entire scene as if it were made entirely of colorful LEGO bricks.' },
  { label: '季节变换', prompt: 'Transform the scene into a snowy winter wonderland with soft falling snowflakes and frozen textures.' },
];

const ImageToImageTool: React.FC<ImageToImageToolProps> = ({ onPreview }) => {
  const [image, setImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const gemini = GeminiService.getInstance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolDef = TOOLS.find(t => t.id === ToolType.IMAGE_TO_IMAGE);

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
    if (!image || !prompt.trim()) return;
    setIsProcessing(true);
    
    // 构造指令，强调维持结构的同时进行局部或风格修改
    const instruction = `Image Variation Task: Use the provided image as a strong structural reference. Apply the following modification: ${prompt}. Maintain high fidelity to the original subject's pose and composition while seamlessly integrating the requested changes. Professional digital art style, 4k resolution, cinematic lighting.`;

    try {
      const result = await gemini.editImage(image, instruction);
      if (result) setResultImage(result);
    } catch (err) {
      console.error("生成失败:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const applyPreset = (presetPrompt: string) => {
    setPrompt(presetPrompt);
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
              不仅仅是生成，更是重塑。上传图片并下达指令，AI 将精准理解并执行您的修改意图。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* 左侧：输入与控制 */}
          <div className="lg:col-span-5 space-y-6">
            <div 
              onClick={() => !image && fileInputRef.current?.click()}
              className={`aspect-[4/3] glass rounded-[32px] border-2 border-dashed flex flex-col items-center justify-center p-4 transition-all cursor-pointer group overflow-hidden relative ${
                image ? 'border-indigo-500/50' : 'border-white/10 hover:border-indigo-500/30'
              }`}
            >
              {image ? (
                <div className="relative w-full h-full">
                  <img src={image} onClick={() => onPreview(image)} className="w-full h-full object-contain cursor-zoom-in" alt="Source" />
                  <button 
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    className="absolute bottom-4 right-4 p-3 bg-black/60 text-white rounded-xl backdrop-blur-md"
                  >
                    <i className="fa-solid fa-rotate"></i> 重选参考图
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 text-slate-500">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-2xl group-hover:scale-110 group-hover:text-indigo-400 transition-all">
                    <i className="fa-solid fa-upload"></i>
                  </div>
                  <p className="font-bold">上传修改参考图</p>
                </div>
              )}
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
            </div>

            <div className="space-y-4">
               <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">修改指令</h4>
               <textarea 
                 placeholder="描述您想对图片进行的修改 (例如：把背景换成火星，或者把人物的衣服换成深蓝色...)"
                 value={prompt}
                 onChange={(e) => setPrompt(e.target.value)}
                 className="w-full h-32 bg-slate-900 border border-white/5 rounded-2xl p-4 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none placeholder:text-slate-600 transition-all"
               />
               
               <div className="space-y-2">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">常用预设</p>
                 <div className="flex flex-wrap gap-2">
                    {PRESETS.map((p, idx) => (
                      <button 
                        key={idx}
                        onClick={() => applyPreset(p.prompt)}
                        className="px-3 py-1.5 glass border border-white/5 hover:border-indigo-500/40 rounded-lg text-[10px] font-bold text-slate-400 hover:text-indigo-400 transition-all"
                      >
                        {p.label}
                      </button>
                    ))}
                 </div>
               </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!image || !prompt.trim() || isProcessing}
              className={`w-full py-5 rounded-2xl font-black text-lg shadow-2xl transition-all flex items-center justify-center gap-3 ${
                !image || !prompt.trim() || isProcessing
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20 hover:-translate-y-1 active:scale-95'
              }`}
            >
              {isProcessing ? (
                <><i className="fa-solid fa-spinner fa-spin"></i> 正在重塑画面...</>
              ) : (
                <><i className="fa-solid fa-wand-sparkles"></i> 立即开始修改</>
              )}
            </button>
          </div>

          {/* 右侧：结果展示 */}
          <div className="lg:col-span-7">
            <div className="glass rounded-[48px] border border-white/5 bg-slate-900/20 p-8 flex items-center justify-center relative min-h-[600px] overflow-hidden group">
              {resultImage ? (
                <div className="w-full h-full flex flex-col items-center gap-6">
                   <div className="relative w-full flex-1 rounded-3xl overflow-hidden shadow-2xl bg-black/40 border border-white/10">
                     <img src={resultImage} onClick={() => onPreview(resultImage)} className="w-full h-full object-contain cursor-zoom-in" alt="Modified Result" />
                     <div className="absolute top-4 left-4 px-3 py-1 bg-indigo-500 rounded-lg text-[10px] font-bold text-white shadow-lg uppercase tracking-widest">
                       Processed
                     </div>
                   </div>
                   <div className="flex gap-4">
                     <button 
                       onClick={() => {
                         const link = document.createElement('a');
                         link.href = resultImage;
                         link.download = `variation-${Date.now()}.png`;
                         link.click();
                       }}
                       className="px-10 py-3.5 bg-white text-slate-950 rounded-xl font-black text-sm hover:bg-slate-200 transition-all flex items-center gap-2 shadow-xl"
                     >
                       <i className="fa-solid fa-download"></i> 保存高清修改图
                     </button>
                     <button onClick={() => setResultImage(null)} className="px-8 py-3.5 glass text-white rounded-xl font-bold text-sm hover:bg-white/10 transition-all">
                       放弃修改
                     </button>
                   </div>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center max-w-sm gap-6">
                  <div className="w-24 h-24 rounded-full bg-indigo-500/5 border border-indigo-500/10 flex items-center justify-center relative">
                     <i className="fa-solid fa-palette text-4xl text-slate-800"></i>
                     {isProcessing && (
                       <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                     )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-white">等待指令注入</h3>
                    <p className="text-sm text-slate-500">
                      上传参考图并描述您的修改创意。Gemini 将在保留原始结构的基础上，为您执行复杂的像素级重构。
                    </p>
                  </div>
                </div>
              )}

              {/* 全屏加载遮罩 */}
              {isProcessing && (
                <div className="absolute inset-0 bg-black/70 backdrop-blur-xl flex flex-col items-center justify-center z-20">
                   <div className="relative mb-8">
                     <div className="w-28 h-28 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
                     <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fa-solid fa-microchip text-indigo-400 text-3xl animate-pulse"></i>
                     </div>
                   </div>
                   <div className="text-center space-y-2">
                     <p className="text-white font-black text-2xl tracking-tighter">正在进行深度图像重构</p>
                     <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">AI Neural Processing...</p>
                   </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageToImageTool;
