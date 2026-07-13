import { NextRequest, NextResponse } from "next/server";

// Ensure mock API key if none set
if (!process.env.OPENAI_API_KEY) {
  process.env.OPENAI_API_KEY = "mock-openai-key-value";
}

// Intercept fetch calls to the mock backend URL
const originalFetch = globalThis.fetch;
(globalThis as any).__copilotFetchPatched = true;

const mockFetch = async function (input: any, init?: RequestInit): Promise<Response> {
  const url = typeof input === "string" 
    ? input 
    : input instanceof URL 
      ? input.toString() 
      : (input as Request)?.url || "";
      
  if (url.includes("localhost:8000/copilotkit")) {
    console.log("[MOCK AGENT] Intercepted fetch to:", url);
    let body: any = {};
    try {
      body = JSON.parse(init?.body as string ?? "{}");
    } catch {}

    // Handle /info handshake — GET or POST to .../info
    if (url.endsWith("/info")) {
      return new Response(
        JSON.stringify({
          agents: [
            { id: "shared_state", name: "shared_state", description: "AI Recipe Assistant" }
          ],
          actions: []
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // AG-UI agent run: HttpAgent POSTs RunAgentInput directly (has `messages` array at root)
    if (Array.isArray(body.messages)) {
      const messages: any[] = body.messages;
      const userMessages = messages.filter((m: any) => m.role === "user");
      const lastUserMsg = userMessages[userMessages.length - 1];
      const userPrompt: string = typeof lastUserMsg?.content === "string" 
        ? lastUserMsg.content 
        : (Array.isArray(lastUserMsg?.content) 
          ? lastUserMsg.content.map((c: any) => c.text ?? "").join(" ")
          : "");
      console.log("[MOCK AGENT] User prompt:", userPrompt);


      const lowerPrompt = userPrompt.toLowerCase();
      let replyText = "I've adjusted the recipe for you! Let me know if you'd like any changes.";
      let updatedRecipe: any = null;

      if (lowerPrompt.includes("italian") || lowerPrompt.includes("pasta")) {
        replyText = "Here is a delicious Creamy Italian Basil Penne recipe!";
        updatedRecipe = {
          title: "Creamy Italian Basil Penne", skill_level: "Beginner", cooking_time: "15 min",
          special_preferences: ["Vegetarian"],
          ingredients: [
            { icon: "🌾", name: "Penne Pasta", amount: "200g" },
            { icon: "🍅", name: "Cherry Tomatoes", amount: "100g, halved" },
            { icon: "🧄", name: "Garlic", amount: "2 cloves, minced" },
            { icon: "🥛", name: "Heavy Cream", amount: "1/3 cup" },
            { icon: "🧀", name: "Parmesan Cheese", amount: "3 tbsp" },
            { icon: "🌿", name: "Fresh Basil", amount: "A handful" }
          ],
          instructions: [
            "Cook penne in boiling salted water until al dente.",
            "Sauté garlic and tomatoes in olive oil for 2 minutes.",
            "Stir in cream and parmesan, simmer 3 minutes.",
            "Toss in pasta, garnish with basil and serve hot."
          ]
        };
      } else if (lowerPrompt.includes("health") || lowerPrompt.includes("healthy") || lowerPrompt.includes("veg")) {
        replyText = "Switching to a healthier Tofu & Greens Stir-Fry!";
        updatedRecipe = {
          title: "Healthy Tofu & Greens Stir-Fry", skill_level: "Beginner", cooking_time: "15 min",
          special_preferences: ["Vegetarian", "Vegan", "Low Carb"],
          ingredients: [
            { icon: "🥦", name: "Broccoli Florets", amount: "1.5 cups" },
            { icon: "🍲", name: "Firm Tofu", amount: "200g, cubed" },
            { icon: "🫑", name: "Bell Peppers", amount: "1, sliced" },
            { icon: "🧄", name: "Garlic & Ginger", amount: "1 tbsp, minced" },
            { icon: "🧂", name: "Low-Sodium Soy Sauce", amount: "2 tbsp" }
          ],
          instructions: [
            "Press tofu and cut into cubes.",
            "Pan-sear tofu in sesame oil until golden.",
            "Add garlic, ginger, and veggies; stir-fry 5 minutes.",
            "Pour in soy sauce and serve hot."
          ]
        };
      } else if (lowerPrompt.includes("spicy")) {
        replyText = "Fiery Sichuan Peanut Chili Noodles coming up!";
        updatedRecipe = {
          title: "Sichuan Peanut Chili Noodles", skill_level: "Intermediate", cooking_time: "15 min",
          special_preferences: ["Spicy", "Vegan"],
          ingredients: [
            { icon: "🍜", name: "Ramen Noodles", amount: "2 servings" },
            { icon: "🌶️", name: "Chili Oil", amount: "2 tbsp" },
            { icon: "🥜", name: "Peanut Butter", amount: "1.5 tbsp" },
            { icon: "🧄", name: "Garlic", amount: "3 cloves, minced" },
            { icon: "🌱", name: "Green Onions", amount: "2 stalks" }
          ],
          instructions: [
            "Boil noodles, drain and set aside.",
            "Whisk chili oil, peanut butter, garlic and 2 tbsp hot water.",
            "Toss noodles in sauce thoroughly.",
            "Garnish with green onions and peanuts."
          ]
        };
      } else if (lowerPrompt.trim()) {
        replyText = "I've upgraded your recipe with gourmet flavors!";
        updatedRecipe = {
          title: "Upgraded Gourmet Recipe", skill_level: "Intermediate", cooking_time: "30 min",
          special_preferences: ["High Protein"],
          ingredients: [
            { icon: "🥕", name: "Carrots", amount: "3 large, grated" },
            { icon: "🌾", name: "All-Purpose Flour", amount: "2 cups" },
            { icon: "🥚", name: "Eggs", amount: "2 large" },
            { icon: "🥛", name: "Greek Yogurt", amount: "1/2 cup" },
            { icon: "🧄", name: "Garlic Cloves", amount: "2, minced" }
          ],
          instructions: [
            "Preheat oven to 350°F.",
            "Mix carrots, flour, eggs and yogurt.",
            "Stir in garlic and herbs.",
            "Bake in loaf pan 30 minutes until golden."
          ]
        };
      }

      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          // AG-UI protocol: each SSE event is a flat JSON object with `type` at root
          const send = (event: Record<string, any>) => {
            const data = JSON.stringify(event);
            controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          };

          const runId = "run-" + Math.random().toString(36).slice(2);
          send({ type: "RUN_STARTED", runId });

          const messageId = "msg-" + Math.random().toString(36).slice(2);
          send({ type: "TEXT_MESSAGE_START", messageId, role: "assistant" });

          for (const word of replyText.split(" ")) {
            send({ type: "TEXT_MESSAGE_CONTENT", messageId, delta: word + " " });
            await new Promise(r => setTimeout(r, 20));
          }
          send({ type: "TEXT_MESSAGE_END", messageId });

          if (updatedRecipe) {
            const toolCallId = "tc-" + Math.random().toString(36).slice(2);
            send({ type: "TOOL_CALL_START", toolCallId, toolCallName: "display_recipe" });
            const argsStr = JSON.stringify({ recipe: updatedRecipe });
            for (const chunk of (argsStr.match(/.{1,40}/g) ?? [argsStr])) {
              send({ type: "TOOL_CALL_ARGS", toolCallId, delta: chunk });
              await new Promise(r => setTimeout(r, 10));
            }
            send({ type: "TOOL_CALL_END", toolCallId });
          }

          send({ type: "RUN_FINISHED", runId, outcome: "success" });
          controller.close();
        }
      });


      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Connection": "keep-alive"
        }
      });
    }

    // Default fallback for unknown paths
    return new Response(JSON.stringify({ agents: [], actions: [] }), { status: 200, headers: { "Content-Type": "application/json" } });
  }

  return originalFetch.call(globalThis, input, init);
};

// Only patch once
if (!(globalThis as any).__copilotFetchApplied) {
  globalThis.fetch = mockFetch as typeof fetch;
  (globalThis as any).__copilotFetchApplied = true;
}

function createRuntime() {
  const { CopilotRuntime } = require("@copilotkit/runtime");
  const { LangGraphHttpAgent } = require("@copilotkit/runtime/langgraph");

  return new CopilotRuntime({
    agents: {
      shared_state: new LangGraphHttpAgent({
        agentId: "shared_state",
        url: "http://localhost:8000/copilotkit",
      })
    }
  });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const { EmptyAdapter, copilotRuntimeNextJSAppRouterEndpoint } = require("@copilotkit/runtime");
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime: createRuntime(),
    serviceAdapter: new EmptyAdapter(),
    endpoint: `/api/copilotkit/${path.join("/")}`,
  });
  return handleRequest(req);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const { EmptyAdapter, copilotRuntimeNextJSAppRouterEndpoint } = require("@copilotkit/runtime");
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime: createRuntime(),
    serviceAdapter: new EmptyAdapter(),
    endpoint: `/api/copilotkit/${path.join("/")}`,
  });
  return handleRequest(req);
}
