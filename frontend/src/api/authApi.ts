import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  AuthCredentials,
  User,
} from "../interface/auth";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

async function parseError(
  response: Response,
  fallbackMessage: string
): Promise<string> {
  try {
    const body = (await response.json()) as ApiErrorResponse;
    return body.error || fallbackMessage;
  } catch {
    return fallbackMessage;
  }
}

export async function checkHealth(): Promise<boolean> {
  const response = await fetch(`${API_URL}/health_check`);
  if (!response.ok) {
    return false;
  }
  const text = await response.text();
  return text.trim().toLowerCase() === "ok";
}

export async function loginUser(credentials: AuthCredentials): Promise<User> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const message = await parseError(response, "Wrong login or/and password!");
    throw new Error(message);
  }

  const payload = (await response.json()) as ApiSuccessResponse;
  return payload.data;
}

export async function registerUser(
  credentials: AuthCredentials
): Promise<User> {
  const response = await fetch(`${API_URL}/auth/registration`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const message = await parseError(response, "Registration failed");
    throw new Error(message);
  }

  const payload = (await response.json()) as ApiSuccessResponse;
  return payload.data;
}