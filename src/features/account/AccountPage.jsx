import React from "react";
import {
  PLAN_IDS,
  RoutedLink,
  formatDate,
  fmtUSD,
  getEffectivePlanId,
  getPlanLabel,
  getUsageLimit,
  isPaidPlan,
  planHasUnlimitedUsage,
} from "../../app/appSupport.jsx";

function AccountPage({
  user,
  isPro,
  isPremier,
  isEnterprise,
  accountTab,
  onAccountTabChange,
  billingInfo,
  billingStatus,
  billingError,
  usage,
  onRefreshBilling,
  onOpenPortal,
  portalStatus,
  portalError,
  onContactSupport,
  onNavigate,
  emailVerified,
  onResendVerification,
  locale,
  currency,
  unitSystem,
  onLocaleChange,
  onCurrencyChange,
  onUnitSystemChange,
  theme,
  onThemeChange,
  onShowAuth,
  orgs,
  activeOrgId,
  onChangeOrg,
  onAddOrg,
  passwordNew,
  passwordConfirm,
  onPasswordChange,
  onPasswordConfirmChange,
  onUpdatePassword,
  passwordStatus,
  passwordError,
  profileFirstName,
  profileLastName,
  profileIsDirty,
  onProfileFirstNameChange,
  onProfileLastNameChange,
  onSaveProfile,
  profileStatus,
  profileError,
  twoFactorEnabled,
  mfaStatus,
  mfaError,
  mfaQrCode,
  mfaCode,
  onMfaCodeChange,
  onEnableMfa,
  onVerifyMfa,
  onDisableMfa,
  activeSessions,
  onRevokeSession,
  onSignOutOthers,
  onSignOut,
}) {
  const currentPlanId = getEffectivePlanId({ isEnterprise, isPremier, isPro });
  const isPaid = isPaidPlan(currentPlanId);
  const hasPremier = planHasUnlimitedUsage(currentPlanId);
  const planLabel = getPlanLabel(currentPlanId);
  const enterpriseLabel = getPlanLabel(PLAN_IDS.ENTERPRISE);
  const card = billingInfo?.paymentMethod;
  const subscription = billingInfo?.subscription;
  const billingDate = subscription?.current_period_end
    ? formatDate(new Date(subscription.current_period_end * 1000))
    : null;
  const formattedStatus = subscription?.status
    ? subscription.status
        .toString()
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    : "—";
  const hasOtherSessions = (activeSessions || []).some((session) => !session.current);
  const now = new Date();
  const nextReset = formatDate(new Date(now.getFullYear(), now.getMonth() + 1, 1));
  const exportLimit = getUsageLimit(currentPlanId, "exports");
  const autofillLimit = getUsageLimit(currentPlanId, "autofill");
  const exportsLeft = exportLimit === Infinity ? null : Math.max(0, exportLimit - (usage?.exports || 0));
  const autofillLeft = autofillLimit === Infinity ? null : Math.max(0, autofillLimit - (usage?.autofill || 0));
  const exportPct = exportLimit === Infinity ? 0 : Math.min(100, Math.round(((usage?.exports || 0) / exportLimit) * 100));
  const autofillPct = autofillLimit === Infinity ? 0 : Math.min(100, Math.round(((usage?.autofill || 0) / autofillLimit) * 100));
  if (!user) {
    return (
      <div>
        <section className="homeHero">
          <div className="homeHeroContent">
            <div className="homeEyebrow">Account</div>
            <h2 className="homeTitle">Sign in to use RentMax AI.</h2>
            <p className="homeSubtitle">
              Accounts are required for underwriting, saved reports, exports, billing, and security settings.
            </p>
            <div className="marketingActionRow">
              <button className="btn btnPrimary marketingHeroButton" type="button" onClick={onShowAuth}>
                Sign in / Create account
              </button>
              <button className="ghostBtn marketingGhostButton" type="button" onClick={() => onNavigate("pricing")}>
                View Pricing
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }
  return (
    <div>
      <section className="homeHero">
        <div className="homeHeroContent">
          <div className="homeEyebrow">Account</div>
          <h2 className="homeTitle">Manage your plan and billing.</h2>
          <p className="homeSubtitle">
            Update your profile, review billing details, or manage your subscription.
          </p>
        </div>
        <div className="homeStats">
          <div className="homeStat">
            <div className="homeStatLabel">Plan</div>
            <div className="homeStatValue">{planLabel}</div>
          </div>
        </div>
      </section>

      <div className="homeTabs">
        <button
          className={`homeTab ${accountTab === "user" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => onAccountTabChange("user")}
        >
          User info
        </button>
        <button
          className={`homeTab ${accountTab === "settings" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => onAccountTabChange("settings")}
        >
          Settings
        </button>
        <button
          className={`homeTab ${accountTab === "security" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => onAccountTabChange("security")}
        >
          Security
        </button>
        <button
          className={`homeTab ${accountTab === "subscription" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => onAccountTabChange("subscription")}
        >
          Subscription
        </button>
      </div>

      {accountTab === "subscription" ? (
        <section className="homeGrid" style={{ marginTop: 16 }}>
          <article className="homeCard">
            <h3 className="homeCardTitle">Subscription</h3>
            {billingStatus === "loading" ? (
              <div className="accountInfoGrid">
                <div className="accountField">
                  <div className="label">Email</div>
                  <div className="skeleton" style={{ height: 18, width: "80%" }} />
                </div>
              </div>
            ) : billingError ? (
              <>
                <div className="limitNote">{billingError}</div>
                <div className="reportActions" style={{ marginTop: 10 }}>
                  <button className="btn btnSecondary" type="button" onClick={onRefreshBilling}>
                    Retry
                  </button>
                  <button className="ghostBtn" type="button" onClick={onContactSupport}>
                    Contact support
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="accountInfoGrid">
                  <div className="accountField">
                    <div className="label">Email</div>
                    <div className="accountValue">{user?.email || "—"}</div>
                  </div>
                  <div className="accountField">
                    <div className="label">Status</div>
                    <div className="accountValue">{formattedStatus}</div>
                  </div>
                </div>
                <div className="reportActions" style={{ marginTop: 14 }}>
                  <button className="btn btnPrimary" type="button" onClick={onOpenPortal} disabled={portalStatus === "loading"}>
                    {portalStatus === "loading" ? "Opening..." : "Manage options"}
                  </button>
                </div>
                <div className="limitNote" style={{ marginTop: 8 }}>
                  Stripe billing portal opens for payment updates, invoices, or cancellation.
                </div>
                <div className="legalMicrocopy">
                  Billing is subject to the <RoutedLink view="terms-and-conditions" onNavigate={onNavigate}>Terms and Conditions</RoutedLink>.
                </div>
                {portalError && (
                  <div style={{ marginTop: 8 }}>
                    <div className="limitNote">{portalError}</div>
                    <div className="reportActions" style={{ marginTop: 8 }}>
                      <button className="btn btnSecondary" type="button" onClick={onOpenPortal}>
                        Try again
                      </button>
                      <button className="ghostBtn" type="button" onClick={onContactSupport}>
                        Contact support
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Billing details</h3>
            <p className="homeCardText">Card on file</p>
            {billingStatus === "loading" ? (
              <div style={{ display: "grid", gap: 8 }}>
                <div className="skeleton" style={{ height: 16, width: "85%" }} />
                <div className="skeleton" style={{ height: 16, width: "65%" }} />
              </div>
            ) : (
              <>
                <div className="limitNote">
                  {card
                    ? `${card.brand?.toUpperCase?.() || "Card"} •••• ${card.last4} exp ${card.exp_month}/${String(card.exp_year).slice(-2)}`
                    : "No card on file."}
                </div>
                <div className="limitNote">
                  {subscription?.cancel_at_period_end
                    ? `Cancels at period end • ${billingDate || "—"}`
                    : billingDate
                      ? `Next renewal • ${billingDate}`
                      : ""}
                </div>
              </>
            )}
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Usage limits</h3>
            {hasPremier ? (
              <>
                <p className="homeCardText">
                  Unlimited exports and autofills on {planLabel}.
                </p>
                <div className="limitNote">Usage still refreshes monthly on {nextReset}.</div>
              </>
            ) : (
              <>
                <div className="row" style={{ paddingTop: 0 }}>
                  <span className="label">Exports</span>
                  <span className="mono">{exportsLeft} left</span>
                </div>
                <div className="usageBar"><div className="usageFill" style={{ width: `${exportPct}%` }} /></div>
                <div className="row" style={{ paddingTop: 10 }}>
                  <span className="label">Autofill runs</span>
                  <span className="mono">{autofillLeft} left</span>
                </div>
                <div className="usageBar"><div className="usageFill" style={{ width: `${autofillPct}%` }} /></div>
                <div className="limitNote" style={{ marginTop: 8 }}>
                  {`${planLabel} plan: ${exportLimit} exports + ${autofillLimit} autofills per month.`} Resets {nextReset}.
                </div>
              </>
            )}
          </article>
        </section>
      ) : accountTab === "user" ? (
        <section className="homeGrid" style={{ marginTop: 16 }}>
          <article className="homeCard">
            <h3 className="homeCardTitle">Name</h3>
            <div className="contactField">
              <label className="label">First name</label>
              <input
                className="inputSm"
                type="text"
                value={profileFirstName}
                onChange={(e) => onProfileFirstNameChange(e.target.value)}
                placeholder="First name"
              />
            </div>
            <div className="contactField">
              <label className="label">Last name</label>
              <input
                className="inputSm"
                type="text"
                value={profileLastName}
                onChange={(e) => onProfileLastNameChange(e.target.value)}
                placeholder="Last name"
              />
            </div>
            {profileIsDirty && (
              <button className="btn btnPrimary" type="button" onClick={onSaveProfile} disabled={profileStatus === "loading"}>
                {profileStatus === "loading" ? "Saving..." : "Save name"}
              </button>
            )}
            {profileError && <div className="limitNote">{profileError}</div>}
            {profileStatus === "success" && <div className="limitNote">Name updated.</div>}
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Email</h3>
            <p className="homeCardText">{user?.email || "—"}</p>
            <div className="limitNote">{emailVerified ? "Email verified." : "Email not verified."}</div>
            {!emailVerified && (
              <button className="btn btnSecondary" type="button" onClick={onResendVerification}>
                Resend verification email
              </button>
            )}
            <div className="reportActions" style={{ marginTop: 12 }}>
              <button className="ghostBtn" type="button" onClick={onSignOut}>Sign out</button>
            </div>
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Password</h3>
            <div className="limitNote">Password changes require email verification.</div>
            <div className="contactField">
              <label className="label">New password</label>
              <input
                className="inputSm"
                type="password"
                value={passwordNew}
                onChange={(e) => onPasswordChange(e.target.value)}
                placeholder="Enter new password"
              />
            </div>
            <div className="contactField">
              <label className="label">Confirm password</label>
              <input
                className="inputSm"
                type="password"
                value={passwordConfirm}
                onChange={(e) => onPasswordConfirmChange(e.target.value)}
                placeholder="Re-enter new password"
              />
            </div>
            <button className="btn btnPrimary" type="button" onClick={onUpdatePassword} disabled={passwordStatus === "loading"}>
              {passwordStatus === "loading" ? "Updating..." : "Update password"}
            </button>
            {passwordError && <div className="limitNote">{passwordError}</div>}
            {passwordStatus === "success" && <div className="limitNote">Password updated.</div>}
          </article>
        </section>
      ) : accountTab === "security" ? (
        <section className="homeGrid" style={{ marginTop: 16 }}>
          <article className="homeCard">
            <h3 className="homeCardTitle">Two-factor authentication</h3>
            <div className="limitNote">
              {twoFactorEnabled ? "2FA is enabled for this account." : "2FA is optional and currently disabled."}
            </div>
            {!twoFactorEnabled ? (
              <button className="btn btnPrimary" type="button" onClick={onEnableMfa} disabled={mfaStatus === "loading"}>
                {mfaStatus === "loading" ? "Preparing..." : "Set up 2FA"}
              </button>
            ) : (
              <button className="btn btnDanger" type="button" onClick={onDisableMfa} disabled={mfaStatus === "loading"}>
                {mfaStatus === "loading" ? "Updating..." : "Disable 2FA"}
              </button>
            )}
            {mfaQrCode && !twoFactorEnabled && (
              <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
                <div className="limitNote">Scan the QR in your authenticator app, then enter your one-time code.</div>
                <img
                  src={mfaQrCode.startsWith("data:") ? mfaQrCode : `data:image/svg+xml;utf8,${encodeURIComponent(mfaQrCode)}`}
                  alt="2FA setup QR"
                  style={{ width: 180, height: 180, borderRadius: 12, border: "1px solid var(--border)" }}
                />
                <input
                  className="inputSm"
                  type="text"
                  inputMode="numeric"
                  value={mfaCode}
                  onChange={(e) => onMfaCodeChange(e.target.value)}
                  placeholder="123456"
                  maxLength={6}
                />
                <button className="btn btnPrimary" type="button" onClick={onVerifyMfa} disabled={mfaStatus === "loading"}>
                  {mfaStatus === "loading" ? "Verifying..." : "Verify code"}
                </button>
              </div>
            )}
            {mfaError && <div className="limitNote" style={{ marginTop: 8 }}>{mfaError}</div>}
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Active sessions</h3>
            <div className="reportActions">
              <button
                className="btn btnSecondary"
                type="button"
                onClick={onSignOutOthers}
                disabled={!hasOtherSessions}
              >
                Sign out other sessions
              </button>
            </div>
            <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
              {(activeSessions || []).length === 0 && (
                <div className="limitNote">No sessions found.</div>
              )}
              {(activeSessions || []).map((session) => (
                <div key={session.id} className="row" style={{ paddingTop: 0 }}>
                  <div>
                    <div className="mono">{session.label || "Unknown OS"}</div>
                    <div className="label">
                      Last active {formatDate(session.lastSeenAt, { dateStyle: "medium", timeStyle: "short" })}
                    </div>
                  </div>
                  {session.current ? (
                    <span className="statusPill statusActive">Current</span>
                  ) : (
                    <button className="btn btnSecondary" type="button" onClick={() => onRevokeSession(session.id)}>
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </article>
        </section>
      ) : (
        <section className="homeGrid" style={{ marginTop: 16 }}>
          <article className="homeCard">
            <h3 className="homeCardTitle">Preferences</h3>
            <div className="preferencesList">
              <div className="preferenceBox contactField">
              <label className="label">Locale</label>
              <select className="selectSm" value={locale} onChange={(e) => onLocaleChange(e.target.value)}>
                <option value="en-US">English (US)</option>
                <option value="en-GB">English (UK)</option>
                <option value="fr-FR">Français</option>
                <option value="de-DE">Deutsch</option>
                <option value="es-ES">Español</option>
                <option value="it-IT">Italiano</option>
              </select>
            </div>
              <div className="preferenceBox contactField">
              <label className="label">Currency</label>
              <select className="selectSm" value={currency} onChange={(e) => onCurrencyChange(e.target.value)}>
                <option value="USD">USD</option>
                <option value="CAD">CAD</option>
              </select>
            </div>
              <div className="preferenceBox contactField">
              <label className="label">Area units</label>
              <select className="selectSm" value={unitSystem} onChange={(e) => onUnitSystemChange(e.target.value)}>
                <option value="sqft">Square feet</option>
                <option value="sqm">Square meters</option>
              </select>
            </div>
              <div className="preferenceBox contactField">
              <span className="label">Theme</span>
              <select className="selectSm" value={theme} onChange={(e) => onThemeChange(e.target.value)}>
                <option value="device">Device</option>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>
            </div>
          </article>

          {isEnterprise && (
            <article className="homeCard">
              <h3 className="homeCardTitle">{enterpriseLabel} support</h3>
              <ul className="featureList">
                <li><strong>Dedicated onboarding</strong> with rollout planning.</li>
                <li><strong>Bulk report setup</strong> for larger lists.</li>
                <li><strong>Security reviews</strong> and compliance alignment.</li>
                <li><strong>Custom SLAs</strong> and escalation paths.</li>
                <li><strong>Data residency</strong> options for regulated teams.</li>
              </ul>
              <div className="limitNote">Your account team will tailor these settings to your rollout.</div>
            </article>
          )}

        </section>
      )}
    </div>
  );
}

export default AccountPage;
