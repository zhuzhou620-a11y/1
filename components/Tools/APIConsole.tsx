
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Type } from '@google/genai';

const MODELS = [
  { id: 'gemini-3-flash-preview', label: 'Gemini 3 Flash', desc: '快速响应，适合轻量级任务' },
  { id: 'gemini-3-pro-preview', label: 'Gemini 3 Pro', desc: '深度推理，逻辑极强' },
  { id: 'gemini-2.5-flash-image', label: 'Gemini Image', desc: '图像生成/修改专项模型' }
];

const APIConsole: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [systemInstruction, setSystemInstruction] = useState('You are a professional AI developer assistant.');
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rawResponse, setRawResponse] = useState<string | null>(null);
  const [renderedContent, setRenderedContent] = useState<{text?: string, image?: string} | null>(null);
  const [hasUserKey, setHasUserKey] = useState(false);
  
  // Configs
  const [temperature, setTemperature] = useState(0.7);
  const [topP, setTopP] = useState(0.95);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkKeyStatus = async () => {
      const aistudio = (window as any).aistudio;
      if (aistudio && typeof aistudio.hasSelectedApiKey === 'function') {
        const hasKey = await aistudio.hasSelectedApiKey();
        setHasUserKey(hasKey);
      }
    };
    checkKeyStatus();
  }, []);

  const handleSwitchKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio && typeof aistudio.openSelectKey === 'function') {
      try {
        await aistudio.openSelectKey();
        setHasUserKey(true);
      } catch (err) {
        console.error('Failed to open key selection dialog:', err);
      }
    } else {
      alert('当前环境不支持动态切换 API 密钥。');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setImage(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleExecute = async () => {
    if (!prompt.trim() && !image) return;
    setIsProcessing(true);
    setRawResponse(null);
    setRenderedContent(null);

    try {
      // 每次请求前重新实例化以确保获取最新的 process.env.API_KEY
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const contents: any[] = [];
      if (image) {
        contents.push({
          inlineData: {
            data: image.split(',')[1],
            mimeType: 'image/png'
          }
        });
      }
      contents.push({ text: prompt });

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: { parts: contents },
        config: {
          systemInstruction,
          temperature,
          topP,
        }
      });

      setRawResponse(JSON.stringify(response, null, 2));

      const result: {text?: string, image?: string} = {};
      result.text = response.text;
      
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          result.image = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
      setRenderedContent(result);

    } catch (err: any) {
      setRawResponse(`Error: ${err.message}\n\nStack:\n${err.stack}`);
      // 如果报错 Requested entity was not found，重置密钥状态
      if (err.message?.includes("Requested entity was not found")) {
        setHasUserKey(false);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] overflow-hidden flex flex-col bg-slate-950 font-mono">
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Input Panel */}
        <div className="w-1/3 border-r border-white/5 p-6 space-y-6 overflow-y-auto scrollbar-hide">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <i className="fa-solid fa-terminal text-emerald-500"></i>
              <h2 className="text-white font-black uppercase tracking-widest text-sm">Request Console</h2>
            </div>
          </div>

          <div className="space-y-4">
            {/* Key Management Section */}
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] text-slate-500 font-bold uppercase">Authentication</label>
                <span className={`text-[9px] font-black px-2 py-0.5 rounded ${hasUserKey ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-500/20 text-slate-400'}`}>
                  {hasUserKey ? 'USER KEY' : 'SYSTEM KEY'}
                </span>
              </div>
              <button 
                onClick={handleSwitchKey}
                className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] text-white font-bold transition-all flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-key text-slate-500"></i>
                {hasUserKey ? '更换/管理 API 密钥' : '使用个人 API 密钥'}
              </button>
              <p className="text-[9px] text-slate-600 leading-tight">
                如需测试高并发或特定项目配额，请点击上方按钮选择您的 Google Cloud 付费项目密钥。
              </p>
            </div>

            <div>
              <label className="text-[10px] text-slate-500 font-bold uppercase mb-2 block">Model Selection</label>
              <select 
                value={selectedModel} 
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                {MODELS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            </div>

            <div>
              <label className="text-[10px] text-slate-500 font-bold uppercase mb-2 block">System Instruction</label>
              <textarea 
                value={systemInstruction}
                onChange={(e) => setSystemInstruction(e.target.value)}
                className="w-full h-24 bg-slate-900 border border-white/10 rounded-xl p-3 text-xs text-emerald-400 focus:outline-none"
                placeholder="人设与指令约束..."
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-500 font-bold uppercase mb-2 block">User Prompt / Content</label>
              <div className="relative">
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full h-32 bg-slate-900 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none"
                  placeholder="输入测试指令..."
                />
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-3 right-3 w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <i className={`fa-solid ${image ? 'fa-check text-emerald-500' : 'fa-image text-slate-500'}`}></i>
                </div>
                <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
               <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-[10px] text-slate-500 font-bold">Temperature</label>
                    <span className="text-[10px] text-emerald-500">{temperature}</span>
                  </div>
                  <input type="range" min="0" max="2" step="0.1" value={temperature} onChange={(e) => setTemperature(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
               </div>
               <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-[10px] text-slate-500 font-bold">Top P</label>
                    <span className="text-[10px] text-emerald-500">{topP}</span>
                  </div>
                  <input type="range" min="0" max="1" step="0.05" value={topP} onChange={(e) => setTopP(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
               </div>
            </div>

            <button 
              onClick={handleExecute}
              disabled={isProcessing}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-900/20 transition-all flex items-center justify-center gap-2"
            >
              {isProcessing ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-play"></i>}
              EXECUTE REQUEST
            </button>
          </div>
        </div>

        {/* Right: Output Panel */}
        <div className="flex-1 flex flex-col bg-slate-900/50">
          <div className="border-b border-white/5 flex">
             <div className="px-6 py-3 text-[10px] font-black text-emerald-500 border-b-2 border-emerald-500">RAW RESPONSE (JSON)</div>
             <div className="px-6 py-3 text-[10px] font-black text-slate-500 cursor-not-allowed">TRACE LOGS</div>
          </div>
          
          <div className="flex-1 flex overflow-hidden">
            {/* JSON Viewer */}
            <div className="flex-1 p-6 overflow-y-auto bg-black/40 text-[11px] leading-relaxed text-slate-300 scrollbar-hide">
               {rawResponse ? (
                 <pre className="whitespace-pre-wrap">{rawResponse}</pre>
               ) : (
                 <div className="h-full flex flex-col items-center justify-center text-slate-700">
                    <i className="fa-solid fa-code text-5xl mb-4 opacity-10"></i>
                    <p className="uppercase tracking-[0.2em] font-black">Waiting for execution...</p>
                 </div>
               )}
            </div>

            {/* Rendered Preview */}
            <div className="w-1/3 border-l border-white/5 p-6 overflow-y-auto bg-slate-900/80">
               <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Visual Preview</h3>
               {renderedContent ? (
                 <div className="space-y-6">
                    {renderedContent.image && (
                      <div className="rounded-xl overflow-hidden shadow-2xl border border-white/10">
                        <img src={renderedContent.image} alt="Output" className="w-full" />
                      </div>
                    )}
                    {renderedContent.text && (
                      <div className="text-xs text-white leading-relaxed font-sans bg-white/5 p-4 rounded-xl border border-white/5">
                        {renderedContent.text}
                      </div>
                    )}
                 </div>
               ) : (
                 <div className="text-[10px] text-slate-700 font-bold text-center mt-20">No output yet</div>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default APIConsole;
