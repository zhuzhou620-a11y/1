
import React, { useState, useRef } from 'react';
import { Shot } from '../../types';
import { GeminiService } from '../../services/geminiService';

interface StoryboardCreatorProps {
  onPreview: (url: string) => void;
}

interface ExtendedShot extends Shot {
  phaseName?: string;
}

const NARRATIVE_STYLES = [
  { id: 'cinematic', label: '科幻大片', icon: 'fa-rocket' },
  { id: 'suspense', label: '悬疑惊悚', icon: 'fa-user-secret' },
  { id: 'commercial', label: '清新广告', icon: 'fa-sparkles' },
  { id: 'documentary', label: '人文纪实', icon: 'fa-camera' },
  { id: 'anime', label: '日系动漫', icon: 'fa-leaf' },
];

const PERSPECTIVES = [
  { label: '俯拍 (Top-down)', value: 'High angle, bird\'s eye view from above' },
  { label: '特写 (Close-up)', value: 'Macro close-up shot, intense focus on a specific detail' },
  { label: '中景 (Medium)', value: 'Standard medium shot, waist-up composition' },
  { label: '远景 (Long)', value: 'Long shot, showcasing character in wide landscape' },
  { label: '全景 (Full/Pano)', value: 'Wide panoramic view of the entire environment' },
];

