"use client";

import React, { useState, useEffect, useRef } from "react";
import { Terminal, Shield, List, Play, RefreshCw, Layers, X } from "lucide-react";
import { useRecipe } from "@/contexts/recipe-context";

interface LogEntry {
  timestamp: string;
  type: "info" | "in" | "out";
  message: string;
}

interface McpDashboardProps {
  onClose?: () => void;
}

export function McpDashboard({ onClose }: McpDashboardProps) {
  const { recipe, updateRecipe } = useRecipe();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState("get_recipe");
  const [toolArgTitle, setToolArgTitle] = useState("MCP Spicy Sichuan Penne");
  const [toolArgName, setToolArgName] = useState("Mushroom");
  const [toolArgAmount, setToolArgAmount] = useState("100g");
  const [isExecuting, setIsExecuting] = useState(false);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  // Close EventSource on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  // Poll MCP logs and state updates
  useEffect(() => {
    const fetchMcpState = async () => {
      try {
        const res = await fetch("/api/mcp/logs");
        if (res.ok) {
          const data = await res.json();
          setLogs(data.logs || []);
          
          // If logs contain session info, extract the active session
          const sessionLog = data.logs.find((l: LogEntry) => l.message.includes("session_"));
          if (sessionLog) {
            const match = sessionLog.message.match(/session_[a-z0-9]+/);
            if (match) setActiveSession(match[0]);
          }
        }
      } catch (e) {
        console.error("Failed to poll MCP logs:", e);
      }
    };

    fetchMcpState();
    const interval = setInterval(fetchMcpState, 1500);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll terminal logs to bottom
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Simulate an MCP Client triggering a JSON-RPC request to our SSE server
  const triggerMcpToolCall = async () => {
    setIsExecuting(true);
    try {
      // 1. Establish SSE session if not active
      let currentSession = activeSession;
      if (!currentSession) {
        // Close any existing connection first
        if (eventSourceRef.current) {
          eventSourceRef.current.close();
        }

        const eventSource = new EventSource("/api/mcp/sse");
        eventSourceRef.current = eventSource;
        
        await new Promise<void>((resolve, reject) => {
          eventSource.addEventListener("endpoint", (e) => {
            const match = e.data.match(/sessionId=(session_[a-z0-9]+)/);
            if (match) {
              currentSession = match[1];
              setActiveSession(currentSession);
              resolve();
            } else {
              reject(new Error("No sessionId returned"));
            }
          });

          eventSource.onerror = () => {
            reject(new Error("SSE Connection failed"));
          };

          setTimeout(() => resolve(), 1500); // safety timeout
        });
      }

      if (!currentSession) {
        currentSession = "session_mock123";
      }

      // 2. Prepare RPC payload
      const id = Math.floor(Math.random() * 1000);
      let rpcParams = {};

      if (selectedTool === "update_recipe_title") {
        rpcParams = { name: "update_recipe_title", arguments: { title: toolArgTitle } };
      } else if (selectedTool === "add_ingredient_mcp") {
        rpcParams = { name: "add_ingredient_mcp", arguments: { icon: "🍄", name: toolArgName, amount: toolArgAmount } };
      } else {
        rpcParams = { name: "get_recipe", arguments: {} };
      }

      const rpcRequest = {
        jsonrpc: "2.0",
        id,
        method: "tools/call",
        params: rpcParams,
      };

      // 3. POST the JSON-RPC request
      const response = await fetch(`/api/mcp/messages?sessionId=${currentSession}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rpcRequest),
      });

      if (response.ok) {
        // Sync the changes back into the frontend editor state dynamically!
        if (selectedTool === "update_recipe_title") {
          updateRecipe({ title: toolArgTitle });
        } else if (selectedTool === "add_ingredient_mcp") {
          updateRecipe({
            ingredients: [...recipe.ingredients, { icon: "🍄", name: toolArgName, amount: toolArgAmount }]
          });
        }
      }
    } catch (e) {
      console.error("Error executing mock MCP tool call:", e);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="w-full glass-panel border border-border/80 rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.06)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] animate-slide-up">
      {/* Console Header */}
      <div className="flex items-center justify-between border-b border-border/80 pb-4 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/20">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-foreground">MCP Server Console</h3>
            <p className="text-[10px] font-semibold text-muted-foreground/80 tracking-wide uppercase">
              Model Context Protocol (SSE)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Live SSE Channel Status */}
          <div className="flex items-center gap-2 bg-secondary/80 border border-border px-3 py-1 rounded-full text-[10px] font-bold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            SSE Transport: Live
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Close Console"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-secondary/35 border border-border/60 rounded-2xl p-4 mb-6 text-xs text-muted-foreground leading-relaxed">
        <div className="flex items-center gap-2 font-bold text-foreground mb-1">
          <Shield className="w-3.5 h-3.5 text-primary" />
          What is this?
        </div>
        This panel showcases our built-in **Model Context Protocol (MCP)** server running on Next.js.
        It uses **Server-Sent Events (SSE)** for client communication (`GET /api/mcp/sse`) and receives JSON-RPC instructions over `POST /api/mcp/messages`.
      </div>

      {/* Interactive Client Simulator */}
      <div className="bg-secondary/20 border border-border/50 rounded-2xl p-4 mb-6">
        <h4 className="flex items-center gap-2 font-extrabold text-xs text-foreground uppercase tracking-wider mb-4 font-sans">
          <Play className="w-3.5 h-3.5 text-primary" />
          MCP Client Simulator
        </h4>

        <div className="flex flex-col gap-3.5">
          {/* Tool Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                Select Tool
              </label>
              <select
                value={selectedTool}
                onChange={(e) => setSelectedTool(e.target.value)}
                className="w-full bg-card border border-border/80 hover:border-border text-foreground text-xs font-semibold px-3 py-2 rounded-xl outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
              >
                <option value="get_recipe">get_recipe</option>
                <option value="update_recipe_title">update_recipe_title</option>
                <option value="add_ingredient_mcp">add_ingredient_mcp</option>
              </select>
            </div>

            {/* Arguments Configurer */}
            {selectedTool === "update_recipe_title" && (
              <div>
                <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Argument: Title
                </label>
                <input
                  type="text"
                  value={toolArgTitle}
                  onChange={(e) => setToolArgTitle(e.target.value)}
                  className="w-full bg-card border border-border/80 text-foreground text-xs font-semibold px-3 py-2 rounded-xl outline-none focus:border-primary"
                />
              </div>
            )}

            {selectedTool === "add_ingredient_mcp" && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                    Name
                  </label>
                  <input
                    type="text"
                    value={toolArgName}
                    onChange={(e) => setToolArgName(e.target.value)}
                    className="w-full bg-card border border-border/80 text-foreground text-xs font-semibold px-3 py-2 rounded-xl outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                    Amount
                  </label>
                  <input
                    type="text"
                    value={toolArgAmount}
                    onChange={(e) => setToolArgAmount(e.target.value)}
                    className="w-full bg-card border border-border/80 text-foreground text-xs font-semibold px-3 py-2 rounded-xl outline-none focus:border-primary"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Trigger Button */}
          <button
            type="button"
            onClick={triggerMcpToolCall}
            disabled={isExecuting}
            className="flex items-center justify-center gap-1.5 bg-primary hover:bg-primary/95 disabled:bg-primary/80 text-primary-foreground text-xs font-extrabold px-5 py-3 rounded-xl transition-all shadow-md active:scale-98 cursor-pointer"
          >
            {isExecuting ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            Simulate Client Tool Call
          </button>
        </div>
      </div>

      {/* Terminal logs display */}
      <div>
        <h4 className="flex items-center gap-2 font-extrabold text-xs text-foreground uppercase tracking-wider mb-3.5 font-sans">
          <Terminal className="w-3.5 h-3.5 text-primary" />
          JSON-RPC Traffic Log (SSE Stream)
        </h4>

        <div className="w-full h-44 bg-zinc-950 text-zinc-300 font-mono text-[10px] leading-relaxed p-4 rounded-2xl border border-zinc-900 overflow-y-auto shadow-inner flex flex-col gap-2 scrollbar-thin">
          {logs.length === 0 ? (
            <div className="text-zinc-500 italic">Waiting for MCP connection logs...</div>
          ) : (
            logs.map((log, i) => {
              const prefix = log.type === "in" ? "◀ IN " : log.type === "out" ? "▶ OUT" : "ℹ INF";
              const color =
                log.type === "in"
                  ? "text-emerald-400"
                  : log.type === "out"
                  ? "text-amber-400"
                  : "text-zinc-400";
              return (
                <div key={i} className="flex gap-2 items-start border-b border-zinc-900/50 pb-1.5">
                  <span className="text-zinc-600 flex-shrink-0">[{log.timestamp}]</span>
                  <span className={`font-bold flex-shrink-0 ${color}`}>{prefix}</span>
                  <span className="break-all whitespace-pre-wrap">{log.message}</span>
                </div>
              );
            })
          )}
          <div ref={terminalEndRef} />
        </div>
      </div>
    </div>
  );
}
