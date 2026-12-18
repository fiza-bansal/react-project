const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_PROBLEMS_API_KEY;
const GEMINI_MODEL = "gemini-4-hydrogen";

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    description: { type: "STRING" },
    tags: { type: "ARRAY", items: { type: "STRING" } },
    starterCode: {
      type: "OBJECT",
      properties: {
        python: { type: "STRING" },
        java: { type: "STRING" },
        cpp: { type: "STRING" },
        javascript: { type: "STRING" },
      },
      required: ["python", "java", "cpp", "javascript"],
    },
    testCases: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          input: { type: "STRING" },
          expected: { type: "STRING" },
        },
        required: ["input", "expected"],
      },
    },
  },
  required: ["title", "description", "tags", "starterCode", "testCases"],
};

export async function generateAIProblem(topic, difficulty) {
  if (!GEMINI_API_KEY) {
    throw new Error(
      "Gemini key is missing. Add VITE_GEMINI_PROBLEMS_API_KEY to your .env file and restart Vite."
    );
  }

  const prompt = `Create ONE original programming practice problem for Algo Arena.\n\nTopic: ${topic}\nDifficulty: ${difficulty}\n\nReturn a single JSON object matching the supplied schema. Rules:\n1. The problem must be one language-independent coding challenge, not four different questions.\n2. Write a clear title and complete, unambiguous description. Include input format, output format, constraints, and any important assumptions in the description.\n3. Create exactly THREE test cases. Each test case must have input and expected output as strings. Include normal, boundary, and edge cases. Ensure all expected outputs are correct.\n4. The same input format and expected output must work in Python, Java, C++, and JavaScript.\n5. Provide starter code for all four languages using the keys python, java, cpp, javascript. Starter code must read the input and contain TODO comments for the algorithm; do not provide a complete solution. It must be syntactically valid and use standard input/output. Java must use public class Main. C++ must include a valid main function. JavaScript must read stdin using fs.readFileSync(0, 'utf8').\n6. Tags should be short lowercase topic/algorithm labels.\n7. Do not include markdown fences or any text outside the JSON object.`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0.7,
        },
      }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    const message = result?.error?.message || "Gemini request failed.";
    throw new Error(message);
  }

  const text = result?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Gemini returned an empty response. Please try again.");
  }

  let generated;
  try {
    generated = JSON.parse(text);
  } catch {
    throw new Error("Gemini returned invalid problem data. Please generate again.");
  }

  validateGeneratedProblem(generated);

  return {
    title: generated.title.trim(),
    difficulty,
    topic,
    tags: generated.tags.map((tag) => String(tag).trim()).filter(Boolean),
    description: generated.description.trim(),
    input: generated.testCases[0].input,
    output: generated.testCases[0].expected,
    starterCode: generated.starterCode,
    testCases: generated.testCases,
  };
}

function validateGeneratedProblem(problem) {
  const languages = ["python", "java", "cpp", "javascript"];

  if (!problem || typeof problem.title !== "string" || !problem.title.trim()) {
    throw new Error("Generated problem is missing a title.");
  }
  if (typeof problem.description !== "string" || !problem.description.trim()) {
    throw new Error("Generated problem is missing its description.");
  }
  if (!Array.isArray(problem.tags)) {
    throw new Error("Generated problem has invalid tags.");
  }
  if (!problem.starterCode || !languages.every((key) =>
    typeof problem.starterCode[key] === "string" && problem.starterCode[key].trim()
  )) {
    throw new Error("Gemini did not provide starter code for all four languages.");
  }
  if (!Array.isArray(problem.testCases) || problem.testCases.length !== 3) {
    throw new Error("Gemini must provide exactly three test cases.");
  }
  if (!problem.testCases.every((test) =>
    typeof test.input === "string" && typeof test.expected === "string"
  )) {
    throw new Error("One or more generated test cases are invalid.");
  }
}
