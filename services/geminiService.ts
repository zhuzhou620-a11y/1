
import { GoogleGenAI, Type } from "@google/genai";

export class GeminiService {
  private static instance: GeminiService;

  private constructor() {}

  public static getInstance(): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  /**
   * 将图片分析并生成 9 个具有叙事逻辑的分镜描述
   * 严格遵循 3x3 矩阵叙事结构
   */
  async planStoryboardFromImage(base64Image: string, narrativeStyle: string = "电影感") {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [
        {
          parts: [
            { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/png' } },
            { text: `你是一位顶级电影分镜导演。请分析这张图片，以此为核心参考点，规划一个专业的 3x3 (9镜头) 视觉分镜序列。
            
            风格设定: ${narrativeStyle}
            
            严格遵循以下 3x3 叙事结构：
            第一阶段 (镜头 1-3) - [定场与引入]: 
            - 必须包含全景或远景，交代宏大的环境背景，建立世界观和潜在冲突。
            
            第二阶段 (镜头 4-6) - [深入与转折]: 
            - 切换至中景或特写，展现主角动作细节，捕捉情绪变化，推进故事情节。
            
            第三阶段 (镜头 7-9) - [高潮与收尾]: 
            - 包含具有视觉冲击力的动作画面或具有哲思的特写，最后以远景或点睛之笔的特写收尾，升华主题。
            
            视觉一致性要求：
            - 必须提取原图中的主角特征（相貌、服饰、颜色）并贯穿始终。
            - 维持光影基调和材质质感的高度统一。

            请返回 JSON 数组，包含 9 个对象：{ shotNumber, description, cameraAngle, phaseName }。
            phaseName 对应：'开场', '推进', '高潮'。` }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              shotNumber: { type: Type.INTEGER },
              description: { type: Type.STRING },
              cameraAngle: { type: Type.STRING },
              phaseName: { type: Type.STRING }
            },
            required: ["shotNumber", "description", "cameraAngle", "phaseName"]
          }
        }
      }
    });

    try {
      return JSON.parse(response.text || '[]');
    } catch (e) {
      console.error("解析分镜规划失败:", e);
      return [];
    }
  }

  /**
   * 生成分镜图片，强制维持视觉一致性
   */
  async generateStoryboardShot(referenceBase64: string, shotDetail: string, style: string, aspectRatio: string = "16:9") {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: referenceBase64.split(',')[1], mimeType: 'image/png' } },
          { text: `STRICT VISUAL CONSISTENCY: This is panel generation for a 3x3 storyboard.
          REFERENCE: Use the provided image for character features, clothing, hair, lighting, and overall art style.
          ACTION/SHOT: ${shotDetail}.
          STYLE: ${style}.
          TECHNICAL: High-quality professional cinematography, consistent color grading, sharp focus on subject, movie frame composition.` }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  }

  async generateImage(prompt: string, aspectRatio: string = "16:9") {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `High quality digital art, masterpiece, ${prompt}` }]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  }

  async editImage(base64Image: string, instruction: string) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/png' } },
          { text: instruction }
        ]
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  }
}
