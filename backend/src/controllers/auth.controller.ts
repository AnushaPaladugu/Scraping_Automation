import crypto from "crypto";
import { Request, Response } from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { AuthUser } from "../types/auth";
import { logger } from "../utils/logger";
import { extractTokenFromRequest, verifySessionToken } from "../middleware/auth.middleware";

function isOAuthConfigured(): boolean {
  return (
    Boolean(config.GOOGLE_CLIENT_ID) &&
    Boolean(config.GOOGLE_CLIENT_SECRET) &&
    !config.GOOGLE_CLIENT_ID.startsWith("your-google-client-id") &&
    !config.GOOGLE_CLIENT_SECRET.startsWith("your-google-client-secret")
  );
}

function createOAuthClient(): OAuth2Client {
  return new OAuth2Client(
    config.GOOGLE_CLIENT_ID,
    config.GOOGLE_CLIENT_SECRET,
    config.GOOGLE_CALLBACK_URL
  );
}

function getCookieOptions(maxAge?: number) {
  const isProd = config.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isProd,
    path: "/",
    ...(typeof maxAge === "number" ? { maxAge } : {}),
  };
}

export class AuthController {
  public static getStatus(_req: Request, res: Response) {
    return res.status(200).json({
      configured: isOAuthConfigured(),
    });
  }

  public static initiateGoogleAuth(_req: Request, res: Response) {
    if (!isOAuthConfigured()) {
      return res.redirect(`${config.FRONTEND_URL}/?authError=oauth_not_configured`);
    }

    const state = crypto.randomBytes(24).toString("hex");
    res.cookie(config.OAUTH_STATE_COOKIE_NAME, state, getCookieOptions(10 * 60 * 1000));

    const oauthClient = createOAuthClient();
    const authUrl = oauthClient.generateAuthUrl({
      access_type: "online",
      scope: ["openid", "email", "profile"],
      state,
      prompt: "select_account",
    });

    return res.redirect(authUrl);
  }

  public static async handleGoogleCallback(req: Request, res: Response) {
    const oauthError = req.query.error;
    if (typeof oauthError === "string" && oauthError.length > 0) {
      res.clearCookie(config.OAUTH_STATE_COOKIE_NAME, getCookieOptions());
      return res.redirect(
        `${config.FRONTEND_URL}/?authError=${encodeURIComponent(oauthError)}`
      );
    }

    const code = typeof req.query.code === "string" ? req.query.code : "";
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const expectedState = req.cookies?.[config.OAUTH_STATE_COOKIE_NAME];

    res.clearCookie(config.OAUTH_STATE_COOKIE_NAME, getCookieOptions());

    if (!code || !state || !expectedState || state !== expectedState) {
      return res.redirect(`${config.FRONTEND_URL}/?authError=invalid_state`);
    }

    if (!isOAuthConfigured()) {
      return res.redirect(`${config.FRONTEND_URL}/?authError=oauth_not_configured`);
    }

    try {
      const oauthClient = createOAuthClient();
      const { tokens } = await oauthClient.getToken(code);

      if (!tokens.id_token) {
        return res.redirect(`${config.FRONTEND_URL}/?authError=missing_id_token`);
      }

      const ticket = await oauthClient.verifyIdToken({
        idToken: tokens.id_token,
        audience: config.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      if (!payload || !payload.sub || !payload.email) {
        return res.redirect(`${config.FRONTEND_URL}/?authError=invalid_profile`);
      }

      const user: AuthUser = {
        sub: payload.sub,
        email: payload.email,
        name: payload.name || payload.email,
        picture: payload.picture,
      };

      const sessionToken = jwt.sign(user, config.JWT_SECRET, {
        expiresIn: "7d",
      });

      res.cookie(
        config.SESSION_COOKIE_NAME,
        sessionToken,
        getCookieOptions(config.SESSION_MAX_AGE_MS)
      );

      logger.info(`User signed in via Google OAuth: ${user.email}`);
      return res.redirect(`${config.FRONTEND_URL}/`);
    } catch (err: any) {
      logger.error(`Google OAuth callback failed: ${err?.message || err}`);
      return res.redirect(`${config.FRONTEND_URL}/?authError=oauth_failed`);
    }
  }

  public static getMe(req: Request, res: Response) {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return res.status(401).json({ authenticated: false, error: "Not authenticated" });
    }

    const user = verifySessionToken(token);
    if (!user) {
      res.clearCookie(config.SESSION_COOKIE_NAME, getCookieOptions());
      return res.status(401).json({ authenticated: false, error: "Invalid or expired session" });
    }

    return res.status(200).json({ authenticated: true, user });
  }

  public static logout(_req: Request, res: Response) {
    res.clearCookie(config.SESSION_COOKIE_NAME, getCookieOptions());
    return res.status(200).json({ success: true });
  }
}
