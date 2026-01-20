
import React, { useState } from 'react';
import { GeminiService } from '../../services/geminiService';

interface BackgroundRemoverProps {
  onPreview: (url: string) => void;
}

const BackgroundRemover: React.FC<BackgroundRemoverProps> = ({ onPreview }) => {
  const [image, setImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'before' | 'after'>('before');
  const gemini = GeminiService.getInstance();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setProcessedImage(null);
        setActiveTab('before');
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!image) return;
    setIsProcessing(true);
    const result = await gemini.editImage(image, "Remove the background of this image completely, making it solid white or transparent if possible. Keep only the main subject.");
    if (result) {
      setProcessedImage(result);
      setActiveTab('after');
    }
    setIsProcessing(false);
  };

  const currentUrl = activeTab === 'before' ? image : (processedImage || image);

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      <div className="flex-1 p-10 flex flex-col items-center">
        <div className="w-full max-w-4xl flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold">背景移除工具</h2>
            <p className="text-slate-500 mt-2">专业级 AI 自动抠图，秒级实现主体分离。</p>
          </div>
          <div className="flex gap-2 p-1 glass rounded-xl">
             <button onClick={() => setActiveTab('before')} className={`px-4 py-2 rounded-lg text-sm font-bold ${activeTab === 'before' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>原图</button>
             <button onClick={() => setActiveTab('after')} disabled={!processedImage} className={`px-4 py-2 rounded-lg text-sm font-bold ${activeTab === 'after' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>效果</button>
          </div>
        </div>

        <div className="flex-1 w-full max-w-4xl glass rounded-3xl border border-white/10 flex items-center justify-center overflow-hidden relative">
          {image ? (
             <img 
               src={currentUrl || ''} 
               onClick={() => currentUrl && onPreview(currentUrl)}
               className="max-w-full max-h-full object-contain cursor-zoom-in transition-all" 
               alt="Process content"
             />
          ) : (
            <label className="flex flex-col items-center gap-6 text-slate-500 cursor-pointer">
              <i className="fa-solid fa-cloud-arrow-up text-4xl"></i>
              <span className="text-lg font-bold">上传图片</span>
              <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
            </label>
          )}
          {isProcessing && <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm"><div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div></div>}
        </div>

        <div className="mt-8 flex gap-4">
           {image && !processedImage && <button onClick={processImage} disabled={isProcessing} className="px-12 py-4 bg-indigo-600 text-white rounded-2xl font-bold transition-all">开始抠图</button>}
           {processedImage && <button onClick={() => { const l=document.createElement('a'); l.href=processedImage; l.download='no-bg.png'; l.click(); }} className="px-12 py-4 bg-white text-slate-900 rounded-2xl font-bold">下载高清图</button>}
           {image && <button onClick={() => { setImage(null); setProcessedImage(null); }} className="px-8 py-4 glass text-white rounded-2xl font-bold">重置</button>}
        </div>
      </div>
    </div>
  );
};

export default BackgroundRemover;
