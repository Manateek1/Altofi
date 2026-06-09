import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appShellSource = readFileSync(resolve(__dirname, "app", "AppShell.jsx"), "utf8");
const accountSource = readFileSync(resolve(__dirname, "features", "account", "AccountPage.jsx"), "utf8");
const supportSource = readFileSync(resolve(__dirname, "app", "appSupport.jsx"), "utf8");

describe("AccountPage sign-out placement", () => {
  it("keeps the main sign-out action in User info instead of Subscription", () => {
    const subscriptionSection = accountSource.slice(
      accountSource.indexOf('accountTab === "subscription"'),
      accountSource.indexOf(') : accountTab === "user" ? ('),
    );
    const userInfoSection = accountSource.slice(
      accountSource.indexOf(') : accountTab === "user" ? ('),
      accountSource.indexOf(') : accountTab === "security" ? ('),
    );
    const securityBranchStart = accountSource.indexOf(') : accountTab === "security" ? (');
    const signOutOtherSessions = accountSource.indexOf("Sign out other sessions");

    expect(subscriptionSection).not.toContain("Signed in as");
    expect(subscriptionSection).not.toContain(">Sign out</button>");
    expect(userInfoSection).toContain("<h3 className=\"homeCardTitle\">Email</h3>");
    expect(userInfoSection).toContain(">Sign out</button>");
    expect(signOutOtherSessions).toBeGreaterThan(securityBranchStart);
  });
});

describe("Google auth", () => {
  it("uses Google Identity Services ID-token login instead of hosted Supabase OAuth", () => {
    expect(supportSource).toContain("https://accounts.google.com/gsi/client");
    expect(supportSource).toContain("VITE_GOOGLE_CLIENT_ID");
    expect(appShellSource).toContain("signInWithIdToken({");
    expect(appShellSource).toContain('provider: "google"');
    expect(appShellSource).not.toContain("signInWithOAuth({");
  });
});

describe("Billing entitlement security", () => {
  it("does not trust user-editable Supabase metadata for paid-plan access", () => {
    const combinedSource = `${appShellSource}\n${accountSource}`;
    expect(combinedSource).not.toContain("user?.user_metadata?.plan");
    expect(combinedSource).not.toContain("user?.app_metadata?.plan || user?.user_metadata?.plan");
    expect(combinedSource).not.toContain("data: { plan:");
    expect(combinedSource).not.toContain("BILLING_PLAN_CACHE");
    expect(combinedSource).toContain("billingInfo?.subscription");
  });
});
