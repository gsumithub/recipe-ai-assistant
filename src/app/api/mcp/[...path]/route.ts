import { NextRequest, NextResponse } from "next/server";

// In-memory registry of active SSE connections and logs
// In a serverless environment, these global variables will reset on recycle, 
// which is perfectly acceptable for development, local execution, and demo purposes.
const activeSessions = new Map<string, ReadableStreamDefaultController>();
const mcpLogs: Array<{ timestamp: string; type: "info" | "in" | "out"; message: string }> = [];

function logEvent(type: "info" | "in" | "out", message: string) {
  const logEntry = {
    timestamp: new Date().toLocaleTimeString(),
    type,
    message,
  };
  mcpLogs.push(logEntry);
  if (mcpLogs.length > 50) mcpLogs.shift(); // Keep last 50 logs
}

// Global recipe state mock that the MCP server can read/write to
let mcpRecipeState = {
  title: "Sichuan Peanut Chili Noodles",
  skill_level: "Intermediate",
  cooking_time: "15 min",
  special_preferences: ["Spicy", "Vegan"],
  ingredients: [
    { icon: "🍜", name: "Ramen or Wheat Noodles", amount: "2 servings" },
    { icon: "🌶️", name: "Chili Oil", amount: "2 tbsp" },
    { icon: "🥜", name: "Peanut Butter", amount: "1.5 tbsp" }
  ],
  instructions: [
    "Boil noodles according to package instructions, drain, and set aside.",
    "Whisk chili oil, peanut butter, minced garlic, soy sauce, and 2 tbsp hot water in a bowl.",
    "Pour the chili peanut sauce over the warm noodles and toss thoroughly."
  ]
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const segment = path[0];

  // GET /api/mcp/logs - Endpoint for UI to query recent MCP traffic
  if (segment === "logs") {
    return NextResponse.json({ logs: mcpLogs, recipe: mcpRecipeState });
  }

  // GET /api/mcp/sse - Establishes the SSE channel
  if (segment === "sse") {
    const sessionId = "session_" + Math.random().toString(36).substring(2, 9);
    logEvent("info", `New MCP Client connection request. Created session: ${sessionId}`);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        activeSessions.set(sessionId, controller);

        // Send the endpoint notification to redirect POST messages to the message handler
        const endpointMsg = `event: endpoint\ndata: /api/mcp/messages?sessionId=${sessionId}\n\n`;
        controller.enqueue(encoder.encode(endpointMsg));
        logEvent("out", `Sent endpoint event: redirecting POST to messages?sessionId=${sessionId}`);

        // Keep connection alive with simple pings
        const keepAliveInterval = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(":\n\n")); // SSE comment ping
          } catch (e) {
            clearInterval(keepAliveInterval);
            activeSessions.delete(sessionId);
            logEvent("info", `Session ${sessionId} disconnected.`);
          }
        }, 15000);
      },
      cancel() {
        activeSessions.delete(sessionId);
        logEvent("info", `Session ${sessionId} closed by client.`);
      }
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
      },
    });
  }

  return new NextResponse("Not Found", { status: 404 });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const segment = path[0];

  if (segment !== "messages") {
    return new NextResponse("Not Found", { status: 404 });
  }

  // Extract sessionId from search params
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId");

  if (!sessionId || !activeSessions.has(sessionId)) {
    logEvent("info", `Ignored message: Session id "${sessionId || 'undefined'}" is invalid or active session not found.`);
    return NextResponse.json({ error: "Invalid or inactive sessionId" }, { status: 400 });
  }

  const controller = activeSessions.get(sessionId)!;
  let body: any;
  try {
    body = await req.json();
  } catch (e) {
    return NextResponse.json({ error: "Invalid JSON-RPC payload" }, { status: 400 });
  }

  logEvent("in", `JSON-RPC received: ${JSON.stringify(body)}`);

  const { id, method, params: rpcParams } = body;
  let result: any = null;
  let error: any = null;

  // Handle standard MCP JSON-RPC methods
  switch (method) {
    case "initialize":
      result = {
        protocolVersion: "2024-11-05",
        capabilities: {
          tools: {},
          resources: {},
        },
        serverInfo: {
          name: "recipe-mcp-sse-server",
          version: "1.0.0",
        },
      };
      break;

    case "notifications/initialized":
      // Handshake initialized notification, no response required
      logEvent("info", `Handshake completed for session: ${sessionId}`);
      return new NextResponse(null, { status: 204 });

    case "tools/list":
      result = {
        tools: [
          {
            name: "get_recipe",
            description: "Retrieve the current active recipe state (ingredients, title, instructions).",
            inputSchema: {
              type: "object",
              properties: {},
            },
          },
          {
            name: "update_recipe_title",
            description: "Modify the title of the recipe card dynamically.",
            inputSchema: {
              type: "object",
              properties: {
                title: {
                  type: "string",
                  description: "The new name of the recipe",
                },
              },
              required: ["title"],
            },
          },
          {
            name: "add_ingredient_mcp",
            description: "Add a new ingredient to the recipe ingredients grid.",
            inputSchema: {
              type: "object",
              properties: {
                icon: { type: "string", description: "Food emoji icon (e.g. 🥦)" },
                name: { type: "string", description: "Name of the food item" },
                amount: { type: "string", description: "Quantity needed" },
              },
              required: ["name", "amount"],
            },
          },
        ],
      };
      break;

    case "tools/call":
      const toolName = rpcParams?.name;
      const args = rpcParams?.arguments || {};
      logEvent("info", `Executing MCP Tool: ${toolName}`);

      if (toolName === "get_recipe") {
        result = {
          content: [
            {
              type: "text",
              text: JSON.stringify(mcpRecipeState, null, 2),
            },
          ],
        };
      } else if (toolName === "update_recipe_title") {
        mcpRecipeState.title = args.title || mcpRecipeState.title;
        result = {
          content: [
            {
              type: "text",
              text: `Recipe title updated to: "${mcpRecipeState.title}" successfully.`,
            },
          ],
        };
      } else if (toolName === "add_ingredient_mcp") {
        mcpRecipeState.ingredients.push({
          icon: args.icon || "🍴",
          name: args.name,
          amount: args.amount,
        });
        result = {
          content: [
            {
              type: "text",
              text: `Added ingredient "${args.name} (${args.amount})" to recipe successfully.`,
            },
          ],
        };
      } else {
        error = {
          code: -32601,
          message: `Tool "${toolName}" not found.`,
        };
      }
      break;

    default:
      error = {
        code: -32601,
        message: `Method "${method}" not found.`,
      };
  }

  // Build JSON-RPC response
  const rpcResponse = {
    jsonrpc: "2.0",
    id,
    ...(result ? { result } : {}),
    ...(error ? { error } : {}),
  };

  logEvent("out", `JSON-RPC response sent: ${JSON.stringify(rpcResponse)}`);

  // Write the JSON-RPC response to the SSE stream established by the client
  const sseMessage = `event: message\ndata: ${JSON.stringify(rpcResponse)}\n\n`;
  const encoder = new TextEncoder();
  controller.enqueue(encoder.encode(sseMessage));

  return NextResponse.json({ success: true });
}
