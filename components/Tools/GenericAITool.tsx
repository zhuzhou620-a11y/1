
import React, { useState } from 'react';
import { ToolType } from '../../types';
import { GeminiService } from '../../services/geminiService';
import { TOOLS } from '../../constants';

interface GenericAIToolProps {
  toolType: ToolType;
  onPreview: (url: string) => void;
}

const GenericAITool: React.FC<GenericAIToolProps> = ({ toolType, onPreview }) => {
  const [image, setImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [prompt, setPrompt] = useState('');
  const gemini = GeminiService.getInstance();
  
  const toolDef = TOOLS.find(t => t.id === toolType);

  const handleProcess = async () => {
    if (!image) return;
    setIsProcessing(true);
    let instruction = toolType === ToolType.ENHANCER ? "HD Upscale" : `Variant: ${prompt}`;
    try {
      const result = await gemini.editImage(image, instruction);
      if (result) setResultImage(result);
    } finally {
      setIsProcessing(false);
    }
  };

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

  const downloadResult = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `${toolDef?.label || 'result'}-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      <div className="flex-1 p-10 flex flex-col items-center">
        <div className="w-full max-w-5xl mb-8 flex items-center gap-4">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${toolDef?.color} flex items-center justify-center text-white`}><i className={`fa-solid ${toolDef?.icon}`}></i></div>
          <div><h2 className="text-3xl font-bold">{toolDef?.label}</h2><p className="text-slate-500">{toolDef?.description}</p></div>
        </div>

        <div className="flex-1 w-full max-w-5xl flex gap-6">
          <div className="flex-1 glass rounded-3xl border border-white/10 flex items-center justify-center relative overflow-hidden group">
            {image ? (
              <img src={image} onClick={() => onPreview(image)} className="w-full h-full object-contain cursor-zoom-in" alt="Original" />
            ) : (
              <label className="flex flex-col items-center gap-4 cursor-pointer">
                <i className="fa-solid fa-cloud-arrow-up text-4xl text-slate-700"></i>
                <span className="text-sm font-bold text-slate-500">点击上传参考图片</span>
                <input type="file" className="hidden" onChange={handleFileUpload} />
              </label>
            )}
          </div>

          <div className="flex-1 glass rounded-3xl border border-white/10 flex items-center justify-center relative overflow-hidden bg-slate-900/50 group">
            {resultImage ? (
              <img src={resultImage} onClick={() => onPreview(resultImage)} className="w-full h-full object-contain cursor-zoom-in shadow-2xl" alt="Result" />
            ) : (
              <div className="text-slate-700">处理结果预览区</div>
            )}
            {isProcessing && <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm z-20"><div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>}
          </div>
        </div>

        <div className="w-full max-w-5xl mt-8 flex gap-4">
          <input type="text" placeholder="微调指令..." value={prompt} onChange={(e) => setPrompt(e.target.value)} className="flex-1 bg-slate-900 border border-white/5 rounded-2xl py-4 px-6 text-sm" />
          <button disabled={!image || isProcessing} onClick={handleProcess} className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl">开始任务</button>
          {resultImage && (
            <button onClick={downloadResult} className="px-6 py-4 bg-white text-slate-950 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-200 transition-all">
              <i className="fa-solid fa-download"></i>
              下载结果
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenericAITool;
