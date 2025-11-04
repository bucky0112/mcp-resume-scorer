import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export async function chatJson({
  system,
  user,
  model = "gpt-4o-mini"
}: { system: string; user: string; model?: string }) {
  const res = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    response_format: { type: "json_object" },
    temperature: 0.2
  });
  const msg = res.choices[0].message?.content ?? "{}";
  return { json: JSON.parse(msg), usage: res.usage, model: res.model };
}

