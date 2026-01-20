
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

const ImageToVideoTool: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [hasApiKey, setHasApiKey] = useState(false);
  const [resolution, setResolution] = useState<'720p' | '1080p'>('720p');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolDef = TOOLS.find(t => t.id === ToolType.IMAGE_TO_VIDEO);

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    // Assume window.aistudio is pre-configured and accessible in the environment.
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      const hasKey = await aistudio.hasSelectedApiKey();
      setHasApiKey(hasKey);
    }
  };

  const handleOpenSelectKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      await aistudio.openSelectKey();
      // Assume the key selection was successful after triggering openSelectKey.
      setHasApiKey(true);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setVideoUrl(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateVideo = async () => {
    if (!image) return;
    setIsGenerating(true);
    setStatusMessage('正在初始化视频生成引擎...');

    try {
      // Create a new instance right before making an API call to ensure up-to-date API key usage.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Data = image.split(',')[1];
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt || 'Animate this image with cinematic motion',
        image: {
          imageBytes: base64Data,
          mimeType: 'image/png',
        },
        config: {
          numberOfVideos: 1,
          resolution: resolution,
          aspectRatio: aspectRatio,
        }
      });

      const loadingMessages = [
        '正在分析图像结构...',
        '正在计算动态流场...',
        '渲染核心帧中...',
        '正在优化光影一致性...',
        '视频生成即将完成...',
        '正在打包 MP4 资源...'
      ];

      let msgIndex = 0;
      const interval = setInterval(() => {
        setStatusMessage(loadingMessages[msgIndex % loadingMessages.length]);
        msgIndex++;
      }, 8000);

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        try {
          operation = await ai.operations.getVideosOperation({ operation: operation });
        } catch (error: any) {
          // If the request fails with "not found", reset key selection and prompt the user again.
          if (error.message?.includes("Requested entity was not found")) {
            setHasApiKey(false);
            throw new Error("API Key 已失效或未找到，请重新选择。");
          }
          throw error;
        }
      }

      clearInterval(interval);
      setStatusMessage('正在准备视频预览...');
      
      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        // Append API key when fetching from the download link as per guidelines.
        const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await response.blob();
        setVideoUrl(URL.createObjectURL(blob));
      }
    } catch (err: any) {
      console.error("视频生成失败:", err);
      alert(err.message || "生成失败，请检查网络或重试。");
    } finally {
      setIsGenerating(false);
      setStatusMessage('');
    }
  };

  if (!hasApiKey) {
    return (
      <div className="h-[calc(100vh-64px)] flex items-center justify-center bg-slate-950 p-6">
        <div className="glass max-w-md w-full p-10 rounded-[40px] border border-white/10 text-center space-y-8 shadow-2xl">
          <div className="w-24 h-24 rounded-[32px] bg-indigo-500/10 flex items-center justify-center mx-auto shadow-2xl border border-indigo-500/20">
            <i className="fa-solid fa-key text-4xl text-indigo-400"></i>
          </div>
          <div className="space-y-4">
            <h2 className="text-3xl font-black text-white">需要 API Key</h2>
            <p className="text-slate-400 text-base leading-relaxed">
              图生视频功能需要您选择一个已开启账单的 Google Cloud 项目 API Key 才能使用。
            </p>
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-block text-sm text-indigo-400 hover:underline font-bold"
            >
              了解账单设置文档 <i className="fa-solid fa-arrow-up-right-from-square ml-1 text-xs"></i>
            </a>
          </div>
          <button
            onClick={handleOpenSelectKey}
            className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[24px] font-black transition-all shadow-2xl shadow-indigo-600/30 text-lg"
          >
            选择 API Key
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] overflow-y-auto bg-slate-950 p-6 lg:p-12 scrollbar-hide">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-10 items-start mb-12">
          <div className="flex-1">
            <div className="flex items-center gap-5 mb-4">
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${toolDef?.color} flex items-center justify-center text-white shadow-2xl`}>
                <i className={`fa-solid ${toolDef?.icon} text-2xl`}></i>
              </div>
              <h2 className="text-4xl font-black tracking-tight text-white">{toolDef?.label}</h2>
            </div>
            <p className="text-slate-400 text-xl font-medium">
              将静态图片注入生命。Veo 3.1 强大的视频生成能力，让您的创意跃然屏上。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-8">
            <div 
              onClick={() => !image && !isGenerating && fileInputRef.current?.click()}
              className={`aspect-square bg-white rounded-[48px] border-2 border-dashed flex flex-col items-center justify-center p-6 transition-all cursor-pointer group overflow-hidden relative shadow-2xl ${
                image ? 'border-indigo-500/50' : 'border-white/10 hover:border-indigo-500/30'
              } ${isGenerating ? 'pointer-events-none opacity-50' : ''}`}
            >
              {image ? (
                <div className="relative w-full h-full">
                  <img src={image} className="w-full h-full object-contain rounded-[32px]" alt="Reference" />
                  {!isGenerating && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                      className="absolute bottom-6 right-6 p-4 bg-white/90 text-slate-800 rounded-2xl shadow-2xl backdrop-blur-md"
                    >
                      <i className="fa-solid fa-rotate text-sm"></i>
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-6 text-slate-500">
                  <div className="w-20 h-20 rounded-[32px] bg-white/5 flex items-center justify-center text-4xl group-hover:scale-110 group-hover:text-indigo-400 transition-all">
                    <i className="fa-solid fa-image"></i>
                  </div>
                  <p className="font-black text-sm uppercase tracking-widest">上传起始参考图</p>
                </div>
              )}
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
            </div>

            <div className="space-y-6">
               <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] px-1">动态描述</h4>
               <textarea 
                 placeholder="描述视频中发生的动作 (例如: 云彩缓缓飘动，人物转头微笑...)"
                 value={prompt}
                 onChange={(e) => setPrompt(e.target.value)}
                 disabled={isGenerating}
                 className="w-full h-32 bg-slate-900 border border-white/5 rounded-[28px] p-6 text-base text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none placeholder:text-slate-600 transition-all disabled:opacity-50 font-medium"
               />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">分辨率</h4>
                <div className="flex bg-slate-900 p-1.5 rounded-2xl shadow-inner">
                  {(['720p', '1080p'] as const).map(res => (
                    <button
                      key={res}
                      disabled={isGenerating}
                      onClick={() => setResolution(res)}
                      className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${resolution === res ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-500 hover:text-slate-400'}`}
                    >
                      {res}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">比例</h4>
                <div className="flex bg-slate-900 p-1.5 rounded-2xl shadow-inner">
                  {(['16:9', '9:16'] as const).map(ratio => (
                    <button
                      key={ratio}
                      disabled={isGenerating}
                      onClick={() => setAspectRatio(ratio)}
                      className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${aspectRatio === ratio ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-500 hover:text-slate-400'}`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={generateVideo}
              disabled={!image || isGenerating}
              className={`w-full py-6 rounded-[32px] font-black text-xl shadow-2xl transition-all flex items-center justify-center gap-4 ${
                !image || isGenerating
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30 hover:-translate-y-1'
              }`}
            >
              {isGenerating ? (
                <><i className="fa-solid fa-spinner fa-spin"></i> 生成中...</>
              ) : (
                <><i className="fa-solid fa-film"></i> 开始生成视频</>
              )}
            </button>
          </div>

          <div className="lg:col-span-8">
            <div className="glass rounded-[64px] border border-white/5 bg-slate-900/20 p-10 flex items-center justify-center relative min-h-[600px] lg:min-h-[750px] overflow-hidden group">
              {videoUrl ? (
                <div className="w-full h-full flex flex-col items-center gap-10">
                   <div className="relative w-full flex-1 rounded-[40px] overflow-hidden shadow-2xl bg-black/40 border border-white/10 aspect-video lg:aspect-auto">
                     <video 
                       src={videoUrl} 
                       controls 
                       autoPlay 
                       loop 
                       className="w-full h-full object-contain"
                     />
                     <div className="absolute top-6 left-6 px-4 py-2 bg-indigo-500 rounded-xl text-[10px] font-black text-white shadow-2xl uppercase tracking-[0.2em]">
                       VEO 3.1 渲染完成
                     </div>
                   </div>
                   <div className="flex gap-6">
                     <a 
                       href={videoUrl}
                       download={`video-${Date.now()}.mp4`}
                       className="px-12 py-4 bg-white text-slate-950 rounded-[24px] font-black text-base hover:bg-slate-200 transition-all flex items-center gap-3 shadow-2xl"
                     >
                       <i className="fa-solid fa-download"></i> 保存高清视频
                     </a>
                     <button onClick={() => setVideoUrl(null)} className="px-12 py-4 glass text-white rounded-[24px] font-black text-base hover:bg-white/10 transition-all">
                       重新生成
                     </button>
                   </div>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center max-w-md gap-8">
                  <div className="w-32 h-32 rounded-[48px] bg-indigo-500/5 border border-indigo-500/10 flex items-center justify-center relative shadow-inner">
                     <i className="fa-solid fa-film text-6xl text-indigo-400/30"></i>
                     {isGenerating && (
                       <div className="absolute inset-0 border-[6px] border-indigo-500 border-t-transparent rounded-[48px] animate-spin"></div>
                     )}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-2xl font-black text-white">等待导演指令</h3>
                    <p className="text-base text-slate-500 leading-relaxed font-medium">
                      上传参考图并描述动作。Veo 3.1 将通过复杂的流体动力学和光影计算，为您创作 1080p 级的高清视频片段。
                    </p>
                  </div>
                </div>
              )}

              {isGenerating && (
                <div className="absolute inset-0 bg-black/85 backdrop-blur-3xl flex flex-col items-center justify-center z-20 p-12">
                   <div className="relative mb-16">
                     <div className="w-40 h-40 border-[8px] border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
                     <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fa-solid fa-clapperboard text-indigo-400 text-5xl animate-pulse"></i>
                     </div>
                   </div>
                   <div className="text-center space-y-6">
                     <p className="text-white font-black text-4xl tracking-tight leading-tight">{statusMessage}</p>
                     <p className="text-slate-500 text-lg max-w-md mx-auto font-medium">
                       Veo 模型正在云端进行深度张量计算，这可能需要 2-3 分钟，请耐心等待...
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

export default ImageToVideoTool;
