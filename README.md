# MCP Resume Scorer

基於 Model Context Protocol (MCP) 的履歷評分服務，使用 OpenAI 的 GPT 模型來評估履歷與職缺的匹配度。

## 功能特色

- 🔍 智慧分析履歷與職缺的匹配度
- 📊 多維度評分系統（技能匹配、經驗相關性、影響力、資歷、表達清晰度）
- ✅ JSON Schema 驗證確保輸出品質
- 🌐 支援中文評分和建議
- 🔧 MCP 標準協議，可與 Claude 等 AI 助手整合

## 快速開始

### 1. 安裝依賴

```bash
npm install
```

### 2. 設定環境變數

在專案根目錄創建 `.env` 檔案並設定你的 OpenAI API 金鑰：

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

### 3. 啟動服務

```bash
# 啟動 MCP 服務器（推薦）
node server.js

# 或使用 npm 腳本
npm start

# 開發模式 (檔案變更時自動重啟)
npm run dev
```

## 可用指令

| 指令 | 說明 |
|------|------|
| `npm start` | 啟動 MCP 服務器 |
| `npm run dev` | 開發模式，支援檔案監控和自動重啟 |
| `npm run build` | 建置專案 (目前使用 tsx 運行時) |
| `npm run check` | TypeScript 類型檢查 |
| `npm test` | 執行測試 (待實作) |
| `npm run clean` | 清理建置檔案 |

## MCP 工具說明

### `resume_scorer`

【履歷評分器】專業AI履歷分析工具，提供5大維度評分和改進建議。

**輸入參數：**
- `resume_text` (必填): 履歷內容文字
- `job_text` (選填): 職缺描述文字（提供時會額外分析匹配度）
- `weights` (選填): 評分權重設定
- `model` (選填): 使用的 GPT 模型 (預設: gpt-4.1-mini)

**評分維度：**
- 技能完整性：技能列表是否完整、相關且有說服力
- 經驗描述品質：工作經驗描述是否詳細、具體且有價值
- 成果展示：是否有具體數據、成就和影響力展示
- 職涯發展：職涯軌跡是否合理、有成長性
- 履歷結構：格式、組織、表達是否清晰專業

**輸出格式：**
```json
{
  "overall_score": 75,
  "skill_completeness": 80,
  "experience_quality": 70,
  "achievement_showcase": 75,
  "career_progression": 65,
  "resume_structure": 85,
  "summary": "整體評分總結...",
  "recommendations": ["改進建議1", "改進建議2"]
}
```

## 專案結構

```
├── server.js              # MCP 服務器主檔案
├── src/                   # TypeScript 原始碼
│   ├── server.ts          # TypeScript MCP 服務器
│   ├── utils/
│   │   └── score.ts       # 履歷評分工具
│   ├── llm/
│   │   └── chatgpt.ts     # OpenAI API 整合
│   ├── tools/
│   │   └── ajv.ts         # JSON Schema 驗證工具
│   ├── schema/
│   │   └── resume_score.schema.json  # 評分結果 Schema
│   └── prompts/
│       └── system.txt     # 系統提示詞
├── package.json           # 專案依賴和腳本
└── README.md             # 專案說明文檔
```

## 在 Claude Desktop 中測試

### 1. 配置 Claude Desktop

將此 MCP 服務器添加到你的 Claude Desktop 配置中：

**macOS 配置位置：**
```
~/Library/Application\ Support/Claude/claude_desktop_config.json
```

**Windows 配置位置：**
```
%APPDATA%\Claude\claude_desktop_config.json
```

**配置內容：**
```json
{
  "mcpServers": {
    "resume-scorer": {
      "command": "node",
      "args": [
        "/path/to/your/mcp-resume-scorer/node_modules/.bin/tsx",
        "/path/to/your/mcp-resume-scorer/src/server.ts"
      ],
      "env": {
        "OPENAI_API_KEY": "your_openai_api_key_here"
      }
    }
  }
}
```

> ⚠️ **重要：** 請將 `/path/to/your/mcp-resume-scorer/` 改為你的專案實際路徑，並設定有效的 OpenAI API 金鑰

### 2. 重啟 Claude Desktop

配置完成後，重啟 Claude Desktop 應用程式。

### 3. 測試服務器

在 Claude Desktop 中，使用關鍵字 **「履歷評分器」** 來觸發工具：

```
請使用履歷評分器分析這份履歷：

我是一名有3年經驗的前端開發工程師，精通 React、Vue.js 和 TypeScript。曾經在一家新創公司負責開發電商平台，成功提升網站效能 30%。

請提供技能完整性、經驗品質、成果展示、履歷結構、職涯發展等維度的評分。
```

**觸發關鍵字：**
- "履歷評分器"
- "resume_scorer"
- "專業履歷分析"

Claude 會使用你的專業 AI 履歷分析工具來提供結構化評分。

### 4. 驗證服務器運行

如果配置成功，你應該能在 Claude Desktop 的工具列表中看到 `resume_scorer` 工具。

