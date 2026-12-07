export interface AuthUser {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

export interface SessionPayload extends AuthUser {
  iat?: number;
  exp?: number;
}
