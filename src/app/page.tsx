"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import {
  FileText,
  CheckSquare,
  BookOpen,
  BarChart3,
  Settings,
  Upload,
  Sparkles,
  X,
} from "lucide-react";

const GRID_PROMPT = `Act as a professional Storyboard Artist. Generate a high-quality 3x3 grid contact sheet, composed of 9 distinct cinematic frames. This grid must be based precisely on the subject, character design, environment, lighting, and overall visual style of the provided reference image.

**CHARACTER SWAP RULE:**
* Replace the character in the reference image with a stunningly beautiful European female supermodel with perfect 9-head proportion body (total height equals 9x head length), tall, slim, and elegant with long legs and a graceful silhouette.
* EVERYTHING ELSE from the reference image must remain EXACTLY as-is: the dress/costume (every fabric texture, embroidery, lace, stitching, color, silhouette, neckline, sleeve, hemline), the environment, lighting, atmosphere, and all visual elements.
* The new model must wear the IDENTICAL outfit from the reference — copy it pixel-perfectly. Do NOT reinterpret, simplify, or alter any costume detail.

**Technical Specifications & Labeling:**
* The output must be a single image containing a 3-row by 3-column grid.
* Each individual panel within the grid must be clearly labeled with a technical alphanumeric identifier in its top-left corner, ranging from A1 to C3, simulating a professional storyboard layout.
* **Crucial Constraint:** Every single panel in this grid must maintain absolute visual consistency with the reference image. The environment, time of day, atmospheric effects, costume textures, and character appearance must not change. The only variables are the camera angle, framing, and shot size.

**CRITICAL CONSISTENCY RULES:**
- The new character's appearance (face, hair, skin tone, eye color, body proportions) must remain absolutely identical across ALL 9 panels. No variations allowed.
- ALL costume/outfit elements must stay exactly as shown in the reference image. Do NOT add, remove, or modify any clothing, accessories, or headwear that is not present in the reference.
- If the character has no helmet/hat/headgear in the reference, they must remain bare-headed in every panel.
- Do NOT add any jewelry, necklaces, bracelets, earrings, or ornaments unless they are clearly visible in the reference image.
- Maintain the exact same environment, weather, lighting, and time of day across all panels.

**The 9-Panel Shot List:**
**Row A (Establishing Spatial Context):**
* **Panel A1:** Extreme Wide Shot (EWS), High-Angle Bird's Eye View. Looking down from far above, showing the character small within the environment established in the reference image.
* **Panel A2:** Full Shot (FS), Eye-Level Neutral. A standard, objective view capturing the character's entire body from head to toe.
* **Panel A3:** Wide Shot (WS), Dramatic Low-Angle (Worm's Eye). Camera placed very low near the ground surface, looking sharply up at the imposing figure.
**Row B (Character & Dynamics):**
* **Panel B1:** Medium Shot (MS), Dutch Angle (Canted Frame). Tilted horizon line adding dynamic tension, framing the character from the waist up.
* **Panel B2:** Medium Close-Up (MCU), Eye-Level Portrait. Framing the head and torso, focusing on the character's presence.
* **Panel B3:** Three-Quarter Back Shot. Viewing the character from behind and slightly to one side, looking past them into the environment.
**Row C (Intimacy & Detail):**
* **Panel C1:** Close-Up (CU), Low-Angle "Hero" framing. Tightly focused on the character's head from slightly below, emphasizing power and presence.
* **Panel C2:** High-Angle Medium Shot. Looking down onto the character from above eye-level, making them appear embedded in the scene.
* **Panel C3:** Extreme Close-Up (ECU) Detail Insert. A macro focus specifically on a key detail of the costume (e.g., fabric texture, embroidery, lace pattern, stitching detail), filling the frame.`;

const menuItems = [
  { id: "a", icon: FileText, label: "a" },
  { id: "b", icon: CheckSquare, label: "b" },
  { id: "c", icon: BookOpen, label: "c" },
  { id: "d", icon: BarChart3, label: "d" },
  { id: "e", icon: Settings, label: "e" },
];