const StoryboardCreator: React.FC<StoryboardCreatorProps> = ({ onPreview }) => {
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [shots, setShots] = useState<ExtendedShot[]>([]);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeStyle, setActiveStyle] = useState(NARRATIVE_STYLES[0].id);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [currentProgress, setCurrentProgress] = useState({ current: 0, total: 9, message: '' });
  
  const gemini = GeminiService.getInstance();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setReferenceImage(base64);
        setShots([]);
      };
      reader.readAsDataURL(file);
    }
  };

  const regenerateShot = async (index: number, manualAngle?: string) => {
    if (!referenceImage) return;
    const shot = shots[index];
    setShots(prev => prev.map((s, idx) => idx === index ? { ...s, isGenerating: true } : s));
    
    const anglePrompt = manualAngle || shot.cameraAngle;
    const styleLabel = NARRATIVE_STYLES.find(s => s.id === activeStyle)?.label || "电影感";
    
    const imageUrl = await gemini.generateStoryboardShot(
      referenceImage, 
      `${anglePrompt}: ${shot.description}`, 
      styleLabel,
      aspectRatio
    );

    if (imageUrl) {
      setShots(prev => prev.map((s, idx) => idx === index ? { ...s, imageUrl, cameraAngle: anglePrompt, isGenerating: false } : s));
    } else {
      setShots(prev => prev.map((s, idx) => idx === index ? { ...s, isGenerating: false } : s));
    }
  };

  const createStoryboard = async () => {
    if (!referenceImage) return;
    
    setIsPlanning(true);
    setCurrentProgress({ current: 0, total: 9, message: '分析视觉元素并构思剧情中...' });
    
    const styleLabel = NARRATIVE_STYLES.find(s => s.id === activeStyle)?.label || "电影感";
    const plannedShots = await gemini.planStoryboardFromImage(referenceImage, styleLabel);
    
    if (plannedShots && plannedShots.length > 0) {
      const initializedShots = plannedShots.map((s: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        shotNumber: s.shotNumber,
        description: s.description,
        cameraAngle: s.cameraAngle,
        phaseName: s.phaseName,
        visualStyle: styleLabel,
        isGenerating: false
      }));
      setShots(initializedShots);
      setIsPlanning(false);

      setIsGenerating(true);
      for (let i = 0; i < initializedShots.length; i++) {
        setCurrentProgress({ 
          current: i + 1, 
          total: 9, 
          message: `正在渲染[${initializedShots[i].phaseName}]阶段：第 ${i + 1} 镜` 
        });
        await regenerateShot(i);
      }
      setIsGenerating(false);
      setCurrentProgress({ current: 0, total: 9, message: '' });
    } else {
      setIsPlanning(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] overflow-y-auto scrollbar-hide bg-transparent p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row gap-8 items-start mb-8">
          <div className="flex-1">
            <h2 className="text-3xl font-black mb-2 tracking-tight text-slate-900">AI 3x3 智能分镜矩阵</h2>
            <div className="flex items-center gap-3">
               <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
               <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Logic-Driven Storyboard Engine V3.0</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <div className="flex bg-white p-1.5 rounded-2xl soft-shadow border border-slate-100">
              {['16:9', '9:16'].map(ratio => (
                <button 
                  key={ratio}
                  onClick={() => setAspectRatio(ratio as any)} 
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${aspectRatio === ratio ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}
                >
                  {ratio}
                </button>
              ))}
            </div>
            <button className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-xs font-black hover:bg-slate-800 transition-all soft-shadow">
              <i className="fa-solid fa-film mr-2"></i> 导出完整剧情表
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Panel */}
          <div className="lg:col-span-4 space-y-6">
            <div 
              onClick={() => !referenceImage && !isGenerating && fileInputRef.current?.click()}
              className={`aspect-square bg-white rounded-[40px] border-2 border-dashed flex flex-col items-center justify-center p-6 transition-all cursor-pointer group overflow-hidden relative soft-shadow ${referenceImage ? 'border-emerald-500/30' : 'border-slate-200 hover:border-emerald-300'}`}
            >
              {referenceImage ? (
                <>
                  <img src={referenceImage} onClick={() => onPreview(referenceImage)} className="w-full h-full object-contain rounded-[32px]" alt="Reference" />
                  {!isGenerating && (
                    <div className="absolute top-4 right-4">
                      <button onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }} className="w-10 h-10 bg-white/90 text-slate-800 rounded-xl shadow-xl backdrop-blur-md flex items-center justify-center"><i className="fa-solid fa-camera text-sm"></i></button>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-[24px] bg-emerald-50 flex items-center justify-center text-emerald-500 text-3xl"><i className="fa-solid fa-cloud-arrow-up"></i></div>
                  <p className="text-slate-500 font-black text-sm">上传角色/场景原点</p>
                </div>
              )}
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleUpload} accept="image/*" />
            </div>

            <div className="bg-white rounded-[32px] p-6 border border-slate-100 soft-shadow space-y-6">
               <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2">3x3 叙事逻辑</h4>
                  <ul className="text-[11px] text-emerald-800/70 font-bold space-y-1">
                    <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-emerald-400"></div>1-3 镜: 环境建立与冲突引入</li>
                    <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-emerald-400"></div>4-6 镜: 细节刻画与情感推进</li>
                    <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-emerald-400"></div>7-9 镜: 冲突爆发与主题升华</li>
                  </ul>
               </div>

               <div>
                 <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">创作风格</h4>
                 <div className="grid grid-cols-2 gap-3">
                    {NARRATIVE_STYLES.map(style => (
                      <button 
                        key={style.id}
                        onClick={() => setActiveStyle(style.id)}
                        className={`px-4 py-3 rounded-2xl text-left transition-all flex items-center gap-3 border ${activeStyle === style.id ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-slate-50 border-transparent text-slate-500 hover:bg-slate-100'}`}
                      >
                        <i className={`fa-solid ${style.icon} text-sm`}></i>
                        <span className="text-xs font-black">{style.label}</span>
                      </button>
                    ))}
                 </div>
               </div>
            </div>

            <button 
              onClick={createStoryboard} 
              disabled={!referenceImage || isPlanning || isGenerating} 
              className={`w-full py-5 rounded-[24px] font-black text-base transition-all shadow-xl ${!referenceImage || isPlanning || isGenerating ? 'bg-slate-100 text-slate-400' : 'bg-emerald-600 text-white shadow-emerald-100 hover:-translate-y-1 active:scale-95'}`}
            >
              {isPlanning ? 'AI 剧作架构设计中...' : isGenerating ? '正在逐帧渲染...' : '生成 3x3 智能剧情矩阵'}
            </button>

            {isGenerating && (
              <div className="space-y-3 px-1">
                <div className="flex justify-between items-center text-xs font-black text-slate-500">
                  <span>{currentProgress.message}</span>
                  <span>{currentProgress.current}/9</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-500 ease-out" 
                    style={{ width: `${(currentProgress.current / currentProgress.total) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {/* Grid Panel */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-3 gap-4 bg-white p-6 rounded-[48px] border border-slate-100 soft-shadow min-h-[600px] relative">
              {/* Vertical Indicators */}
              <div className="absolute -left-4 top-0 h-full flex flex-col justify-around py-10 pointer-events-none">
                 <div className="rotate-90 text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Opening</div>
                 <div className="rotate-90 text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Developing</div>
                 <div className="rotate-90 text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Climax</div>
              </div>

              {shots.length > 0 ? shots.map((shot, idx) => (
                <div key={shot.id} className="relative aspect-video bg-slate-50 rounded-[28px] border border-slate-100 overflow-hidden group shadow-sm">
                  {shot.imageUrl ? (
                    <>
                      <img src={shot.imageUrl} onClick={() => onPreview(shot.imageUrl!)} className="w-full h-full object-cover cursor-zoom-in hover:scale-105 transition-transform duration-700" alt={`Shot ${shot.shotNumber}`} />
                      
                      {/* Shot Number Badge */}
                      <div className="absolute top-3 left-3 px-2 py-0.5 bg-black/50 backdrop-blur-md rounded-md text-[9px] text-white font-black z-10">
                         {shot.shotNumber}
                      </div>

                      <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <div className="relative group/menu">
                          <button className="w-9 h-9 rounded-xl bg-white shadow-xl text-slate-800 flex items-center justify-center hover:bg-emerald-50 hover:text-emerald-600 transition-all">
                            <i className="fa-solid fa-arrows-rotate text-xs"></i>
                          </button>
                          <div className="absolute top-full right-0 mt-2 hidden group-hover/menu:block bg-white rounded-[20px] shadow-2xl border border-slate-100 py-2 w-44 z-30">
                             {PERSPECTIVES.map(p => (
                               <button 
                                 key={p.value}
                                 onClick={() => regenerateShot(idx, p.value)}
                                 className="w-full px-4 py-3 text-left text-xs font-black text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 transition-colors border-b border-slate-50 last:border-0"
                               >
                                 {p.label}
                               </button>
                             ))}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      {shot.isGenerating ? (
                        <div className="relative">
                          <div className="w-10 h-10 border-[3px] border-emerald-500/10 border-t-emerald-500 rounded-full animate-spin"></div>
                          <div className="absolute inset-0 flex items-center justify-center">
                             <span className="text-[10px] font-black text-emerald-500">{shot.shotNumber}</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-3xl font-black text-slate-200">{shot.shotNumber}</span>
                      )}
                    </div>
                  )}
                  
                  {/* Metadata Overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/95 via-black/40 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 bg-emerald-600 rounded-md text-[9px] text-white font-black uppercase tracking-widest">{shot.phaseName || 'SHOT'}</span>
                      <span className="text-[10px] text-emerald-300 font-black tracking-widest truncate">{shot.cameraAngle}</span>
                    </div>
                    <p className="text-xs text-white/90 line-clamp-2 leading-relaxed font-bold italic">"{shot.description}"</p>
                  </div>
                </div>
              )) : (
                <div className="col-span-3 flex flex-col items-center justify-center text-slate-300 gap-6">
                   <div className="w-32 h-32 rounded-[40px] bg-slate-50 border border-slate-100 flex items-center justify-center shadow-inner group hover:scale-105 transition-all">
                      <i className="fa-solid fa-layer-group text-6xl opacity-10 group-hover:opacity-20 transition-all"></i>
                   </div>
                   <div className="text-center space-y-2">
                      <p className="text-lg font-black text-slate-400">3x3 智能剧情矩阵已就绪</p>
                      <p className="text-sm font-bold text-slate-300 max-w-xs mx-auto leading-relaxed">基于时间、空间与情绪三重维度，为您构建具有电影一致性的分镜脚本</p>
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

export default StoryboardCreator;
