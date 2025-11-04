import { Tool } from "@modelcontextprotocol/sdk/types";
import { chatJson } from "../llm/chatgpt";
import { makeAjv } from "../tools/ajv";
import schema from "../schema/resume_score.schema.json";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// 獲取當前文件的目錄
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type Weights = {
  skill_completeness: number;
  experience_quality: number;
  achievement_showcase: number;
  career_progression: number;
  resume_structure: number;
};

export const scoreResumeTool: Tool<{
  resume_text: string;
  job_text?: string;
  weights?: Weights;
  model?: string;
}> = {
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
  },
  async *invoke({ resume_text, job_text, weights, model }) {
    try {
      const defaultWeights: Weights = {
        skill_completeness: 0.25,
        experience_quality: 0.25,
        achievement_showcase: 0.20,
        career_progression: 0.15,
        resume_structure: 0.15
      };
      const w = { ...(weights ?? defaultWeights) };

      // 使用相對於當前文件的路徑，而不是 process.cwd()
      const systemPromptPath = path.join(__dirname, "../prompts/system.txt");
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

      // 驗證
      const ajv = makeAjv();
      const validate = ajv.compile(schema as any);
      const ok = validate(json);
      if (!ok) {
        return {
          error: "Schema 驗證失敗",
          ajvErrors: validate.errors,
          raw: json,
          success: false
        };
      }

      return {
        ...json,
        tokens: usage,
        model: usedModel,
        version: "0.1.0",
        success: true
      };
    } catch (error) {
      console.error("Resume scorer error:", error);
      return {
        error: error instanceof Error ? error.message : "未知錯誤",
        success: false,
        timestamp: new Date().toISOString()
      };
    }
  }
};

