
import React, { useState } from 'react';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';
import { ToolType } from '../../types';

interface TextToImageToolProps {
  onPreview: (url: string) => void;
}

const TextToImageTool: React.FC<TextToImageToolProps> = ({ onPreview }) => {
  const [prompt, setPrompt] = useState('');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '3:4' | '4:3'>('16:9');
  
  const gemini = GeminiService.getInstance();
  const toolDef = TOOLS.find(t => t.id === ToolType.TEXT_TO_IMAGE);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const result = await gemini.generateImage(prompt, aspectRatio);
      if (result) setResultImage(result);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] overflow-y-auto bg-slate-950 p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <div className="flex items-center gap-4 mb-2">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${toolDef?.color} flex items-center justify-center text-white shadow-lg`}><i className={`fa-solid ${toolDef?.icon}`}></i></div>
            <h2 className="text-4xl font-black tracking-tight">{toolDef?.label}</h2>
          </div>
          <p className="text-slate-400">文字驱动创意，AI 为您创造视觉艺术。</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-8">
            <textarea placeholder="描述你想要生成的画面..." value={prompt} onChange={(e) => setPrompt(e.target.value)} className="w-full h-48 bg-slate-900 border border-white/5 rounded-[24px] p-6 text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none" />
            <div className="grid grid-cols-5 gap-2">
              {['1:1', '16:9', '9:16', '3:4', '4:3'].map((ratio) => (
                <button key={ratio} onClick={() => setAspectRatio(ratio as any)} className={`py-3 rounded-xl border text-[10px] font-bold ${aspectRatio === ratio ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400' : 'border-white/5 text-slate-500'}`}>{ratio}</button>
              ))}
            </div>
            <button onClick={handleGenerate} disabled={!prompt.trim() || isGenerating} className="w-full py-5 rounded-2xl font-black text-lg bg-indigo-600 text-white disabled:bg-slate-800 shadow-2xl transition-all">
              {isGenerating ? '生成中...' : '立即生成'}
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="glass rounded-[40px] border border-white/5 bg-slate-900/20 p-8 flex items-center justify-center min-h-[600px] relative overflow-hidden group">
              {resultImage ? (
                <div className="w-full flex flex-col items-center gap-6">
                  <div className="relative w-full rounded-3xl overflow-hidden shadow-2xl">
                    <img src={resultImage} onClick={() => onPreview(resultImage)} className="w-full object-contain cursor-zoom-in hover:scale-[1.02] transition-transform duration-500" alt="Generated result" />
                  </div>
                  <button onClick={() => { const l=document.createElement('a'); l.href=resultImage; l.download='ai-art.png'; l.click(); }} className="px-8 py-3 bg-white text-slate-950 rounded-xl font-bold">下载作品</button>
                </div>
              ) : (
                <div className="flex flex-col items-center text-slate-600 text-center gap-6">
                  <i className="fa-solid fa-pen-nib text-4xl"></i>
                  <p>等候您的创意指令</p>
                </div>
              )}
              {isGenerating && <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center z-20"><div className="w-20 h-20 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-6"></div><p className="text-white font-black">AI 正在笔耕不辍...</p></div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TextToImageTool;
