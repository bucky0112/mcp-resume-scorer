# MCP Resume Scorer 使用範例

## 基本使用範例

### 範例 1：前端工程師履歷評分

**在 Claude Desktop 中輸入：**
```
請幫我評分這份履歷與職缺的匹配度：

履歷內容：
張小明
前端開發工程師，5年經驗

技能：
- React.js、Vue.js、Angular
- TypeScript、JavaScript、HTML5、CSS3
- Webpack、Vite、Node.js
- Git、Docker、Jenkins

工作經驗：
2019-2024 科技公司前端工程師
- 開發電商網站，用戶量提升 200%
- 重構舊系統，效能提升 50%
- 帶領 3 人團隊完成大型專案

教育背景：
台灣大學資工系學士

職缺描述：
【資深前端工程師】
需求：
- 3年以上前端開發經驗
- 熟悉 React.js 和 TypeScript
- 有團隊協作經驗
- 具備效能優化能力
- 負責開發企業級 SaaS 產品

待遇：月薪 8-12 萬
```

**預期輸出：**
```json
{
  "overall_score": 85,
  "skill_match": 90,
  "experience_relevance": 88,
  "impact": 82,
  "seniority": 85,
  "clarity": 80,
  "summary": "應徵者具備豐富的前端開發經驗，技能組合與職缺高度匹配...",
  "recommendations": [
    "可詳細說明 SaaS 產品開發經驗",
    "建議補充具體的專案成果數據"
  ]
}
```

### 範例 2：職涯轉換評估

**在 Claude Desktop 中輸入：**
```
請評估這位候選人從後端轉前端的可行性：

履歷內容：
李小華
後端工程師，3年經驗

技能：
- Java、Spring Boot、MySQL
- Python、Django、PostgreSQL
- AWS、Docker、Kubernetes
- 基礎 HTML、CSS、JavaScript

工作經驗：
2021-2024 軟體公司後端工程師
- 開發 RESTful API，支援百萬用戶
- 設計微服務架構
- 負責資料庫效能優化

自學經歷：
- 完成 React 線上課程
- 個人專案：Todo App (React + Node.js)

職缺描述：
【初級前端工程師】
需求：
- 1年以上前端或相關開發經驗
- 基礎 React.js 能力
- 熟悉 JavaScript、HTML、CSS
- 願意學習新技術
- 有後端 API 整合經驗佳

待遇：月薪 5-7 萬
```

### 範例 3：設計師轉 UI/UX 開發

**在 Claude Desktop 中輸入：**
```
評估設計師轉入前端開發的適合度：

履歷內容：
王小美
UI/UX 設計師，4年經驗

技能：
- Figma、Sketch、Adobe Creative Suite
- 原型設計、使用者體驗設計
- 基礎 HTML、CSS
- 了解 JavaScript 基本語法

工作經驗：
2020-2024 設計公司 UI/UX 設計師
- 設計 50+ 網站和 App 介面
- 與前端工程師協作實現設計
- 建立設計系統和元件庫
- 進行使用者測試和體驗優化

學習經歷：
- 自學 CSS Grid、Flexbox
- 練習 Vue.js 基礎語法
- 參與前端社群活動

職缺描述：
【前端 UI 開發工程師】
需求：
- 2年以上前端開發或相關經驗
- 精通 HTML、CSS、JavaScript
- 熟悉至少一個前端框架
- 有設計背景佳
- 重視使用者體驗

待遇：月薪 6-9 萬
```

## 高級使用範例

### 自定義評分權重

**在 Claude Desktop 中輸入：**
```
請用以下權重來評分履歷：
- 技能匹配度：40%
- 經驗相關性：30%
- 影響力：15%
- 資歷等級：10%
- 表達清晰度：5%

履歷內容：[履歷內容]
職缺描述：[職缺內容]
```

### 比較多個候選人

**在 Claude Desktop 中輸入：**
```
請分別評分以下三位候選人，並給出排名建議：

候選人A：[履歷A]
候選人B：[履歷B]
候選人C：[履歷C]

職缺描述：[統一職缺]
```

## 調試和問題排除

### 檢查服務器狀態

如果工具無法使用，請在終端機中運行：
```bash
cd /Users/buckychu/5xruby/mcp-resume-scorer
npm start
```

查看是否有錯誤訊息。

### 驗證 OpenAI API

測試 API 金鑰是否有效：
```bash
curl -H "Authorization: Bearer $OPENAI_API_KEY" \
     https://api.openai.com/v1/models
```

### 常見錯誤解決

1. **"Module not found" 錯誤**
   ```bash
   npm install
   ```

2. **"Invalid API key" 錯誤**
   - 檢查 `.env` 檔案中的 `OPENAI_API_KEY`
   - 確認 API 金鑰格式正確

3. **"Schema validation failed" 錯誤**
   - 通常是 OpenAI 回應格式不符合預期
   - 可能需要調整 prompt 或模型參數