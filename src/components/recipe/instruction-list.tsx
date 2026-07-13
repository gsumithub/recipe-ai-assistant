"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRecipe } from "@/contexts/recipe-context";
import { Plus, Trash2 } from "lucide-react";

export function InstructionList() {
  const { recipe, addInstruction, updateInstruction, removeInstruction, changedKeys } = useRecipe();
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasUpdates = changedKeys.includes("instructions");

  const handleAddStep = () => {
    const nextIndex = recipe.instructions.length;
    addInstruction();
    setEditingIndex(nextIndex);
    
    // Focus the newly added step after rendering
    setTimeout(() => {
      if (containerRef.current) {
        const textareas = containerRef.current.querySelectorAll("textarea");
        const lastTextarea = textareas[textareas.length - 1] as HTMLTextAreaElement;
        if (lastTextarea) {
          lastTextarea.focus();
        }
      }
    }, 50);
  };

  return (
    <div className="relative mb-6">
      {hasUpdates && (
        <span className="absolute -top-1 -right-1 flex h-3 w-3 z-10">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
        </span>
      )}

      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground/80 font-sans">
          Instructions
        </h3>
        <button
          type="button"
          onClick={handleAddStep}
          className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/95 bg-primary/10 hover:bg-primary/15 border border-primary/20 hover:border-primary/30 px-3 py-1.5 rounded-full transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Step
        </button>
      </div>

      <div ref={containerRef} className="flex flex-col gap-4 relative">
        {recipe.instructions.map((instruction, index) => {
          const isEditing = editingIndex === index;
          return (
            <div key={index} className="flex items-start gap-4 relative group">
              {/* Left Timeline Indicator */}
              <div className="flex flex-col items-center flex-shrink-0 relative">
                {/* Step Circle */}
                <div
                  className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold font-sans transition-all duration-300 shadow-sm z-10 ${
                    isEditing
                      ? "bg-primary text-primary-foreground scale-110 shadow-primary/30"
                      : "bg-secondary text-muted-foreground border border-border"
                  }`}
                >
                  {index + 1}
                </div>

                {/* Vertical Line */}
                {index < recipe.instructions.length - 1 && (
                  <div
                    className={`w-0.5 absolute top-7 bottom-[-24px] transition-colors duration-300 ${
                      isEditing ? "bg-primary/45" : "bg-border/60"
                    }`}
                  />
                )}
              </div>

              {/* Instruction Textarea Box */}
              <div
                className={`flex-1 flex items-start bg-card border rounded-2xl p-3.5 shadow-2xs hover:shadow-xs transition-all duration-200 ${
                  isEditing
                    ? "border-primary ring-1 ring-primary bg-primary/0.5"
                    : "border-border/80 hover:border-border"
                }`}
              >
                <textarea
                  value={instruction || ""}
                  onChange={(e) => updateInstruction(index, e.target.value)}
                  placeholder="Describe this cooking step..."
                  rows={2}
                  onFocus={() => setEditingIndex(index)}
                  onBlur={() => {
                    // Slight delay to allow clicking delete button
                    setTimeout(() => setEditingIndex(null), 150);
                  }}
                  className="w-full bg-transparent border-none outline-none focus:ring-0 p-0 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/50 resize-y"
                />

                {/* Delete Button */}
                <button
                  type="button"
                  onClick={() => removeInstruction(index)}
                  className={`p-1 hover:bg-destructive/10 hover:text-destructive border border-transparent hover:border-destructive/20 text-muted-foreground/60 rounded-lg transition-all ml-2 cursor-pointer ${
                    isEditing ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                  aria-label="Remove instruction"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
