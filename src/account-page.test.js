import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appSource = readFileSync(resolve(__dirname, "App.jsx"), "utf8");

describe("AccountPage sign-out placement", () => {
  it("keeps the main sign-out action in User info instead of Subscription", () => {
    const subscriptionSection = appSource.slice(
      appSource.indexOf('accountTab === "subscription"'),
      appSource.indexOf(') : accountTab === "user" ? ('),
    );
    const userInfoSection = appSource.slice(
      appSource.indexOf(') : accountTab === "user" ? ('),
      appSource.indexOf(') : accountTab === "security" ? ('),
    );
    const securityBranchStart = appSource.indexOf(') : accountTab === "security" ? (');
    const signOutOtherSessions = appSource.indexOf("Sign out other sessions");

    expect(subscriptionSection).not.toContain("Signed in as");
    expect(subscriptionSection).not.toContain(">Sign out</button>");
    expect(userInfoSection).toContain("<h3 className=\"homeCardTitle\">Email</h3>");
    expect(userInfoSection).toContain(">Sign out</button>");
    expect(signOutOtherSessions).toBeGreaterThan(securityBranchStart);
  });
});

describe("Google auth", () => {
  it("uses Google Identity Services ID-token login instead of hosted Supabase OAuth", () => {
    expect(appSource).toContain("https://accounts.google.com/gsi/client");
    expect(appSource).toContain("VITE_GOOGLE_CLIENT_ID");
    expect(appSource).toContain("signInWithIdToken({");
    expect(appSource).toContain('provider: "google"');
    expect(appSource).not.toContain("signInWithOAuth({");
  });
});

describe("Billing entitlement security", () => {
  it("does not trust user-editable Supabase metadata for paid-plan access", () => {
    expect(appSource).not.toContain("user?.user_metadata?.plan");
    expect(appSource).not.toContain("user?.app_metadata?.plan || user?.user_metadata?.plan");
    expect(appSource).not.toContain("data: { plan:");
    expect(appSource).not.toContain("BILLING_PLAN_CACHE");
    expect(appSource).toContain("billingInfo?.subscription");
  });
});
