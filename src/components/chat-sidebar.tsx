"use client";

import React from "react";
import { CopilotChat } from "@copilotkit/react-core/v2";
import { Sparkles, X, MessageSquare } from "lucide-react";

interface ChatSidebarProps {
  width: number;
  onResizeStart: (e: React.MouseEvent) => void;
  onClose: () => void;
}

export function ChatSidebar({ width, onResizeStart, onClose }: ChatSidebarProps) {
  return (
    <aside
      className="chat-sidebar"
      style={{ width: `${width}px` }}
    >
      {/* Draggable Resizer Edge on the Left */}
      <div
        onMouseDown={onResizeStart}
        className="chat-sidebar__resizer"
        title="Drag to resize"
      />

      {/* Header */}
      <div className="chat-sidebar__header">
        <div className="flex items-center gap-2">
          <div className="chat-sidebar__icon-wrap">
            <Sparkles className="w-4 h-4 text-primary animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-foreground leading-none">
              Recipe Assistant
            </h3>
            <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
              AI Copilot
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="chat-sidebar__close-btn"
          title="Close chat panel"
        >
          <X size={15} />
        </button>
      </div>

      {/* Copilot Chat Component */}
      <div className="chat-sidebar__content">
        <CopilotChat
          agentId="shared_state"
          className="h-full flex flex-col"
        />
      </div>
    </aside>
  );
}
