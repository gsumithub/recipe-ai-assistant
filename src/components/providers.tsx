"use client";

import React from "react";
import { CopilotKit } from "@copilotkit/react-core";
import { RecipeProvider } from "@/contexts/recipe-context";
import { ThemeProvider } from "@/contexts/theme-context";
import "@copilotkit/react-core/v2/styles.css";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit/pydantic-ai"
      showDevConsole={false}
      agent="shared_state"
    >
      <ThemeProvider>
        <RecipeProvider>
          {children}
        </RecipeProvider>
      </ThemeProvider>
    </CopilotKit>
  );
}
