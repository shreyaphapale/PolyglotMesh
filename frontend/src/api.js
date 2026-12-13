
const API_BASE_URL = "http://localhost:8080/api";

export const API_ENDPOINTS = {
  execute: `${API_BASE_URL}/execute`,
  health: `${API_BASE_URL}/health`,
};

export async function executeCode(language, code) {
  try {
    const response = await fetch(API_ENDPOINTS.execute, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ language, code }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Execution request failed"
      );
    }

    return data;
  } catch (error) {
    console.error("PolyglotMesh API error:", error);
    throw new Error(
      error.message || "Unable to connect to backend"
    );
  }
}

export async function checkBackendHealth() {
  try {
    const response = await fetch(API_ENDPOINTS.health);
    return response.ok;
  } catch {
    return false;
  }
}
