import { Server } from "@modelcontextprotocol/sdk/server";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types";
import { scoreResumeTool } from "./utils/score";
// 注意：不需要 dotenv，因為 Claude Desktop 會提供環境變數

async function main() {
  const server = new Server(
    {
      name: "resume-scorer-mcp",
      version: "0.1.0"
    },
    {
      capabilities: {
        tools: {}
      }
    }
  );

  // Debug: Log when server starts
  console.error("MCP Resume Scorer starting...");

  // List available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: scoreResumeTool.name,
          description: scoreResumeTool.description,
          inputSchema: scoreResumeTool.inputSchema
        }
      ]
    };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === scoreResumeTool.name) {
      const generator = scoreResumeTool.invoke(request.params.arguments || {});
      const result = await generator.next();
      return {
        content: [{ type: 'text', text: JSON.stringify(result.value) }]
      };
    }
    throw new Error(`Unknown tool: ${request.params.name}`);
  });

  const transport = new StdioServerTransport();
  console.error("Connecting to transport...");
  await server.connect(transport);
  console.error("MCP Resume Scorer connected and ready!");

  // Keep the process alive
  process.on('SIGINT', async () => {
    console.error("Shutting down server...");
    await server.close();
    process.exit(0);
  });
}

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});

