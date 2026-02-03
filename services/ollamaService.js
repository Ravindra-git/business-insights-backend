import axios from "axios";

export async function askLLM(summary, question, fullContent = "") {
  const prompt = buildPrompt(summary, question, fullContent);

  try {
    const response = await axios.post("http://localhost:11434/api/generate", {
      model: "llama3.2",
      prompt,
      stream: false,
    });

    return response.data.response;
  } catch (err) {
    console.error("LLM Error:", err.message);
    throw new Error("Failed to get response from LLM");
  }
}

function buildPrompt(summary, question, fullContent) {
  let prompt = "You are a business data analyst.\n\n";

  if (summary.type === "table") {
    prompt += `Dataset: ${summary.fileName}
Rows: ${summary.rows}
Columns: ${summary.columns.join(", ")}

Sample Data (first 5 rows):
${JSON.stringify(summary.sample, null, 2)}`;
  } else if (summary.type === "json") {
    prompt += `Data: ${summary.fileName}
Keys: ${summary.keys.join(", ")}

Content:
${JSON.stringify(summary.sample, null, 2)}`;
  } else if (summary.type === "text") {
    prompt += `Document: ${summary.fileName}
Word Count: ${summary.wordCount}

Preview:
${summary.preview}

${fullContent ? `Full Content:\n${fullContent}` : ""}`;
  }

  prompt += `

User Question:
${question}

Return insights in bullet points. Be concise and actionable.`;

  return prompt;
}