"use client";

import Footer from "@/components/Footer";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Editor } from "@monaco-editor/react";

import { Eye, RefreshCw, RotateCcw, Maximize2, Minimize2 } from "lucide-react";

import { useEffect, useMemo, useRef, useState } from "react";

function PlayGround() {
  const [html, setHtml] = useState(
    "<h1>Hello Kodhra</h1>\n<p>Start building something amazing.</p>",
  );

  const [css, setCss] = useState(
    "body {\n  font-family: sans-serif;\n  padding: 20px;\n}\n\nh1 {\n  color: #6366f1;\n}",
  );

  const [js, setJs] = useState('console.log("Hello Kodhra!");');

  const [activeTab, setActiveTab] = useState("html");
  const [refreshKey, setRefreshKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const playgroundRef = useRef<HTMLDivElement>(null);

  // Fullscreen handler
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await playgroundRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  // Track fullscreen changes, including Escape key
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === playgroundRef.current);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  // Generate preview document
  const code = useMemo(() => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kodhra Preview</title>
  <style>${css}</style>
</head>
<body>
  ${html}
  <script>${js}<\/script>
</body>
</html>`;
  }, [html, css, js]);

  // Monaco editor configuration
  const editorConfig = {
    minimap: { enabled: false },
    fontSize: 13,
    padding: { top: 16, bottom: 16 },
    scrollBeyondLastLine: false,
    automaticLayout: true,
    tabSize: 2,
    wordWrap: "on" as const,
    lineNumbers: "on" as const,
    renderLineHighlight: "all" as const,
    mouseWheelZoom: true,
    scrollbar: {
      verticalScrollbarSize: 6,
      horizontalScrollbarSize: 6,
    },
  };

  // Reset playground
  const handleReset = () => {
    setHtml("<h1>Hello Kodhra</h1>\n<p>Start building something amazing.</p>");

    setCss("body {\n  font-family: sans-serif;\n  padding: 20px;\n}");

    setJs('console.log("Hello Kodhra!");');
  };

  return (
    <>
      <div
        ref={playgroundRef}
        className={`${
          isFullscreen
            ? "h-screen w-screen p-3"
            : "h-[calc(100vh-55px)] max-w-7xl mx-auto pt-[60px] p-3"
        } min-h-[400px] w-full min-w-0 overflow-hidden flex flex-col bg-background`}
      >
        {/* Playground toolbar */}
        <div className="h-12 shrink-0 flex items-center justify-between px-4 border-b border-accent">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold">Playground</h1>

            <span className="text-xs text-muted-foreground border rounded px-1.5 py-0.5">
              HTML / CSS / JS
            </span>
          </div>

          <button
            onClick={handleReset}
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
        </div>

        {/* Workspace */}
        <div className="flex-1 min-h-0">
          <ResizablePanelGroup
            orientation="horizontal"
            className="h-full w-full"
          >
            {/* Editor panel */}
            <ResizablePanel defaultSize={50} minSize={25}>
              <div className="h-full min-w-0 flex flex-col">
                <Tabs
                  value={activeTab}
                  onValueChange={setActiveTab}
                  className="flex-1 min-h-0 flex flex-col gap-0"
                >
                  {/* Editor toolbar */}
                  <div className="h-11 shrink-0 border-b border-accent flex items-center px-3 justify-between bg-muted/20">
                    <TabsList className="h-8 bg-transparent p-0 gap-1">
                      <TabsTrigger
                        value="html"
                        className="h-8 px-3 text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm"
                      >
                        <svg
                          className="size-4"
                          fill="#E34F26"
                          role="img"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <title>HTML5</title>
                          <path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z" />
                        </svg>
                        HTML
                      </TabsTrigger>

                      <TabsTrigger
                        value="css"
                        className="h-8 px-3 text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm"
                      >
                        <svg
                          className="size-4"
                          fill="#663399"
                          role="img"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <title>CSS</title>
                          <path d="M0 0v20.16A3.84 3.84 0 0 0 3.84 24h16.32A3.84 3.84 0 0 0 24 20.16V3.84A3.84 3.84 0 0 0 20.16 0Zm14.256 13.08c1.56 0 2.28 1.08 2.304 2.64h-1.608c.024-.288-.048-.6-.144-.84-.096-.192-.288-.264-.552-.264-.456 0-.696.264-.696.84-.024.576.288.888.768 1.08.72.288 1.608.744 1.92 1.296q.432.648.432 1.656c0 1.608-.912 2.592-2.496 2.592-1.656 0-2.4-1.032-2.424-2.688h1.68c0 .792.264 1.176.792 1.176.264 0 .456-.072.552-.24.192-.312.24-1.176-.048-1.512-.312-.408-.912-.6-1.32-.816q-.828-.396-1.224-.936c-.24-.36-.36-.888-.36-1.536 0-1.44.936-2.472 2.424-2.448m5.4 0c1.584 0 2.304 1.08 2.328 2.64h-1.608c0-.288-.048-.6-.168-.84-.096-.192-.264-.264-.528-.264-.48 0-.72.264-.72.84s.288.888.792 1.08c.696.288 1.608.744 1.92 1.296.264.432.408.984.408 1.656.024 1.608-.888 2.592-2.472 2.592-1.68 0-2.424-1.056-2.448-2.688h1.68c0 .744.264 1.176.792 1.176.264 0 .456-.072.552-.24.216-.312.264-1.176-.048-1.512-.288-.408-.888-.6-1.32-.816-.552-.264-.96-.576-1.2-.936s-.36-.888-.36-1.536c-.024-1.44.912-2.472 2.4-2.448m-11.031.018c.711-.006 1.419.198 1.839.63.432.432.672 1.128.648 1.992H9.336c.024-.456-.096-.792-.432-.96-.312-.144-.768-.048-.888.24-.12.264-.192.576-.168.864v3.504c0 .744.264 1.128.768 1.128a.65.65 0 0 0 .552-.264c.168-.24.192-.552.168-.84h1.776c.096 1.632-.984 2.712-2.568 2.688-1.536 0-2.496-.864-2.472-2.472v-4.032c0-.816.24-1.44.696-1.848.432-.408 1.146-.624 1.857-.63" />
                        </svg>
                        CSS
                      </TabsTrigger>

                      <TabsTrigger
                        value="js"
                        className="h-8 px-3 text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm"
                      >
                        <svg
                          className="size-4"
                          fill="#F7DF1E"
                          role="img"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <title>JavaScript</title>
                          <path d="M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z" />
                        </svg>
                        JavaScript
                      </TabsTrigger>
                    </TabsList>

                    <span className="text-[11px] text-muted-foreground">
                      Editor
                    </span>
                  </div>

                  {/* HTML editor */}
                  <TabsContent value="html" className="flex-1 min-h-0 mt-0">
                    <Editor
                      language="html"
                      theme="vs-dark"
                      value={html}
                      onChange={(value) => setHtml(value ?? "")}
                      options={editorConfig}
                    />
                  </TabsContent>

                  {/* CSS editor */}
                  <TabsContent value="css" className="flex-1 min-h-0 mt-0">
                    <Editor
                      language="css"
                      theme="vs-dark"
                      value={css}
                      onChange={(value) => setCss(value ?? "")}
                      options={editorConfig}
                    />
                  </TabsContent>

                  {/* JavaScript editor */}
                  <TabsContent value="js" className="flex-1 min-h-0 mt-0">
                    <Editor
                      language="javascript"
                      theme="vs-dark"
                      value={js}
                      onChange={(value) => setJs(value ?? "")}
                      options={{
                        autoClosingBrackets: "always",
                        dragAndDrop:true,
                        "semanticHighlighting.enabled":"configuredByTheme",
                        smoothScrolling:true,
                        ...editorConfig,
                      }}
                    />
                  </TabsContent>
                </Tabs>
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Preview panel */}
            <ResizablePanel defaultSize={50} minSize={25}>
              <div className="h-full min-w-0 flex flex-col">
                {/* Preview toolbar */}
                <div className="h-11 shrink-0 px-4 flex items-center justify-between border-b border-accent bg-muted/20">
                  <div className="flex items-center gap-2">
                    <Eye className="size-4 text-muted-foreground" />

                    <span className="text-xs font-medium">Preview</span>

                    <span className="size-1.5 rounded-full bg-green-500" />
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Refresh */}
                    <button
                      onClick={() => setRefreshKey((prev) => prev + 1)}
                      title="Refresh preview"
                      className="size-8 flex items-center justify-center rounded-md hover:bg-muted transition-colors"
                    >
                      <RefreshCw className="size-3.5 text-muted-foreground" />
                    </button>

                    {/* Fullscreen */}
                    <button
                      onClick={toggleFullscreen}
                      title={
                        isFullscreen ? "Exit fullscreen" : "Enter fullscreen"
                      }
                      className="size-8 flex items-center justify-center rounded-md hover:bg-muted transition-colors"
                    >
                      {isFullscreen ? (
                        <Minimize2 className="size-3.5 text-muted-foreground" />
                      ) : (
                        <Maximize2 className="size-3.5 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Preview content */}
                <div className="flex-1 min-h-0 bg-white">
                  <iframe
                    key={refreshKey}
                    title="Kodhra Playground Preview"
                    className="h-full w-full border-0 bg-white"
                    sandbox="allow-scripts allow-modals"
                    srcDoc={code}
                  />
                </div>

                {/* Preview footer */}
                <div className="h-8 shrink-0 px-3 flex items-center justify-between border-t border-accent bg-muted/20">
                  <span className="text-[10px] text-muted-foreground">
                    Live Preview
                  </span>

                  <span className="text-[10px] text-muted-foreground">
                    HTML · CSS · JS
                  </span>
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>

      {/* Hide footer during fullscreen */}
      {!isFullscreen && <Footer />}
    </>
  );
}

export default PlayGround;
