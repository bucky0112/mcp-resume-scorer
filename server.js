const { Server } = require("@modelcontextprotocol/sdk/server");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/dist/cjs/server/stdio");
const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");

// 注意：不需要 dotenv，因為 Claude Desktop 會提供環境變數

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// JSON Schema
const schema = {
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["overall_score", "skill_completeness", "experience_quality", "achievement_showcase", "career_progression", "resume_structure", "summary", "recommendations"],
  "properties": {
    "overall_score": {
      "type": "number",
      "minimum": 0,
      "maximum": 100,
      "description": "綜合評分 (0-100)"
    },
    "skill_completeness": {
      "type": "number",
      "minimum": 0,
      "maximum": 100,
      "description": "技能完整性評分"
    },
    "experience_quality": {
      "type": "number",
      "minimum": 0,
      "maximum": 100,
      "description": "經驗描述品質評分"
    },
    "achievement_showcase": {
      "type": "number",
      "minimum": 0,
      "maximum": 100,
      "description": "成果展示評分"
    },
    "career_progression": {
      "type": "number",
      "minimum": 0,
      "maximum": 100,
      "description": "職涯發展評分"
    },
    "resume_structure": {
      "type": "number",
      "minimum": 0,
      "maximum": 100,
      "description": "履歷結構評分"
    },
    "summary": {
      "type": "string",
      "description": "評分總結"
    },
    "recommendations": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "改進建議"
    }
  }
};

async function chatJson({ system, user, model = "gpt-4o-mini" }) {
  const res = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    response_format: { type: "json_object" },
    temperature: 0.2
  });
  const msg = (res.choices[0].message && res.choices[0].message.content) || "{}";
  return { json: JSON.parse(msg), usage: res.usage, model: res.model };
}

async function scoreResume({ resume_text, job_text, weights, model }) {
  try {
    const defaultWeights = {
      skill_completeness: 0.25,
      experience_quality: 0.25,
      achievement_showcase: 0.20,
      career_progression: 0.15,
      resume_structure: 0.15
    };
    const w = Object.assign({}, defaultWeights, weights || {});

    const systemPromptPath = path.join(__dirname, "src", "prompts", "system.txt");
    const system = fs.readFileSync(systemPromptPath, "utf8");

    const user = job_text ? [
      "【履歷內容】", resume_text,
      "【職缺描述】", job_text,
      "【評分權重】", JSON.stringify(w),
      "【Schema】", JSON.stringify(schema, null, 2),
      "【產出要求】只輸出 JSON，符合 Schema。進行履歷分析並額外評估與職缺的匹配度。"
    ].join("\n\n") : [
      "【履歷內容】", resume_text,
      "【評分權重】", JSON.stringify(w),
      "【Schema】", JSON.stringify(schema, null, 2),
      "【產出要求】只輸出 JSON，符合 Schema。專注於履歷本身的品質分析。"
    ].join("\n\n");

    const { json, usage, model: usedModel } = await chatJson({ system, user, model });

    return Object.assign({}, json, {
      tokens: usage,
      model: usedModel,
      version: "0.1.0",
      success: true
    });
  } catch (error) {
    console.error("Resume scorer error:", error);
    return {
      error: error instanceof Error ? error.message : "未知錯誤",
      success: false,
      timestamp: new Date().toISOString()
    };
  }
}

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

  console.error("MCP Resume Scorer starting...");

  // List available tools
  const { ListToolsRequestSchema, CallToolRequestSchema } = require("@modelcontextprotocol/sdk/types");

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: "resume_scorer",
          description: "【履歷評分器】專業AI履歷分析工具，提供技能完整性、經驗品質、成果展示、履歷結構、職涯發展等5大維度評分和改進建議",
          inputSchema: {
            type: "object",
            required: ["resume_text"],
            properties: {
              resume_text: {
                type: "string",
                description: "履歷內容文字"
              },
              job_text: {
                type: "string",
                description: "職缺描述（選填，用於匹配度分析）"
              },
              weights: {
                type: "object",
                description: "評分權重設定（選填）"
              },
              model: {
                type: "string",
                description: "使用的AI模型（選填）"
              }
            }
          }
        }
      ]
    };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === "resume_scorer") {
      const result = await scoreResume(request.params.arguments || {});
      return {
        content: [{ type: 'text', text: JSON.stringify(result) }]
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