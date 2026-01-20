
export enum ToolType {
  HOME = 'HOME',
  BACKGROUND_REMOVER = 'BACKGROUND_REMOVER', // 背景移除
  ENHANCER = 'ENHANCER', // 高清放大
  IMAGE_TO_IMAGE = 'IMAGE_TO_IMAGE', // 图生图
  STORYBOARD = 'STORYBOARD', // AI 图片分镜
  MULTI_ANGLE_GEN = 'MULTI_ANGLE_GEN', // 多角度生成
  STYLE_TRANSFER = 'STYLE_TRANSFER', // 风格转换
  TEXT_TO_IMAGE = 'TEXT_TO_IMAGE', // 文生图
  IMAGE_REFINEMENT = 'IMAGE_REFINEMENT', // 智能精修
  MAGIC_ERASER = 'MAGIC_ERASER', // 智能擦除 (去除文字/瑕疵)
  OUTPAINTING = 'OUTPAINTING', // 智能扩图
  IMAGE_TO_VIDEO = 'IMAGE_TO_VIDEO', // 图生视频
  PRODUCT_WHITE_BG = 'PRODUCT_WHITE_BG', // 白底主图
  ECOMMERCE_DETAIL = 'ECOMMERCE_DETAIL', // 电商详情图
  LOGO_GEN = 'LOGO_GEN', // 文生LOGO
  CLAY_MODEL_RENDER = 'CLAY_MODEL_RENDER', // 3D 白模材质渲染
  API_CONSOLE = 'API_CONSOLE' // 开发者控制台
}

export interface Shot {
  id: string;
  shotNumber: number;
  description: string;
  cameraAngle: string;
  visualStyle: string;
  imageUrl?: string;
  isGenerating?: boolean;
}
