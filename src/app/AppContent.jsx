import React, { Suspense } from "react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import Inputs from "../utils/Inputs.jsx";
import ErrorBoundary from "../components/ErrorBoundary.jsx";
import { AppFooter, ChangelogPage, LegalPage } from "../pages/LegalPages.jsx";
import Home from "../pages/HomePage.jsx";
import PricingPage from "../pages/PricingPage.jsx";
import ContactPage from "../pages/ContactPage.jsx";
import {
  DraftPreviewPanel,
  PrintableReport,
  PropertyLookupFallback,
  RentEvidencePanel,
  StructuredAISummary,
} from "../features/rentmax/RentmaxPanels.jsx";
import {
  EmptyState,
  FIELD_LABELS,
  GOOGLE_CLIENT_ID,
  LEGAL_LINKS,
  LEGAL_VIEW_IDS,
  LoadingProgressCard,
  LOOKUP_STEPS,
  PLAN_IDS,
  RoutedLink,
  diffSnapshots,
  fmtPct,
  fmtUSD,
  formatBytes,
  formatDate,
  getUpgradeAuthMessage,
  makeSelectedAddress,
  maskThousands,
  runCalc,
  safeSessionSet,
  toNum,
} from "./appSupport.jsx";

const ReportsPage = React.lazy(() => import("../features/reports/ReportsPage.jsx"));
const InsightsPage = React.lazy(() => import("../features/reports/InsightsPage.jsx"));
const AccountPage = React.lazy(() => import("../features/account/AccountPage.jsx"));
const RentmaxChart = React.lazy(() => import("../features/rentmax/RentmaxCharts.jsx"));

function RouteFallback() {
  return (
    <div className="card">
      <div className="row" style={{ paddingTop: 0 }}>
        <span className="spinner" aria-hidden="true" />
        <span className="label">Loading RentMax AI...</span>
      </div>
    </div>
  );
}

