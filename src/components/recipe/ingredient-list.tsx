"use client";

import React from "react";
import { useRecipe } from "@/contexts/recipe-context";
import { Plus, X } from "lucide-react";

export function IngredientList() {
  const { recipe, addIngredient, updateIngredient, removeIngredient, changedKeys } = useRecipe();
  const hasUpdates = changedKeys.includes("ingredients");

  // Helper to ensure an icon emoji is shown, default to a generic fork/plate if empty
  const getProperIcon = (icon: string | undefined): string => {
    return icon && icon.trim() ? icon : "🍴";
  };

  return (
    <div className="relative mb-8">
      {hasUpdates && (
        <span className="absolute -top-1 -right-1 flex h-3 w-3 z-10">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
        </span>
      )}

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground/80 font-sans">
          Ingredients
        </h3>
        <button
          type="button"
          onClick={addIngredient}
          className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/95 bg-primary/10 hover:bg-primary/15 border border-primary/20 hover:border-primary/30 px-3 py-1.5 rounded-full transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Ingredient
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {recipe.ingredients.map((ingredient, index) => (
          <div
            key={index}
            className="group relative flex items-center bg-card hover:bg-secondary/35 border border-border/80 hover:border-border p-3.5 rounded-xl shadow-xs transition-all duration-200"
          >
            {/* Ingredient Icon Selector / Box */}
            <div className="flex items-center justify-center w-10 h-10 bg-secondary/70 group-hover:bg-card border border-border/60 group-hover:border-border/80 text-xl rounded-xl mr-3 flex-shrink-0 transition-colors">
              <input
                type="text"
                value={getProperIcon(ingredient.icon)}
                onChange={(e) => updateIngredient(index, "icon", e.target.value)}
                className="w-full text-center bg-transparent border-none outline-none focus:ring-0 select-all p-0 m-0"
                maxLength={2}
              />
            </div>

            {/* Inputs */}
            <div className="flex-1 min-w-0 pr-4">
              <input
                type="text"
                value={ingredient.name || ""}
                onChange={(e) => updateIngredient(index, "name", e.target.value)}
                placeholder="Ingredient name"
                className="w-full bg-transparent font-semibold text-sm border-none outline-none focus:ring-0 p-0 text-foreground placeholder:text-muted-foreground/50 truncate"
              />
              <input
                type="text"
                value={ingredient.amount || ""}
                onChange={(e) => updateIngredient(index, "amount", e.target.value)}
                placeholder="Amount (e.g. 2 cups)"
                className="w-full bg-transparent text-xs border-none outline-none focus:ring-0 p-0 text-muted-foreground placeholder:text-muted-foreground/45 truncate mt-0.5"
              />
            </div>

            {/* Remove Button */}
            <button
              type="button"
              onClick={() => removeIngredient(index)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/10 hover:text-destructive border border-transparent hover:border-destructive/20 text-muted-foreground/60 rounded-lg transition-all cursor-pointer"
              aria-label="Remove ingredient"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
