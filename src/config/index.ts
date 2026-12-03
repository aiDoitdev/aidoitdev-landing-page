/**
 * @fileoverview Application configuration and environment variables
 */

import { ANALYTICS_CONFIG, EXTERNAL_LINKS, SITE_METADATA } from "@/constants";
import type { AppConfig } from "@/types";

/**
 * Warn when required server environment variables are missing.
 * Values are never printed.
 */
const validateEnvironmentVariables = (): void => {
  const requiredVars = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"];
  const missingVars = requiredVars.filter((varName) => !process.env[varName]);

  if (missingVars.length > 0) {
    console.warn(
      `Warning: Missing environment variables: ${missingVars.join(", ")}. The waitlist will not accept signups.`
    );
  }
};

/**
 * Application configuration object
 */
export const appConfig: AppConfig = {
  siteTitle: SITE_METADATA.TITLE,
  siteDescription: SITE_METADATA.DESCRIPTION,
  siteUrl: SITE_METADATA.URL,
  calendarUrl: EXTERNAL_LINKS.CALENDAR,
  twitterUrl: EXTERNAL_LINKS.TWITTER,
  linkedinUrl: EXTERNAL_LINKS.LINKEDIN,
  githubUrl: EXTERNAL_LINKS.GITHUB,
  analytics: {
    googleTagManagerId: ANALYTICS_CONFIG.GTM_ID,
  },
};

/**
 * Environment detection utilities
 */
export const environment = {
  isDevelopment: process.env.NODE_ENV === "development",
  isProduction: process.env.NODE_ENV === "production",
  isTesting: process.env.NODE_ENV === "test",
} as const;

if (typeof window === "undefined") {
  validateEnvironmentVariables();
}

export default {
  app: appConfig,
  environment,
};
