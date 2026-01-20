
import React, { useState, useRef } from 'react';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface AngleResult {
  angle: string;
  imageUrl?: string;
  isGenerating: boolean;
}

interface MultiAngleGenToolProps {
  onPreview: (url: string) => void;
}

const ANGLES = [
  { id: 'front', label: '正视图 (Front)', prompt: 'exact front view' },
  { id: 'side', label: '侧视图 (Side)', prompt: 'profile side view, 90 degree' },
  { id: 'back', label: '背视图 (Back)', prompt: 'view from behind' },
  { id: 'three-quarter', label: '四分之三视图 (3/4)', prompt: 'three-quarter perspective view' },
  { id: 'top', label: '顶视图 (Top)', prompt: 'view from above, top down perspective' },
  { id: 'bottom', label: '仰视图 (Bottom)', prompt: 'view from below, low angle perspective' },
  { id: 'isometric', label: '等轴测视图 (Isometric)', prompt: 'isometric view, 45 degrees from top and side' },
  { id: 'macro', label: '细节特写 (Macro)', prompt: 'extreme close-up view focusing on texture and intricate details' },
  { id: 'rear-three-quarter', label: '后侧视图 (Rear 3/4)', prompt: 'three-quarter view from the back side' },
  { id: 'birds-eye', label: '鸟瞰视图 (Bird\'s Eye)', prompt: 'high altitude bird\'s eye view from far above' },
];

