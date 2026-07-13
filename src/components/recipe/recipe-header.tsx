"use client";

import React from "react";
import { useRecipe } from "@/contexts/recipe-context";
import { CookingTime, SkillLevel, cookingTimeValues } from "@/types/recipe";
import { Clock, Award } from "lucide-react";

export function RecipeHeader() {
  const { recipe, updateTitle, updateSkillLevel, updateCookingTime } = useRecipe();

  return (
    <div className="border-b border-border/80 pb-6 mb-6">
      <input
        type="text"
        value={recipe.title || ""}
        onChange={(e) => updateTitle(e.target.value)}
        placeholder="Recipe Title"
        className="w-full bg-transparent text-2xl md:text-3xl font-extrabold font-sans text-foreground border-none outline-none focus:ring-0 placeholder:text-muted-foreground/60 transition-all mb-4 px-0 py-1"
      />

      <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground font-medium">
        {/* Cooking Time Dropdown */}
        <div className="flex items-center gap-2 bg-secondary/60 hover:bg-secondary border border-border px-3 py-1.5 rounded-full transition-all group cursor-pointer">
          <Clock className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
          <select
            className="bg-transparent border-none outline-none cursor-pointer text-foreground appearance-none pr-1 font-semibold text-xs leading-none"
            value={cookingTimeValues.find((t) => t.label === recipe.cooking_time)?.value ?? 3}
            onChange={(e) => {
              const selectedVal = Number(e.target.value);
              const label = cookingTimeValues.find((t) => t.value === selectedVal)?.label || CookingTime.ThirtyMin;
              updateCookingTime(label);
            }}
          >
            {cookingTimeValues.map((time) => (
              <option key={time.value} value={time.value} className="bg-card text-foreground">
                {time.label}
              </option>
            ))}
          </select>
        </div>

        {/* Skill Level Dropdown */}
        <div className="flex items-center gap-2 bg-secondary/60 hover:bg-secondary border border-border px-3 py-1.5 rounded-full transition-all group cursor-pointer">
          <Award className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
          <select
            className="bg-transparent border-none outline-none cursor-pointer text-foreground appearance-none pr-1 font-semibold text-xs leading-none"
            value={recipe.skill_level}
            onChange={(e) => updateSkillLevel(e.target.value as SkillLevel)}
          >
            {Object.values(SkillLevel).map((level) => (
              <option key={level} value={level} className="bg-card text-foreground">
                {level}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
