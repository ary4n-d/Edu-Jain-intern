export const AUTH_COOKIE_NAME = "edujain_token";

export const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 1000;