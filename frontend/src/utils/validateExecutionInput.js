
const SUPPORTED_LANGUAGES = ["python", "javascript", "js"];
const MAX_CODE_LENGTH = 20000;

export function validateExecutionInput(language, code) {
  if (!language || !code || !code.trim()) {
    return {
      valid: false,
      error: "Please enter code before running.",
    };
  }

  if (!SUPPORTED_LANGUAGES.includes(language.toLowerCase())) {
    return {
      valid: false,
      error: "Please select Python or JavaScript.",
    };
  }

  if (code.length > MAX_CODE_LENGTH) {
    return {
      valid: false,
      error: "Code cannot exceed 20,000 characters.",
    };
  }

  return {
    valid: true,
    error: null,
  };
}
