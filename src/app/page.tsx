"use client";

import React, { useState } from "react";
import { CopilotChat } from "@copilotkit/react-core/v2";
import { useMobileView } from "@/utils/use-mobile-view";
import { useMobileChat } from "@/utils/use-mobile-chat";
import { useResizable } from "@/utils/use-resizable";
import { RecipeCard } from "@/components/recipe/recipe-card";
import { McpDashboard } from "@/components/mcp-dashboard";
import { NavSidebar } from "@/components/nav-sidebar";
import { ChatSidebar } from "@/components/chat-sidebar";
import { Sparkles, Utensils, MessageSquare, ChefHat, Layers, Menu } from "lucide-react";

export default function Home() {
  const { isMobile } = useMobileView();
  const [showMcp, setShowMcp] = React.useState(false);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  
  // Left Nav Sidebar resizable state (desktop only)
  const [navCollapsed, setNavCollapsed] = React.useState(false);
  const {
    width: leftWidth,
    startResize: startLeftResize,
  } = useResizable({
    initialWidth: 260,
    minWidth: 200,
    maxWidth: 450,
    direction: "right",
  });

  // Right Chat Sidebar resizable state (desktop only)
  const [rightCollapsed, setRightCollapsed] = React.useState(false);
  const {
    width: rightWidth,
    startResize: startRightResize,
  } = useResizable({
    initialWidth: 350,
    minWidth: 280,
    maxWidth: 550,
    direction: "left",
  });

  // Mobile drawer hook (viewports < 1024px)
  const {
    isChatOpen,
    setChatHeight,
    setIsChatOpen,
    isDragging,
    chatHeight,
    handleDragStart,
  } = useMobileChat(55);

  const chatTitle = "AI Recipe Assistant";
  const chatDescription = "Ask me to craft recipes";

  return (
    <div className="relative h-screen w-full flex bg-background text-foreground transition-colors duration-300 overflow-hidden">
      
      {/* ── Desktop Sidebar View ── */}
      {!isMobile && (
        <div
          className="fixed top-0 left-0 bottom-0 z-50"
          style={{
            width: navCollapsed ? "64px" : `${leftWidth}px`,
            transition: "width 0.22s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <NavSidebar
            isCollapsed={navCollapsed}
            onToggle={() => setNavCollapsed((v) => !v)}
            width={leftWidth}
            onResizeStart={startLeftResize}
          />
        </div>
      )}

      {/* ── Mobile/Tablet Overlay Drawer View ── */}
      {isMobile && (
        <>
          {/* Slide-over Nav Drawer container */}
          <div
            className={`fixed inset-y-0 left-0 z-50 transition-transform duration-300 ease-in-out transform ${
              leftDrawerOpen ? "translate-x-0" : "-translate-x-full"
            }`}
            style={{ width: "260px" }}
          >
            <NavSidebar
              isCollapsed={false}
              onToggle={() => setLeftDrawerOpen(false)}
              width={260}
              onResizeStart={() => {}}
            />
          </div>

          {/* Drawer Backdrop overlay */}
          {leftDrawerOpen && (
            <div
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
              onClick={() => setLeftDrawerOpen(false)}
            />
          )}
        </>
      )}

      {/* ── Main Area (shifts dynamically on desktop; full screen on mobile/tablet) ── */}
      <div
        className="flex flex-col flex-1 min-w-0 h-full overflow-y-auto overflow-x-hidden"
        style={{
          marginLeft: isMobile ? 0 : (navCollapsed ? "64px" : `${leftWidth}px`),
          marginRight: isMobile ? 0 : (rightCollapsed ? 0 : `${rightWidth}px`),
          transition: "margin 0.22s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        {/* Decorative Background Blobs */}
        <div className="fixed top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 filter blur-[120px] pointer-events-none z-0" />
        <div className="fixed bottom-10 left-10 w-[400px] h-[400px] rounded-full bg-accent/5 filter blur-[100px] pointer-events-none z-0" />

        {/* Header Bar */}
        <header className="sticky top-0 z-30 w-full border-b border-border/60 bg-background/80 dark:bg-background/85 backdrop-blur-md px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Hamburger button shown only on Mobile/Tablet */}
            {isMobile && (
              <button
                onClick={() => setLeftDrawerOpen(true)}
                className="p-2 -ml-2 text-muted-foreground hover:text-foreground rounded-lg transition-colors cursor-pointer"
                title="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            
            <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/20 flex-shrink-0">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight font-sans text-foreground">
                Gourmet AI
              </h1>
              <p className="text-[10px] font-semibold text-muted-foreground/80 tracking-wide uppercase">
                Shared State Copilot
              </p>
            </div>
          </div>

          {/* Controls Block (Toggles + Badges) */}
          <div className="flex items-center gap-3">
            {/* MCP Console toggle button (sticky header) */}
            <button
              onClick={() => setShowMcp(!showMcp)}
              className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-sm ${
                showMcp
                  ? "bg-primary border-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-primary/5 hover:bg-primary/10 border-primary/20 text-primary"
              }`}
              title={showMcp ? "Hide MCP Console" : "Show MCP Console"}
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{showMcp ? "Hide Console" : "Show Console"}</span>
              <span className="sm:hidden">{showMcp ? "Hide" : "Console"}</span>
            </button>

            {/* Desktop right chat panel toggle button */}
            {!isMobile && rightCollapsed && (
              <button
                onClick={() => setRightCollapsed(false)}
                className="flex items-center gap-1.5 bg-primary/10 border border-primary/25 hover:bg-primary/20 text-primary px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-sm animate-fade-in"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Open Assistant
              </button>
            )}

            {/* Sync Status Badge */}
            <div className="flex items-center gap-2 bg-secondary/80 border border-border px-3 py-1.5 rounded-full text-xs font-semibold select-none flex-shrink-0">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Agent Connected
            </div>
          </div>
        </header>

        {/* Main Content Workspace */}
        <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 py-8 md:py-12 flex flex-col items-center">
          {/* Intro Hero Section */}
          <div className="text-center max-w-xl mb-6 animate-fade-in">
            <h2 className="text-3xl md:text-4xl font-extrabold font-sans leading-tight tracking-tight mb-3">
              Collaborate with your <span className="text-primary font-black">AI Chef</span>
            </h2>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
              Modify any field on the recipe card below, or chat with the AI chef on the side.
              Watch edits synchronize bidirectionally in real-time!
            </p>
          </div>

          {/* Two-Column Grid Workspace */}
          {showMcp ? (
            <div className="w-full grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 px-2 items-start animate-fade-in">
              <div className="flex justify-center w-full">
                <RecipeCard />
              </div>
              <div className="flex justify-center w-full animate-scale-up">
                <McpDashboard onClose={() => setShowMcp(false)} />
              </div>
            </div>
          ) : (
            <div className="w-full max-w-3xl flex justify-center px-2 animate-fade-in">
              <RecipeCard />
            </div>
          )}
        </main>

        {/* Mobile/Tablet Assistant Chat Bottom Bar & Pull-up Drawer */}
        {isMobile && (
          <>
            <div className="fixed bottom-0 left-0 right-0 z-45 bg-card/85 backdrop-blur-lg border-t border-border px-4 py-3 flex items-center justify-between shadow-2xl safe-bottom">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Utensils className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-sm text-foreground">{chatTitle}</div>
                  <div className="text-xs text-muted-foreground">{chatDescription}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  if (!isChatOpen) setChatHeight(55);
                  setIsChatOpen(!isChatOpen);
                }}
                className="flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-extrabold px-4 py-2.5 rounded-full hover:bg-primary/95 transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                {isChatOpen ? "Close Chef" : "Chat Chef"}
              </button>
            </div>

            <div
              className={`fixed inset-x-0 bottom-0 z-50 bg-card rounded-t-3xl shadow-[0_-15px_40px_rgba(0,0,0,0.12)] border-t border-border flex flex-col transform transition-transform duration-300 ease-in-out ${
                isChatOpen ? "translate-y-0" : "translate-y-full"
              } ${isDragging ? "transition-none" : ""}`}
              style={{ height: `${chatHeight}vh` }}
            >
              <div
                className="flex justify-center pt-3.5 pb-2 flex-shrink-0 cursor-grab active:cursor-grabbing select-none"
                onMouseDown={handleDragStart}
                onTouchStart={handleDragStart}
              >
                <div className="w-14 h-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/45 rounded-full transition-colors"></div>
              </div>

              <div className="px-5 py-3 border-b border-border flex items-center justify-between flex-shrink-0">
                <h3 className="font-extrabold text-sm text-foreground flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                  {chatTitle}
                </h3>
                <button
                  onClick={() => setIsChatOpen(false)}
                  className="p-1.5 hover:bg-secondary rounded-lg text-muted-foreground transition-colors cursor-pointer"
                >
                  <XIcon className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 flex flex-col min-h-0 overflow-hidden pb-6">
                <CopilotChat
                  agentId="shared_state"
                  className="h-full flex flex-col"
                />
              </div>
            </div>

            {isChatOpen && (
              <div
                className="fixed inset-0 z-30 bg-black/30 backdrop-blur-xs transition-opacity"
                onClick={() => setIsChatOpen(false)}
              />
            )}
          </>
        )}
      </div>

      {/* ── Desktop Assistant Sidebar View ── */}
      {!isMobile && !rightCollapsed && (
        <ChatSidebar
          width={rightWidth}
          onResizeStart={startRightResize}
          onClose={() => setRightCollapsed(true)}
        />
      )}
    </div>
  );
}

function XIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  );
}
