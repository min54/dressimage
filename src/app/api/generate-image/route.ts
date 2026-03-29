import { NextRequest, NextResponse } from "next/server";

const API_KEY = process.env.GOOGLE_API_KEY!;

type ModelType = "free" | "imagen";

const MODELS: Record<ModelType, { id: string; endpoint: "generateContent" | "predict" }> = {
  free: {
    id: "gemini-2.5-flash-image",
    endpoint: "generateContent",
  },
  imagen: {
    id: "gemini-3.1-flash-image-preview",
    endpoint: "generateContent",
  },
};

export async function POST(req: NextRequest) {
  const { prompt, model = "free", referenceImage } = (await req.json()) as {
    prompt: string;
    model?: ModelType;
    referenceImage?: string;
  };

  if (!prompt?.trim()) {
    return NextResponse.json({ error: "프롬프트를 입력하세요." }, { status: 400 });
  }

  const config = MODELS[model] || MODELS.free;

  try {
    return await generateWithGemini(prompt, config.id, referenceImage);
  } catch (error) {
    const message = error instanceof Error ? error.message : "알 수 없는 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function generateWithGemini(prompt: string, modelId: string, referenceImage?: string) {
  // Build parts: text prompt + optional reference image
  const parts: Record<string, unknown>[] = [];

  // Add reference image first if provided
  if (referenceImage) {
    // referenceImage is a data URL like "data:image/png;base64,iVBOR..."
    const match = referenceImage.match(/^data:(image\/\w+);base64,(.+)$/);
    if (match) {
      parts.push({
        inlineData: {
          mimeType: match[1],
          data: match[2],
        },
      });
    }
  }

  // Add text prompt
  parts.push({ text: prompt });

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent`,
    {
      method: "POST",
      headers: {
        "x-goog-api-key": API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseModalities: ["TEXT", "IMAGE"],
          imageConfig: { aspectRatio: "3:4" },
        },
      }),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error?.message || "Gemini API 오류");
  }

  const responseParts = data.candidates?.[0]?.content?.parts || [];
  const imagePart = responseParts.find(
    (p: { inlineData?: { data: string } }) => p.inlineData
  );

  if (!imagePart?.inlineData?.data) {
    throw new Error("이미지가 생성되지 않았습니다.");
  }

  return NextResponse.json({
    image: imagePart.inlineData.data,
    mimeType: imagePart.inlineData.mimeType || "image/png",
  });
}

async function generateWithImagen(prompt: string, modelId: string) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:predict`,
    {
      method: "POST",
      headers: {
        "x-goog-api-key": API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        instances: [{ prompt }],
        parameters: {
          sampleCount: 1,
          aspectRatio: "1:1",
          personGeneration: "allow_adult",
        },
      }),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error?.message || "Imagen API 오류");
  }

  const imageBytes = data.generatedImages?.[0]?.image?.imageBytes;

  if (!imageBytes) {
    throw new Error("이미지가 생성되지 않았습니다.");
  }

  return NextResponse.json({
    image: imageBytes,
    mimeType: "image/png",
  });
}
