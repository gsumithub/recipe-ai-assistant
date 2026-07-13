"use client";

import React from "react";
import { useRecipe } from "@/contexts/recipe-context";
import { SpecialPreferences } from "@/types/recipe";

export function DietaryPreferences() {
  const { recipe, toggleDietaryPreference, changedKeys } = useRecipe();
  const hasUpdates = changedKeys.includes("special_preferences");

  return (
    <div className="relative mb-8 bg-secondary/35 p-5 rounded-2xl border border-border/60">
      {hasUpdates && (
        <span className="absolute -top-1 -right-1 flex h-3 w-3 z-10">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
        </span>
      )}

      <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground/80 mb-4 font-sans">
        Dietary Preferences
      </h3>

      <div className="flex flex-wrap gap-2.5">
        {Object.values(SpecialPreferences).map((option) => {
          const isSelected = recipe.special_preferences.includes(option);
          return (
            <label
              key={option}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer select-none transition-all duration-200 ${
                isSelected
                  ? "bg-primary border-primary text-primary-foreground shadow-sm shadow-primary/20 scale-102"
                  : "bg-card border-border/80 text-muted-foreground hover:border-muted-foreground/50 hover:bg-secondary/40"
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={(e) => toggleDietaryPreference(option, e.target.checked)}
                className="sr-only" // Hidden checkbox
              />
              <span>{option}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
