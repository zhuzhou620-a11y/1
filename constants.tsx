
import { ToolType } from './types';

export const COLORS = {
  bgPrimary: 'bg-slate-50',
  bgSecondary: 'bg-white',
  accentPrimary: '#10B981', // Emerald Green
  accentSecondary: '#0EA5E9', // Sky Blue
  textPrimary: 'text-slate-900',
  textSecondary: 'text-slate-500',
};

export interface ToolDefinition {
  id: ToolType;
  icon: string;
  label: string;
  description: string;
  color: string;
  lightBg: string;
}

export const TOOLS: ToolDefinition[] = [
  { 
    id: ToolType.API_CONSOLE, 
    icon: 'fa-terminal', 
    label: 'API 控制台', 
    description: '开发者测试工具。直接配置模型参数，发送多模态指令，并查看原始 JSON 响应。',
    color: 'from-slate-800 to-black',
    lightBg: 'bg-slate-900'
  },
  { 
    id: ToolType.CLAY_MODEL_RENDER, 
    icon: 'fa-cube', 
    label: '3D 白模渲染', 
    description: '上传产品白模或草图，AI 自动渲染金属、玻璃、碳纤维等精准材质质感。',
    color: 'from-slate-500 to-slate-700',
    lightBg: 'bg-slate-50'
  },
  { 
    id: ToolType.LOGO_GEN, 
    icon: 'fa-signature', 
    label: '文生LOGO', 
    description: '输入品牌名称与行业关键词，AI 为您快速设计极简、科技或复古风格的专业级 Logo。',
    color: 'from-emerald-400 to-teal-500',
    lightBg: 'bg-emerald-50'
  },
  { 
    id: ToolType.ECOMMERCE_DETAIL, 
    icon: 'fa-rectangle-ad', 
    label: '电商详情图', 
    description: '上传产品图，自动设计排版、添加文案，生成高转化的商品详情页。',
    color: 'from-sky-400 to-blue-500',
    lightBg: 'bg-sky-50'
  },
  { 
    id: ToolType.IMAGE_TO_IMAGE, 
    icon: 'fa-wand-magic', 
    label: '图生图改图', 
    description: '上传图片并输入指令，AI 将根据您的要求精准修改或重塑画面内容。',
    color: 'from-indigo-400 to-violet-500',
    lightBg: 'bg-indigo-50'
  },
  { 
    id: ToolType.PRODUCT_WHITE_BG, 
    icon: 'fa-box-open', 
    label: '白底主图', 
    description: '一键将产品置于纯白影棚背景，自动优化构图与软阴影。',
    color: 'from-slate-400 to-slate-600',
    lightBg: 'bg-slate-100'
  },
  { 
    id: ToolType.IMAGE_TO_VIDEO, 
    icon: 'fa-clapperboard', 
    label: '图生视频', 
    description: '上传图片并输入描述，AI 将为您生成生动的动态视频片段。',
    color: 'from-rose-400 to-pink-500',
    lightBg: 'bg-rose-50'
  },
  { 
    id: ToolType.MAGIC_ERASER, 
    icon: 'fa-eraser', 
    label: '智能擦除', 
    description: '精准去除图片中的文字、Logo及杂乱物体，还原纯净背景。',
    color: 'from-orange-400 to-amber-500',
    lightBg: 'bg-orange-50'
  },
  { 
    id: ToolType.OUTPAINTING, 
    icon: 'fa-expand', 
    label: '智能扩图', 
    description: '基于画面内容进行无限延伸，补全构图，让视野更开阔。',
    color: 'from-teal-400 to-emerald-500',
    lightBg: 'bg-teal-50'
  },
  { 
    id: ToolType.STORYBOARD, 
    icon: 'fa-table-cells', 
    label: 'AI 图片分镜', 
    description: '上传一张图，一键生成 3x3 专业级影视分镜稿。',
    color: 'from-purple-400 to-indigo-500',
    lightBg: 'bg-purple-50'
  },
  { 
    id: ToolType.BACKGROUND_REMOVER, 
    icon: 'fa-scissors', 
    label: '背景移除', 
    description: '智能识别主体，秒级实现发丝级精度的背景扣除。',
    color: 'from-blue-400 to-sky-500',
    lightBg: 'bg-blue-50'
  },
  { 
    id: ToolType.IMAGE_REFINEMENT, 
    icon: 'fa-wand-sparkles', 
    label: '智能精修', 
    description: '针对人物或产品进行深度精修，优化肤质与细节。',
    color: 'from-fuchsia-400 to-pink-500',
    lightBg: 'bg-fuchsia-50'
  },
  { 
    id: ToolType.MULTI_ANGLE_GEN, 
    icon: 'fa-camera-rotate', 
    label: '多角度生成', 
    description: '上传参考图，AI 自动补全物体或角色的多视图组合。',
    color: 'from-cyan-400 to-blue-500',
    lightBg: 'bg-cyan-50'
  },
  { 
    id: ToolType.TEXT_TO_IMAGE, 
    icon: 'fa-pen-nib', 
    label: '文生图', 
    description: '输入创意描述，AI 为您凭空生成高质量画作。',
    color: 'from-green-400 to-emerald-500',
    lightBg: 'bg-green-50'
  },
];