const MultiAngleGenTool: React.FC<MultiAngleGenToolProps> = ({ onPreview }) => {
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [results, setResults] = useState<AngleResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedAngles, setSelectedAngles] = useState<string[]>(['front', 'side', 'back', 'three-quarter']);
  
  const gemini = GeminiService.getInstance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolDef = TOOLS.find(t => t.id === ToolType.MULTI_ANGLE_GEN);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setReferenceImage(event.target?.result as string);
        setResults([]);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleAngle = (id: string) => {
    if (isProcessing) return;
    setSelectedAngles(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const downloadImage = (url: string, angleName: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `multi-angle-${angleName.replace(/\s+/g, '-')}.png`;
    link.click();
  };

  const generateAllAngles = async () => {
    if (!referenceImage || selectedAngles.length === 0) return;
    setIsProcessing(true);
    
    // Initialize results with empty states for selected angles
    const initialResults = selectedAngles.map(id => ({ 
      angle: ANGLES.find(a => a.id === id)!.label, 
      isGenerating: true 
    }));
    setResults(initialResults);

    for (let i = 0; i < selectedAngles.length; i++) {
      const angleId = selectedAngles[i];
      const angleDef = ANGLES.find(a => a.id === angleId)!;
      
      const imageUrl = await gemini.generateStoryboardShot(
        referenceImage, 
        `Generate the exact same character or object but from a ${angleDef.prompt}. Maintain consistent colors, shapes, and features. Studio lighting, clean background.`, 
        "Professional Product Photography", 
        "1:1"
      );
      
      setResults(prev => prev.map((res, idx) => 
        idx === i ? { ...res, imageUrl: imageUrl || undefined, isGenerating: false } : res
      ));
    }
    setIsProcessing(false);
  };

  return (
    <div className="h-[calc(100vh-64px)] overflow-y-auto bg-slate-950 p-6 lg:p-10 scrollbar-hide">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 items-start mb-10">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${toolDef?.color} flex items-center justify-center text-white shadow-xl`}>
                <i className={`fa-solid ${toolDef?.icon} text-xl`}></i>
              </div>
              <h2 className="text-4xl font-black tracking-tight text-white">{toolDef?.label}</h2>
            </div>
            <p className="text-slate-400 text-lg font-medium">
              为角色或产品创建 360° 全方位视觉档案。支持工业级标准视角生成。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Panel: Upload & Selection */}
          <div className="lg:col-span-4 space-y-8">
            <div 
              onClick={() => !referenceImage && !isProcessing && fileInputRef.current?.click()} 
              className={`aspect-square glass rounded-[40px] border-2 border-dashed flex items-center justify-center relative overflow-hidden cursor-pointer group transition-all ${
                referenceImage ? 'border-cyan-500/30' : 'border-white/10 hover:border-cyan-500/30'
              }`}
            >
              {referenceImage ? (
                <div className="relative w-full h-full">
                  <img src={referenceImage} onClick={() => onPreview(referenceImage)} className="w-full h-full object-contain cursor-zoom-in" alt="Source" />
                  {!isProcessing && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                      className="absolute bottom-6 right-6 p-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl backdrop-blur-xl border border-white/10 transition-all shadow-2xl"
                    >
                      <i className="fa-solid fa-camera-rotate"></i>
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-6 text-slate-500 group-hover:text-cyan-400 transition-colors">
                  <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center text-4xl shadow-inner">
                    <i className="fa-solid fa-cloud-arrow-up"></i>
                  </div>
                  <p className="font-black text-sm uppercase tracking-widest">上传核心参考图</p>
                </div>
              )}
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleUpload} accept="image/*" />
            </div>

            {/* Perspective Selection */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">选择生成视角</h4>
              <div className="grid grid-cols-2 gap-2">
                {ANGLES.map(angle => (
                  <button
                    key={angle.id}
                    disabled={isProcessing}
                    onClick={() => toggleAngle(angle.id)}
                    className={`px-4 py-3 rounded-2xl text-[10px] font-black transition-all border text-left flex items-center justify-between ${
                      selectedAngles.includes(angle.id)
                        ? 'bg-cyan-500 border-cyan-400 text-white shadow-lg shadow-cyan-500/20'
                        : 'bg-slate-900/50 border-white/5 text-slate-500 hover:border-white/10 hover:text-slate-300'
                    }`}
                  >
                    <span className="truncate">{angle.label.split(' ')[0]}</span>
                    {selectedAngles.includes(angle.id) && <i className="fa-solid fa-check text-[8px]"></i>}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={generateAllAngles} 
              disabled={!referenceImage || isProcessing || selectedAngles.length === 0} 
              className={`w-full py-6 rounded-[32px] font-black text-xl shadow-2xl transition-all flex items-center justify-center gap-4 ${
                !referenceImage || isProcessing || selectedAngles.length === 0
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-600/30 hover:-translate-y-1'
              }`}
            >
              {isProcessing ? (
                <><i className="fa-solid fa-spinner fa-spin"></i> 渲染中 ({results.filter(r => !r.isGenerating).length}/{selectedAngles.length})</>
              ) : (
                <><i className="fa-solid fa-layer-group"></i> 生成全视角图</>
              )}
            </button>
          </div>

          {/* Right Panel: Grid of results */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 bg-slate-900/10 p-8 rounded-[48px] border border-white/5 min-h-[600px] content-start">
              {results.length > 0 ? results.map((res, i) => (
                <div key={i} className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="aspect-square glass rounded-[32px] border border-white/5 overflow-hidden relative group shadow-xl">
                    {res.imageUrl ? (
                      <>
                        <img 
                          src={res.imageUrl} 
                          onClick={() => onPreview(res.imageUrl!)} 
                          className="w-full h-full object-cover cursor-zoom-in hover:scale-110 transition-transform duration-700" 
                          alt={res.angle} 
                        />
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                             onClick={(e) => { e.stopPropagation(); downloadImage(res.imageUrl!, res.angle); }}
                             className="w-12 h-12 rounded-2xl bg-black/60 backdrop-blur-xl text-white flex items-center justify-center hover:bg-cyan-600 transition-colors shadow-2xl"
                             title="下载此视角"
                           >
                             <i className="fa-solid fa-download"></i>
                           </button>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-950/40">
                        {res.isGenerating ? (
                          <div className="flex flex-col items-center gap-4">
                            <div className="w-12 h-12 border-[3px] border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin"></div>
                            <span className="text-[10px] font-black text-cyan-500/50 uppercase tracking-widest">Rendering...</span>
                          </div>
                        ) : (
                          <i className="fa-solid fa-image text-slate-800 text-4xl"></i>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-3 px-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]"></span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{res.angle}</span>
                  </div>
                </div>
              )) : (
                <div className="col-span-full h-full flex flex-col items-center justify-center text-center p-12 space-y-8">
                   <div className="w-32 h-32 rounded-[48px] bg-white/5 border border-white/5 flex items-center justify-center relative overflow-hidden">
                      <i className="fa-solid fa-camera-rotate text-6xl text-slate-800 animate-pulse"></i>
                   </div>
                   <div className="space-y-3">
                      <h3 className="text-2xl font-black text-white">等待视角规划</h3>
                      <p className="text-slate-500 text-sm max-w-sm leading-relaxed font-medium">
                        请上传参考图并选择目标视角。AI 将基于核心特征，为您补全物体在不同象限下的视觉呈现。
                      </p>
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

export default MultiAngleGenTool;
