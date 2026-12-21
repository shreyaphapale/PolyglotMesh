
const API_BASE_URL = "http://localhost:8081/api";

export async function executeCode(language, code) {
  const response = await fetch(`${API_BASE_URL}/execute`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      language: language === "javascript" ? "js" : language,
      code
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.message || "Execution failed");
  }

  return data;
}

export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  return response.ok;
}
