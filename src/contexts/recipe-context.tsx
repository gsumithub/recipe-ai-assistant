"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { useAgent, UseAgentUpdate, useCopilotKit, useConfigureSuggestions } from "@copilotkit/react-core/v2";
import { Recipe, RecipeAgentState, SkillLevel, CookingTime, INITIAL_STATE, Ingredient } from "@/types/recipe";

interface RecipeContextType {
  recipe: Recipe;
  updateRecipe: (partial: Partial<Recipe>) => void;
  updateTitle: (title: string) => void;
  updateSkillLevel: (level: SkillLevel) => void;
  updateCookingTime: (time: CookingTime) => void;
  toggleDietaryPreference: (preference: string, checked: boolean) => void;
  addIngredient: () => void;
  updateIngredient: (index: number, field: keyof Ingredient, value: string) => void;
  removeIngredient: (index: number) => void;
  addInstruction: () => void;
  updateInstruction: (index: number, value: string) => void;
  removeInstruction: (index: number) => void;
  improveWithAI: () => void;
  isLoading: boolean;
  changedKeys: string[];
}

const RecipeContext = createContext<RecipeContextType | undefined>(undefined);

export function RecipeProvider({ children }: { children: React.ReactNode }) {
  const { agent } = useAgent({
    agentId: "shared_state",
    updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
  });
  const { copilotkit } = useCopilotKit();

  useConfigureSuggestions({
    suggestions: [
      {
        title: "Create Italian recipe",
        message: "Create a delicious Italian pasta recipe.",
      },
      {
        title: "Make it healthier",
        message: "Make the recipe healthier with more vegetables.",
      },
      {
        title: "Suggest variations",
        message: "Suggest some creative variations of this recipe.",
      },
    ],
    available: "always",
  });

  const agentState = agent.state as RecipeAgentState | undefined;
  const setAgentState = (s: RecipeAgentState) => agent.setState(s);
  const isLoading = agent.isRunning;

  const [recipe, setRecipe] = useState<Recipe>(INITIAL_STATE.recipe);
  const changedKeysRef = useRef<string[]>([]);
  const [changedKeys, setChangedKeys] = useState<string[]>([]);

  // Set initial state on mount
  useEffect(() => {
    if (!agentState?.recipe) {
      setAgentState(INITIAL_STATE);
    }
  }, []);

  // Synchronize state from agent updates
  useEffect(() => {
    if (agentState?.recipe) {
      const newRecipeState = { ...recipe };
      const newChangedKeys: string[] = [];

      for (const k in agentState.recipe) {
        const key = k as keyof Recipe;
        let agentValue = agentState.recipe[key];
        const recipeValue = recipe[key];

        if (typeof agentValue === "string") {
          agentValue = agentValue.replace(/\\n/g, "\n") as any;
        }

        if (JSON.stringify(agentValue) !== JSON.stringify(recipeValue)) {
          (newRecipeState as any)[key] = agentValue;
          newChangedKeys.push(key);
        }
      }

      if (newChangedKeys.length > 0) {
        changedKeysRef.current = newChangedKeys;
        setChangedKeys(newChangedKeys);
        setRecipe(newRecipeState);
        
        // Clear ping indicators after 3 seconds
        const timer = setTimeout(() => {
          changedKeysRef.current = [];
          setChangedKeys([]);
        }, 3000);
        return () => clearTimeout(timer);
      } else if (!isLoading) {
        changedKeysRef.current = [];
        setChangedKeys([]);
      }
    }
  }, [agentState, isLoading, recipe]);

  const updateRecipe = (partialRecipe: Partial<Recipe>) => {
    const updated = {
      ...recipe,
      ...partialRecipe,
    };
    setRecipe(updated);
    setAgentState({
      ...(agentState || INITIAL_STATE),
      recipe: updated,
    });
  };

  const updateTitle = (title: string) => updateRecipe({ title });
  const updateSkillLevel = (skill_level: SkillLevel) => updateRecipe({ skill_level });
  const updateCookingTime = (cooking_time: CookingTime) => updateRecipe({ cooking_time });

  const toggleDietaryPreference = (preference: string, checked: boolean) => {
    const prefs = [...recipe.special_preferences];
    if (checked) {
      if (!prefs.includes(preference as any)) {
        prefs.push(preference as any);
      }
    } else {
      const index = prefs.indexOf(preference as any);
      if (index > -1) {
        prefs.splice(index, 1);
      }
    }
    updateRecipe({ special_preferences: prefs });
  };

  const addIngredient = () => {
    updateRecipe({
      ingredients: [...recipe.ingredients, { icon: "🍴", name: "", amount: "" }],
    });
  };

  const updateIngredient = (index: number, field: keyof Ingredient, value: string) => {
    const updatedIngredients = [...recipe.ingredients];
    updatedIngredients[index] = {
      ...updatedIngredients[index],
      [field]: value,
    };
    updateRecipe({ ingredients: updatedIngredients });
  };

  const removeIngredient = (index: number) => {
    const updatedIngredients = [...recipe.ingredients];
    updatedIngredients.splice(index, 1);
    updateRecipe({ ingredients: updatedIngredients });
  };

  const addInstruction = () => {
    updateRecipe({
      instructions: [...recipe.instructions, ""],
    });
  };

  const updateInstruction = (index: number, value: string) => {
    const updatedInstructions = [...recipe.instructions];
    updatedInstructions[index] = value;
    updateRecipe({ instructions: updatedInstructions });
  };

  const removeInstruction = (index: number) => {
    const updatedInstructions = [...recipe.instructions];
    updatedInstructions.splice(index, 1);
    updateRecipe({ instructions: updatedInstructions });
  };

  const improveWithAI = () => {
    if (!isLoading) {
      agent.addMessage({
        id: crypto.randomUUID(),
        role: "user",
        content: "Improve the recipe",
      });
      copilotkit.runAgent({ agent });
    }
  };

  return (
    <RecipeContext.Provider
      value={{
        recipe,
        updateRecipe,
        updateTitle,
        updateSkillLevel,
        updateCookingTime,
        toggleDietaryPreference,
        addIngredient,
        updateIngredient,
        removeIngredient,
        addInstruction,
        updateInstruction,
        removeInstruction,
        improveWithAI,
        isLoading,
        changedKeys,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipe() {
  const context = useContext(RecipeContext);
  if (context === undefined) {
    throw new Error("useRecipe must be used within a RecipeProvider");
  }
  return context;
}
