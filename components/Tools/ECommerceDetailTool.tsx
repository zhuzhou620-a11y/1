
import React, { useState, useRef } from 'react';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface ECommerceDetailToolProps {
  onPreview: (url: string) => void;
}

const DESIGN_STYLES = [
  { 
    id: 'studio', 
    name: '影棚之光', 
    description: '专业影棚，明亮柔光，干净极简', 
    prompt: 'Professional high-end studio lighting, minimalist clean background, soft contact shadows, elegant sans-serif typography, catalog photography style.' 
  },
  { 
    id: 'cyber', 
    name: '潮酷未来', 
    description: '赛博风格，霓虹点缀，科技感', 
    prompt: 'Futuristic cyberpunk aesthetic, dark slate background with neon light leaks, holographic UI elements, bold geometric layouts, high-tech energy.' 
  },
  { 
    id: 'french', 
    name: '法式慵懒', 
    description: '优雅自然光，温暖色调，高端审美', 
    prompt: 'Elegant French chic style, warm natural afternoon sunlight through a window, cream and beige tones, luxury boutique atmosphere, high-end editorial layout.' 
  },
  { 
    id: 'retro', 
    name: '复古画报', 
    description: '经典复古，胶片质感，故事感', 
    prompt: 'Vintage 90s magazine ad style, film grain texture, warm retro color palette, classic serif typography, nostalgic storytelling composition.' 
  },
  { 
    id: 'forest', 
    name: '清新森系', 
    description: '户外自然，绿植环绕，呼吸感', 
    prompt: 'Outdoor natural organic style, soft bokeh green forest background, wooden textures, bright airy atmosphere, clean organic typography.' 
  },
  { 
    id: 'dreamy', 
    name: '梦幻甜心', 
    description: '马卡龙色，梦幻滤镜，少女心', 
    prompt: 'Dreamy pastel macaron color palette, soft focus dream-like lighting, playful rounded graphic elements, cute and feminine aesthetic, bright and cheerful.' 
  },
];

