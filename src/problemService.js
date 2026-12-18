
const API_URL = "http://localhost:3001";

export async function getProblems() {
  const response = await fetch(`${API_URL}/problems`);

  if (!response.ok) {
    throw new Error("Unable to load problems");
  }

  return response.json();
}

export async function getProblemById(id) {
  const response = await fetch(`${API_URL}/problems/${id}`);

  if (!response.ok) {
    throw new Error("Unable to load problem details");
  }

  return response.json();
}

export async function saveProblem(problem) {
  // Read the latest list so a new ID is always above the current maximum.
  const existingProblems = await getProblems();
  const highestId = existingProblems.reduce(
    (highest, item) => Math.max(highest, Number(item.id) || 0),
    0
  );

  const problemToSave = {
    ...problem,
    id: highestId + 1,
  };

  const response = await fetch(`${API_URL}/problems`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(problemToSave),
  });

  if (!response.ok) {
    throw new Error("Unable to save the generated problem.");
  }

  return response.json();
}