export default function AppContent(props) {
  const {
    normalizeThemePreference,
    prefersReducedMotion,
    view,
    setView,
    accountTab,
    setAccountTab,
    rentmaxTab,
    setRentmaxTab,
    theme,
    setTheme,
    systemTheme,
    setSystemTheme,
    resolvedTheme,
    locale,
    setLocale,
    currency,
    setCurrency,
    unitSystem,
    setUnitSystem,
    orgs,
    setOrgs,
    activeOrgId,
    setActiveOrgId,
    brandingByOrg,
    setBrandingByOrg,
    orgUsersByOrg,
    setOrgUsersByOrg,
    isOnline,
    setIsOnline,
    shareModal,
    setShareModal,
    historyModal,
    setHistoryModal,
    mergeModal,
    setMergeModal,
    trashModal,
    setTrashModal,
    quickAddPanelOpen,
    setQuickAddPanelOpen,
    quickAddForm,
    setQuickAddForm,
    tourStep,
    setTourStep,
    showNpsPrompt,
    setShowNpsPrompt,
    npsScore,
    setNpsScore,
    npsComment,
    setNpsComment,
    npsStatus,
    setNpsStatus,
    lastExportSnapshot,
    setLastExportSnapshot,
    lastExportAt,
    setLastExportAt,
    exportProgress,
    setExportProgress,
    jobs,
    setJobs,
    undoToast,
    setUndoToast,
    shouldShowNps,
    exportTemplate,
    setExportTemplate,
    shareTokens,
    setShareTokens,
    shareContext,
    setShareContext,
    readOnlyNotice,
    setReadOnlyNotice,
    globalSearch,
    setGlobalSearch,
    savedSearches,
    setSavedSearches,
    rentmaxMenuOpen,
    setRentmaxMenuOpen,
    globalSearchRef,
    undoTimerRef,
    mapboxToken,
    autofillStatus,
    setAutofillStatus,
    autofillError,
    setAutofillError,
    lookupStatus,
    setLookupStatus,
    lookupError,
    setLookupError,
    selectedAddress,
    setSelectedAddress,
    manualPropertyData,
    setManualPropertyData,
    lookupStep,
    setLookupStep,
    addressSuggestions,
    setAddressSuggestions,
    showSuggestions,
    setShowSuggestions,
    aiSummary,
    setAiSummary,
    aiSummaryData,
    setAiSummaryData,
    aiSummaryError,
    setAiSummaryError,
    autofillMeta,
    setAutofillMeta,
    user,
    setUser,
    authChecked,
    setAuthChecked,
    guestAnalysisUsed,
    setGuestAnalysisUsed,
    form,
    setForm,
    analysisSnapshot,
    setAnalysisSnapshot,
    analysisGeneratedAt,
    setAnalysisGeneratedAt,
    analysisWarnings,
    setAnalysisWarnings,
    analysisNotice,
    setAnalysisNotice,
    formErrors,
    setFormErrors,
    lastSavedSnapshot,
    setLastSavedSnapshot,
    lastSavedAt,
    setLastSavedAt,
    notesDraft,
    setNotesDraft,
    notesStatus,
    setNotesStatus,
    attachmentStatus,
    setAttachmentStatus,
    attachmentError,
    setAttachmentError,
    activeField,
    setActiveField,
    selection,
    setSelection,
    guardReadOnly,
    requireSignedIn,
    requireGuestAnalysisAvailable,
    markGuestAnalysisUsed,
    setField,
    setFieldExternal,
    clearStickyFocus,
    validViews,
    protectedViews,
    normalizePath,
    getPathForView,
    getPostAuthRedirectPath,
    getAuthCallbackUrl,
    setPage,
    addOrg,
    logEvent,
    makeTimelineEntry,
    appendTimeline,
    addOrgUser,
    updateOrgUserRole,
    removeOrgUser,
    openShare,
    generateShareLink,
    addSavedSearch,
    removeSavedSearch,
    scenarios,
    setScenarios,
    scenarioName,
    setScenarioName,
    selectedId,
    setSelectedId,
    scenariosLoaded,
    setScenariosLoaded,
    scenariosForOrg,
    deletedScenariosForOrg,
    selectedScenario,
    orgUsers,
    activeUserRole,
    canExport,
    isReadOnly,
    authMode,
    setAuthMode,
    authFirstName,
    setAuthFirstName,
    authLastName,
    setAuthLastName,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    showResendVerification,
    setShowResendVerification,
    authStatus,
    setAuthStatus,
    authError,
    setAuthError,
    authInfo,
    setAuthInfo,
    googleButtonRef,
    cloudStatus,
    setCloudStatus,
    cloudError,
    setCloudError,
    showAuthModal,
    setShowAuthModal,
    reportActionsMenuOpen,
    setReportActionsMenuOpen,
    exportMenuOpen,
    setExportMenuOpen,
    importMenuOpen,
    setImportMenuOpen,
    showPremiumBanner,
    setShowPremiumBanner,
    showChecklist,
    setShowChecklist,
    compareEver,
    setCompareEver,
    usageTick,
    setUsageTick,
    proStatusNote,
    setProStatusNote,
    billingInfo,
    setBillingInfo,
    billingStatus,
    setBillingStatus,
    billingError,
    setBillingError,
    portalStatus,
    setPortalStatus,
    portalError,
    setPortalError,
    passwordNew,
    setPasswordNew,
    passwordConfirm,
    setPasswordConfirm,
    passwordStatus,
    setPasswordStatus,
    passwordError,
    setPasswordError,
    profileFirstName,
    setProfileFirstName,
    profileLastName,
    setProfileLastName,
    profileSavedName,
    setProfileSavedName,
    profileStatus,
    setProfileStatus,
    profileError,
    setProfileError,
    mfaStatus,
    setMfaStatus,
    mfaError,
    setMfaError,
    mfaFactorId,
    setMfaFactorId,
    mfaQrCode,
    setMfaQrCode,
    mfaCode,
    setMfaCode,
    twoFactorEnabled,
    setTwoFactorEnabled,
    activeSessions,
    setActiveSessions,
    getOrCreateSessionId,
    upsertCurrentSession,
    activeBillingPlan,
    isEnterprise,
    isPremier,
    isPro,
    currentPlanId,
    isPaid,
    hasPremier,
    planLabel,
    proPlanLabel,
    premierPlanLabel,
    nextUpgradePlanLabel,
    autofillLimitReachedMessage,
    exportLimitReachedMessage,
    clearLocalPlans,
    markPlan,
    usageKey,
    readUsage,
    writeUsage,
    usage,
    canUseUsage,
    incrementUsage,
    consumeUsage,
    startJob,
    updateJob,
    finishJob,
    startExportProgress,
    handleGoogleCredential,
    signInWithEmail,
    signInWithMagicLink,
    signUpWithEmail,
    resendVerificationEmail,
    signOut,
    revokeSession,
    signOutOtherSessions,
    refreshMfaState,
    enableMfa,
    verifyMfa,
    disableMfa,
    loadBillingInfo,
    openBillingPortal,
    updatePassword,
    updateProfile,
    syncToCloud,
    loadFromCloud,
    runAutofill,
    continueWithManualEntry,
    saveScenario,
    loadScenario,
    queueUndo,
    restoreScenarios,
    purgeScenarios,
    softDeleteScenarios,
    deleteScenario,
    deleteReportById,
    renameScenario,
    updateScenarioById,
    duplicateScenario,
    pushHistory,
    updateCurrentScenario,
    restoreScenarioVersion,
    openQuickAddPanel,
    saveQuickAddProperty,
    saveNotes,
    readFileAsDataUrl,
    optimizeImageFile,
    addAttachments,
    removeAttachment,
    exportJSON,
    importJSON,
    fileJsonRef,
    csvMap,
    setCsvMap,
    csvSkipInvalid,
    setCsvSkipInvalid,
    fileCsvRef,
    fileAttachmentRef,
    parseCSV,
    splitCSVLine,
    guessMap,
    onImportCSV,
    csvValidation,
    commitCsvImport,
    csvEscape,
    rememberExportSnapshot,
    downloadCSV,
    printPDF,
    startCheckout,
    copyToClipboard,
    selectRef,
    draftCalc,
    analysisValues,
    calc,
    analysisReady,
    analysisIsStale,
    generateAnalysis,
    filter,
    setFilter,
    sortKey,
    setSortKey,
    sortDir,
    setSortDir,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    serverSortEnabled,
    setServerSortEnabled,
    serverSortStatus,
    setServerSortStatus,
    serverSortError,
    setServerSortError,
    compareIds,
    setCompareIds,
    selectedIds,
    setSelectedIds,
    columnsMenuOpen,
    setColumnsMenuOpen,
    viewsMenuOpen,
    setViewsMenuOpen,
    columnVisibility,
    setColumnVisibility,
    savedViews,
    setSavedViews,
    inlineEdit,
    setInlineEdit,
    columnDefs,
    visibleColumnCount,
    toggleColumn,
    saveCurrentView,
    applyView,
    deleteView,
    startInlineEdit,
    commitInlineEdit,
    sortArrow,
    onSort,
    portfolio,
    totalPages,
    pagedPortfolio,
    reportList,
    reportsLoading,
    recentReports,
    chartRef,
    chartsVisible,
    setChartsVisible,
    chartData,
    expenseMix,
    toggleCompare,
    clearCompare,
    portfolioCSV,
    toggleSelect,
    selectAll,
    clearSelected,
    deleteSelected,
    exportSelected,
    addTagToScenario,
    removeTagFromScenario,
    addTagToSelected,
    openMergeModal,
    applyMerge,
    maskOnBlur,
    unmaskOnFocus,
    setMortgageMode,
    structuredSummaryMetrics,
    reportSourceLines,
    incompleteDataWarning,
    riskFlags,
    _renderSummaryLine,
    inlineErrors,
    currentSnapshot,
    isDirty,
    hasCurrentInput,
    showCurrentInCompare,
    currentComparison,
    comparisonPortfolio,
    analysisChartData,
    incomeExpenseChartData,
    projectionChartData,
    comparisonRows,
    revertToLastSaved,
    hints,
    isDark,
    chartText,
    chartGrid,
    chartBarA,
    chartBarB,
    exportLimit,
    autofillLimit,
    exportsLeft,
    autofillLeft,
    areaLabel,
    areaLabelShort,
    exportTemplateLabel,
    checklistItems,
    checklistDone,
    emailVerified,
    isActionBusy,
    exportDiff,
    tourSteps,
    currentTour,
    showTourCard,
    showLegacyReportTable,
    skipTour,
    nextTourStep,
    submitNpsFeedback,
    breadcrumbs,
    activeBrand,
    brandStyles,
  } = props;

  return <>
      <Analytics />
      <SpeedInsights />
      <ErrorBoundary>
      <Suspense fallback={<RouteFallback />}>
      <div className={`appShell ${resolvedTheme === "dark" ? "theme-dark" : ""} ${isActionBusy ? "appBusy" : ""}`} style={brandStyles}>
      {view === "rentmax" && (
        <PrintableReport
          name={scenarioName}
          values={analysisValues}
          calc={calc}
          summary={aiSummaryData || aiSummary}
          warnings={analysisWarnings}
          sourceLines={reportSourceLines}
          generatedAt={analysisGeneratedAt || new Date().toISOString()}
        />
      )}
      {isActionBusy && <div className="busyGuard" />}
      <div className="wrap">
        <div className="appLayout">
          <div>
            <header className="topBar">
              <button className="brand" type="button" onClick={() => setPage("home")} aria-label="Go to home">
                <div className="brandMark">RM</div>
                <div className="brandText">
                  <div className="brandName">{activeBrand.name || "RentMax AI"}</div>
                  <div className="brandTag">{activeBrand.tag || "Simple rental analysis"}</div>
                </div>
              </button>
              <div className="topRight">
                <div className="navTabs" role="tablist" aria-label="Primary">
                <button className={`navBtn ${view === "home" ? "active" : ""}`} type="button" onClick={() => setPage("home")}>
                  Home
                </button>
                <div className="navMenuWrap">
                  <button
                    className={`navBtn ${["rentmax","reports","insights"].includes(view) ? "active" : ""}`}
                    type="button"
                    onClick={() => {
                      setRentmaxMenuOpen((v) => !v);
                    }}
                  >
                    RentMax AI
                  </button>
                  {rentmaxMenuOpen && (
                    <div className="navMenu">
                      <button className="navMenuItem" type="button" onClick={() => setPage("rentmax")}>
                        Start Analysis
                      </button>
                      <button className="navMenuItem" type="button" onClick={() => setPage("reports")}>
                        Reports
                      </button>
                      <button className="navMenuItem" type="button" onClick={() => setPage("insights")}>
                        Insights
                      </button>
                    </div>
                  )}
                </div>
                <button className={`navBtn ${view === "pricing" ? "active" : ""}`} type="button" onClick={() => setPage("pricing")}>
                  Pricing
                </button>
                <button className={`navBtn ${view === "contact" ? "active" : ""}`} type="button" onClick={() => setPage("contact")}>
                  Contact
                </button>
                </div>
              <div className="topActions">
                <button
                  className="avatarBtn"
                  type="button"
                  onClick={() => {
                    setAccountTab("user");
                    setPage("account");
                  }}
                  aria-label="Account"
                >
                  <svg className="avatarIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c1.8-3.5 5-5 8-5s6.2 1.5 8 5" strokeLinecap="round" />
                  </svg>
                </button>
                {(isPaid) && <span className="proPill">{planLabel}</span>}
              </div>
              </div>
            </header>
            <div className="breadcrumbs">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={`${crumb}-${idx}`}>
                  <span>{crumb}</span>
                  {idx < breadcrumbs.length - 1 && <span className="breadcrumbSep">/</span>}
                </React.Fragment>
              ))}
            </div>

        {!isOnline && (
          <div className="offlineBanner">
            <div>
              <div className="bannerTitle">You're offline.</div>
              <div className="bannerMeta">Edits are saved locally and will sync once you're back online.</div>
            </div>
            <div className="bannerActions">
              <span className="statusPill statusWarn">Offline</span>
            </div>
          </div>
        )}

        {isOnline && (shareContext || isReadOnly) && (
          <div className="shareBanner">
            <div>
              <div className="bannerTitle">
                {shareContext
                  ? `Shared report access: ${shareContext.role === "viewer" ? "Viewer (read-only)" : "Editor"}`
                  : "Access level: Viewer (read-only)"}
              </div>
              <div className="bannerMeta">
                {shareContext
                  ? `This link grants ${shareContext.role === "viewer" ? "view-only" : "editing"} access.`
                  : "Your role limits editing and exports."}
              </div>
              {readOnlyNotice && <div className="limitNote">{readOnlyNotice}</div>}
            </div>
            <div className="bannerActions">
              {isReadOnly && <span className="statusPill statusInactive">Read-only</span>}
              {shareContext && (
                <button className="btn btnSecondary" type="button" onClick={() => { setShareContext(null); setReadOnlyNotice(""); }}>
                  Exit shared view
                </button>
              )}
            </div>
          </div>
        )}

        {isOnline && !(shareContext || isReadOnly) && undoToast && (
          <div className="undoBanner">
            <div>
              <div className="bannerTitle">{undoToast.label}</div>
              <div className="bannerMeta">You can undo this action for a short time.</div>
            </div>
            <div className="bannerActions">
              <button className="btn btnSecondary" type="button" onClick={() => restoreScenarios(undoToast.ids)}>
                Undo
              </button>
              <button className="ghostBtn" type="button" onClick={() => setUndoToast(null)}>
                Dismiss
              </button>
            </div>
          </div>
        )}
        <div className="printWatermark">RentMax AI - {exportTemplateLabel} Template</div>

        {!user && showAuthModal && (
          <div
            className="authOverlay"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowAuthModal(false)}
          >
            <div className="authModal authModalAuth" onClick={(e) => e.stopPropagation()}>
              <div className="authModalHeader">
                <div className="authBrandMark" aria-hidden="true">RM</div>
                <div>
                  <p className="authModalTitle">{authMode === "signup" ? "Create your account" : "Sign in to RentMax"}</p>
                  <p className="authModalSubtitle">
                    {authMode === "signup"
                      ? "Create an account to save reports, export files, and keep your analysis organized."
                      : "Access your reports, analysis history, and account settings."}
                  </p>
                </div>
                <button
                  className="ghostBtn authCloseButton"
                  type="button"
                  aria-label="Close"
                  onClick={() => {
                    setShowAuthModal(false);
                    if (typeof window !== "undefined") {
                      safeSessionSet("rentmax_dismissed_login_prompt", "1");
                    }
                  }}
                >
                  X
                </button>
              </div>

              <div className="authFormStack">
                {GOOGLE_CLIENT_ID ? (
                  <div
                    className="googleIdentityButton"
                    ref={googleButtonRef}
                    aria-busy={authStatus === "loading"}
                  />
                ) : (
                  <button
                    className="btn btnSecondary authSocialButton"
                    type="button"
                    disabled={authStatus === "loading"}
                    onClick={() => setAuthError("Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID in Vercel and redeploy.")}
                  >
                    {authMode === "signup" ? "Sign up with Google" : "Continue with Google"}
                  </button>
                )}
              </div>

              <div className="authDivider" data-label="or">
                — or —
              </div>

              <div className="authFormStack">
                <input className="inputSm cloudInput" type="email" placeholder="Email" value={authEmail} onChange={(e)=>setAuthEmail(e.target.value)} />
                <input className="inputSm cloudInput" type="password" placeholder="Password" value={authPassword} onChange={(e)=>setAuthPassword(e.target.value)} />
              </div>
              <div className="authActions">
                {authMode === "signup" ? (
                  <button className="btn btnPrimary authPrimaryButton" type="button" disabled={authStatus==="loading"} onClick={signUpWithEmail} aria-busy={authStatus === "loading"}>
                    {authStatus === "loading" ? <span className="spinner" aria-hidden="true" /> : "Create account"}
                  </button>
                ) : (
                  <>
                    <button className="btn btnPrimary authPrimaryButton" type="button" disabled={authStatus==="loading"} onClick={signInWithEmail} aria-busy={authStatus === "loading"}>
                      {authStatus === "loading" ? <span className="spinner" aria-hidden="true" /> : "Sign in"}
                    </button>
                    <button className="btn btnSecondary authSecondaryButton" type="button" disabled={authStatus==="loading"} onClick={signInWithMagicLink} aria-busy={authStatus === "loading"}>
                      {authStatus === "loading" ? <span className="spinner" aria-hidden="true" /> : "Email sign-in link"}
                    </button>
                  </>
                )}
              </div>
              {authMode === "signin" && showResendVerification && (
                <div className="cloudRow" style={{ marginTop: 10 }}>
                  <button className="ghostBtn" type="button" onClick={() => resendVerificationEmail(authEmail)}>
                    Resend verification email
                  </button>
                </div>
              )}
              {authError && <div className="cloudError" style={{ marginTop: 14 }}>{authError}</div>}
              {authInfo && <div className="supportCode" style={{ marginTop: 14 }}>{authInfo}</div>}
              <div className="authFooter">
                <div className="legalMicrocopy">
                  By continuing, you agree to the{" "}
                  <RoutedLink
                    view="terms-and-conditions"
                    onNavigate={(next) => {
                      setShowAuthModal(false);
                      setPage(next);
                    }}
                  >
                    Terms and Conditions
                  </RoutedLink>{" "}
                  and{" "}
                  <RoutedLink
                    view="privacy-policy"
                    onNavigate={(next) => {
                      setShowAuthModal(false);
                      setPage(next);
                    }}
                  >
                    Privacy Policy
                  </RoutedLink>.
                </div>
                <div className="authSwitchText">
                {authMode === "signup" ? (
                  <>
                    Already have an account?{" "}
                    <button
                      className="authSwitchButton"
                      type="button"
                      onClick={() => {
                        setAuthMode("signin");
                        setAuthError("");
                      }}
                    >
                      Sign in
                    </button>
                  </>
                ) : (
                  <>
                    Need an account?{" "}
                    <button
                      className="authSwitchButton"
                      type="button"
                      onClick={() => {
                        setAuthMode("signup");
                        setAuthError("");
                      }}
                    >
                      Sign up
                    </button>
                  </>
                )}
                </div>
              </div>
            </div>
          </div>
        )}

        {historyModal && (
          <>
            <div className="sidePanelOverlay" onClick={() => setHistoryModal(null)} />
            <aside className="sidePanel" role="dialog" aria-modal="true">
              <div className="sidePanelHeader">
                <div>
                  <h3 className="sidePanelTitle">Version history</h3>
                  <p className="sidePanelSub">Restore a previous snapshot of this report.</p>
                </div>
                <button className="ghostBtn" type="button" onClick={() => setHistoryModal(null)}>Close</button>
              </div>
              <div className="sidePanelBody">
                {(() => {
                  const scenario = scenarios.find((s) => s.id === historyModal);
                  const history = Array.isArray(scenario?.history) ? scenario.history : [];
                  if (!scenario) {
                    return <div className="limitNote">Report not found.</div>;
                  }
                  return (
                    <div style={{ display: "grid", gap: 10 }}>
                      <div className="limitNote">Current: {scenario.name}</div>
                      {history.length === 0 ? (
                        <div className="limitNote">No history yet. Save changes to create versions.</div>
                      ) : (
                        history.map((h) => (
                          <div key={h.id} className="row" style={{ paddingTop: 0 }}>
                            <span className="label">{formatDate(h.savedAt, { dateStyle: "medium", timeStyle: "short" })}</span>
                            <span className="mono">{h.name || scenario.name}</span>
                            <button className="btn btnSecondary" type="button" onClick={() => restoreScenarioVersion(scenario.id, h.id)}>
                              Restore
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  );
                })()}
              </div>
            </aside>
          </>
        )}

        {shareModal && (
          <>
            <div className="sidePanelOverlay" onClick={() => setShareModal(null)} />
            <aside className="sidePanel" role="dialog" aria-modal="true">
              <div className="sidePanelHeader">
                <div>
                  <h3 className="sidePanelTitle">Share report</h3>
                  <p className="sidePanelSub">Generate a link with viewer or editor access.</p>
                </div>
                <button className="ghostBtn" type="button" onClick={() => setShareModal(null)}>Close</button>
              </div>
              <div className="sidePanelBody">
                <div className="cloudRow">
                  <label className="label">Access</label>
                  <select
                    className="selectSm"
                    value={shareModal.role}
                    onChange={(e) => setShareModal((prev) => ({ ...prev, role: e.target.value }))}
                  >
                    <option value="viewer">Viewer (read-only)</option>
                    <option value="editor">Editor (can edit)</option>
                  </select>
                </div>
                <div className="cloudRow" style={{ marginTop: 10 }}>
                  <button className="btn btnPrimary" type="button" onClick={generateShareLink}>Generate link</button>
                  {shareModal.link && (
                    <button className="btn btnSecondary" type="button" onClick={() => copyToClipboard(shareModal.link)}>Copy link</button>
                  )}
                </div>
                {shareModal.link && (
                  <div className="limitNote" style={{ marginTop: 8 }}>
                    {shareModal.link}
                  </div>
                )}
              </div>
            </aside>
          </>
        )}

        {mergeModal && (
          <div className="authOverlay" role="dialog" aria-modal="true" onClick={() => setMergeModal(null)}>
            <div className="authModal" onClick={(e) => e.stopPropagation()}>
              <h3 className="authModalTitle">Merge reports</h3>
              <p className="authModalSubtitle">Choose which report to keep. The other will move to Trash.</p>
              <div style={{ display: "grid", gap: 10 }}>
                {(mergeModal.ids || []).map((id) => {
                  const scenario = scenarios.find((s) => s.id === id);
                  return (
                    <label key={id} className="row" style={{ paddingTop: 0 }}>
                      <input
                        type="radio"
                        name="mergePrimary"
                        checked={mergeModal.primaryId === id}
                        onChange={() => setMergeModal((prev) => ({ ...prev, primaryId: id }))}
                      />
                      <span className="label">{scenario?.name || "Untitled"}</span>
                      <span className="limitNote">{scenario?.values?.address || "No address"}</span>
                    </label>
                  );
                })}
              </div>
              <div className="reportActions" style={{ marginTop: 14 }}>
                <button className="btn btnPrimary" type="button" onClick={applyMerge}>Merge reports</button>
                <button className="btn btnSecondary" type="button" onClick={() => setMergeModal(null)}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        {trashModal && (
          <>
            <div className="sidePanelOverlay" onClick={() => setTrashModal(false)} />
            <aside className="sidePanel" role="dialog" aria-modal="true">
              <div className="sidePanelHeader">
                <div>
                  <h3 className="sidePanelTitle">Trash</h3>
                  <p className="sidePanelSub">Restore or permanently remove reports.</p>
                </div>
                <button className="ghostBtn" type="button" onClick={() => setTrashModal(false)}>Close</button>
              </div>
              <div className="sidePanelBody">
                {deletedScenariosForOrg.length === 0 ? (
                  <div className="limitNote">Trash is empty.</div>
                ) : (
                  <div style={{ display: "grid", gap: 10 }}>
                    {deletedScenariosForOrg.map((s) => (
                      <div key={s.id} className="row" style={{ paddingTop: 0 }}>
                        <div>
                          <div className="label">{s.name || "Untitled"}</div>
                          <div className="limitNote">Deleted {formatDate(s.deletedAt, { dateStyle: "medium", timeStyle: "short" })}</div>
                        </div>
                        <button className="btn btnSecondary" type="button" onClick={() => restoreScenarios([s.id])}>Restore</button>
                        <button className="btn btnDanger" type="button" onClick={() => purgeScenarios([s.id])}>Delete forever</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </>
        )}


        {quickAddPanelOpen && (
          <>
            <div className="sidePanelOverlay" onClick={() => setQuickAddPanelOpen(false)} />
            <aside className="sidePanel" role="dialog" aria-modal="true">
              <div className="sidePanelHeader">
                <div>
                  <h3 className="sidePanelTitle">Quick add property</h3>
                  <p className="sidePanelSub">Capture a property and generate a report in seconds.</p>
                </div>
                <button className="ghostBtn" type="button" onClick={() => setQuickAddPanelOpen(false)}>Close</button>
              </div>
              <div className="sidePanelBody">
                <label className="label">Address</label>
                <input
                  className="inputSm"
                  type="text"
                  value={quickAddForm.address}
                  onChange={(e) => setQuickAddForm((prev) => ({ ...prev, address: e.target.value }))}
                  placeholder="123 Main St, City, ST"
                />
                <div className="cloudRow">
                  <input
                    className="inputSm cloudInput"
                    type="text"
                    inputMode="numeric"
                    value={quickAddForm.beds}
                    onChange={(e) => setQuickAddForm((prev) => ({ ...prev, beds: e.target.value }))}
                    placeholder="Beds"
                  />
                  <input
                    className="inputSm cloudInput"
                    type="text"
                    inputMode="numeric"
                    value={quickAddForm.baths}
                    onChange={(e) => setQuickAddForm((prev) => ({ ...prev, baths: e.target.value }))}
                    placeholder="Baths"
                  />
                </div>
                <div className="cloudRow">
                  <input
                    className="inputSm cloudInput"
                    type="text"
                    inputMode="numeric"
                    value={quickAddForm.sqft}
                    onChange={(e) => setQuickAddForm((prev) => ({ ...prev, sqft: e.target.value }))}
                    placeholder={areaLabel}
                  />
                  <input
                    className="inputSm cloudInput"
                    type="text"
                    inputMode="numeric"
                    value={quickAddForm.targetRent}
                    onChange={(e) => setQuickAddForm((prev) => ({ ...prev, targetRent: e.target.value }))}
                    placeholder="Target rent"
                  />
                </div>
              </div>
              <div className="sidePanelFooter">
                <button className="btn btnSecondary" type="button" onClick={() => setQuickAddPanelOpen(false)}>Cancel</button>
                <button className="btn btnPrimary" type="button" onClick={saveQuickAddProperty}>Save property</button>
              </div>
            </aside>
          </>
        )}

        {user && view !== "pricing" && isOnline && !(shareContext || isReadOnly) && !undoToast && !proStatusNote && showPremiumBanner && !hasPremier && (
          <div className="premiumBanner" style={{ marginBottom: 20 }}>
            <div>
              <div className="lockTag">RentMax AI {nextUpgradePlanLabel}</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>
                {isPro ? `Upgrade to ${premierPlanLabel} for unlimited exports and autofills.` : `Upgrade to ${proPlanLabel} for higher limits.`}
              </div>
            </div>
            <div className="premiumBannerActions">
              <button className="btn btnPrimary" type="button" onClick={() => setPage("pricing")}>View Pricing</button>
              <button
                className="ghostBtn"
                type="button"
                onClick={() => {
                  setShowPremiumBanner(false);
                  if (typeof window !== "undefined") {
                    safeSessionSet("rentmax_dismissed_premium_banner", "1");
                  }
                }}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {isOnline && !(shareContext || isReadOnly) && !undoToast && proStatusNote && (
          <div className="premiumBanner" style={{ marginBottom: 20 }}>
            <div>
              <div className="lockTag">RentMax AI Billing</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>
                {proStatusNote}
              </div>
            </div>
            <div className="premiumBannerActions">
              <button className="ghostBtn" type="button" onClick={() => setProStatusNote("")}>Dismiss</button>
            </div>
          </div>
        )}

        {showTourCard && (
          <div className="tourCard" role="status" aria-live="polite">
            <div className="tourTop">
              <div>
                <div className="tourMeta">{currentTour.label}</div>
                <div className="tourTitle">{currentTour.title}</div>
              </div>
              <div className="tourDots" aria-hidden="true">
                {tourSteps.map((step, index) => (
                  <span key={step.label} className={`tourDot ${index === tourStep ? "active" : ""}`} />
                ))}
              </div>
            </div>
            <div className="tourProgress" aria-hidden="true">
              <div className="tourProgressFill" style={{ width: `${((tourStep + 1) / tourSteps.length) * 100}%` }} />
            </div>
            <div className="tourBody">{currentTour.body}</div>
            <div className="reportActions">
              <button className="btn btnSecondary" type="button" onClick={skipTour}>Dismiss</button>
              <button className="btn btnPrimary" type="button" onClick={nextTourStep}>
                {tourStep === 0 ? "Start demo" : tourStep + 1 >= tourSteps.length ? "Finish" : "Next"}
              </button>
            </div>
          </div>
        )}

        {view === "home" ? (
          <Home
            onLaunchRentmax={() => setPage("rentmax")}
            onShowAuth={() => setShowAuthModal(true)}
            isSignedIn={Boolean(user)}
            showChecklist={showChecklist && !checklistDone}
            checklistItems={checklistItems}
            onDismissChecklist={() => setShowChecklist(false)}
            onNavigate={setPage}
          />
        ) : protectedViews.has(view) && !user ? (
          <section className="homeHero">
            <div className="homeHeroContent">
              <div className="homeEyebrow">Account required</div>
              <h2 className="homeTitle">Sign in to use RentMax AI.</h2>
              <p className="homeSubtitle">
                Create an account or sign in to access saved reports, insights, and exports.
              </p>
              <button
                className="btn btnPrimary marketingHeroButton"
                type="button"
                onClick={() => {
                  setAuthMode("signin");
                  setAuthError("");
                  setShowAuthModal(true);
                }}
              >
                Sign in / Create account
              </button>
            </div>
          </section>
        ) : view === "reports" ? (
          <ReportsPage
            reports={reportList}
            onLoadReport={(id) => {
              loadScenario(id);
              setRentmaxTab("analysis");
              setPage("rentmax");
            }}
            onDeleteReport={deleteReportById}
            globalSearch={globalSearch}
            onStartReport={() => setPage("rentmax")}
            loading={reportsLoading}
          />
        ) : view === "insights" ? (
          <InsightsPage
            onLaunchRentmax={() => setPage("rentmax")}
            onViewPricing={() => setPage("pricing")}
          />
        ) : view === "pricing" ? (
          <PricingPage
            onStartPro={startCheckout}
            isSignedIn={Boolean(user)}
            isPro={isPro}
            isPremier={isPremier}
            isEnterprise={isEnterprise}
            onContactSales={() => setPage("contact")}
            onNavigate={setPage}
            onRequireAuth={(tier) => {
              setShowAuthModal(true);
              setAuthError(getUpgradeAuthMessage(tier));
            }}
          />
        ) : view === "account" ? (
          <AccountPage
            user={user}
            isPro={isPro}
            isPremier={isPremier}
            isEnterprise={isEnterprise}
            accountTab={accountTab}
            onAccountTabChange={setAccountTab}
            billingInfo={billingInfo}
            billingStatus={billingStatus}
            billingError={billingError}
            usage={usage}
            onRefreshBilling={loadBillingInfo}
            onOpenPortal={openBillingPortal}
            portalStatus={portalStatus}
            portalError={portalError}
            onContactSupport={() => setPage("contact")}
            onNavigate={setPage}
            emailVerified={emailVerified}
            onResendVerification={() => resendVerificationEmail(user?.email)}
            locale={locale}
            currency={currency}
            unitSystem={unitSystem}
            onLocaleChange={setLocale}
            onCurrencyChange={setCurrency}
            onUnitSystemChange={setUnitSystem}
            theme={theme}
            onThemeChange={setTheme}
            onShowAuth={() => {
              setAuthError("");
              setShowAuthModal(true);
            }}
            orgs={orgs}
            activeOrgId={activeOrgId}
            onChangeOrg={setActiveOrgId}
            onAddOrg={addOrg}
            passwordNew={passwordNew}
            passwordConfirm={passwordConfirm}
            onPasswordChange={setPasswordNew}
            onPasswordConfirmChange={setPasswordConfirm}
            onUpdatePassword={updatePassword}
            passwordStatus={passwordStatus}
            passwordError={passwordError}
            profileFirstName={profileFirstName}
            profileLastName={profileLastName}
            profileIsDirty={
              profileFirstName.trim() !== profileSavedName.first.trim() ||
              profileLastName.trim() !== profileSavedName.last.trim()
            }
            onProfileFirstNameChange={setProfileFirstName}
            onProfileLastNameChange={setProfileLastName}
            onSaveProfile={updateProfile}
            profileStatus={profileStatus}
            profileError={profileError}
            twoFactorEnabled={twoFactorEnabled}
            mfaStatus={mfaStatus}
            mfaError={mfaError}
            mfaQrCode={mfaQrCode}
            mfaCode={mfaCode}
            onMfaCodeChange={setMfaCode}
            onEnableMfa={enableMfa}
            onVerifyMfa={verifyMfa}
            onDisableMfa={disableMfa}
            activeSessions={activeSessions}
            onRevokeSession={revokeSession}
            onSignOutOthers={signOutOtherSessions}
            onSignOut={signOut}
          />
        ) : LEGAL_VIEW_IDS.includes(view) ? (
          <LegalPage
            page={view}
            onNavigate={setPage}
          />
        ) : view === "changelog" ? (
          <ChangelogPage />
        ) : view === "contact" ? (
          <ContactPage onNavigate={setPage} />
        ) : (
          <div className={`rentmaxShell ${autofillStatus === "loading" ? "loading" : ""}`}>
          <div className="rentmaxContent">
          <section className="homeHero" style={{ marginBottom: 24 }}>
            <div className="homeHeroContent">
              <div className="homeEyebrow">RentMax AI analysis</div>
              <h2 className="homeTitle">Check the rental in a guided flow.</h2>
              <p className="homeSubtitle">
                Autofill what you can, underwrite the basics, choose financing, then generate the summary and report.
              </p>
            </div>
            <div className="homeStats">
              <div className="homeStat">
                <div className="homeStatLabel">Rent</div>
                <div className="homeStatValue">Monthly income</div>
              </div>
              <div className="homeStat">
                <div className="homeStatLabel">Cash flow</div>
                <div className="homeStatValue">Expenses + mortgage</div>
              </div>
              <div className="homeStat">
                <div className="homeStatLabel">Report</div>
                <div className="homeStatValue">Print-ready PDF</div>
              </div>
            </div>
          </section>
          {!user && (
            <div className="summaryWarning" style={{ marginBottom: 16 }}>
              {guestAnalysisUsed
                ? "Your free guest analysis is used. Create an account or sign in to generate more reports, save, or export."
                : "You can generate one analysis without an account. Create an account to save reports, export files, or run more analyses."}
            </div>
          )}
          <div className="rentmaxTabs">
            {[
              ["autofill", "Autofill"],
              ["underwrite", "Underwrite"],
              ["financing", "Financing"],
              ["ai-summary", "AI Summary"],
              ["analysis", "Analysis"],
              ["visuals", "Visuals"],
            ].map(([id, label]) => (
              <button
                key={id}
                className={`rentmaxTab ${rentmaxTab === id ? "rentmaxTabActive" : ""}`}
                type="button"
                data-testid={`rentmax-tab-${id}`}
                onClick={() => setRentmaxTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
          {rentmaxTab === "ai-summary" && (
            <div className="summaryCenterWrap">
              <div className="summaryBox summaryBoxWide">
                <div className="summaryHeader">
                  <span className="pillTag">AI Summary</span>
                  <div className="summaryTitle">Property Summary</div>
                </div>
                {autofillMeta?.matchedAddress && (
                  <div className="summaryMeta">Matched: {autofillMeta.matchedAddress}</div>
                )}
                {!analysisReady ? (
                  <EmptyState
                    title="Generate the analysis when the draft is ready."
                    text="The final report will use the reviewed values, not every keystroke while you edit."
                    actions={[{ label: "Go to financing", primary: true, onClick: () => setRentmaxTab("financing") }]}
                  />
                ) : lookupStatus === "searching" ? (
                  <LoadingProgressCard activeStep={lookupStep} />
                ) : (
                  <StructuredAISummary
                    summary={aiSummaryData || aiSummary}
                    metrics={structuredSummaryMetrics}
                    calc={calc}
                    warning={incompleteDataWarning}
                    emptyActions={[
                      { label: "Start Analysis", primary: true, onClick: () => setRentmaxTab("autofill") },
                      { label: "Enter property details manually", onClick: () => {
                        setLookupStatus("manual");
                        setRentmaxTab("autofill");
                      } },
                    ]}
                  />
                )}
                {aiSummaryError && <div className="summaryError">{aiSummaryError}</div>}
              </div>
            </div>
          )}
          <div className="grid" style={{ gridTemplateColumns: "1fr" }}>
          {rentmaxTab === "autofill" && (
          <section className="card">
  <div className="sectionEyebrow">Autofill</div>
  <h3 className="sectionTitle">Start with the address</h3>
  <div className="sectionSub">Autofill the property when possible, or continue with manual details.</div>
  <div className="workflowSteps" aria-label="Analysis workflow">
    <span className="workflowStep active">1. Autofill</span>
    <span className={`workflowStep ${form.targetRent && toNum(form.targetRent) > 0 ? "complete" : ""}`}>2. Underwrite</span>
    <span className={`workflowStep ${draftCalc.monthlyDebtService > 0 ? "complete" : ""}`}>3. Financing</span>
    <span className={`workflowStep ${analysisReady && !analysisIsStale ? "complete" : ""}`}>4. Summary</span>
  </div>
  <div className="sectionRule" />
  <div className="addressFieldHeader">
    <div>
      <div className="addressTitleRow">
        <label className="addressLabel" htmlFor="property-address-input">Property Address</label>
        <span className="addressBadge">AI Autofill</span>
      </div>
      <div className="addressHint">Autofill the draft, then edit any numbers before analysis.</div>
    </div>
    <span className="label">Optional</span>
  </div>
  <div className="autoRow">
    <div className="autoWrap">
      <input
        id="property-address-input"
        className="inputSm"
        data-testid="property-address-input"
        type="text"
        placeholder="Type an address (e.g., 123 Main Street, San Francisco, CA 94127)"
        value={form.address}
        onChange={(e) => {
          clearStickyFocus();
          setFieldExternal("address", e.target.value);
          setSelectedAddress(null);
          setLookupStatus("idle");
          setLookupError("");
          setAutofillError("");
          setFormErrors((errs) => ({ ...errs, address: "" }));
          setShowSuggestions(true);
        }}
        onFocus={() => {
          clearStickyFocus();
          setShowSuggestions(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            runAutofill();
          }
        }}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 120)}
        disabled={isReadOnly}
      />
      {showSuggestions && addressSuggestions.length > 0 && (
        <div className="autoList">
          {addressSuggestions.map((item) => (
            <button
              key={item.id || item.label}
              type="button"
              className="autoItem"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                const selected = makeSelectedAddress(item, item.raw);
                setSelectedAddress(selected);
                setFieldExternal("address", item.label);
                setShowSuggestions(false);
                runAutofill(item.label, selected);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
    <button
      className="btn btnPrimary"
      data-testid="autofill-action-button"
      type="button"
      onClick={() => runAutofill()}
      disabled={autofillStatus === "loading" || isReadOnly}
      aria-busy={autofillStatus === "loading"}
    >
      {autofillStatus === "loading" ? <span className="spinner" aria-hidden="true" /> : "Autofill"}
    </button>
  </div>
  <div className="autoHint">Autofill fills the draft fields. You can edit every number before generating the final analysis.</div>
  {autofillLimit !== Infinity && (
    <div className="limitNote">
      {planLabel} plan: {autofillLeft} autofills left this month.
    </div>
  )}
  {formErrors.address && <div className="errorInline">{formErrors.address}</div>}
  {autofillError && (
    <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 6 }}>
      <div className="errorInline" style={{ margin: 0 }}>{autofillError}</div>
      <button className="ghostBtn" type="button" onClick={() => runAutofill()} disabled={autofillStatus === "loading" || isReadOnly}>
        Retry autofill
      </button>
      <button className="ghostBtn" type="button" onClick={() => setPage("contact")}>
        Contact support
      </button>
    </div>
  )}
  {lookupStatus === "searching" && <LoadingProgressCard activeStep={lookupStep} />}
  {["not_found", "manual", "error"].includes(lookupStatus) && lookupStatus !== "searching" && (
    <PropertyLookupFallback
      value={manualPropertyData}
      onChange={setManualPropertyData}
      onContinue={continueWithManualEntry}
      onRetry={() => {
        setLookupStatus("idle");
        setLookupError("");
        setAutofillError("");
      }}
      isLoading={autofillStatus === "loading"}
      readOnly={isReadOnly}
      error={lookupError}
    />
  )}
  {analysisNotice && <div className="summaryWarning" style={{ marginTop: 10 }}>{analysisNotice}</div>}
  <RentEvidencePanel evidence={autofillMeta?.rentEvidence} />
  {analysisIsStale && <div className="summaryWarning" style={{ marginTop: 10 }}>You changed the draft after the last analysis. Click Generate Analysis to refresh the results.</div>}
  <div className="reportActions">
    <button className="btn btnPrimary" type="button" onClick={() => setRentmaxTab("underwrite")}>
      Continue to Underwrite
    </button>
  </div>

          </section>
          )}

          {rentmaxTab === "underwrite" && (
          <section className="card">
            <div className="sectionEyebrow">Underwrite</div>
            <h3 className="sectionTitle">Property, rent, and expenses</h3>
            <div className="sectionSub">Edit the property facts and operating assumptions. The live preview updates immediately.</div>
            {analysisIsStale && <div className="summaryWarning" style={{ marginTop: 10 }}>You changed the draft after the last analysis. Generate again from Financing when ready.</div>}
            <div className="sectionRule" />
            <div className="underwritingSplit">
              <div className="underwritingMain">
                <Inputs
                  values={form}
                  setField={setField}
                  activeField={activeField}
                  selection={selection}
                  onFocusField={setActiveField}
                  errors={{ ...inlineErrors, ...formErrors }}
                  readOnly={isReadOnly}
                  areaLabel={areaLabel}
                />
                <div className="reportActions">
                  <button className="btn btnSecondary" type="button" onClick={() => setRentmaxTab("autofill")}>Back to Autofill</button>
                  <button className="btn btnPrimary" type="button" onClick={() => setRentmaxTab("financing")}>Continue to Financing</button>
                </div>
              </div>
              <DraftPreviewPanel values={form} calc={draftCalc} areaLabelShort={areaLabelShort} />
            </div>
          </section>
          )}

          {rentmaxTab === "financing" && (
          <section className="card">
            <div className="sectionEyebrow">Financing</div>
            <h3 className="sectionTitle">Choose how mortgage is entered</h3>
            <div className="sectionSub">Use the calculator for a quick loan estimate, or switch to manual if you already know the payment.</div>
            <div className="segmentedControl" role="group" aria-label="Mortgage entry mode">
              <button className={`segmentBtn ${String(form.useLoan || "1") === "1" ? "active" : ""}`} type="button" onClick={() => setMortgageMode("1")} disabled={isReadOnly}>
                Calculate mortgage
              </button>
              <button className={`segmentBtn ${String(form.useLoan || "1") === "0" ? "active" : ""}`} type="button" onClick={() => setMortgageMode("0")} disabled={isReadOnly}>
                Manual mortgage
              </button>
            </div>
            <div className="sectionRule" />
            <div className="underwritingSplit">
              <div className="underwritingMain">
                <div className="financeGrid">
                  <label className="fieldStack">
                    <span className="label">Purchase price</span>
                    <input
                      className="inputSm mono"
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      value={form.purchasePrice}
                      onFocus={unmaskOnFocus("purchasePrice")}
                      onBlur={maskOnBlur("purchasePrice")}
                      onChange={(e) => setFieldExternal("purchasePrice", e.target.value)}
                      disabled={isReadOnly}
                    />
                    {formErrors.purchasePrice && <div className="errorInline">{formErrors.purchasePrice}</div>}
                  </label>
                  {String(form.useLoan || "1") === "1" ? (
                    <>
                      <label className="fieldStack">
                        <span className="label">Down payment %</span>
                        <input className="inputSm mono" type="text" inputMode="numeric" value={form.downPct} onChange={(e) => setFieldExternal("downPct", e.target.value)} disabled={isReadOnly} />
                        {formErrors.downPct && <div className="errorInline">{formErrors.downPct}</div>}
                      </label>
                      <label className="fieldStack">
                        <span className="label">Interest rate %</span>
                        <input className="inputSm mono" type="text" inputMode="decimal" value={form.ratePct} onChange={(e) => setFieldExternal("ratePct", e.target.value)} disabled={isReadOnly} />
                        {formErrors.ratePct && <div className="errorInline">{formErrors.ratePct}</div>}
                      </label>
                      <label className="fieldStack">
                        <span className="label">Loan term (years)</span>
                        <input className="inputSm mono" type="text" inputMode="numeric" value={form.termYears} onChange={(e) => setFieldExternal("termYears", e.target.value)} placeholder="30" disabled={isReadOnly} />
                        {formErrors.termYears && <div className="errorInline">{formErrors.termYears}</div>}
                      </label>
                    </>
                  ) : (
                    <label className="fieldStack">
                      <span className="label">Manual mortgage payment</span>
                      <input className="inputSm mono" type="text" inputMode="numeric" value={form.mortgagePI} onFocus={unmaskOnFocus("mortgagePI")} onBlur={maskOnBlur("mortgagePI")} onChange={(e) => setFieldExternal("mortgagePI", e.target.value)} disabled={isReadOnly} />
                      {formErrors.mortgagePI && <div className="errorInline">{formErrors.mortgagePI}</div>}
                    </label>
                  )}
                  <label className="fieldStack">
                    <span className="label">Closing costs %</span>
                    <input className="inputSm mono" type="text" inputMode="decimal" value={form.closingCostPct} onChange={(e) => setFieldExternal("closingCostPct", e.target.value)} disabled={isReadOnly} />
                    {formErrors.closingCostPct && <div className="errorInline">{formErrors.closingCostPct}</div>}
                  </label>
                  <label className="fieldStack">
                    <span className="label">Other monthly costs</span>
                    <input className="inputSm mono" type="text" inputMode="numeric" value={form.otherMonthlyCosts} onFocus={unmaskOnFocus("otherMonthlyCosts")} onBlur={maskOnBlur("otherMonthlyCosts")} onChange={(e) => setFieldExternal("otherMonthlyCosts", e.target.value)} placeholder="0" disabled={isReadOnly} />
                    {formErrors.otherMonthlyCosts && <div className="errorInline">{formErrors.otherMonthlyCosts}</div>}
                  </label>
                </div>
                <div className="financeSummaryGrid" aria-label="Financing summary">
                  <div className="financeSummaryItem">
                    <span className="label">Loan amount</span>
                    <strong>{fmtUSD(draftCalc.loanAmount)}</strong>
                  </div>
                  <div className="financeSummaryItem">
                    <span className="label">Principal and interest</span>
                    <strong>{fmtUSD(draftCalc.monthlyPI)}</strong>
                  </div>
                  <div className="financeSummaryItem">
                    <span className="label">Total debt payment</span>
                    <strong>{fmtUSD(draftCalc.monthlyDebtService)}</strong>
                  </div>
                </div>
                {analysisWarnings.length > 0 && (
                  <div className="warningList">
                    {analysisWarnings.map((warning) => <div key={warning} className="limitNote">{warning}</div>)}
                  </div>
                )}
                <div className="analysisActionBar">
                  <div>
                    <div className="label">Ready to run?</div>
                    <div className="limitNote">Generate Analysis creates the AI summary, report metrics, charts, and exports from this draft.</div>
                  </div>
                  <button
                    className="btn btnPrimary"
                    data-testid="generate-analysis-button"
                    type="button"
                    onClick={generateAnalysis}
                    disabled={isReadOnly}
                  >
                    Generate Analysis
                  </button>
                </div>
              </div>
              <DraftPreviewPanel values={form} calc={draftCalc} areaLabelShort={areaLabelShort} />
            </div>
          </section>
          )}

          {/* RIGHT: Actions + Finance + Results + Slider + Portfolio */}
          {rentmaxTab === "analysis" && !analysisReady && (
          <section className="card">
            <EmptyState
              title="No generated analysis yet."
              text="Review the fields, then click Generate Analysis to create the final cash-flow report."
              actions={[{ label: "Go to financing", primary: true, onClick: () => setRentmaxTab("financing") }]}
            />
          </section>
          )}
          {rentmaxTab === "analysis" && analysisReady && (
          <section className="card">
            <div className="snapshotHeader">
              <div>
                <div className="sectionEyebrow">Final analysis</div>
                <div className="snapshotTitle">Rental performance</div>
                <div className="sectionSub">The generated report uses the reviewed inputs, not live edits.</div>
              </div>
              <div>
                <div className="snapshotLabel">Save + export</div>
              </div>
            </div>
            <div className="barSticky">
              <div className="bar snapshotActions snapshotActionsCompact">
                <div className="toolbarGroup">
                  <input
                    className="inputSm inputCompact"
                    data-testid="report-name-input"
                    type="text"
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    placeholder="Report name"
                    disabled={isReadOnly}
                  />
                  <button className="btn btnPrimary btnCompact" data-testid="save-report-button" type="button" onClick={updateCurrentScenario} disabled={isReadOnly}>
                    {selectedId ? "Save report" : "Save"}
                  </button>
                  <div className="menuWrap">
                    <button
                      className="btn btnSecondary btnCompact"
                      type="button"
                      onClick={() => {
                        setReportActionsMenuOpen((o) => !o);
                        setExportMenuOpen(false);
                        setImportMenuOpen(false);
                      }}
                    >
                      Report actions
                    </button>
                    {reportActionsMenuOpen && (
                      <div className="menuList">
                        {selectedId && (
                          <button className="btn" type="button" onClick={saveScenario} disabled={isReadOnly}>Save copy</button>
                        )}
                        <button className="btn" type="button" onClick={revertToLastSaved} disabled={!isDirty || isReadOnly}>Revert</button>
                        <button className="btn" type="button" onClick={renameScenario} disabled={!selectedId || isReadOnly}>Rename Report</button>
                        <button className="btn" type="button" onClick={() => selectedId && duplicateScenario(selectedId)} disabled={!selectedId || isReadOnly}>Duplicate Report</button>
                        <button className="btn btnDanger" type="button" onClick={deleteScenario} disabled={!selectedId || isReadOnly}>Delete Report</button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="toolbarGroup">
                  <select className="selectSm selectCompact reportSelect" ref={selectRef} value={selectedId} onChange={(e)=>setSelectedId(e.target.value)}>
                    <option value="">Load report...</option>
                    {scenariosForOrg.map((s)=>(
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <button className="btn btnSecondary btnCompact" type="button" onClick={() => selectedId && loadScenario(selectedId)} disabled={!selectedId}>Load</button>
                </div>

                <div className="toolbarGroup">
                  <div className="menuWrap">
                    <button
                      className="btn btnSecondary btnCompact"
                      type="button"
                      onClick={() => {
                        setExportMenuOpen((o) => !o);
                        setImportMenuOpen(false);
                        setReportActionsMenuOpen(false);
                      }}
                      disabled={!canExport}
                    >
                      Export
                    </button>
                    {exportMenuOpen && (
                      <div className="menuList">
                        {!canExport && (
                          <div className="limitNote">Viewer role cannot export reports.</div>
                        )}
                        <button className="btn" type="button" onClick={downloadCSV} disabled={!canExport}>
                          Export Report CSV
                        </button>
                        <button className="btn" type="button" onClick={printPDF} disabled={!canExport}>
                          Print/PDF
                        </button>
                        {exportLimit !== Infinity && (
                          <div className="limitNote">
                            {planLabel} plan exports left this month: {exportsLeft}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                </div>
              </div>

              {/* Bulk CSV mapping/preview */}
              {csvMap && (
                <div style={{ marginTop: 10, borderTop: "1px solid #1f2a44", paddingTop: 10 }}>
                  <div className="row" style={{ paddingTop: 0 }}>
                    <span className="label">CSV Column Mapping</span>
                    <span className="muted">Choose which CSV columns map to fields</span>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:10 }}>
                    {["address","beds","baths","sqft","targetRent","vacancyRatePct","mgmtFeePct","insurance","hoa","maintenance","mortgagePI","propertyTaxAnnual","purchasePrice","downPct","ratePct","termYears","closingCostPct","otherMonthlyCosts"].map((key)=>(
                      <div key={key} className="row" style={{ paddingTop:0 }}>
                        <span className="label" style={{ textTransform:"none" }}>{key}</span>
                        <select className="selectSm" value={csvMap.map[key]||""}
                          onChange={(e)=>setCsvMap((m)=>({...m, map:{ ...m.map, [key]: e.target.value }}))}>
                          <option value="">-</option>
                          {csvMap.headers.map((h)=> <option key={h} value={h}>{h}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                  {csvValidation && (
                    <div style={{ marginTop: 10 }}>
                      <div className="limitNote">Rows detected: {csvValidation.total}</div>
                      <div className="limitNote">Valid rows: {csvValidation.validRowsCount}</div>
                      {csvValidation.missingMap.length > 0 && (
                        <div className="errorInline">Map required columns: {csvValidation.missingMap.join(", ")}</div>
                      )}
                      {csvValidation.missingRowsCount > 0 && (
                        <div className="limitNote">{csvValidation.missingRowsCount} rows are missing required fields.</div>
                      )}
                    </div>
                  )}
                  <div className="toggleRow" style={{ marginTop: 10 }}>
                    <span className="label">Skip invalid rows</span>
                    <input type="checkbox" checked={csvSkipInvalid} onChange={(e) => setCsvSkipInvalid(e.target.checked)} />
                  </div>
                  <div className="bar" style={{ justifyContent:"flex-start", marginTop:10 }}>
                    <button className="btn" type="button" onClick={commitCsvImport} disabled={csvValidation?.missingMap?.length > 0 || isReadOnly}>Import Rows</button>
                    <button className="btn" type="button" onClick={()=>setCsvMap(null)}>Cancel</button>
                  </div>
                </div>
              )}
            </div>

            <div className="metricGrid landlordMetricGrid">
              <div className="metricCard">
                <div className="label">Monthly rent</div>
                <div className="metricValue">{fmtUSD(calc.rentMid)}</div>
                <div className="metricHint">Reviewed target rent</div>
              </div>
              <div className="metricCard">
                <div className="label">Operating expenses</div>
                <div className="metricValue">{fmtUSD(calc.monthlyOperatingExpenses)}</div>
                <div className="metricHint">Before vacancy and management</div>
              </div>
              <div className="metricCard">
                <div className="label">Vacancy + management</div>
                <div className="metricValue">{fmtUSD(calc.vacancy + calc.mgmtFee)}</div>
                <div className="metricHint">{fmtPct(calc.vacPct)} vacancy + {fmtPct(calc.mgmtPct)} management</div>
              </div>
              <div className="metricCard">
                <div className="label">Mortgage payment</div>
                <div className="metricValue">{fmtUSD(calc.monthlyDebtService)}</div>
                <div className="metricHint">Principal + interest</div>
              </div>
              <div className="metricCard">
                <div className="label">Net monthly cash flow</div>
                <div className={`metricValue ${calc.monthlyCashFlow >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.monthlyCashFlow)}</div>
                <div className="metricHint">After vacancy, management, OpEx, and debt</div>
              </div>
              <div className="cashFlowBridge" aria-label="Monthly cash flow breakdown">
                <div className="cashFlowStep">
                  <span className="label">Monthly rent</span>
                  <span className="cashFlowAmount">{fmtUSD(calc.rentMid)}</span>
                </div>
                <div className="cashFlowStep">
                  <span className="label">Vacancy</span>
                  <span className="cashFlowAmount neg">-{fmtUSD(calc.vacancy)}</span>
                </div>
                <div className="cashFlowStep">
                  <span className="label">Management</span>
                  <span className="cashFlowAmount neg">-{fmtUSD(calc.mgmtFee)}</span>
                </div>
                <div className="cashFlowStep">
                  <span className="label">OpEx + mortgage</span>
                  <span className="cashFlowAmount neg">-{fmtUSD(calc.monthlyOperatingExpenses + calc.monthlyDebtService)}</span>
                </div>
                <div className="cashFlowStep cashFlowStepFinal">
                  <span className="label">Cash flow</span>
                  <span className={`cashFlowAmount ${calc.monthlyCashFlow >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.monthlyCashFlow)}</span>
                </div>
              </div>
              <div className="metricCard">
                <div className="label">Annual cash flow</div>
                <div className={`metricValue ${calc.annualProfit >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.annualProfit)}</div>
                <div className="metricHint">Net monthly cash flow x 12</div>
              </div>
              <div className="metricCard">
                <div className="label" title="Cap rate: yearly operating income before mortgage divided by purchase price.">Cap rate</div>
                <div className="metricValue">{calc.capRate == null ? "-" : fmtPct(Math.round(calc.capRate * 100) / 100)}</div>
                <div className="metricHint">Yearly operating return before mortgage</div>
              </div>
              {calc.cashOnCash !== null && (
                <div className="metricCard">
                  <div className="label" title="Cash-on-cash return: yearly cash flow compared to cash invested.">Cash-on-cash</div>
                  <div className="metricValue">{fmtPct(Math.round(calc.cashOnCash * 100) / 100)}</div>
                  <div className="metricHint">Yearly cash flow vs. cash invested</div>
                </div>
              )}
              <div className="metricCard">
                <div className="label">Break-even rent</div>
                <div className="metricValue">{calc.breakEvenRent == null ? "-" : fmtUSD(calc.breakEvenRent)}</div>
                <div className="metricHint">Rent needed to cover costs</div>
              </div>
            </div>

            <div className="sectionRule" />
            <div className="sectionEyebrow">Breakdown</div>
            <div className="breakdownGrid">
            <h4 className="breakdownSectionTitle breakdownWide">Property and purchase</h4>
            <div className="row breakdownWide">
              <span className="label">Address</span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {analysisValues.address || "-"}
              </span>
            </div>
            <div className="row breakdownWide"><span className="label">Beds / Baths / {areaLabelShort}</span><span>{`${analysisValues.beds || 0} / ${analysisValues.baths || 0} / ${analysisValues.sqft || 0}`}</span></div>
            <div className="row">
              <span className="label">Monthly rent</span>
              <span>{fmtUSD(toNum(analysisValues.targetRent))}</span>
            </div>
            <div className="row">
              <span className="label">Purchase price</span>
              <span>{analysisValues.purchasePrice ? fmtUSD(toNum(analysisValues.purchasePrice)) : "—"}</span>
            </div>
            <div className="hr" />
            <h4 className="breakdownSectionTitle breakdownWide">Rental income</h4>
            <div className="row">
              <span className="label">Reviewed monthly rent</span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {fmtUSD(calc.rentMid)}
              </span>
            </div>
            <div className="row"><span className="label">Break-even Rent</span><span>{calc.breakEvenRent == null ? "-" : fmtUSD(calc.breakEvenRent)}</span></div>
            <div className="hr" />
            <h4 className="breakdownSectionTitle breakdownWide">Financing, expenses, and cash flow</h4>
            <details className="breakdownWide">
              <summary className="label">Monthly cash flow breakdown</summary>
              <div className="row"><span className="label">Vacancy (monthly)</span><span>-{fmtUSD(calc.vacancy)}</span></div>
              <div className="row"><span className="label">Mgmt Fee (monthly)</span><span>-{fmtUSD(calc.mgmtFee)}</span></div>
              <div className="row"><span className="label">Effective Rent</span><span>{fmtUSD(calc.effectiveRentMid)}</span></div>
              <div className="row"><span className="label">Property Tax (monthly)</span><span>-{fmtUSD(calc.taxMonthly)}</span></div>
              <div className="row"><span className="label">Insurance / month, other expenses, repairs, other</span><span>-{fmtUSD(calc.otherFixed)}</span></div>
              <div className="row"><span className="label">Principal + interest</span><span>-{fmtUSD(calc.monthlyPI)}</span></div>
            </details>
            <div className="hr" />
            <div className="row">
              <span className="label">Monthly Cash Flow</span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }} className={`mono ${calc.monthlyCashFlow >= 0 ? "pos" : "neg"}`}>
                {fmtUSD(calc.monthlyCashFlow)}
              </span>
            </div>
            <div className="row">
              <span className="label">Annual cash flow</span>
              <span className={`mono ${calc.annualProfit >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.annualProfit)}</span>
            </div>
            <div className="hr" />
            <h4 className="breakdownSectionTitle breakdownWide">Return metrics</h4>
            <div className="row">
              <span className="label" title="Net operating income: rent minus operating expenses before mortgage payments.">Net operating income</span>
              <span className="mono">{fmtUSD(calc.noi)}</span>
            </div>
            <div className="row">
              <span className="label" title="Cap rate: yearly operating income before mortgage divided by purchase price.">Cap rate</span>
              <span className="mono">{calc.capRate==null?"-":fmtPct(Math.round(calc.capRate*100)/100)}</span>
            </div>
            <div className="row">
              <span className="label" title="Cash-on-cash return: yearly cash flow compared to cash invested.">Cash-on-cash</span>
              <span className="mono">{calc.cashOnCash==null?"-":fmtPct(Math.round(calc.cashOnCash*100)/100)}</span>
            </div>
            </div>

          </section>
          )}
        </div>
        {rentmaxTab === "visuals" && !analysisReady && (
          <section className="card" style={{ marginTop: 14 }}>
            <EmptyState
              title="Generate an analysis to see visuals."
              text="Charts use the final analysis snapshot so they do not change while you are typing."
              actions={[{ label: "Go to financing", primary: true, onClick: () => setRentmaxTab("financing") }]}
            />
          </section>
        )}
        {rentmaxTab === "visuals" && analysisReady && (
          <section className="card" style={{ marginTop: 14 }}>
            <div className="sectionEyebrow">Visuals</div>
            <h3 className="sectionTitle">Simple property visuals</h3>
            <div className="sectionSub">A few practical charts for income, expenses, cash flow, and equity.</div>

            <div className="analysisCards">
              <div className="analysisCard">
                <div className="label">Effective rent</div>
                <div className="analysisValue">{fmtUSD(calc.effectiveRentMid)}</div>
                <div className="analysisHint">After vacancy + management</div>
              </div>
              <div className="analysisCard">
                <div className="label">NOI (annual)</div>
                <div className="analysisValue">{fmtUSD(calc.noi)}</div>
                <div className="analysisHint">Operating income</div>
              </div>
              <div className="analysisCard">
                <div className="label">Break-even rent</div>
                <div className="analysisValue">{calc.breakEvenRent == null ? "-" : fmtUSD(calc.breakEvenRent)}</div>
                <div className="analysisHint">Monthly threshold</div>
              </div>
              {calc.cashOnCash !== null && (
                <div className="analysisCard">
                  <div className="label" title="Cash-on-cash return: yearly cash flow compared to cash invested.">Cash-on-cash</div>
                  <div className="analysisValue">{fmtPct(calc.cashOnCash)}</div>
                  <div className="analysisHint">Yearly cash flow vs. cash invested</div>
                </div>
              )}
            </div>

            <div className="chartGrid" style={{ marginTop: 16 }}>
              <div className="chartCard">
                <div className="chartTitle">Monthly income vs costs</div>
                <RentmaxChart
                  type="income-costs"
                  data={incomeExpenseChartData}
                  chartGrid={chartGrid}
                  chartText={chartText}
                  chartBarA={chartBarA}
                  chartBarB={chartBarB}
                  isDark={isDark}
                />
              </div>
              <div className="chartCard">
                <div className="chartTitle">Cash flow over time</div>
                <RentmaxChart
                  type="cash-flow-projection"
                  data={projectionChartData}
                  chartGrid={chartGrid}
                  chartText={chartText}
                  chartBarA={chartBarA}
                  chartBarB={chartBarB}
                  isDark={isDark}
                />
              </div>
              {calc.purchasePrice > 0 && (
                <div className="chartCard">
                  <div className="chartTitle">Equity and loan balance</div>
                  <RentmaxChart
                    type="equity-loan-balance"
                    data={projectionChartData}
                    chartGrid={chartGrid}
                    chartText={chartText}
                    chartBarA={chartBarA}
                    chartBarB={chartBarB}
                    isDark={isDark}
                  />
                </div>
              )}
            </div>

            <div className="analysisSplit">
              <div className="analysisPanel">
                <div className="analysisPanelHeader">
                  <span className="label">Expense mix</span>
                  <span className="mono">{expenseMix.total > 0 ? fmtUSD(expenseMix.total) : "—"}</span>
                </div>
                {expenseMix.total > 0 ? (
                  <>
                    <div className="mixBar">
                      {expenseMix.items.map((item) => (
                        <div
                          key={item.label}
                          className="mixSegment"
                          style={{ width: `${item.pct}%`, background: item.color }}
                          title={`${item.label}: ${fmtUSD(item.value)}`}
                        />
                      ))}
                    </div>
                    <div className="mixLegend">
                      {expenseMix.items.map((item) => (
                        <div key={item.label} className="mixLegendItem">
                          <span className="mixDot" style={{ background: item.color }} />
                          <span className="label">{item.label}</span>
                          <span className="mono">{fmtUSD(item.value)}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="limitNote">Add expenses to see the mix.</div>
                )}
              </div>
              <div className="analysisPanel">
                <div className="analysisPanelHeader">
                  <span className="label">Break-even gauge</span>
                  <span className="mono">{calc.breakEvenOcc == null ? "-" : fmtPct(calc.breakEvenOcc * 100)}</span>
                </div>
                <div className="gaugeTrack">
                  <div
                    className="gaugeFill"
                    style={{ width: `${calc.breakEvenOcc == null ? 0 : Math.min(100, Math.max(0, calc.breakEvenOcc * 100))}%` }}
                  />
                </div>
                <div className="analysisHint">
                  Break-even rent: {calc.breakEvenRent == null ? "—" : fmtUSD(calc.breakEvenRent)}
                </div>
                {riskFlags.length ? (
                  <div className="flagList">
                    {riskFlags.map((flag) => (
                      <span key={flag} className="flagChip">{flag}</span>
                    ))}
                  </div>
                ) : (
                  <div className="limitNote">No major risk flags detected.</div>
                )}
              </div>
            </div>
          </section>
        )}

        {rentmaxTab === "visuals" && analysisReady && (
          <section className="card" style={{ marginTop: 14 }}>
            <div className="sectionEyebrow">Compare</div>
            <h3 className="sectionTitle">Compare saved analyses</h3>
            <div className="sectionSub">Pick reports in the saved reports list to compare the numbers that matter.</div>

            {analysisChartData.length > 0 ? (
              <div className="chartGrid" style={{ marginTop: 16 }}>
                <div className="chartCard">
                  <div className="chartTitle">Rent vs Cash Flow</div>
                  <RentmaxChart
                    type="rent-cash-flow"
                    data={analysisChartData}
                    chartGrid={chartGrid}
                    chartText={chartText}
                    chartBarA={chartBarA}
                    chartBarB={chartBarB}
                    isDark={isDark}
                  />
                </div>
                <div className="chartCard">
                  <div className="chartTitle">Cap rate vs cash-on-cash</div>
                  <RentmaxChart
                    type="return-metrics"
                    data={analysisChartData}
                    chartGrid={chartGrid}
                    chartText={chartText}
                    chartBarA={chartBarA}
                    chartBarB={chartBarB}
                    isDark={isDark}
                  />
                </div>
              </div>
            ) : (
              <div className="chartEmpty" style={{ marginTop: 16 }}>Save reports to unlock portfolio charts.</div>
            )}

            <div className="tableWrap" style={{ marginTop: 16 }}>
              {comparisonRows.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Report</th>
                      <th>Rent</th>
                      <th>Cash Flow</th>
                      <th>Cap %</th>
                      <th title="Cash-on-cash return: yearly cash flow compared to cash invested.">Cash-on-cash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonRows.map((row) => (
                      <tr key={row.id}>
                        <td style={{ textAlign: "left" }}>
                          <div style={{ fontWeight: 600 }}>{row.name}</div>
                          <div className="limitNote">{row.address || "—"}</div>
                        </td>
                        <td className="mono">{fmtUSD(row.rent)}</td>
                        <td className={`mono ${row.cf >= 0 ? "pos" : "neg"}`}>{fmtUSD(row.cf)}</td>
                        <td className="mono">{row.cap == null ? "-" : fmtPct(Math.round(row.cap * 100) / 100)}</td>
                        <td className="mono">{row.coc == null ? "-" : fmtPct(Math.round(row.coc * 100) / 100)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="limitNote">Select reports to compare or save a report first.</div>
              )}
            </div>
            <div className="limitNote" style={{ marginTop: 10 }}>
              Tip: use the Compare checkbox in Saved reports to control what appears here.
            </div>
          </section>
        )}
        {rentmaxTab === "analysis" && analysisReady && (
          <section className="card" style={{ marginTop: 14 }}>
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">Property notes</span>
              <span className="muted">
                {selectedScenario ? `Last updated ${formatDate(selectedScenario.updatedAt || selectedScenario.createdAt, { dateStyle: "medium" })}` : "Save a report to add notes."}
              </span>
            </div>
            <textarea
              className="inputSm"
              rows={4}
              style={{ height: "auto", resize: "vertical" }}
              placeholder="Add underwriting notes, deal context, or follow-ups."
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              disabled={!selectedId || isReadOnly}
            />
            <div className="reportActions">
              <button className="btn btnSecondary" type="button" onClick={saveNotes} disabled={!selectedId || isReadOnly}>
                Save notes
              </button>
              {notesStatus === "saved" && <span className="limitNote">Notes saved.</span>}
              {notesStatus === "error" && <span className="limitNote">Save a report first.</span>}
            </div>

            <div className="hr" />
            {selectedScenario?.deletedAt && (
              <>
                <div className="hr" />
                <div className="reportActions" style={{ marginTop: 8 }}>
                  <button className="btn btnSecondary" type="button" onClick={() => restoreScenarios([selectedScenario.id])}>
                    Restore from trash
                  </button>
                </div>
              </>
            )}
          </section>
        )}
        {exportProgress && (
          <div className="exportProgress">
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">{exportProgress.label}</span>
              <span className="mono">{Math.round(exportProgress.pct)}%</span>
            </div>
            <div className="progressTrack">
              <div className="progressFill" style={{ width: `${exportProgress.pct}%` }} />
            </div>
          </div>
        )}
        {jobs.length > 0 && (
          <section className="card" style={{ marginTop: 14 }}>
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">Background jobs</span>
              <span className="muted">Long-running tasks and exports.</span>
            </div>
            <div className="jobList">
              {jobs.map((job) => (
                <div key={job.id} className="jobItem">
                  <div>
                    <div className="label">{job.label}</div>
                    <div className="limitNote">{formatDate(job.startedAt, { timeStyle: "short" })}</div>
                  </div>
                  <span className={`jobStatus ${job.status}`}>{job.status}</span>
                </div>
              ))}
            </div>
          </section>
        )}
        {showNpsPrompt && lastSavedAt && (
          <section className="npsBox">
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">How likely are you to recommend RentMax AI?</span>
              <span className="mono">{npsScore == null ? "Pick 0-10" : `${npsScore}/10`}</span>
            </div>
            <div className="npsScale">
              {Array.from({ length: 11 }).map((_, idx) => (
                <button
                  key={idx}
                  className={`npsBtn ${npsScore === idx ? "active" : ""}`}
                  type="button"
                  onClick={() => setNpsScore(idx)}
                >
                  {idx}
                </button>
              ))}
            </div>
            <textarea
              className="inputSm"
              rows={3}
              style={{ height: "auto" }}
              placeholder="Optional feedback"
              value={npsComment}
              onChange={(e) => setNpsComment(e.target.value)}
            />
            <div className="reportActions">
              <button className="btn btnPrimary" type="button" onClick={submitNpsFeedback} disabled={npsScore == null || npsStatus === "loading"} aria-busy={npsStatus === "loading"}>
                {npsStatus === "loading" ? <span className="spinner" aria-hidden="true" /> : "Submit feedback"}
              </button>
              <button className="btn btnSecondary" type="button" onClick={() => setShowNpsPrompt(false)}>Later</button>
            </div>
          </section>
        )}
        {rentmaxTab === "analysis" && (
          <section className="card" style={{ marginTop: 24 }}>
            <div className="row" style={{ paddingTop: 0 }}>
              <div>
                <span className="label">Saved reports</span>
                <div className="limitNote">Use saved reports for simple comparisons and quick reloads.</div>
              </div>
              <div className="toolbarGroup">
                <input className="inputSm" placeholder="Filter reports..." value={filter} onChange={(e)=>setFilter(e.target.value)} style={{ width: 200 }} />
                <button className="btn btnSecondary" onClick={portfolioCSV} type="button" disabled={!canExport || portfolio.length === 0}>Export CSV</button>
                {compareIds.length > 0 && <button className="btn btnSecondary" onClick={clearCompare} type="button">Clear compare</button>}
              </div>
            </div>
            {portfolio.length === 0 ? (
              <EmptyState
                title="No saved reports yet."
                text="Save this analysis when the numbers look right."
                actions={[{ label: "Save report", primary: true, onClick: updateCurrentScenario }]}
              />
            ) : (
              <div className="simpleReportList">
                {portfolio.slice(0, 6).map((r) => (
                  <div className="simpleReportItem" key={r.id}>
                    <div className="simpleReportMain">
                      <div className="simpleReportTitle">{r.name}</div>
                      <div className="simpleReportMeta">{r.address || "No address"} · Rent {fmtUSD(r.rent)} · Cash flow {fmtUSD(r.cf)}</div>
                    </div>
                    <label className="label" style={{ margin: 0 }}>
                      <input type="checkbox" checked={compareIds.includes(r.id)} onChange={() => toggleCompare(r.id)} /> Compare
                    </label>
                    <div className="toolbarGroup">
                      <button className="btn btnSecondary btnCompact" type="button" onClick={() => loadScenario(r.id)}>Load</button>
                      <button className="btn btnDanger btnCompact" type="button" onClick={() => deleteReportById(r.id)} disabled={isReadOnly}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {portfolio.length > 6 && (
              <div className="limitNote" style={{ marginTop: 10 }}>
                Showing the first 6 matching reports. Use the Reports page for the full library.
              </div>
            )}
          </section>
        )}
        {showLegacyReportTable && rentmaxTab === "analysis" && (
        <section className="card" style={{ marginTop: 24 }}>
          <div className="row" style={{ paddingTop: 0 }}>
            <span className="label">Reports</span>
            <div className="tableControls">
              <input className="inputSm" placeholder="Filter reports..." value={filter} onChange={(e)=>setFilter(e.target.value)} style={{ width: 200 }} />
              <button className="btn btnSecondary" onClick={portfolioCSV} type="button" disabled={!canExport}>Export Reports</button>
              <div className="menuWrap">
                <button className="btn btnSecondary" type="button" onClick={() => { setColumnsMenuOpen((o) => !o); setViewsMenuOpen(false); }}>
                  Columns
                </button>
                {columnsMenuOpen && (
                  <div className="menuList columnMenu">
                    {columnDefs.map((col) => (
                      <label key={col.key} className="columnItem">
                        <input
                          type="checkbox"
                          checked={col.always ? true : Boolean(columnVisibility[col.key])}
                          disabled={col.always}
                          onChange={() => toggleColumn(col.key)}
                        />
                        <span>{col.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              <div className="menuWrap">
                <button className="btn btnSecondary" type="button" onClick={() => { setViewsMenuOpen((o) => !o); setColumnsMenuOpen(false); }}>
                  Views
                </button>
                {viewsMenuOpen && (
                  <div className="menuList columnMenu">
                    <button className="btn" type="button" onClick={saveCurrentView}>Save current view</button>
                    {savedViews.length === 0 && (
                      <div className="limitNote">No saved views yet.</div>
                    )}
                    {savedViews.map((v) => (
                      <div key={v.name} className="row" style={{ paddingTop: 0 }}>
                        <button className="ghostBtn" type="button" onClick={() => applyView(v)}>{v.name}</button>
                        <button className="ghostBtn" type="button" onClick={() => deleteView(v.name)}>Remove</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="pagination">
                <span className="label">Rows</span>
                <select className="selectSm" value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
                <button className="btn btnSecondary" type="button" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage <= 1}>
                  Prev
                </button>
                <button className="btn btnSecondary" type="button" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages}>
                  Next
                </button>
                <span className="pageInfo">Page {currentPage} of {totalPages}</span>
              </div>
              <div className="toggleRow" style={{ paddingTop: 0 }}>
                <span className="label">Server sort</span>
                <input type="checkbox" checked={serverSortEnabled} onChange={(e) => setServerSortEnabled(e.target.checked)} />
              </div>
              {serverSortStatus === "loading" && (
                <span className="limitNote">Sorting with server...</span>
              )}
            </div>
          </div>
          {serverSortError && (
            <div className="limitNote" style={{ marginTop: 6 }}>{serverSortError}</div>
          )}
          <div className="reportActions" style={{ marginTop: 6 }}>
            <span className="label">{selectedIds.length} selected</span>
            <button className="btn btnSecondary" type="button" onClick={selectAll} disabled={portfolio.length === 0}>Select all</button>
            <button className="btn btnSecondary" type="button" onClick={clearSelected} disabled={selectedIds.length === 0}>Clear</button>
            <button className="btn btnSecondary" type="button" onClick={exportSelected} disabled={selectedIds.length === 0 || !canExport}>Export selected</button>
            <button className="btn btnSecondary" type="button" onClick={addTagToSelected} disabled={selectedIds.length === 0 || isReadOnly}>Add tag</button>
            <button className="btn btnSecondary" type="button" onClick={openMergeModal} disabled={selectedIds.length !== 2 || isReadOnly}>Merge</button>
            <button className="btn btnDanger" type="button" onClick={deleteSelected} disabled={selectedIds.length === 0 || isReadOnly}>Delete selected</button>
            <button className="btn btnSecondary" type="button" onClick={() => setTrashModal(true)}>
              Trash {deletedScenariosForOrg.length ? `(${deletedScenariosForOrg.length})` : ""}
            </button>
          </div>
                    <div ref={chartRef}>
                      {!chartsVisible ? (
                        <div className="chartEmpty">Charts load when visible.</div>
                      ) : chartData.length > 0 ? (
                        <div className="chartGrid">
                          <div className="chartCard">
                            <div className="chartTitle">Monthly Cash Flow</div>
                            <RentmaxChart
                              type="portfolio-cash-flow"
                              data={chartData}
                              chartGrid={chartGrid}
                              chartText={chartText}
                              chartBarA={chartBarA}
                              chartBarB={chartBarB}
                              isDark={isDark}
                            />
                          </div>
                          <div className="chartCard">
                            <div className="chartTitle">Cap Rate %</div>
                            <RentmaxChart
                              type="portfolio-cap-rate"
                              data={chartData}
                              chartGrid={chartGrid}
                              chartText={chartText}
                              chartBarA={chartBarA}
                              chartBarB={chartBarB}
                              isDark={isDark}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="chartEmpty">Add reports to see comparison charts.</div>
                      )}
                    </div>
          <div className="tableWrap tablePrimary">
            <table>
              <thead>
                <tr>
                  {columnVisibility.name && (
                    <th className="sort" onClick={() => onSort("name")}>Report {sortArrow("name")}</th>
                  )}
                  {columnVisibility.address && (
                    <th className="sort" onClick={() => onSort("address")}>Address {sortArrow("address")}</th>
                  )}
                  {columnVisibility.rent && (
                    <th className="sort" onClick={() => onSort("rent")}>Rent {sortArrow("rent")}</th>
                  )}
                  {columnVisibility.cf && (
                    <th className="sort" onClick={() => onSort("cf")}>Cash Flow {sortArrow("cf")}</th>
                  )}
                  {columnVisibility.noi && (
                    <th className="sort" title="Net Operating Income" onClick={() => onSort("noi")}>NOI {sortArrow("noi")}</th>
                  )}
                  {columnVisibility.cap && (
                    <th className="sort" title="NOI divided by purchase price" onClick={() => onSort("cap")}>Cap % {sortArrow("cap")}</th>
                  )}
                  {columnVisibility.coc && (
                    <th className="sort" title="Cash-on-cash return" onClick={() => onSort("coc")}>CoC % {sortArrow("coc")}</th>
                  )}
                  {columnVisibility.tags && <th>Tags</th>}
                  {columnVisibility.actions && <th>Actions</th>}
                  {columnVisibility.select && <th>Select</th>}
                  {columnVisibility.compare && <th>Compare</th>}
                </tr>
              </thead>
              <tbody>
                {pagedPortfolio.map((r) => (
                  <tr key={r.id}>
                    {columnVisibility.name && (
                      <td style={{ textAlign:"left" }}>
                        {inlineEdit?.id === r.id && inlineEdit.field === "name" ? (
                          <input
                            className="inlineEdit"
                            autoFocus
                            value={inlineEdit.value}
                            onChange={(e) => setInlineEdit({ ...inlineEdit, value: e.target.value })}
                            onBlur={commitInlineEdit}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") { e.preventDefault(); commitInlineEdit(); }
                              if (e.key === "Escape") { setInlineEdit(null); }
                            }}
                          />
                        ) : (
                          <button className="inlineLink" type="button" onClick={() => startInlineEdit(r.id, "name", r.name)} disabled={isReadOnly}>{r.name}</button>
                        )}
                      </td>
                    )}
                    {columnVisibility.address && (
                      <td style={{ textAlign:"left" }}>
                        {inlineEdit?.id === r.id && inlineEdit.field === "address" ? (
                          <input
                            className="inlineEdit"
                            autoFocus
                            value={inlineEdit.value}
                            onChange={(e) => setInlineEdit({ ...inlineEdit, value: e.target.value })}
                            onBlur={commitInlineEdit}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") { e.preventDefault(); commitInlineEdit(); }
                              if (e.key === "Escape") { setInlineEdit(null); }
                            }}
                          />
                        ) : (
                          <button className="inlineLink" type="button" onClick={() => startInlineEdit(r.id, "address", r.address || "")} disabled={isReadOnly}>{r.address || "—"}</button>
                        )}
                      </td>
                    )}
                    {columnVisibility.rent && <td className="mono">{fmtUSD(r.rent)}</td>}
                    {columnVisibility.cf && <td className={`mono ${r.cf>=0?"pos":"neg"}`}>{fmtUSD(r.cf)}</td>}
                    {columnVisibility.noi && <td className="mono">{fmtUSD(r.noi)}</td>}
                    {columnVisibility.cap && <td className="mono">{r.cap==null?"-":fmtPct(Math.round(r.cap*100)/100)}</td>}
                    {columnVisibility.coc && <td className="mono">{r.coc==null?"-":fmtPct(Math.round(r.coc*100)/100)}</td>}
                    {columnVisibility.tags && (
                      <td>
                        <div className="tagWrap">
                          {(r.tags || []).map((tag) => (
                            <button key={tag} className="tagChip" type="button" aria-label={"Remove tag " + tag} title="Remove tag" onClick={() => removeTagFromScenario(r.id, tag)} disabled={isReadOnly}>
                              {tag} ×
                            </button>
                          ))}
                          <button className="iconBtn" aria-label="Add tag" type="button" onClick={() => {
                            const tag = window.prompt("Tag name");
                            if (tag) addTagToScenario(r.id, tag);
                          }} disabled={isReadOnly}>+ Tag</button>
                        </div>
                      </td>
                    )}
                    {columnVisibility.actions && (
                      <td>
                        <button className="btn btnSecondary" onClick={()=>loadScenario(r.id)} type="button">Load</button>{" "}
                        <button className="btn btnSecondary" onClick={()=>duplicateScenario(r.id)} type="button" disabled={isReadOnly}>Duplicate</button>{" "}
                        <button className="btn btnSecondary" onClick={() => setHistoryModal(r.id)} type="button">History</button>{" "}
                        <button className="btn btnSecondary" onClick={() => openShare(r.id)} type="button">Share</button>{" "}
                        <button className="btn btnDanger" onClick={()=>deleteReportById(r.id)} type="button" disabled={isReadOnly}>Delete</button>
                      </td>
                    )}
                    {columnVisibility.select && (
                      <td>
                        <input type="checkbox" checked={selectedIds.includes(r.id)} onChange={() => toggleSelect(r.id)} />
                      </td>
                    )}
                    {columnVisibility.compare && (
                      <td>
                        <input type="checkbox" checked={compareIds.includes(r.id)} onChange={() => toggleCompare(r.id)} />
                      </td>
                    )}
                  </tr>
                ))}
                {portfolio.length === 0 && (
                  <tr>
                    <td colSpan={visibleColumnCount} style={{ textAlign:"center", padding:"16px" }}>
                      <div className="muted">No reports yet - save one or import CSV.</div>
                      <div className="reportActions" style={{ justifyContent:"center", marginTop: 10 }}>
                        <button className="btn btnPrimary" type="button" onClick={saveScenario} disabled={isReadOnly}>Save current report</button>
                        <button className="btn btnSecondary" type="button" onClick={() => fileCsvRef.current?.click()} disabled={isReadOnly}>Import CSV</button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="tableCards">
            {pagedPortfolio.map((r) => (
              <div key={r.id} className="tableCard">
                {columnVisibility.name && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">Report</span>
                    <span>{r.name}</span>
                  </div>
                )}
                {columnVisibility.address && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">Address</span>
                    <span>{r.address || "—"}</span>
                  </div>
                )}
                {columnVisibility.rent && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">Rent</span>
                    <span className="mono">{fmtUSD(r.rent)}</span>
                  </div>
                )}
                {columnVisibility.cf && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">Cash Flow</span>
                    <span className={`mono ${r.cf>=0?"pos":"neg"}`}>{fmtUSD(r.cf)}</span>
                  </div>
                )}
                {columnVisibility.noi && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">NOI</span>
                    <span className="mono">{fmtUSD(r.noi)}</span>
                  </div>
                )}
                {columnVisibility.cap && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">Cap %</span>
                    <span className="mono">{r.cap==null?"-":fmtPct(Math.round(r.cap*100)/100)}</span>
                  </div>
                )}
                {columnVisibility.coc && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">CoC %</span>
                    <span className="mono">{r.coc==null?"-":fmtPct(Math.round(r.coc*100)/100)}</span>
                  </div>
                )}
                {columnVisibility.tags && (
                  <div className="tagWrap" style={{ marginTop: 8 }}>
                    {(r.tags || []).map((tag) => (
                      <span key={tag} className="tagChip">{tag}</span>
                    ))}
                  </div>
                )}
                <div className="reportActions" style={{ marginTop: 10 }}>
                  <button className="btn btnSecondary" type="button" onClick={() => loadScenario(r.id)}>Load</button>
                  <button className="btn btnSecondary" type="button" onClick={() => setHistoryModal(r.id)}>History</button>
                  <button className="btn btnSecondary" type="button" onClick={() => openShare(r.id)}>Share</button>
                  <button className="btn btnDanger" type="button" onClick={() => deleteReportById(r.id)} disabled={isReadOnly}>Delete</button>
                  {columnVisibility.select && (
                    <label className="label">
                      <input type="checkbox" checked={selectedIds.includes(r.id)} onChange={() => toggleSelect(r.id)} /> Select
                    </label>
                  )}
                  {columnVisibility.compare && (
                    <label className="label">
                      <input type="checkbox" checked={compareIds.includes(r.id)} onChange={() => toggleCompare(r.id)} /> Compare
                    </label>
                  )}
                </div>
              </div>
            ))}
            {portfolio.length === 0 && (
              <div className="tableCard">
                <div className="muted">No reports yet - save one or import CSV.</div>
                <div className="reportActions" style={{ marginTop: 10 }}>
                  <button className="btn btnPrimary" type="button" onClick={saveScenario} disabled={isReadOnly}>Save current report</button>
                  <button className="btn btnSecondary" type="button" onClick={() => fileCsvRef.current?.click()} disabled={isReadOnly}>Import CSV</button>
                </div>
              </div>
            )}
          </div>

                {compareIds.length > 0 && (
                  <>

              <div className="row"><span className="label">Compare Reports</span><span><button className="btn btnSecondary" onClick={clearCompare} type="button">Clear</button></span></div>
              <div className="tableWrap" style={{ marginTop: 8 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Metric</th>
                      {compareIds.map((id)=> {
                        const s = scenariosForOrg.find(x=>x.id===id);
                        return <th key={id} style={{ textAlign:"left" }}>{s?.name || id}</th>;
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const cols = compareIds.map(id => runCalc((scenariosForOrg.find(x=>x.id===id)||{}).values||{}));
                      const rows = [
                        ["Rent", ...cols.map(c=>fmtUSD(c.rentMid))],
                        ["Cash Flow (mo)", ...cols.map(c=>fmtUSD(c.monthlyCashFlow))],
                        ["NOI (yr)", ...cols.map(c=>fmtUSD(c.noi))],
                        ["Cap Rate", ...cols.map(c=>c.capRate==null?"-":fmtPct(Math.round(c.capRate*100)/100))],
                        ["CoC %", ...cols.map(c=>c.cashOnCash==null?"-":fmtPct(Math.round(c.cashOnCash*100)/100))],
                      ];
                      return rows.map((r,i)=>(
                        <tr key={i}>
                          <td style={{ textAlign:"left" }}>{r[0]}</td>
                          {r.slice(1).map((v, j)=><td key={j}>{v}</td>)}
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
        )}
          </div>
          {autofillStatus === "loading" && (
            <div className="rentmaxOverlay">
              <div className="rentmaxOverlayCard">
                <span className="spinner" aria-hidden="true" />
                <div>
                  <div>{LOOKUP_STEPS[Math.min(lookupStep, LOOKUP_STEPS.length - 1)] || "Analyzing property data"}</div>
                  <div className="limitNote">Pulling comps, rent bands, and market signals.</div>
                </div>
                <div className="loadingLines" aria-hidden="true">
                  <div className="skeleton loadingLine" />
                  <div className="skeleton loadingLine" style={{ width: "82%" }} />
                  <div className="skeleton loadingLine" style={{ width: "64%" }} />
                </div>
              </div>
            </div>
          )}
          </div>
        )}
        <AppFooter onNavigate={setPage} />
          </div>
        </div>
      </div>
    </div>
      </Suspense>
      </ErrorBoundary>
    </>;
}