const ECommerceDetailTool: React.FC<ECommerceDetailToolProps> = ({ onPreview }) => {
  const [image, setImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [productTitle, setProductTitle] = useState('');
  const [productHighlights, setProductHighlights] = useState('');
  const [selectedStyle, setSelectedStyle] = useState(DESIGN_STYLES[0].id);
  
  const gemini = GeminiService.getInstance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolDef = TOOLS.find(t => t.id === ToolType.ECOMMERCE_DETAIL);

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
    
    const style = DESIGN_STYLES.find(s => s.id === selectedStyle);
    const instruction = `E-commerce Marketing Graphic Design Task (Professional Detail Page): 
    1. EXTRACT: Accurately isolate the product from the original image.
    2. DESIGN: Create a high-converting, professional marketing detail graphic in vertical format.
    3. STYLE: ${style?.prompt}. Ensure the new background and lighting are perfectly integrated with the product.
    4. COPY: Include the Title "${productTitle || 'Premium Choice'}" and Highlights "${productHighlights || 'Quality Excellence'}". 
    5. TYPOGRAPHY: Use beautiful, professionally arranged text overlays that complement the chosen style.
    6. QUALITY: Ultra-HD, 4k resolution, cinematic lighting, sharp details, zero artifacts.`;

    try {
      const result = await gemini.editImage(image, instruction);
      if (result) setResultImage(result);
    } catch (err) {
      console.error("生成失败:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadResult = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `ecommerce-detail-${selectedStyle}-${Date.now()}.png`;
    link.click();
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
              自动生成高品质电商详情图。智能排版、光影融合、文案修饰，一键出稿。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div 
              onClick={() => !image && fileInputRef.current?.click()}
              className={`aspect-video glass rounded-[32px] border-2 border-dashed flex flex-col items-center justify-center p-4 transition-all cursor-pointer group overflow-hidden relative ${
                image ? 'border-amber-500/50' : 'border-white/10 hover:border-amber-500/30'
              }`}
            >
              {image ? (
                <div className="relative w-full h-full">
                  <img src={image} onClick={() => onPreview(image)} className="w-full h-full object-contain cursor-zoom-in" alt="Source Product" />
                  <button 
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    className="absolute bottom-4 right-4 p-3 bg-black/60 text-white rounded-xl backdrop-blur-md"
                  >
                    <i className="fa-solid fa-rotate"></i> 更换产品
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 text-slate-500">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-2xl group-hover:scale-110 group-hover:text-amber-400 transition-all">
                    <i className="fa-solid fa-box"></i>
                  </div>
                  <p className="font-bold">上传产品白底图或实拍图</p>
                </div>
              )}
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
            </div>

            <div className="space-y-4">
               <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">产品标题</h4>
                  <input 
                    type="text" 
                    placeholder="例如：复古金属头戴式耳机" 
                    value={productTitle}
                    onChange={(e) => setProductTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 text-sm text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                  />
               </div>
               <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">核心卖点</h4>
                  <textarea 
                    placeholder="例如：无损音质 | 长效续航 | 经典复古设计" 
                    value={productHighlights}
                    onChange={(e) => setProductHighlights(e.target.value)}
                    className="w-full h-24 bg-slate-900 border border-white/5 rounded-xl p-4 text-sm text-white focus:ring-2 focus:ring-amber-500 outline-none resize-none transition-all"
                  />
               </div>
               <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">详情图风格</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {DESIGN_STYLES.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => setSelectedStyle(style.id)}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          selectedStyle === style.id 
                          ? 'border-amber-500 bg-amber-500/10' 
                          : 'border-white/5 bg-slate-900/50 hover:bg-slate-800'
                        }`}
                      >
                        <p className={`text-xs font-bold ${selectedStyle === style.id ? 'text-amber-400' : 'text-slate-300'}`}>{style.name}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{style.description}</p>
                      </button>
                    ))}
                  </div>
               </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!image || isProcessing}
              className={`w-full py-5 rounded-2xl font-black text-lg shadow-2xl transition-all flex items-center justify-center gap-3 ${
                !image || isProcessing
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white hover:-translate-y-1'
              }`}
            >
              {isProcessing ? (
                <><i className="fa-solid fa-spinner fa-spin"></i> AI 设计大师正在排版...</>
              ) : (
                <><i className="fa-solid fa-wand-magic-sparkles"></i> 智能生成详情图</>
              )}
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="glass rounded-[48px] border border-white/5 bg-slate-900/20 p-8 flex items-center justify-center relative min-h-[700px] overflow-hidden group">
              {resultImage ? (
                <div className="w-full h-full flex flex-col items-center gap-6">
                   <div className="relative w-full max-w-[400px] aspect-[9/16] rounded-3xl overflow-hidden shadow-2xl bg-white border border-white/10 group/img">
                     <img src={resultImage} onClick={() => onPreview(resultImage)} className="w-full h-full object-contain cursor-zoom-in" alt="E-commerce Detail" />
                     <div className="absolute top-4 left-4 px-3 py-1 bg-amber-600 rounded-lg text-[10px] font-bold text-white shadow-lg uppercase tracking-widest">
                       DESIGNED BY AI
                     </div>
                   </div>
                   <div className="flex gap-4">
                     <button 
                       onClick={downloadResult}
                       className="px-8 py-3 bg-white text-slate-950 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all flex items-center gap-2"
                     >
                       <i className="fa-solid fa-download"></i> 保存设计稿
                     </button>
                     <button onClick={() => setResultImage(null)} className="px-8 py-3 glass text-white rounded-xl font-bold text-sm hover:bg-white/10 transition-all">
                       重新生成
                     </button>
                   </div>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center max-w-sm gap-6">
                  <div className="w-24 h-24 rounded-full bg-amber-500/5 border border-amber-500/10 flex items-center justify-center relative">
                     <i className="fa-solid fa-rectangle-ad text-4xl text-slate-800"></i>
                     {isProcessing && (
                       <div className="absolute inset-0 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                     )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-white">详情图画布</h3>
                    <p className="text-sm text-slate-500">
                      请先上传产品图片，设置文案后选择您喜欢的视觉风格。AI 将会为您智能构建高转化的详情页背景与排版。
                    </p>
                  </div>
                </div>
              )}

              {isProcessing && (
                <div className="absolute inset-0 bg-black/70 backdrop-blur-xl flex flex-col items-center justify-center z-20">
                   <div className="relative mb-8 text-center">
                     <div className="w-28 h-28 border-4 border-amber-500/10 border-t-amber-500 rounded-full animate-spin mb-8 mx-auto"></div>
                     <p className="text-white font-black text-2xl tracking-tighter">AI 正在注入品牌灵魂...</p>
                     <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">Marketing Visuals in Progress...</p>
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

export default ECommerceDetailTool;