function PageA() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [useImagen, setUseImagen] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => setUploadedImage(e.target?.result as string);
    reader.readAsDataURL(file);
  }, []);

  const handleGenerate = async () => {
    if (!uploadedImage) {
      setGenerateError("참조 이미지를 먼저 업로드하세요.");
      return;
    }
    setIsGenerating(true);
    setGenerateError(null);
    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: GRID_PROMPT,
          model: useImagen ? "imagen" : "free",
          referenceImage: uploadedImage || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setGeneratedImage(`data:${data.mimeType};base64,${data.image}`);
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : "생성 실패");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div className="max-w-3xl mx-auto py-16 px-24">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">A 페이지</h1>
      </div>

      <div className="flex gap-3 mb-8">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="h-10 px-5 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-80 transition-opacity flex items-center gap-2"
        >
          <Upload size={16} />
          이미지 업로드
        </button>
        <button className="h-10 px-5 rounded-md border border-border text-sm font-medium text-foreground hover:bg-sidebar-bg transition-colors">
          버튼 2
        </button>
        <button className="h-10 px-5 rounded-md border border-border text-sm font-medium text-foreground hover:bg-sidebar-bg transition-colors">
          버튼 4
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {/* 드래그 앤 드롭 영역 */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !uploadedImage && fileInputRef.current?.click()}
        className={`relative mb-6 rounded-lg border-2 border-dashed transition-colors cursor-pointer ${
          isDragging
            ? "border-accent bg-accent/5"
            : uploadedImage
              ? "border-border"
              : "border-border hover:border-muted"
        } ${uploadedImage ? "p-2" : "p-12"}`}
      >
        {uploadedImage ? (
          <div className="relative">
            <Image
              src={uploadedImage}
              alt="업로드된 이미지"
              width={800}
              height={600}
              className="w-full h-auto rounded-md"
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                setUploadedImage(null);
              }}
              className="absolute top-2 right-2 h-7 w-7 rounded-full bg-foreground/80 text-background flex items-center justify-center hover:bg-foreground transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted">
            <Upload size={32} />
            <p className="text-sm font-medium">
              이미지를 드래그하거나 클릭하여 업로드
            </p>
          </div>
        )}
      </div>

      {/* 이미지 생성 섹션 */}
      <div className="rounded-lg border border-border p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Sparkles size={18} />
            이미지 생성
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPrompt(!showPrompt)}
              className="h-9 px-4 rounded-md border border-border text-sm font-medium text-foreground hover:bg-sidebar-bg transition-colors flex items-center gap-2"
            >
              <Settings size={15} />
              {showPrompt ? "프롬프트 닫기" : "프롬프트 보기"}
            </button>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="h-9 px-5 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-80 transition-opacity disabled:opacity-40 flex items-center gap-2"
            >
              <Sparkles size={14} />
              {isGenerating ? "생성 중..." : "생성하기"}
            </button>
          </div>
        </div>

        {/* 모델 전환 토글 */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs text-muted">모델:</span>
          <button
            onClick={() => setUseImagen(false)}
            className={`text-xs px-2 py-1 rounded ${!useImagen ? "bg-foreground text-background" : "bg-sidebar-bg text-foreground/60"}`}
          >
            무료 (Gemini Flash)
          </button>
          <button
            onClick={() => setUseImagen(true)}
            className={`text-xs px-2 py-1 rounded ${useImagen ? "bg-foreground text-background" : "bg-sidebar-bg text-foreground/60"}`}
          >
            Gemini 3.1 Flash (유료)
          </button>
        </div>

        {/* 하드코딩된 프롬프트 표시 (토글) */}
        {showPrompt && (
          <div className="rounded-md bg-sidebar-bg p-3 text-sm text-foreground/80 whitespace-pre-wrap max-h-64 overflow-y-auto">
            {GRID_PROMPT}
          </div>
        )}

        {/* 에러 메시지 */}
        {generateError && (
          <div className="mt-4 rounded-md bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400">
            {generateError}
          </div>
        )}

        {/* 생성된 이미지 */}
        {generatedImage && (
          <div className="mt-4 relative">
            <img
              src={generatedImage}
              alt="생성된 이미지"
              className="w-full h-auto rounded-md"
            />
            <button
              onClick={() => setGeneratedImage(null)}
              className="absolute top-2 right-2 h-7 w-7 rounded-full bg-foreground/80 text-background flex items-center justify-center hover:bg-foreground transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function DefaultPage({ menuId }: { menuId: string }) {
  return (
    <div className="max-w-3xl mx-auto py-16 px-24">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">
          {menuId.toUpperCase()} 페이지
        </h1>
      </div>

      <div className="space-y-3">
        <div className="h-5 w-full rounded bg-sidebar-bg" />
        <div className="h-5 w-11/12 rounded bg-sidebar-bg" />
        <div className="h-5 w-4/5 rounded bg-sidebar-bg" />
        <div className="h-5 w-full rounded bg-sidebar-bg" />
        <div className="h-5 w-3/4 rounded bg-sidebar-bg" />
      </div>
    </div>
  );
}

function PageContent({ menuId }: { menuId: string }) {
  if (menuId === "a") return <PageA />;
  return <DefaultPage menuId={menuId} />;
}

export default function Home() {
  const [activeMenu, setActiveMenu] = useState("a");

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 bg-sidebar-bg border-r border-border flex flex-col">
        {/* Sidebar Header */}
        <div className="h-12 flex items-center px-4 border-b border-border">
          <span className="text-base font-bold text-foreground">Workspace</span>
        </div>

        {/* Sidebar Nav Area */}
        <nav className="flex-1 overflow-y-auto py-2 px-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setActiveMenu(item.id)}
                className={`h-9 rounded-md mb-0.5 px-3 flex items-center gap-2.5 text-[14px] font-medium cursor-pointer transition-colors ${
                  isActive
                    ? "bg-sidebar-hover text-foreground font-semibold"
                    : "text-foreground/60 hover:bg-sidebar-hover"
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="h-12 border-t border-border px-4 flex items-center">
          <div className="h-3 w-24 rounded bg-border" />
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-12 shrink-0 border-b border-border flex items-center px-4 justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground/60">
              {activeMenu.toUpperCase()} 페이지
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-border" />
            <div className="h-6 w-6 rounded bg-border" />
            <div className="h-6 w-6 rounded bg-border" />
          </div>
        </header>

        {/* Page Content - independent per menu */}
        <main className="flex-1 overflow-y-auto">
          <PageContent menuId={activeMenu} />
        </main>
      </div>
    </div>
  );
}
