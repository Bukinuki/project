export interface User {
  id: number;
  username: string;
}

export interface AuthCredentials {
  username: string;
  password: string;
}

export interface ApiSuccessResponse {
  data: User;
}

export interface ApiErrorResponse {
  error: string;
  details?: unknown;
}