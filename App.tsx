
import React, { useState, useMemo } from 'react';
import Sidebar from './components/Layout/Sidebar';
import TopBar from './components/Layout/TopBar';
import Home from './components/Dashboard/Home';
import StoryboardCreator from './components/Tools/StoryboardCreator';
import BackgroundRemover from './components/Tools/BackgroundRemover';
import GenericAITool from './components/Tools/GenericAITool';
import StyleTransferTool from './components/Tools/StyleTransferTool';
import TextToImageTool from './components/Tools/TextToImageTool';
import MultiAngleGenTool from './components/Tools/MultiAngleGenTool';
import ImageRefinementTool from './components/Tools/ImageRefinementTool';
import MagicEraserTool from './components/Tools/MagicEraserTool';
import OutpaintingTool from './components/Tools/OutpaintingTool';
import ImageToVideoTool from './components/Tools/ImageToVideoTool';
import ProductWhiteBGTool from './components/Tools/ProductWhiteBGTool';
import ImageToImageTool from './components/Tools/ImageToImageTool';
import ECommerceDetailTool from './components/Tools/ECommerceDetailTool';
import LogoGenTool from './components/Tools/LogoGenTool';
import ClayModelRenderTool from './components/Tools/ClayModelRenderTool';
import APIConsole from './components/Tools/APIConsole';
import ImageModal from './components/Common/ImageModal';
import ScrollButtons from './components/Common/ScrollButtons';
import { ToolType } from './types';

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolType>(ToolType.HOME);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const [visitedTools, setVisitedTools] = useState<Set<ToolType>>(new Set([ToolType.HOME]));

  const handleSetTool = (tool: ToolType) => {
    setActiveTool(tool);
    setVisitedTools(prev => new Set(prev).add(tool));
  };

  const toolComponents = useMemo(() => [
    { id: ToolType.HOME, Component: Home, props: { onSelectTool: handleSetTool } },
    { id: ToolType.STORYBOARD, Component: StoryboardCreator, props: { onPreview: setPreviewUrl } },
    { id: ToolType.BACKGROUND_REMOVER, Component: BackgroundRemover, props: { onPreview: setPreviewUrl } },
    { id: ToolType.MAGIC_ERASER, Component: MagicEraserTool, props: { onPreview: setPreviewUrl } },
    { id: ToolType.OUTPAINTING, Component: OutpaintingTool, props: { onPreview: setPreviewUrl } },
    { id: ToolType.IMAGE_TO_VIDEO, Component: ImageToVideoTool, props: {} },
    { id: ToolType.PRODUCT_WHITE_BG, Component: ProductWhiteBGTool, props: { onPreview: setPreviewUrl } },
    { id: ToolType.ECOMMERCE_DETAIL, Component: ECommerceDetailTool, props: { onPreview: setPreviewUrl } },
    { id: ToolType.LOGO_GEN, Component: LogoGenTool, props: { onPreview: setPreviewUrl } },
    { id: ToolType.CLAY_MODEL_RENDER, Component: ClayModelRenderTool, props: { onPreview: setPreviewUrl } },
    { id: ToolType.IMAGE_TO_IMAGE, Component: ImageToImageTool, props: { onPreview: setPreviewUrl } },
    { id: ToolType.STYLE_TRANSFER, Component: StyleTransferTool, props: { onPreview: setPreviewUrl } },
    { id: ToolType.TEXT_TO_IMAGE, Component: TextToImageTool, props: { onPreview: setPreviewUrl } },
    { id: ToolType.MULTI_ANGLE_GEN, Component: MultiAngleGenTool, props: { onPreview: setPreviewUrl } },
    { id: ToolType.IMAGE_REFINEMENT, Component: ImageRefinementTool, props: { onPreview: setPreviewUrl } },
    { id: ToolType.API_CONSOLE, Component: APIConsole, props: {} },
    { id: ToolType.ENHANCER, Component: GenericAITool, props: { toolType: ToolType.ENHANCER, onPreview: setPreviewUrl } },
  ], []);

  return (
    <div className="min-h-screen text-slate-700 antialiased selection:bg-emerald-50 selection:text-emerald-700">
      <Sidebar 
        activeTool={activeTool} 
        setActiveTool={handleSetTool} 
      />
      
      <div className="ml-16 lg:ml-64 flex flex-col min-h-screen transition-all duration-300">
        <TopBar />
        
        <main className="mt-16 flex-1 relative overflow-hidden">
          {toolComponents.map(({ id, Component, props }) => (
            <div 
              key={id} 
              className={`h-full w-full ${activeTool === id ? 'block' : 'hidden'} animate-in fade-in duration-300`}
            >
              {visitedTools.has(id) && <Component {...(props as any)} />}
            </div>
          ))}
          
          {!toolComponents.some(t => t.id === activeTool) && (
            <GenericAITool toolType={activeTool} onPreview={setPreviewUrl} />
          )}
        </main>
      </div>

      <ScrollButtons />
      <ImageModal imageUrl={previewUrl} onClose={() => setPreviewUrl(null)} />
    </div>
  );
};

export default App;
