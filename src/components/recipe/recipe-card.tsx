"use client";

import React from "react";
import { useRecipe } from "@/contexts/recipe-context";
import { RecipeHeader } from "./recipe-header";
import { DietaryPreferences } from "./dietary-preferences";
import { IngredientList } from "./ingredient-list";
import { InstructionList } from "./instruction-list";
import { Sparkles, RefreshCw } from "lucide-react";
import { useMobileView } from "@/utils/use-mobile-view";

export function RecipeCard() {
  const { isLoading, improveWithAI } = useRecipe();
  const { isMobile } = useMobileView();

  return (
    <div
      style={isMobile ? { marginBottom: "110px" } : {}}
      className="w-full max-w-3xl glass-panel shadow-[0_20px_50px_rgba(0,0,0,0.06)] hover:shadow-[0_24px_60px_rgba(0,0,0,0.09)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-border/80 rounded-3xl p-6 md:p-8 transition-all duration-300 animate-slide-up"
    >
      <form onSubmit={(e) => e.preventDefault()}>
        {/* Title, Cooking Time, and Difficulty */}
        <RecipeHeader />

        {/* Dietary preferences */}
        <DietaryPreferences />

        {/* Ingredients section */}
        <IngredientList />

        {/* Instructions section */}
        <InstructionList />

        {/* Action Button - AI Optimization */}
        <div className="flex justify-center mt-10">
          <button
            type="button"
            onClick={improveWithAI}
            disabled={isLoading}
            className={`group relative flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-extrabold shadow-md transition-all duration-300 select-none cursor-pointer ${
              isLoading
                ? "bg-primary/80 border-primary/80 text-primary-foreground/90 cursor-not-allowed scale-98 pr-8"
                : "bg-primary hover:bg-primary/95 text-primary-foreground hover:shadow-primary/20 hover:scale-103"
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Please Wait...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 group-hover:animate-bounce" />
                Improve with AI
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
