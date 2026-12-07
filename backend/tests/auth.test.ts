import { describe, it, expect, beforeAll, afterAll } from "vitest";
import http from "http";
import jwt from "jsonwebtoken";
import app from "../src/app";
import { config } from "../src/config";

describe("Google OAuth & Session Auth", () => {
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        if (address && typeof address !== "string") {
          baseUrl = `http://127.0.0.1:${address.port}`;
        }
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("allows /health without authentication", async () => {
    const res = await fetch(`${baseUrl}/health`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string };
    expect(body.status).toBe("healthy");
  });

  it("rejects protected API endpoints without session cookie", async () => {
    const res = await fetch(`${baseUrl}/api/jobs/metrics`);
    expect(res.status).toBe(401);
  });

  it("returns 401 from /api/auth/me when unauthenticated", async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`);
    expect(res.status).toBe(401);
    const body = (await res.json()) as { authenticated: boolean };
    expect(body.authenticated).toBe(false);
  });

  it("returns user info on /api/auth/me and allows protected routes with valid session cookie", async () => {
    const token = jwt.sign(
      {
        sub: "google-sub-123",
        email: "tester@example.com",
        name: "Test User",
        picture: "https://example.com/avatar.png",
      },
      config.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const cookieHeader = `${config.SESSION_COOKIE_NAME}=${token}`;

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookieHeader },
    });
    expect(meRes.status).toBe(200);
    const meBody = (await meRes.json()) as {
      authenticated: boolean;
      user: { email: string; name: string; sub: string };
    };
    expect(meBody.authenticated).toBe(true);
    expect(meBody.user.email).toBe("tester@example.com");
    expect(meBody.user.sub).toBe("google-sub-123");

    const jobsRes = await fetch(`${baseUrl}/api/jobs/metrics`, {
      headers: { Cookie: cookieHeader },
    });
    expect(jobsRes.status).toBe(200);
  });

  it("rejects callback when OAuth state cookie does not match query state", async () => {
    const res = await fetch(
      `${baseUrl}/api/auth/google/callback?code=fake_code&state=wrong_state`,
      {
        redirect: "manual",
        headers: { Cookie: `${config.OAUTH_STATE_COOKIE_NAME}=expected_state` },
      }
    );
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toContain("authError=invalid_state");
  });

  it("clears session cookie on POST /api/auth/logout", async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
    });
    expect(res.status).toBe(200);
    const setCookie = res.headers.get("set-cookie") || "";
    expect(setCookie).toContain(`${config.SESSION_COOKIE_NAME}=`);
  });
});
