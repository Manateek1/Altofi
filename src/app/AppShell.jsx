import React, { useMemo, useState, useEffect, useRef } from "react";
import AppContent from "./AppContent.jsx";
import "../styles/index.css";
import { generateSecureId } from "../utils/secureId.js";
import {
  getSupabaseAuthErrorMessage,
  supabase,
  supabaseConfigError,
} from "../utils/supabaseClient.js";
import { requestJson, supportMessage } from "../utils/http.js";
import {
  API_BASE,
  GOOGLE_CLIENT_ID,
  GOOGLE_IDENTITY_SCRIPT_URL,
  LEGAL_LINKS,
  LEGAL_ROUTE_REDIRECTS,
  LEGAL_VIEW_IDS,
  NOINDEX_VIEWS,
  PLAN_IDS,
  PLAN_LOCAL_STORAGE_KEYS,
  AUTH_ERROR_KEY,
  AUTH_REDIRECT_PATH_KEY,
  DEFAULTS,
  EMPTY_MANUAL_PROPERTY_DATA,
  GUEST_ANALYSIS_KEY,
  IMAGE_QUALITY,
  LOOKUP_STEPS,
  LOOKUP_TIMEOUT_MS,
  MAX_ATTACHMENT_BYTES,
  MAX_IMAGE_DIM,
  buildGeneratedSummary,
  buildManualAiSummary,
  buildStructuredData,
  diffSnapshots,
  extractAutofillMeta,
  formatBytes,
  formatDate,
  fmtPct,
  fmtUSD,
  getCheckoutPlanId,
  getEffectivePlanId,
  getPref,
  getLookupIssue,
  getSeoForView,
  getSessionLabel,
  getSourceFooter,
  getUpgradeAuthMessage,
  getUsageLimit,
  getUnsupportedAutofillMessage,
  getViewPath,
  hasUsablePropertySpecs,
  isPaidPlan,
  isUsMapboxFeature,
  loadGoogleIdentityScript,
  loadLS,
  makeManualDefaults,
  makeSelectedAddress,
  maskThousands,
  normalizeAiPayload,
  normalizePlanId,
  normalizeSavedValues,
  planHasUnlimitedUsage,
  safeSessionGet,
  safeStorageGet,
  safeStorageRemove,
  safeStorageSet,
  saveLS,
  toNum,
  upsertJsonLd,
  upsertLink,
  upsertMeta,
  usePrefersReducedMotion,
  validateAnalysisValues,
  getPlanLabel,
  runCalc,
  SITE_NAME,
} from "./appSupport.jsx";


/* ---------- Global CSS: full-bleed dark + density + print ---------- */
/* ------------------------------------------------------------- */


/* ---------- Utilities ---------- */


/* ---------- Storage ---------- */


/* ---------- Defaults ---------- */


/**
 * @typedef {"idle" | "searching" | "review" | "found" | "not_found" | "manual" | "error"} LookupStatus
 * @typedef {{ id?: string, label: string, normalized: string, raw?: unknown }} SelectedAddress
 */


/* ---------- App ---------- */
export default function AppShell() {
  const normalizeThemePreference = (value) => (value === "dark" || value === "light" || value === "device" ? value : "device");
  const prefersReducedMotion = usePrefersReducedMotion();
  const [view, setView] = useState("home");
  const [accountTab, setAccountTab] = useState("user");
  const [rentmaxTab, setRentmaxTab] = useState("autofill");
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "device";
    const stored = safeStorageGet("rentmax_theme");
    return normalizeThemePreference(stored);
  });
  const [systemTheme, setSystemTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const resolvedTheme = theme === "device" ? systemTheme : theme;
  const [locale, setLocale] = useState(() => getPref("rentmax_locale", "en-US"));
  const [currency, setCurrency] = useState(() => getPref("rentmax_currency", "USD"));
  const [unitSystem, setUnitSystem] = useState(() => getPref("rentmax_units", "sqft"));
  const [orgs, setOrgs] = useState(() => {
    if (typeof window === "undefined") return [{ id: "org_main", name: "Main" }];
    try {
      const stored = JSON.parse(safeStorageGet("rentmax_orgs") || "null");
      if (Array.isArray(stored) && stored.length) return stored;
    } catch {}
    return [{ id: "org_main", name: "Main" }];
  });
  const [activeOrgId, setActiveOrgId] = useState(() => getPref("rentmax_active_org", "org_main"));
  const [brandingByOrg, setBrandingByOrg] = useState(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(safeStorageGet("rentmax_branding") || "{}");
    } catch {
      return {};
    }
  });
  const [orgUsersByOrg, setOrgUsersByOrg] = useState(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(safeStorageGet("rentmax_org_users") || "{}");
    } catch {
      return {};
    }
  });
  const [isOnline, setIsOnline] = useState(() => (typeof window === "undefined" ? true : window.navigator.onLine));
  const [shareModal, setShareModal] = useState(null);
  const [historyModal, setHistoryModal] = useState(null);
  const [mergeModal, setMergeModal] = useState(null);
  const [trashModal, setTrashModal] = useState(false);
  const [quickAddPanelOpen, setQuickAddPanelOpen] = useState(false);
  const [quickAddForm, setQuickAddForm] = useState({ address: "", beds: "", baths: "", sqft: "", targetRent: "" });
  const [tourStep, setTourStep] = useState(() => {
    if (typeof window === "undefined") return 0;
    return safeStorageGet("rentmax_tour_done") === "1" ? -1 : 0;
  });
  const [showNpsPrompt, setShowNpsPrompt] = useState(() => {
    if (typeof window === "undefined") return false;
    return safeStorageGet("rentmax_nps_done") !== "1";
  });
  const [npsScore, setNpsScore] = useState(null);
  const [npsComment, setNpsComment] = useState("");
  const [npsStatus, setNpsStatus] = useState("idle");
  const [lastExportSnapshot, setLastExportSnapshot] = useState("");
  const [lastExportAt, setLastExportAt] = useState(null);
  const [exportProgress, setExportProgress] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [undoToast, setUndoToast] = useState(null);
  const shouldShowNps = () => {
    if (typeof window === "undefined") return true;
    return safeStorageGet("rentmax_nps_done") !== "1";
  };
  const [exportTemplate, setExportTemplate] = useState(() => getPref("rentmax_export_template", "lender"));
  const [shareTokens, setShareTokens] = useState(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(safeStorageGet("rentmax_share_tokens") || "{}");
    } catch {
      return {};
    }
  });
  const [shareContext, setShareContext] = useState(null);
  const [readOnlyNotice, setReadOnlyNotice] = useState("");
  const [globalSearch, setGlobalSearch] = useState(() => {
    if (typeof window === "undefined") return "";
    return safeStorageGet("rentmax_global_search") || "";
  });
  const [savedSearches, setSavedSearches] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(safeStorageGet("rentmax_saved_searches") || "[]");
    } catch {
      return [];
    }
  });
  const [rentmaxMenuOpen, setRentmaxMenuOpen] = useState(false);
  const globalSearchRef = useRef(null);
  const undoTimerRef = useRef(null);
  const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN || "";

  const [autofillStatus, setAutofillStatus] = useState("idle");
  const [autofillError, setAutofillError] = useState("");
  /** @type {[LookupStatus, React.Dispatch<React.SetStateAction<LookupStatus>>]} */
  const [lookupStatus, setLookupStatus] = useState("idle");
  const [lookupError, setLookupError] = useState("");
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [manualPropertyData, setManualPropertyData] = useState(EMPTY_MANUAL_PROPERTY_DATA);
  const [lookupStep, setLookupStep] = useState(0);
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiSummary, setAiSummary] = useState("");
  const [aiSummaryData, setAiSummaryData] = useState(null);
  const [aiSummaryError, setAiSummaryError] = useState("");
  const [autofillMeta, setAutofillMeta] = useState(null);
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(!supabase);
  const [guestAnalysisUsed, setGuestAnalysisUsed] = useState(() => safeStorageGet(GUEST_ANALYSIS_KEY) === "1");

  // Keep values as strings (sticky focus lives in Inputs.jsx)
  const [form, setForm] = useState({ ...DEFAULTS });
  const [analysisSnapshot, setAnalysisSnapshot] = useState(null);
  const [analysisGeneratedAt, setAnalysisGeneratedAt] = useState(null);
  const [analysisWarnings, setAnalysisWarnings] = useState([]);
  const [analysisNotice, setAnalysisNotice] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState("");
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [notesStatus, setNotesStatus] = useState("idle");
  const [attachmentStatus, setAttachmentStatus] = useState("idle");
  const [attachmentError, setAttachmentError] = useState("");

  // Sticky focus (required by Inputs.jsx)
  const [activeField, setActiveField] = useState(null);
  const [selection, setSelection] = useState({ start: null, end: null });
  const guardReadOnly = (message = "This shared report is read-only.") => {
    if (!isReadOnly) return false;
    setReadOnlyNotice(message);
    return true;
  };
  const requireSignedIn = (message = "Create an account or sign in to continue.") => {
    if (user) return false;
    setAuthMode("signin");
    setAuthError(message);
    setShowAuthModal(true);
    return true;
  };
  const requireGuestAnalysisAvailable = () => {
    if (user || !guestAnalysisUsed) return false;
    setAuthMode("signin");
    setAuthError("You used your free guest analysis. Create an account or sign in to generate more reports.");
    setShowAuthModal(true);
    return true;
  };
  const markGuestAnalysisUsed = () => {
    if (user) return;
    setGuestAnalysisUsed(true);
    safeStorageSet(GUEST_ANALYSIS_KEY, "1");
  };
  const setField = (key, value, selStart, selEnd) => {
    if (guardReadOnly()) return;
    setForm((f) => ({ ...f, [key]: value }));
    setActiveField(key);
    const start = typeof selStart === "number" ? selStart : null;
    const end = typeof selEnd === "number" ? selEnd : start;
    setSelection({ start, end });
  };
  const setFieldExternal = (key, value) => {
    if (guardReadOnly()) return;
    setForm((f) => ({ ...f, [key]: value }));
  };
  const clearStickyFocus = () => {
    setActiveField(null);
    setSelection({ start: null, end: null });
  };

  const validViews = ["home", "rentmax", "reports", "insights", "pricing", "contact", "changelog", "account", ...LEGAL_VIEW_IDS];
  const protectedViews = new Set(["reports", "insights"]);
  const normalizePath = (path) => {
    const trimmed = String(path || "").replace(/^\/+|\/+$/g, "");
    if (!trimmed) {
      return { view: "home" };
    }
    if (trimmed === "rentmax-ai" || trimmed === "underwriting") {
      return { view: "rentmax", redirectPath: "/rentmax" };
    }
    if (trimmed === "premium") {
      return { view: "pricing", redirectPath: "/pricing" };
    }

    const [root] = trimmed.split("/");
    if (LEGAL_ROUTE_REDIRECTS[root]) {
      const view = LEGAL_ROUTE_REDIRECTS[root];
      return { view, redirectPath: getViewPath(view) };
    }
    if (root === "home") {
      return { view: "home", redirectPath: "/" };
    }
    if (root === "wealthmax") {
      return { view: "home", redirectPath: "/" };
    }

    return {
      view: validViews.includes(root) ? root : "home",
    };
  };
  const getPathForView = (nextView) => {
    return getViewPath(nextView);
  };
  const getPostAuthRedirectPath = () => {
    if (typeof window === "undefined") return "/rentmax";
    const path = window.location.pathname || "/";
    const search = window.location.search || "";
    if (path === "/auth/callback") return "/rentmax";
    if (path === "/" || path === "/home") return "/rentmax";
    return `${path}${search}`;
  };
  const getAuthCallbackUrl = () => {
    if (typeof window === "undefined") return undefined;
    return `${window.location.origin}/auth/callback`;
  };
  const setPage = (next) => {
    if (!validViews.includes(next)) return;
    if (protectedViews.has(next) && !user) {
      setRentmaxMenuOpen(false);
      setAuthMode("signin");
      setAuthError("Create an account or sign in to use RentMax AI.");
      setShowAuthModal(true);
      return;
    }
    setView(next);
    setRentmaxMenuOpen(false);
    if (typeof window !== "undefined") {
      const nextPath = getPathForView(next);
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, "", nextPath);
      }
    }
  };
  const addOrg = () => {
    const name = window.prompt("Organization name");
    if (!name) return;
    const id = `org_${Date.now()}`;
    const next = [...orgs, { id, name: name.trim() }];
    setOrgs(next);
    setActiveOrgId(id);
    logEvent("org.create", { id, name: name.trim() });
  };
  const logEvent = () => {};
  const makeTimelineEntry = (type, detail = {}) => ({
    id: generateSecureId(),
    type,
    detail,
    at: new Date().toISOString(),
    actor: user?.email || "account",
  });
  const appendTimeline = (scenario, entry) => {
    const timeline = Array.isArray(scenario?.timeline) ? scenario.timeline : [];
    return [entry, ...timeline].slice(0, 60);
  };
  const addOrgUser = () => {
    const name = window.prompt("User name");
    if (!name) return;
    const email = window.prompt("Email address") || "";
    const role = window.prompt("Role (Admin, Analyst, Viewer)", "Analyst") || "Analyst";
    const entry = {
      id: generateSecureId(),
      name: name.trim(),
      email: email.trim(),
      role: role.trim() || "Analyst",
    };
    setOrgUsersByOrg((prev) => {
      const list = prev[activeOrgId] || [];
      return { ...prev, [activeOrgId]: [entry, ...list] };
    });
    logEvent("org.user.add", { name: entry.name, email: entry.email, role: entry.role });
  };
  const updateOrgUserRole = (id, role) => {
    setOrgUsersByOrg((prev) => {
      const list = prev[activeOrgId] || [];
      const next = list.map((u) => (u.id === id ? { ...u, role } : u));
      return { ...prev, [activeOrgId]: next };
    });
    logEvent("org.user.role", { id, role });
  };
  const removeOrgUser = (id) => {
    const ok = window.confirm("Remove this user from the organization?");
    if (!ok) return;
    setOrgUsersByOrg((prev) => {
      const list = prev[activeOrgId] || [];
      return { ...prev, [activeOrgId]: list.filter((u) => u.id !== id) };
    });
    logEvent("org.user.remove", { id });
  };
  const openShare = (id) => {
    setShareModal({ id, role: "viewer", link: "" });
  };
  const generateShareLink = () => {
    if (!shareModal?.id) return;
    if (typeof window === "undefined" || !window.crypto) {
      console.error("Secure randomness not available for share token.");
      return;
    }
    let token = "";
    if (window.crypto.randomUUID) {
      token = window.crypto.randomUUID();
    } else {
      const arr = new Uint8Array(16);
      window.crypto.getRandomValues(arr);
      token = Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
    }
    const entry = { id: shareModal.id, role: shareModal.role, orgId: activeOrgId };
    setShareTokens((prev) => ({ ...prev, [token]: entry }));
    const url = `${window.location.origin}/rentmax?share=${token}`;
    setShareModal((prev) => ({ ...prev, link: url }));
    logEvent("report.share", { id: shareModal.id, role: shareModal.role });
  };
  const addSavedSearch = () => {
    const q = globalSearch.trim();
    if (!q) return;
    if (savedSearches.includes(q)) return;
    setSavedSearches((prev) => [q, ...prev].slice(0, 8));
  };
  const removeSavedSearch = (q) => {
    setSavedSearches((prev) => prev.filter((x) => x !== q));
  };


  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_saved_searches", JSON.stringify(savedSearches));
  }, [savedSearches]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_global_search", globalSearch);
  }, [globalSearch]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_locale", locale);
    window.__rentmax_locale = locale;
  }, [locale]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_currency", currency);
    window.__rentmax_currency = currency;
  }, [currency]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_units", unitSystem);
  }, [unitSystem]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.remove("theme-dark", "theme-light");
    root.classList.add(resolvedTheme === "dark" ? "theme-dark" : "theme-light");
    return () => {
      root.classList.remove("theme-dark", "theme-light");
    };
  }, [resolvedTheme]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = () => setSystemTheme(media.matches ? "dark" : "light");
    updateSystemTheme();
    media.addEventListener("change", updateSystemTheme);
    return () => media.removeEventListener("change", updateSystemTheme);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_orgs", JSON.stringify(orgs));
  }, [orgs]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_active_org", activeOrgId);
  }, [activeOrgId]);

  useEffect(() => {
    if (!orgs.find((org) => org.id === activeOrgId)) {
      setActiveOrgId(orgs[0]?.id || "org_main");
    }
  }, [orgs, activeOrgId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_branding", JSON.stringify(brandingByOrg));
  }, [brandingByOrg]);


  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_org_users", JSON.stringify(orgUsersByOrg));
  }, [orgUsersByOrg]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_export_template", exportTemplate);
  }, [exportTemplate]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_share_tokens", JSON.stringify(shareTokens));
  }, [shareTokens]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const seo = getSeoForView(view);
    const robots = NOINDEX_VIEWS.has(view) ? "noindex, nofollow" : "index, follow, max-image-preview:large";

    document.title = seo.title;
    upsertLink("canonical", seo.canonicalUrl);
    upsertMeta("name", "description", seo.description);
    upsertMeta("name", "robots", robots);
    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:title", seo.title);
    upsertMeta("property", "og:description", seo.description);
    upsertMeta("property", "og:type", seo.type === "website" ? "website" : "article");
    upsertMeta("property", "og:url", seo.canonicalUrl);
    upsertMeta("property", "og:image", seo.imageUrl);
    upsertMeta("property", "og:image:secure_url", seo.imageUrl);
    upsertMeta("property", "og:image:type", "image/png");
    upsertMeta("property", "og:image:width", "1200");
    upsertMeta("property", "og:image:height", "630");
    upsertMeta("property", "og:image:alt", "RentMax AI rental property analysis dashboard preview");
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", seo.title);
    upsertMeta("name", "twitter:description", seo.description);
    upsertMeta("name", "twitter:image", seo.imageUrl);
    upsertMeta("name", "twitter:image:alt", "RentMax AI rental property analysis dashboard preview");
    upsertJsonLd("rentmax-structured-data", buildStructuredData(view, seo));
  }, [view]);

  useEffect(() => {
    if (lookupStatus !== "searching") {
      setLookupStep(0);
      return undefined;
    }
    const interval = window.setInterval(() => {
      setLookupStep((step) => Math.min(LOOKUP_STEPS.length - 1, step + 1));
    }, 3600);
    return () => window.clearInterval(interval);
  }, [lookupStatus]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const applyPath = () => {
      const next = normalizePath(window.location.pathname);
      setView(next.view);
      if (next.redirectPath && window.location.pathname !== next.redirectPath) {
        window.history.replaceState({}, "", next.redirectPath);
      }
    };
    applyPath();
    window.addEventListener("popstate", applyPath);
    return () => window.removeEventListener("popstate", applyPath);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [prefersReducedMotion, view]);


  useEffect(() => {
    if (!mapboxToken) {
      setAddressSuggestions([]);
      return;
    }
    const query = String(form.address || "").trim();
    if (query.length < 4) {
      setAddressSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const handle = setTimeout(async () => {
      try {
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
          query
        )}.json?access_token=${mapboxToken}&autocomplete=true&types=address&limit=5&country=us`;
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) return;
        const data = await response.json();
        const features = Array.isArray(data?.features) ? data.features : [];
        const next = features
          .filter(isUsMapboxFeature)
          .map((item) => ({
            id: item?.id,
            label: item?.place_name,
            raw: item,
          }))
          .filter((item) => item.label);
        setAddressSuggestions(next);
      } catch (error) {
        if (error?.name === "AbortError") return;
        setAddressSuggestions([]);
      }
    }, 250);

    return () => {
      controller.abort();
      clearTimeout(handle);
    };
  }, [form.address, mapboxToken]);

  /* ----- Scenarios (save/load/rename/delete/import/export) ----- */
  const [scenarios, setScenarios] = useState([]);
  const [scenarioName, setScenarioName] = useState("Property 1");
  const [selectedId, setSelectedId] = useState("");
  const [scenariosLoaded, setScenariosLoaded] = useState(false);
  const scenariosForOrg = useMemo(() => {
    return scenarios.filter((s) => (s.orgId || "org_main") === activeOrgId && !s.deletedAt);
  }, [scenarios, activeOrgId]);
  const deletedScenariosForOrg = useMemo(() => {
    return scenarios.filter((s) => (s.orgId || "org_main") === activeOrgId && s.deletedAt);
  }, [scenarios, activeOrgId]);
  const selectedScenario = useMemo(() => scenarios.find((s) => s.id === selectedId) || null, [scenarios, selectedId]);
  const orgUsers = useMemo(() => {
    return orgUsersByOrg[activeOrgId] || [];
  }, [orgUsersByOrg, activeOrgId]);
  const activeUserRole = useMemo(() => {
    if (shareContext?.role === "viewer") return "Viewer";
    const email = String(user?.email || "").toLowerCase();
    const member = orgUsers.find((entry) => String(entry?.email || "").toLowerCase() === email);
    if (member?.role) return member.role;
    return user ? "Admin" : "Analyst";
  }, [shareContext?.role, user, orgUsers]);
  const canExport = activeUserRole !== "Viewer";
  const isReadOnly = shareContext?.role === "viewer" || (user && activeUserRole === "Viewer");
  useEffect(() => {
    if (!authChecked) return;
    if (!user) {
      setScenarios([]);
      setScenariosLoaded(true);
      return;
    }
    const arr = loadLS();
    const normalized = Array.isArray(arr)
      ? arr.map((s) => ({
          ...s,
          updatedAt: s.updatedAt || s.createdAt || new Date().toISOString(),
          tags: Array.isArray(s.tags) ? s.tags : [],
          history: Array.isArray(s.history) ? s.history : [],
          notes: typeof s.notes === "string" ? s.notes : "",
          attachments: Array.isArray(s.attachments) ? s.attachments : [],
          timeline: Array.isArray(s.timeline) ? s.timeline : [],
          propertyMeta: s.propertyMeta || null,
          aiSummary: typeof s.aiSummary === "string" ? s.aiSummary : "",
          aiSummaryData: s.aiSummaryData || null,
          deletedAt: s.deletedAt || null,
          deletedBy: s.deletedBy || "",
          orgId: s.orgId || activeOrgId,
        }))
      : [];
    setScenarios(normalized);
    setScenariosLoaded(true);
  }, [authChecked, user?.id]);

  useEffect(() => {
    if (selectedId && scenariosForOrg.some((s) => s.id === selectedId)) return;
    setSelectedId(scenariosForOrg[0]?.id || "");
  }, [scenariosForOrg, selectedId]);

  useEffect(() => {
    const scenario = scenarios.find((s) => s.id === selectedId);
    setNotesDraft(scenario?.notes || "");
    setNotesStatus("idle");
  }, [selectedId, scenarios]);

  useEffect(() => {
    if (lastSavedSnapshot) return;
    setLastSavedSnapshot(JSON.stringify(form));
  }, []);

  const [authMode, setAuthMode] = useState("signin");
  const [authFirstName, setAuthFirstName] = useState("");
  const [authLastName, setAuthLastName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showResendVerification, setShowResendVerification] = useState(false);
  const [authStatus, setAuthStatus] = useState("idle");
  const [authError, setAuthError] = useState("");
  const [authInfo, setAuthInfo] = useState("");
  const googleButtonRef = useRef(null);
  const [cloudStatus, setCloudStatus] = useState("idle");
  const [cloudError, setCloudError] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [reportActionsMenuOpen, setReportActionsMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [importMenuOpen, setImportMenuOpen] = useState(false);
  const [showPremiumBanner, setShowPremiumBanner] = useState(false);
  const [showChecklist, setShowChecklist] = useState(() => {
    return true;
  });
  const [compareEver, setCompareEver] = useState(() => {
    if (typeof window === "undefined") return false;
    return safeStorageGet("rentmax_compare_used") === "1";
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (compareEver) {
      safeStorageSet("rentmax_compare_used", "1");
    }
  }, [compareEver]);
  const [usageTick, setUsageTick] = useState(0);
  const [proStatusNote, setProStatusNote] = useState("");
  const [billingInfo, setBillingInfo] = useState(null);
  const [billingStatus, setBillingStatus] = useState("idle");
  const [billingError, setBillingError] = useState("");
  const [portalStatus, setPortalStatus] = useState("idle");
  const [portalError, setPortalError] = useState("");
  const [passwordNew, setPasswordNew] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("idle");
  const [passwordError, setPasswordError] = useState("");
  const [profileFirstName, setProfileFirstName] = useState("");
  const [profileLastName, setProfileLastName] = useState("");
  const [profileSavedName, setProfileSavedName] = useState({ first: "", last: "" });
  const [profileStatus, setProfileStatus] = useState("idle");
  const [profileError, setProfileError] = useState("");
  const [mfaStatus, setMfaStatus] = useState("idle");
  const [mfaError, setMfaError] = useState("");
  const [mfaFactorId, setMfaFactorId] = useState("");
  const [mfaQrCode, setMfaQrCode] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(() => {
    if (typeof window === "undefined") return false;
    return safeStorageGet("rentmax_2fa_enabled") === "1";
  });
  const [activeSessions, setActiveSessions] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(safeStorageGet("rentmax_active_sessions") || "[]");
    } catch {
      return [];
    }
  });
  const getOrCreateSessionId = () => {
    if (typeof window === "undefined") return "";
    const existing = safeStorageGet("rentmax_session_id");
    if (existing) return existing;
    const next = generateSecureId("sess");
    safeStorageSet("rentmax_session_id", next);
    return next;
  };
  const upsertCurrentSession = () => {
    if (typeof window === "undefined") return;
    const currentId = getOrCreateSessionId();
    const label = getSessionLabel();
    const lastSeenAt = new Date().toISOString();
    setActiveSessions((prev) => {
      const filtered = Array.isArray(prev) ? prev.filter((item) => item.id !== currentId) : [];
      const next = [
        {
          id: currentId,
          label,
          lastSeenAt,
          current: true,
        },
        ...filtered.map((item) => ({ ...item, current: false })),
      ];
      return next.slice(0, 12);
    });
  };

  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }
    // Check initial session (this parses the URL hash from OAuth redirects)
    supabase.auth.getSession()
      .then(({ data }) => {
        setUser(data?.session?.user || null);
      })
      .catch((error) => {
        console.error("Supabase session check failed:", error);
      })
      .finally(() => {
        setAuthChecked(true);
      });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      setAuthChecked(true);
    });
    return () => data.subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      setShowAuthModal(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authChecked || user) return;
    if (!protectedViews.has(view)) return;
    setAuthMode("signin");
    setAuthError("Create an account or sign in to use RentMax AI.");
    setShowAuthModal(true);
    setView("home");
    if (typeof window !== "undefined" && window.location.pathname !== "/") {
      window.history.replaceState({}, "", "/");
    }
  }, [authChecked, user, view]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_active_sessions", JSON.stringify(activeSessions));
  }, [activeSessions]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!user) return;
    upsertCurrentSession();
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!user) return;
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        upsertCurrentSession();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    const interval = window.setInterval(() => {
      upsertCurrentSession();
    }, 60000);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(interval);
    };
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (twoFactorEnabled) safeStorageSet("rentmax_2fa_enabled", "1");
    else safeStorageRemove("rentmax_2fa_enabled");
  }, [twoFactorEnabled]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (tourStep === -1) safeStorageSet("rentmax_tour_done", "1");
  }, [tourStep]);

  useEffect(() => {
    setBillingInfo(null);
    setBillingStatus("idle");
    setBillingError("");
    setPortalStatus("idle");
    setPortalError("");
  }, [user?.id]);

  useEffect(() => {
    if (!user || !activeOrgId) return;
    setOrgUsersByOrg((prev) => {
      const current = prev[activeOrgId];
      if (Array.isArray(current) && current.length) return prev;
      const meta = user?.user_metadata || {};
      const fallbackName = user?.email ? user.email.split("@")[0] : "Owner";
      const name = meta.full_name || `${meta.first_name || ""} ${meta.last_name || ""}`.trim() || fallbackName;
      const entry = { id: user.id || `user_${Date.now()}`, name, email: user.email || "", role: "Admin" };
      return { ...prev, [activeOrgId]: [entry] };
    });
  }, [user, activeOrgId]);

  useEffect(() => {
    if (!user) {
      setProfileFirstName("");
      setProfileLastName("");
      setProfileSavedName({ first: "", last: "" });
      setProfileStatus("idle");
      setProfileError("");
      return;
    }
    const meta = user?.user_metadata || {};
    let nextFirst = meta.first_name || "";
    let nextLast = meta.last_name || "";
    if (!nextFirst && !nextLast && meta.full_name) {
      const parts = String(meta.full_name).trim().split(" ");
      nextFirst = parts.shift() || "";
      nextLast = parts.join(" ");
    }
    setProfileFirstName(nextFirst);
    setProfileLastName(nextLast);
    setProfileSavedName({ first: nextFirst, last: nextLast });
    setProfileStatus("idle");
    setProfileError("");
  }, [user]);

  useEffect(() => {
    if (!user) {
      setTwoFactorEnabled(false);
      setMfaFactorId("");
      setMfaQrCode("");
      setMfaCode("");
      setMfaStatus("idle");
      setMfaError("");
      return;
    }
    if (view !== "account" || accountTab !== "security") return;
    refreshMfaState();
  }, [user, view, accountTab]);

  useEffect(() => {
    if (!showAuthModal) {
      setAuthError("");
      setAuthInfo("");
      setShowResendVerification(false);
      return;
    }
    setAuthMode("signin");
    setAuthInfo("");
    setShowResendVerification(false);
  }, [showAuthModal]);

  useEffect(() => {
    if (authMode !== "signin") {
      setShowResendVerification(false);
    }
  }, [authMode]);

  const activeBillingPlan = useMemo(() => {
    if (!user) return PLAN_IDS.FREE;
    const subscription = billingInfo?.subscription;
    const status = subscription?.status || null;
    const active = status && ["active", "trialing", "past_due"].includes(status);
    if (active) {
      return normalizePlanId(subscription?.plan, PLAN_IDS.FREE);
    }
    return PLAN_IDS.FREE;
  }, [user, billingInfo]);

  const isEnterprise = useMemo(() => {
    return activeBillingPlan === PLAN_IDS.ENTERPRISE;
  }, [activeBillingPlan]);

  const isPremier = useMemo(() => {
    if (isEnterprise) return false;
    return activeBillingPlan === PLAN_IDS.PREMIER;
  }, [activeBillingPlan, isEnterprise]);

  const isPro = useMemo(() => {
    if (isEnterprise || isPremier) return false;
    return activeBillingPlan === PLAN_IDS.PRO;
  }, [activeBillingPlan, isEnterprise, isPremier]);

  const currentPlanId = getEffectivePlanId({ isEnterprise, isPremier, isPro });
  const isPaid = isPaidPlan(currentPlanId);
  const hasPremier = planHasUnlimitedUsage(currentPlanId);
  const planLabel = getPlanLabel(currentPlanId);
  const proPlanLabel = getPlanLabel(PLAN_IDS.PRO);
  const premierPlanLabel = getPlanLabel(PLAN_IDS.PREMIER);
  const nextUpgradePlanLabel = currentPlanId === PLAN_IDS.PRO ? premierPlanLabel : proPlanLabel;
  const autofillLimitReachedMessage = currentPlanId === PLAN_IDS.PRO
    ? `Autofill limit reached. Upgrade to ${nextUpgradePlanLabel} for unlimited runs.`
    : `Autofill limit reached. Upgrade to ${nextUpgradePlanLabel} for more.`;
  const exportLimitReachedMessage = currentPlanId === PLAN_IDS.PRO
    ? `${planLabel} export limit reached. Upgrade to ${nextUpgradePlanLabel} for unlimited exports.`
    : `${planLabel} export limit reached. Upgrade to ${nextUpgradePlanLabel} for more exports.`;

  const clearLocalPlans = () => {
    if (typeof window === "undefined") return;
    Object.values(PLAN_LOCAL_STORAGE_KEYS).forEach((key) => safeStorageRemove(key));
    setUsageTick((t) => t + 1);
  };

  const markPlan = async (planId) => {
    const normalizedPlanId = normalizePlanId(planId);
    if (typeof window !== "undefined") {
      Object.values(PLAN_LOCAL_STORAGE_KEYS).forEach((key) => safeStorageRemove(key));
    }
    setUsageTick((t) => t + 1);
    setShowPremiumBanner(false);
  };

  const usageKey = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    return `rentmax_usage_${now.getFullYear()}-${month}`;
  };
  const readUsage = () => {
    if (typeof window === "undefined") return { exports: 0, autofill: 0 };
    try {
      const raw = safeStorageGet(usageKey());
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        exports: Number(parsed.exports) || 0,
        autofill: Number(parsed.autofill) || 0,
      };
    } catch {
      return { exports: 0, autofill: 0 };
    }
  };
  const writeUsage = (next) => {
    if (typeof window === "undefined") return;
    safeStorageSet(usageKey(), JSON.stringify(next));
    setUsageTick((t) => t + 1);
  };
  const usage = useMemo(() => readUsage(), [usageTick]);

  const canUseUsage = (field, limit, onBlocked) => {
    if (limit === Infinity) return true;
    const current = readUsage();
    if (current[field] >= limit) {
      if (onBlocked) onBlocked();
      if (user) setShowPremiumBanner(true);
      return false;
    }
    return true;
  };
  const incrementUsage = (field, limit) => {
    if (limit === Infinity) return;
    const current = readUsage();
    const next = { ...current, [field]: current[field] + 1 };
    writeUsage(next);
  };
  const consumeUsage = (field, limit, onBlocked) => {
    const ok = canUseUsage(field, limit, onBlocked);
    if (!ok) return false;
    incrementUsage(field, limit);
    return true;
  };

  const startJob = (type, label, meta = {}) => {
    const id = generateSecureId();
    const entry = {
      id,
      type,
      label,
      status: "running",
      progress: 0,
      startedAt: new Date().toISOString(),
      meta,
    };
    setJobs((prev) => [entry, ...prev].slice(0, 8));
    return id;
  };
  const updateJob = (id, patch) => {
    setJobs((prev) => prev.map((job) => (job.id === id ? { ...job, ...patch } : job)));
  };
  const finishJob = (id, status = "completed") => {
    updateJob(id, { status, progress: 100, finishedAt: new Date().toISOString() });
    setTimeout(() => {
      setJobs((prev) => prev.filter((job) => job.id !== id));
    }, 6000);
  };
  const startExportProgress = (label) => {
    const id = generateSecureId();
    setExportProgress({ id, label, pct: 8 });
    const t1 = setTimeout(() => setExportProgress((prev) => (prev?.id === id ? { ...prev, pct: 45 } : prev)), 200);
    const t2 = setTimeout(() => setExportProgress((prev) => (prev?.id === id ? { ...prev, pct: 75 } : prev)), 550);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      setExportProgress((prev) => (prev?.id === id ? { ...prev, pct: 100 } : prev));
      setTimeout(() => {
        setExportProgress((prev) => (prev?.id === id ? null : prev));
      }, 900);
    };
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const dismissed = safeSessionGet("rentmax_dismissed_login_prompt");
    if (dismissed || user) return;
    const timer = window.setTimeout(() => {
      const dismissedNow = safeSessionGet("rentmax_dismissed_login_prompt");
      if (!dismissedNow && !user) setShowAuthModal(true);
    }, 60000);
    return () => window.clearTimeout(timer);
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const dismissed = safeSessionGet("rentmax_dismissed_premium_banner");
    if (dismissed || hasPremier || !user || view === "pricing") return;
    const timer = window.setTimeout(() => {
      if (!hasPremier && user && view !== "pricing") setShowPremiumBanner(true);
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [hasPremier, user, view]);

  useEffect(() => {
    if (hasPremier || !user || view === "pricing") setShowPremiumBanner(false);
  }, [hasPremier, user, view]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("auth") === "error") {
      const message = safeStorageGet(AUTH_ERROR_KEY)
        || "Google sign-in could not be completed. Check the Supabase redirect URL settings and try again.";
      safeStorageRemove(AUTH_ERROR_KEY);
      setAuthMode("signin");
      setAuthError(message);
      setShowAuthModal(true);
      params.delete("auth");
      const next = params.toString();
      window.history.replaceState({}, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
      return;
    }
    if (params.get("account") !== "1") return;
    setPage("account");
    params.delete("account");
    const next = params.toString();
    window.history.replaceState({}, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
  }, []);

  useEffect(() => {
    if (view !== "account") return;
    setAccountTab(user ? "user" : "settings");
  }, [view, user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const checkoutStatus = params.get("checkout");
    const legacyPaid = params.get("paid") === "1";
    if (checkoutStatus !== "success" && checkoutStatus !== "canceled" && !legacyPaid) return;

    const cleanupCheckoutParams = () => {
      params.delete("paid");
      params.delete("tier");
      params.delete("checkout");
      params.delete("session_id");
      const next = params.toString();
      window.history.replaceState({}, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
    };

    if (checkoutStatus === "canceled") {
      setProStatusNote("Checkout canceled. No plan changes were made.");
      cleanupCheckoutParams();
      return;
    }

    if (!user) {
      setShowAuthModal(true);
      setAuthError("Sign in to refresh your billing status.");
      return;
    }

    setPage("account");
    setAccountTab("subscription");
    setProStatusNote("Checkout complete. Refreshing your billing status.");
    loadBillingInfo().then((refreshed) => {
      setProStatusNote(refreshed ? "Checkout complete. Billing status refreshed." : "Checkout complete. Billing status did not refresh yet.");
      cleanupCheckoutParams();
    });
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!scenariosLoaded) return;
    const params = new URLSearchParams(window.location.search);
    const token = params.get("share");
    if (!token) return;
    const entry = shareTokens[token];
    if (!entry) return;
    setShareContext(entry);
    if (entry.orgId) setActiveOrgId(entry.orgId);
    setPage("rentmax");
    loadScenario(entry.id);
    params.delete("share");
    const next = params.toString();
    window.history.replaceState({}, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
  }, [shareTokens, scenariosLoaded]);

  useEffect(() => {
    if (!isReadOnly) setReadOnlyNotice("");
  }, [isReadOnly]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname !== "/auth/callback") return;
    if (!supabase) return;
    const completeOAuthCallback = async () => {
      const fail = (message) => {
        safeStorageSet(AUTH_ERROR_KEY, message || "Google sign-in could not be completed.");
        window.location.replace("/?auth=error");
      };
      const waitForSession = async () => {
        for (let attempt = 0; attempt < 10; attempt += 1) {
          const { data, error } = await supabase.auth.getSession();
          if (error) throw error;
          if (data?.session?.user) return data.session;
          await new Promise((resolve) => window.setTimeout(resolve, 250));
        }
        return null;
      };

      try {
        const queryParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const authError = queryParams.get("error_description")
          || hashParams.get("error_description")
          || queryParams.get("error")
          || hashParams.get("error");
        if (authError) {
          fail(authError);
          return;
        }

        const code = queryParams.get("code");
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        if (code && typeof supabase.auth.exchangeCodeForSession === "function") {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (accessToken && refreshToken && typeof supabase.auth.setSession === "function") {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) throw error;
        }

        const session = await waitForSession();
        if (!session) {
          fail(`Google sign-in returned to RentMax, but no session was created. Add ${getAuthCallbackUrl()} to Supabase Auth redirect URLs and try again.`);
          return;
        }

        const redirectPath = safeStorageGet(AUTH_REDIRECT_PATH_KEY) || "/rentmax";
        safeStorageRemove(AUTH_REDIRECT_PATH_KEY);
        window.location.replace(redirectPath.startsWith("/") ? redirectPath : "/rentmax");
      } catch (error) {
        fail(getSupabaseAuthErrorMessage(error));
      }
    };
    completeOAuthCallback();
  }, []);

  useEffect(() => {
    if (!user) return;
    if (billingStatus !== "idle" || billingInfo) return;
    loadBillingInfo();
  }, [user?.id, billingStatus, billingInfo]);

  useEffect(() => {
    if (view !== "account") return;
    if (!user) return;
    if (accountTab !== "subscription") return;
    if (billingStatus !== "idle" || billingInfo) return;
    loadBillingInfo();
  }, [view, user, accountTab, billingStatus, billingInfo]);

  useEffect(() => {
    if (isEnterprise && view === "pricing") {
      setPage("account");
    }
  }, [isEnterprise, view]);

  const handleGoogleCredential = async (response) => {
    if (!supabase) {
      setAuthError(supabaseConfigError || "Supabase is not configured.");
      return;
    }
    const token = response?.credential;
    if (!token) {
      setAuthError("Google did not return an ID token. Try again.");
      return;
    }
    setAuthStatus("loading");
    setAuthError("");
    setAuthInfo("");
    if (typeof window !== "undefined") {
      safeStorageSet(AUTH_REDIRECT_PATH_KEY, getPostAuthRedirectPath());
    }
    try {
      const { error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token,
      });
      if (error) setAuthError(getSupabaseAuthErrorMessage(error));
      else {
        setAuthInfo("");
        setShowAuthModal(false);
      }
    } catch (error) {
      setAuthError(getSupabaseAuthErrorMessage(error));
    } finally {
      setAuthStatus("idle");
    }
  };

  useEffect(() => {
    if (!showAuthModal || user) return undefined;
    const target = googleButtonRef.current;
    if (!target) return undefined;

    target.innerHTML = "";
    if (!GOOGLE_CLIENT_ID) return undefined;

    let canceled = false;
    loadGoogleIdentityScript()
      .then((google) => {
        if (canceled || !google?.accounts?.id || !googleButtonRef.current) return;
        const buttonTarget = googleButtonRef.current;
        const width = Math.max(200, Math.min(400, Math.round(buttonTarget.getBoundingClientRect().width || 360)));
        buttonTarget.innerHTML = "";
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredential,
          ux_mode: "popup",
        });
        google.accounts.id.renderButton(buttonTarget, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: authMode === "signup" ? "signup_with" : "continue_with",
          shape: "rectangular",
          logo_alignment: "left",
          width,
        });
      })
      .catch((error) => {
        if (!canceled) {
          setAuthError(error?.message || "Google sign-in failed to load.");
        }
      });

    return () => {
      canceled = true;
      if (target) target.innerHTML = "";
    };
  }, [showAuthModal, user, authMode]);

  const signInWithEmail = async () => {
    if (!supabase) {
      setAuthError(supabaseConfigError || "Supabase is not configured.");
      return;
    }
    if (!authEmail.trim() || !authPassword) {
      setAuthError("Enter your email and password.");
      return;
    }
    setAuthStatus("loading");
    setAuthError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password: authPassword,
      });
      if (error) setAuthError(getSupabaseAuthErrorMessage(error));
      else {
        setAuthInfo("");
        setShowAuthModal(false);
      }
    } catch (error) {
      setAuthError(getSupabaseAuthErrorMessage(error));
    } finally {
      setAuthStatus("idle");
    }
  };

  const signInWithMagicLink = async () => {
    if (!supabase) {
      setAuthError(supabaseConfigError || "Supabase is not configured.");
      return;
    }
    if (!authEmail.trim()) {
      setAuthError("Enter your email first.");
      return;
    }
    setAuthStatus("loading");
    setAuthError("");
    setAuthInfo("");
    setShowResendVerification(false);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: authEmail.trim(),
        options: {
          emailRedirectTo: getAuthCallbackUrl(),
        },
      });
      if (error) {
        setAuthError(getSupabaseAuthErrorMessage(error));
        return;
      }
      setAuthInfo("Sign-in link sent. Check your inbox to continue.");
      setShowResendVerification(true);
    } catch (error) {
      setAuthError(getSupabaseAuthErrorMessage(error));
    } finally {
      setAuthStatus("idle");
    }
  };

  const signUpWithEmail = async () => {
    if (!supabase) {
      setAuthError(supabaseConfigError || "Supabase is not configured.");
      return;
    }
    if (!authEmail.trim() || !authPassword) {
      setAuthError("Enter your email and password.");
      return;
    }
    if (authPassword.length < 8) {
      setAuthError("Password must be at least 8 characters.");
      return;
    }
    setAuthStatus("loading");
    setAuthError("");
    setAuthInfo("");
    const first = authFirstName.trim();
    const last = authLastName.trim();
    try {
      const { data, error } = await supabase.auth.signUp({
        email: authEmail,
        password: authPassword,
        options: {
          data: {
            first_name: first || undefined,
            last_name: last || undefined,
            full_name: (first || last) ? `${first} ${last}`.trim() : undefined,
          },
        },
      });
      if (error) {
        setAuthError(getSupabaseAuthErrorMessage(error));
        return;
      }
      if (!data?.session) {
        setAuthMode("signin");
        setAuthInfo("Verification email sent. Confirm your email before signing in.");
        return;
      }
      setShowAuthModal(false);
    } catch (error) {
      setAuthError(getSupabaseAuthErrorMessage(error));
    } finally {
      setAuthStatus("idle");
    }
  };

  const resendVerificationEmail = async (emailArg) => {
    const email = String(emailArg || authEmail || user?.email || "").trim();
    if (!supabase) {
      setAuthError(supabaseConfigError || "Supabase is not configured.");
      return;
    }
    if (!email) {
      setAuthError("Enter your email first.");
      return;
    }
    setAuthStatus("loading");
    setAuthError("");
    setAuthInfo("");
    try {
      const resendFn = supabase.auth?.resend;
      if (typeof resendFn !== "function") {
        setAuthError("Verification resend is unavailable.");
        return;
      }
      const { error } = await resendFn({
        type: "signup",
        email,
        options: {
          emailRedirectTo: getAuthCallbackUrl(),
        },
      });
      if (error) {
        setAuthError(getSupabaseAuthErrorMessage(error));
        return;
      }
      setAuthInfo("Verification email resent.");
    } catch (error) {
      setAuthError(getSupabaseAuthErrorMessage(error));
    } finally {
      setAuthStatus("idle");
    }
  };


  const signOut = async () => {
    if (!supabase) return;
    const currentId =
      typeof window !== "undefined" ? safeStorageGet("rentmax_session_id") : null;
    await supabase.auth.signOut();
    if (currentId) {
      setActiveSessions((prev) => prev.filter((session) => session.id !== currentId));
    }
    clearLocalPlans();
  };

  const revokeSession = (sessionId) => {
    if (!sessionId) return;
    const ok = window.confirm("Revoke this session?");
    if (!ok) return;
    setActiveSessions((prev) => prev.filter((session) => session.id !== sessionId));
  };

  const signOutOtherSessions = async () => {
    const ok = window.confirm("Sign out all other sessions?");
    if (!ok) return;
    const currentId =
      typeof window !== "undefined" ? safeStorageGet("rentmax_session_id") : null;
    setActiveSessions((prev) => prev.filter((session) => session.id === currentId));
    const signOutFn = supabase?.auth?.signOut;
    if (typeof signOutFn === "function") {
      try {
        await signOutFn({ scope: "others" });
      } catch {}
    }
  };

  const refreshMfaState = async () => {
    const mfaApi = supabase?.auth?.mfa;
    if (!mfaApi || typeof mfaApi.listFactors !== "function") return;
    const { data, error } = await mfaApi.listFactors();
    if (error) return;
    const all = Array.isArray(data?.all) ? data.all : [];
    const totp = Array.isArray(data?.totp) ? data.totp : [];
    const factors = [...all, ...totp];
    const verified = factors.find((item) => item.status === "verified");
    setTwoFactorEnabled(Boolean(verified));
    setMfaFactorId(verified?.id || factors[0]?.id || "");
  };

  const enableMfa = async () => {
    const mfaApi = supabase?.auth?.mfa;
    if (!mfaApi || typeof mfaApi.enroll !== "function") {
      setMfaError("MFA is unavailable in this environment.");
      return;
    }
    setMfaStatus("loading");
    setMfaError("");
    setMfaQrCode("");
    try {
      const { data, error } = await mfaApi.enroll({
        factorType: "totp",
        friendlyName: "RentMax AI Authenticator",
      });
      if (error) {
        setMfaStatus("error");
        setMfaError(error.message || "Unable to start 2FA setup.");
        return;
      }
      setMfaFactorId(data?.id || "");
      setMfaQrCode(data?.totp?.qr_code || data?.totp?.uri || "");
      setMfaStatus("idle");
    } catch (error) {
      setMfaStatus("error");
      setMfaError(error?.message || "Unable to start 2FA setup.");
    }
  };

  const verifyMfa = async () => {
    const mfaApi = supabase?.auth?.mfa;
    if (!mfaApi) {
      setMfaError("MFA is unavailable in this environment.");
      return;
    }
    if (!mfaFactorId || !mfaCode.trim()) {
      setMfaError("Enter the 6-digit code to verify.");
      return;
    }
    setMfaStatus("loading");
    setMfaError("");
    try {
      let error = null;
      if (typeof mfaApi.challengeAndVerify === "function") {
        const res = await mfaApi.challengeAndVerify({
          factorId: mfaFactorId,
          code: mfaCode.trim(),
        });
        error = res?.error || null;
      } else if (typeof mfaApi.challenge === "function" && typeof mfaApi.verify === "function") {
        const challenge = await mfaApi.challenge({ factorId: mfaFactorId });
        if (challenge?.error) {
          error = challenge.error;
        } else {
          const verifyRes = await mfaApi.verify({
            factorId: mfaFactorId,
            challengeId: challenge?.data?.id,
            code: mfaCode.trim(),
          });
          error = verifyRes?.error || null;
        }
      } else {
        error = { message: "MFA verification methods are unavailable." };
      }
      if (error) {
        setMfaStatus("error");
        setMfaError(error.message || "Unable to verify 2FA.");
        return;
      }
      setMfaStatus("success");
      setMfaCode("");
      setTwoFactorEnabled(true);
      await refreshMfaState();
    } catch (error) {
      setMfaStatus("error");
      setMfaError(error?.message || "Unable to verify 2FA.");
    }
  };

  const disableMfa = async () => {
    const mfaApi = supabase?.auth?.mfa;
    if (!mfaApi || typeof mfaApi.unenroll !== "function") {
      setTwoFactorEnabled(false);
      setMfaQrCode("");
      setMfaCode("");
      return;
    }
    if (!mfaFactorId) {
      setMfaError("No factor to disable.");
      return;
    }
    setMfaStatus("loading");
    setMfaError("");
    try {
      const { error } = await mfaApi.unenroll({ factorId: mfaFactorId });
      if (error) {
        setMfaStatus("error");
        setMfaError(error.message || "Unable to disable 2FA.");
        return;
      }
      setTwoFactorEnabled(false);
      setMfaFactorId("");
      setMfaQrCode("");
      setMfaCode("");
      setMfaStatus("success");
    } catch (error) {
      setMfaStatus("error");
      setMfaError(error?.message || "Unable to disable 2FA.");
    }
  };

  const loadBillingInfo = async () => {
    if (!user) return;
    setBillingStatus("loading");
    setBillingError("");
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token || "";
      const { data } = await requestJson(
        `${API_BASE}/api/billing-info`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ email: user.email, userId: user.id }),
        },
        { retries: 2, cacheKey: `billing:${user.id}`, cacheTtlMs: 30000 }
      );
      setBillingInfo(data);
      logEvent("billing.info", { status: data?.subscription?.status || "unknown" });
      const status = data?.subscription?.status || null;
      const active = status && ["active", "trialing", "past_due"].includes(status);
      const planFromStripe = data?.subscription?.plan || null;
      if (!active) {
        clearLocalPlans();
      } else if (planFromStripe && supabase && user) {
        await markPlan(planFromStripe);
      }
      setBillingStatus("idle");
      return true;
    } catch (err) {
      setBillingStatus("error");
      const message = supportMessage(err, "Unable to load billing info.");
      setBillingError(message);
      logEvent("billing.error", { error: message });
      return false;
    }
  };

  const openBillingPortal = async () => {
    if (!user) {
      setShowAuthModal(true);
      setAuthError("Sign in to manage billing.");
      return;
    }
    setPortalStatus("loading");
    setPortalError("");
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token || "";
      const { data } = await requestJson(
        `${API_BASE}/api/create-portal-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ email: user.email, userId: user.id }),
        },
        { retries: 2 }
      );
      if (data?.url) {
        logEvent("billing.portal.open", {});
        window.location.href = data.url;
      } else {
        throw new Error("Unable to open billing portal.");
      }
      setPortalStatus("idle");
    } catch (err) {
      setPortalStatus("error");
      const message = supportMessage(err, "Unable to open billing portal.");
      setPortalError(message);
      logEvent("billing.portal.error", { error: message });
    }
  };

  const updatePassword = async () => {
    if (!supabase || !user) {
      setPasswordError("Sign in to update your password.");
      return;
    }
    if (!passwordNew || passwordNew.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }
    if (passwordNew !== passwordConfirm) {
      setPasswordError("Passwords do not match.");
      return;
    }
    setPasswordStatus("loading");
    setPasswordError("");
    const { error } = await supabase.auth.updateUser({ password: passwordNew });
    if (error) {
      setPasswordStatus("error");
      setPasswordError(error.message);
      return;
    }
    setPasswordStatus("success");
    setPasswordNew("");
    setPasswordConfirm("");
  };

  const updateProfile = async () => {
    if (!supabase || !user) {
      setProfileError("Sign in to update your profile.");
      return;
    }
    if (!profileFirstName.trim() || !profileLastName.trim()) {
      setProfileError("Enter your first and last name.");
      return;
    }
    setProfileStatus("loading");
    setProfileError("");
    const first = profileFirstName.trim();
    const last = profileLastName.trim();
    const { error } = await supabase.auth.updateUser({
      data: {
        first_name: first,
        last_name: last,
        full_name: `${first} ${last}`.trim(),
      },
    });
    if (error) {
      setProfileStatus("error");
      setProfileError(error.message);
      return;
    }
    setProfileSavedName({ first, last });
    setProfileStatus("success");
  };

  const syncToCloud = async () => {
    if (!supabase || !user) {
      setCloudError("Sign in to sync.");
      return;
    }
    const jobId = startJob("sync", "Sync to cloud", { count: scenarios.length });
    setCloudStatus("loading");
    setCloudError("");
    const payload = scenarios.map((s) => ({
      user_id: user.id,
      scenario_id: s.id,
      name: s.name,
      values: s.values,
      created_at: s.createdAt,
      updated_at: new Date().toISOString(),
      tags: Array.isArray(s.tags) ? s.tags : [],
      history: Array.isArray(s.history) ? s.history : [],
      org_id: s.orgId || activeOrgId,
    }));
    const { error } = await supabase
      .from("rentmax_scenarios")
      .upsert(payload, { onConflict: "user_id,scenario_id" });
    setCloudStatus("idle");
    if (error) {
      setCloudError(error.message);
      finishJob(jobId, "error");
      return;
    }
    finishJob(jobId);
  };

  const loadFromCloud = async () => {
    if (!supabase || !user) {
      setCloudError("Sign in to load.");
      return;
    }
    const jobId = startJob("sync", "Load from cloud");
    setCloudStatus("loading");
    setCloudError("");
    const { data, error } = await supabase
      .from("rentmax_scenarios")
      .select("scenario_id,name,values,created_at,updated_at,tags,history,org_id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setCloudStatus("idle");
    if (error) {
      setCloudError(error.message);
      finishJob(jobId, "error");
      return;
    }
    const next = (data || []).map((row) => ({
      id: row.scenario_id,
      name: row.name,
      values: row.values || {},
      createdAt: row.created_at,
      updatedAt: row.updated_at || row.created_at,
      tags: Array.isArray(row.tags) ? row.tags : [],
      history: Array.isArray(row.history) ? row.history : [],
      notes: typeof row.notes === "string" ? row.notes : "",
      attachments: Array.isArray(row.attachments) ? row.attachments : [],
      timeline: Array.isArray(row.timeline) ? row.timeline : [],
      deletedAt: row.deleted_at || null,
      deletedBy: row.deleted_by || "",
      orgId: row.org_id || activeOrgId,
    }));
    setScenarios(next);
    saveLS(next);
    setSelectedId(next[0]?.id || "");
    finishJob(jobId);
  };

  const runAutofill = async (addr, selected = null) => {
    if (requireGuestAnalysisAvailable()) return;
    if (guardReadOnly()) return;
    const address = (addr || form.address || "").trim();
    if (!address) {
      setAutofillError("Enter an address first.");
      setLookupError("Enter an address first.");
      return;
    }
    const unsupportedMessage = getUnsupportedAutofillMessage(address, selected?.raw || null);
    if (unsupportedMessage) {
      setAutofillStatus("error");
      setLookupStatus("error");
      setAutofillError(unsupportedMessage);
      setLookupError(unsupportedMessage);
      logEvent("autofill.blocked", { address, reason: "unsupported_country" });
      return;
    }
    const selectedPayload = selected || makeSelectedAddress(address);
    setSelectedAddress(selectedPayload);
    const ok = canUseUsage("autofill", autofillLimit, () =>
      setAutofillError(autofillLimitReachedMessage)
    );
    if (!ok) {
      logEvent("autofill.blocked", { address, reason: "limit" });
      return;
    }
    setAutofillStatus("loading");
    setLookupStatus("searching");
    setAutofillError("");
    setLookupError("");
    setAiSummaryError("");
    setAiSummary("");
    setAiSummaryData(null);
    setAnalysisSnapshot(null);
    setAnalysisGeneratedAt(null);
    setAnalysisWarnings([]);
    setAnalysisNotice("");
    setManualPropertyData(makeManualDefaults(address));
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), LOOKUP_TIMEOUT_MS);
    try {
      const qs = new URLSearchParams({ address }).toString();
      const { data: json } = await requestJson(
        `${API_BASE}/api/estimates?${qs}`,
        { signal: controller.signal },
        {
          retries: 3,
          baseDelayMs: 400,
          maxDelayMs: 4500,
          cacheKey: `autofill:${address.toLowerCase()}`,
          cacheTtlMs: 1000 * 60 * 20,
        }
      );
      window.clearTimeout(timeout);
      const hasSpecs = hasUsablePropertySpecs(json);
      const dataAvailability = json?.dataAvailability || {};
      if (!json || (!hasSpecs && !json?.estRent && !json?.rentEstimate && !json?.rent)) {
        const message = "We couldn’t find full property data for this address. You can enter the details manually.";
        setLookupStatus("not_found");
        setAutofillStatus("error");
        setLookupError(message);
        setAutofillError(message);
        setManualPropertyData(makeManualDefaults(address, json || {}));
        setAutofillMeta(null);
        return;
      }
      const nextMeta = extractAutofillMeta(json);
      setAutofillMeta(nextMeta);

      if (json?.beds != null) setFieldExternal("beds", String(json.beds));
      if (json?.baths != null) setFieldExternal("baths", String(json.baths));
      if (json?.sqft != null) setFieldExternal("sqft", String(json.sqft));

      const rentEstimate =
        json?.rentEvidence?.suggestedRent ??
        json?.estRent ??
        json?.rentEstimate ??
        json?.rent ??
        null;

      if (rentEstimate != null) setFieldExternal("targetRent", String(rentEstimate));

      const priceEstimate =
        json?.zestimate ??
        json?.price ??
        json?.homeValue ??
        json?.propertyValue ??
        null;

      if (priceEstimate != null) {
        const normalized = Number.isFinite(priceEstimate) ? priceEstimate : toNum(priceEstimate);
        if (Number.isFinite(normalized)) {
          setFieldExternal("purchasePrice", maskThousands(String(normalized)));
        }
      }
      if (dataAvailability.propertyData === false || !hasSpecs) {
        const firstWarning = Array.isArray(json?.warnings) ? json.warnings[0] : null;
        const message = typeof firstWarning === "string"
          ? firstWarning
          : firstWarning?.message || "Property specs were incomplete. Add the missing details manually to finish the analysis.";
        setLookupStatus("manual");
        setLookupError(message);
        setManualPropertyData(makeManualDefaults(address, json));
      } else {
        setLookupStatus("found");
        setLookupError("");
      }
      setAiSummary("");
      setAiSummaryData(null);
      setAiSummaryError("");
      setAutofillStatus("success");
      setAnalysisNotice("Autofill is ready. Review the fields, edit anything that looks off, then generate the analysis.");
      setRentmaxTab("underwrite");
      incrementUsage("autofill");
      logEvent("autofill.success", { address });
    } catch (err) {
      window.clearTimeout(timeout);
      setAutofillStatus("error");
      const isMissingAutofillConfig = err?.code === "CONFIG_RAPIDAPI_KEY_MISSING";
      const message = isMissingAutofillConfig
        ? "Autofill is not configured yet. Enter the property details manually or contact support."
        : err?.name === "AbortError"
          ? "Lookup took too long. You can retry or continue with manual entry."
          : supportMessage(err, "Autofill failed.");
      const issue = isMissingAutofillConfig ? "manual" : getLookupIssue(err);
      setLookupStatus(issue);
      setLookupError(message);
      setAutofillError(message);
      setAiSummary("");
      setAiSummaryData(null);
      setAutofillMeta(null);
      setManualPropertyData(makeManualDefaults(address));
      logEvent("autofill.error", { address, error: message });
    }
  };

  const continueWithManualEntry = () => {
    if (requireGuestAnalysisAvailable()) return;
    if (guardReadOnly()) return;
    const streetAddress = String(manualPropertyData.streetAddress || "").trim();
    const city = String(manualPropertyData.city || "").trim();
    const state = String(manualPropertyData.state || "").trim().toUpperCase();
    const zip = String(manualPropertyData.zip || "").trim();
    const address = [streetAddress, city, [state, zip].filter(Boolean).join(" ")]
      .filter(Boolean)
      .join(", ");
    const nextValues = {
      ...form,
      address: address || selectedAddress?.label || form.address,
      beds: manualPropertyData.beds || form.beds,
      baths: manualPropertyData.baths || form.baths,
      sqft: manualPropertyData.sqft || form.sqft,
      targetRent: manualPropertyData.targetRent || form.targetRent || "0",
      purchasePrice: manualPropertyData.purchasePrice || form.purchasePrice,
      propertyTaxAnnual: manualPropertyData.propertyTaxAnnual || form.propertyTaxAnnual,
      insurance: manualPropertyData.insurance || form.insurance,
      hoa: manualPropertyData.hoa || form.hoa,
      maintenance: manualPropertyData.maintenance || form.maintenance,
    };
    setForm(nextValues);
    const manualCalc = runCalc(nextValues);
    const manualMeta = {
      source: "manual",
      matchedAddress: address || selectedAddress?.label || "",
      manual: true,
      dataAvailability: { propertyData: false, rentComps: Boolean(autofillMeta?.compsCount), manualData: true },
      sources: {
        propertyData: "User-entered values",
        rentEstimate: autofillMeta?.compsCount ? "nearby rental comps plus user-entered values" : "User-entered values",
        assumptions: "User-entered values",
      },
      generatedAt: new Date().toISOString(),
      compsCount: autofillMeta?.compsCount || 0,
    };
    setAutofillMeta(manualMeta);
    setAiSummaryData(buildManualAiSummary(nextValues, manualCalc, Boolean(autofillMeta?.compsCount)));
    setAiSummary("Manual analysis generated from user-entered property details.");
    setAiSummaryError("");
    setAnalysisSnapshot(null);
    setAnalysisGeneratedAt(null);
    setAnalysisWarnings([]);
    setAnalysisNotice("Manual details were added. Review the fields, then generate the analysis.");
    setLookupStatus("manual");
    setLookupError("");
    setAutofillStatus("success");
    setRentmaxTab("underwrite");
    logEvent("autofill.manual_continue", { address: nextValues.address });
  };

  const saveScenario = () => {
    if (requireSignedIn("Create an account or sign in to save reports.")) return;
    if (guardReadOnly()) return;
    const reportValues = analysisReady ? analysisValues : form;
    const nextErrors = {};
    if (!String(reportValues.address || "").trim()) {
      nextErrors.address = "Add an address before saving a report.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }
    setFormErrors({});
    const nextIndex = scenarios.length + 1;
    const fallbackName = `Property ${nextIndex}`;
    const name = (scenarioName || fallbackName).trim() || fallbackName;
    const id = `${Date.now()}`;
    const nowIso = new Date().toISOString();
    const item = {
      id,
      name,
      values: reportValues,
      propertyMeta: autofillMeta ? { ...autofillMeta } : null,
      aiSummary,
      aiSummaryData,
      createdAt: nowIso,
      updatedAt: nowIso,
      tags: [],
      history: [],
      notes: "",
      attachments: [],
      timeline: [makeTimelineEntry("create", { name })],
      deletedAt: null,
      deletedBy: "",
      orgId: activeOrgId,
    };
    const next = [item, ...scenarios];
    setScenarios(next); saveLS(next); setSelectedId(id);
    setLastSavedSnapshot(JSON.stringify(reportValues));
    setLastSavedAt(new Date().toISOString());
    if (shouldShowNps()) {
      setShowNpsPrompt(true);
      setNpsStatus("idle");
    }
    logEvent("report.create", { id, name });
  };
  const loadScenario = (id) => {
    const item = scenariosForOrg.find((s) => s.id === id) || scenarios.find((s) => s.id === id && !s.deletedAt);
    if (!item) return;
    const loadedValues = normalizeSavedValues(item.values || {});
    setForm(loadedValues); setSelectedId(id); setScenarioName(item.name || "");
    setAnalysisSnapshot({ ...loadedValues });
    setAnalysisGeneratedAt(item.updatedAt || item.createdAt || new Date().toISOString());
    setAnalysisWarnings([]);
    setAnalysisNotice("");
    setAutofillMeta(item.propertyMeta || null);
    setAiSummary(item.aiSummary || "");
    setAiSummaryData(item.aiSummaryData || normalizeAiPayload(item.aiSummary || ""));
    setAiSummaryError("");
    setLookupStatus(item.propertyMeta?.manual ? "manual" : item.propertyMeta ? "found" : "idle");
    setLookupError("");
    setSelectedAddress(loadedValues.address ? makeSelectedAddress(loadedValues.address) : null);
    setLastSavedSnapshot(JSON.stringify(loadedValues));
    setLastSavedAt(item.createdAt || null);
    setFormErrors({});
    setRentmaxTab("analysis");
    if (activeField) setActiveField(activeField);
    logEvent("report.view", { id: item.id, name: item.name });
  };
  const queueUndo = (ids, label) => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoToast({ ids, label });
    undoTimerRef.current = setTimeout(() => {
      setUndoToast(null);
    }, 7000);
  };
  const restoreScenarios = (ids) => {
    if (!ids || ids.length === 0) return;
    const next = scenarios.map((s) => ids.includes(s.id)
      ? { ...s, deletedAt: null, deletedBy: "", timeline: appendTimeline(s, makeTimelineEntry("restore")) }
      : s);
    setScenarios(next);
    saveLS(next);
    setUndoToast(null);
  };
  const purgeScenarios = (ids) => {
    if (!ids || ids.length === 0) return;
    const ok = window.confirm("Permanently delete these reports? This cannot be undone.");
    if (!ok) return;
    const next = scenarios.filter((s) => !ids.includes(s.id));
    setScenarios(next);
    saveLS(next);
    setUndoToast(null);
  };
  const softDeleteScenarios = (ids, reason = "delete") => {
    if (!ids || ids.length === 0) return;
    const nowIso = new Date().toISOString();
    const next = scenarios.map((s) => ids.includes(s.id)
      ? {
          ...s,
          deletedAt: nowIso,
          deletedBy: user?.email || "",
          timeline: appendTimeline(s, makeTimelineEntry("delete", { reason })),
        }
      : s);
    setScenarios(next);
    saveLS(next);
    setSelectedId((prev) => (ids.includes(prev) ? (next.find((s) => !s.deletedAt)?.id || "") : prev));
    queueUndo(ids, ids.length > 1 ? `${ids.length} reports deleted` : "Report deleted");
    ids.forEach((id) => logEvent("report.delete", { id }));
  };
  const deleteScenario = () => {
    if (!selectedId) return;
    if (guardReadOnly()) return;
    const scenario = scenarios.find((s) => s.id === selectedId);
    const ok = window.confirm(`Delete "${scenario?.name || "this report"}"? You can undo from Trash.`);
    if (!ok) return;
    softDeleteScenarios([selectedId], "single");
  };
  const deleteReportById = (id) => {
    if (guardReadOnly()) return;
    const scenario = scenarios.find((s) => s.id === id);
    const ok = window.confirm(`Delete "${scenario?.name || "this report"}"? You can undo from Trash.`);
    if (!ok) return;
    softDeleteScenarios([id], "single");
  };
  const renameScenario = () => {
    if (!selectedId) return;
    if (guardReadOnly()) return;
    const name = (scenarioName || "Report").trim();
    const next = scenarios.map((s) => s.id === selectedId
      ? { ...s, name, timeline: appendTimeline(s, makeTimelineEntry("rename", { from: s.name, to: name })) }
      : s);
    setScenarios(next); saveLS(next);
    logEvent("report.rename", { id: selectedId, name });
  };
  const updateScenarioById = (id, updater) => {
    if (guardReadOnly()) return;
    const next = scenarios.map((s) => {
      if (s.id !== id) return s;
      const patch = typeof updater === "function" ? updater(s) : updater;
      return { ...s, ...patch, values: patch?.values ? patch.values : s.values };
    });
    setScenarios(next); saveLS(next);
  };
  const duplicateScenario = (id) => {
    const s = scenarios.find((x) => x.id === id);
    if (!s) return;
    if (guardReadOnly()) return;
    const copy = {
      ...s,
      id: `${Date.now()}`,
      name: `${s.name} (copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      history: Array.isArray(s.history) ? [...s.history] : [],
      timeline: [makeTimelineEntry("duplicate", { from: s.id, name: s.name })],
      deletedAt: null,
      deletedBy: "",
      orgId: s.orgId || activeOrgId,
    };
    const next = [copy, ...scenarios];
    setScenarios(next); saveLS(next);
    logEvent("report.duplicate", { id, newId: copy.id });
  };
  const pushHistory = (scenario) => {
    const history = Array.isArray(scenario.history) ? scenario.history : [];
    const entry = {
      id: generateSecureId(),
      name: scenario.name,
      values: scenario.values,
      savedAt: new Date().toISOString(),
    };
    return [entry, ...history].slice(0, 20);
  };
  const updateCurrentScenario = () => {
    if (requireSignedIn("Create an account or sign in to save reports.")) return;
    if (guardReadOnly()) return;
    const reportValues = analysisReady ? analysisValues : form;
    if (!selectedId) {
      saveScenario();
      return;
    }
    updateScenarioById(selectedId, (s) => ({
      ...s,
      name: (scenarioName || s.name || "Report").trim(),
      values: reportValues,
      propertyMeta: autofillMeta ? { ...autofillMeta } : null,
      aiSummary,
      aiSummaryData,
      history: pushHistory(s),
      timeline: (() => {
        const changes = diffSnapshots(s.values || {}, reportValues || {});
        if (changes.length === 0) return s.timeline;
        return appendTimeline(
          s,
          makeTimelineEntry("update", {
            count: changes.length,
            changes: changes.slice(0, 4),
          })
        );
      })(),
      updatedAt: new Date().toISOString(),
    }));
    setLastSavedSnapshot(JSON.stringify(reportValues));
    setLastSavedAt(new Date().toISOString());
    if (shouldShowNps()) {
      setShowNpsPrompt(true);
      setNpsStatus("idle");
    }
    logEvent("report.update", { id: selectedId });
  };
  const restoreScenarioVersion = (scenarioId, versionId) => {
    const scenario = scenarios.find((s) => s.id === scenarioId);
    if (!scenario) return;
    if (guardReadOnly()) return;
    const history = Array.isArray(scenario.history) ? scenario.history : [];
    const version = history.find((h) => h.id === versionId);
    if (!version) return;
    updateScenarioById(scenarioId, (s) => ({
      ...s,
      values: version.values,
      history: pushHistory(s),
      timeline: appendTimeline(s, makeTimelineEntry("restore", { versionId })),
      updatedAt: new Date().toISOString(),
    }));
    if (selectedId === scenarioId) {
      const restoredValues = normalizeSavedValues(version.values || {});
      setForm(restoredValues);
      setAnalysisSnapshot({ ...restoredValues });
      setAnalysisGeneratedAt(new Date().toISOString());
      setAnalysisWarnings([]);
      setAnalysisNotice("");
      setScenarioName(scenario.name || "");
      setLastSavedSnapshot(JSON.stringify(restoredValues));
      setLastSavedAt(new Date().toISOString());
    }
    logEvent("report.restore", { id: scenarioId, versionId });
  };

  const openQuickAddPanel = () => {
    if (guardReadOnly()) return;
    setQuickAddPanelOpen(true);
    setQuickAddForm({ address: "", beds: "", baths: "", sqft: "", targetRent: "" });
  };
  const saveQuickAddProperty = () => {
    if (guardReadOnly()) return;
    const address = String(quickAddForm.address || "").trim();
    if (!address) {
      setReadOnlyNotice("Address is required to quick add a property.");
      return;
    }
    const values = {
      ...DEFAULTS,
      ...quickAddForm,
      address,
      targetRent: String(quickAddForm.targetRent || "0"),
    };
    const id = `${Date.now()}`;
    const name = address.split(",")[0] || `Property ${scenarios.length + 1}`;
    const item = {
      id,
      name,
      values,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [],
      history: [],
      notes: "",
      attachments: [],
      timeline: [makeTimelineEntry("create", { name, source: "quick_add" })],
      deletedAt: null,
      deletedBy: "",
      orgId: activeOrgId,
    };
    const next = [item, ...scenarios];
    setScenarios(next);
    saveLS(next);
    setSelectedId(id);
    setScenarioName(name);
    setForm(values);
    setAnalysisSnapshot(null);
    setAnalysisGeneratedAt(null);
    setAnalysisWarnings([]);
    setAnalysisNotice("Quick add saved the draft. Open it, fill the missing numbers, then generate the analysis.");
    setLastSavedSnapshot(JSON.stringify(values));
    setLastSavedAt(new Date().toISOString());
    setQuickAddPanelOpen(false);
    logEvent("report.quick_add", { id, name });
  };

  const saveNotes = () => {
    if (!selectedId) {
      setNotesStatus("error");
      return;
    }
    if (guardReadOnly()) return;
    updateScenarioById(selectedId, (s) => ({
      ...s,
      notes: notesDraft,
      timeline: appendTimeline(s, makeTimelineEntry("notes.update", { length: notesDraft.length })),
      updatedAt: new Date().toISOString(),
    }));
    setNotesStatus("saved");
    setTimeout(() => setNotesStatus("idle"), 1200);
  };

  const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Unable to read file."));
    reader.readAsDataURL(file);
  });

  const optimizeImageFile = async (file) => {
    const rawUrl = await readFileAsDataUrl(file);
    const img = new Image();
    const loaded = new Promise((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Unable to load image."));
    });
    img.src = rawUrl;
    await loaded;
    const scale = Math.min(1, MAX_IMAGE_DIM / Math.max(img.width || 1, img.height || 1));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round((img.width || 1) * scale);
    canvas.height = Math.round((img.height || 1) * scale);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
    const optimizedUrl = canvas.toDataURL("image/jpeg", IMAGE_QUALITY);
    return {
      dataUrl: optimizedUrl,
      width: canvas.width,
      height: canvas.height,
      optimized: scale < 1 || file.size > MAX_ATTACHMENT_BYTES * 0.6,
    };
  };

  const addAttachments = async (files) => {
    if (!files || files.length === 0) return;
    if (!selectedId) {
      setAttachmentError("Save a report before adding attachments.");
      return;
    }
    if (guardReadOnly()) return;
    setAttachmentStatus("loading");
    setAttachmentError("");
    const created = [];
    for (const file of Array.from(files)) {
      if (file.size > MAX_ATTACHMENT_BYTES) {
        setAttachmentError(`"${file.name}" is too large. Limit ${formatBytes(MAX_ATTACHMENT_BYTES)}.`);
        continue;
      }
      try {
        let payload = { dataUrl: "", width: null, height: null, optimized: false };
        const isImage = file.type?.startsWith("image/");
        if (isImage) {
          payload = await optimizeImageFile(file);
        } else {
          payload.dataUrl = await readFileAsDataUrl(file);
        }
        created.push({
          id: generateSecureId(),
          name: file.name,
          type: file.type || "application/octet-stream",
          size: file.size,
          addedAt: new Date().toISOString(),
          kind: isImage ? "image" : "file",
          ...payload,
        });
      } catch (error) {
        setAttachmentError(`Unable to attach "${file.name}".`);
      }
    }
    if (created.length) {
      updateScenarioById(selectedId, (s) => ({
        ...s,
        attachments: [...created, ...(Array.isArray(s.attachments) ? s.attachments : [])],
        timeline: appendTimeline(s, makeTimelineEntry("attachments.add", { count: created.length })),
        updatedAt: new Date().toISOString(),
      }));
    }
    setAttachmentStatus("idle");
  };

  const removeAttachment = (attachmentId) => {
    if (!selectedId) return;
    if (guardReadOnly()) return;
    const ok = window.confirm("Remove this attachment?");
    if (!ok) return;
    updateScenarioById(selectedId, (s) => ({
      ...s,
      attachments: (Array.isArray(s.attachments) ? s.attachments : []).filter((a) => a.id !== attachmentId),
      timeline: appendTimeline(s, makeTimelineEntry("attachments.remove", { id: attachmentId })),
      updatedAt: new Date().toISOString(),
    }));
  };

  // JSON import/export for reports
  const exportJSON = () => {
    if (requireSignedIn("Create an account or sign in to export reports.")) return;
    if (!canExport) {
      setReadOnlyNotice("Your role does not allow exports.");
      return;
    }
    if (!isPaid) {
      setShowPremiumBanner(true);
      alert(`JSON exports are ${proPlanLabel} only.`);
      return;
    }
    const ok = consumeUsage("exports", exportLimit, () =>
      alert(exportLimitReachedMessage)
    );
    if (!ok) return;
    const finishProgress = startExportProgress("Exporting JSON");
    const jobId = startJob("export", "Export reports JSON", { format: "json" });
    const blob = new Blob([JSON.stringify(scenariosForOrg, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rentmax_reports.json";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
    rememberExportSnapshot("reports_json");
    logEvent("report.export_json", { count: scenariosForOrg.length });
    finishProgress();
    finishJob(jobId);
  };
  const importJSON = (file) => {
    if (!file) return;
    if (requireSignedIn("Create an account or sign in to import reports.")) return;
    if (guardReadOnly()) return;
    const jobId = startJob("import", "Import reports JSON", { format: "json" });
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const arr = JSON.parse(reader.result);
        if (!Array.isArray(arr)) {
          finishJob(jobId, "error");
          return;
        }
        const normalized = arr.map((s) => ({
          ...s,
          updatedAt: s.updatedAt || s.createdAt || new Date().toISOString(),
          tags: Array.isArray(s.tags) ? s.tags : [],
          history: Array.isArray(s.history) ? s.history : [],
          notes: typeof s.notes === "string" ? s.notes : "",
          attachments: Array.isArray(s.attachments) ? s.attachments : [],
          timeline: Array.isArray(s.timeline) ? s.timeline : [],
          deletedAt: s.deletedAt || null,
          deletedBy: s.deletedBy || "",
          orgId: s.orgId || activeOrgId,
        }));
        setScenarios(normalized); saveLS(normalized); setSelectedId(normalized[0]?.id || "");
        logEvent("report.import_json", { count: normalized.length });
        finishJob(jobId);
      } catch {
        finishJob(jobId, "error");
      }
    };
    reader.readAsText(file);
  };
  const fileJsonRef = useRef(null);

  /* ----- Bulk CSV Import (map -> preview -> import) ----- */
  const [csvMap, setCsvMap] = useState(null);
  const [csvSkipInvalid, setCsvSkipInvalid] = useState(true);
  const fileCsvRef = useRef(null);
  const fileAttachmentRef = useRef(null);

  const parseCSV = (text) => {
    const rows = [];
    const lines = text.replace(/\r/g, "").split("\n").filter(Boolean);
    const header = splitCSVLine(lines[0]);
    for (let i = 1; i < lines.length; i++) {
      const cells = splitCSVLine(lines[i]);
      const obj = {};
      header.forEach((h, idx) => (obj[h] = cells[idx] ?? ""));
      rows.push(obj);
    }
    return { header, rows };
  };
  const splitCSVLine = (line) => {
    const out = [];
    let cur = "", inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (inQ) {
        if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') inQ = false;
        else cur += c;
      } else {
        if (c === '"') inQ = true;
        else if (c === ",") { out.push(cur); cur = ""; }
        else cur += c;
      }
    }
    out.push(cur);
    return out.map(s => s.trim());
  };

  const guessMap = (headers) => {
    const want = ["address","beds","baths","sqft","targetRent","vacancyRatePct","mgmtFeePct","insurance","hoa","maintenance","mortgagePI","propertyTaxAnnual","purchasePrice","downPct","ratePct","termYears","closingCostPct","otherMonthlyCosts"];
    const m = {};
    headers.forEach(h => {
      const k = h.toLowerCase().replace(/[^a-z0-9]/g,"");
      const hit =
        (k.includes("address") && "address") ||
        (k === "bed" || k.includes("beds") ? "beds" : null) ||
        (k.includes("bath") ? "baths" : null) ||
        (k.includes("sqft") || k.includes("squarefeet") ? "sqft" : null) ||
        (k.includes("rent") ? "targetRent" : null) ||
        (k.includes("vac") ? "vacancyRatePct" : null) ||
        (k.includes("mgmt") || k.includes("manage") ? "mgmtFeePct" : null) ||
        (k.includes("ins") ? "insurance" : null) ||
        (k === "hoa" ? "hoa" : null) ||
        (k.includes("maint") ? "maintenance" : null) ||
        (k.includes("mort") && k.includes("pi") ? "mortgagePI" : null) ||
        (k.includes("tax") ? "propertyTaxAnnual" : null) ||
        (k.includes("price") ? "purchasePrice" : null) ||
        (k.includes("down") ? "downPct" : null) ||
        (k.includes("rate") ? "ratePct" : null) ||
        (k.includes("term") ? "termYears" : null) ||
        (k.includes("closing") ? "closingCostPct" : null) ||
        (k.includes("other") ? "otherMonthlyCosts" : null);
      if (hit) m[hit] = h;
    });
    if (!m.targetRent) m.targetRent = headers.find(h => /rent/i.test(h)) || headers[0];
    return m;
  };

  const onImportCSV = (file) => {
    if (!file) return;
    if (requireSignedIn("Create an account or sign in to import reports.")) return;
    if (guardReadOnly()) return;
    const reader = new FileReader();
    reader.onload = () => {
      const { header, rows } = parseCSV(String(reader.result || ""));
      setCsvMap({ headers: header, rows, map: guessMap(header) });
    };
    reader.readAsText(file);
  };

  const csvValidation = useMemo(() => {
    if (!csvMap) return null;
    const required = ["address", "targetRent"];
    const missingMap = required.filter((key) => !csvMap.map?.[key]);
    const missingRows = csvMap.rows.filter((row) => {
      return required.some((key) => {
        const header = csvMap.map?.[key];
        if (!header) return true;
        return !String(row?.[header] || "").trim();
      });
    });
    return {
      missingMap,
      missingRowsCount: missingRows.length,
      validRowsCount: csvMap.rows.length - missingRows.length,
      total: csvMap.rows.length,
    };
  }, [csvMap]);

  const commitCsvImport = () => {
    if (!csvMap) return;
    if (guardReadOnly()) return;
    const jobId = startJob("import", "Import CSV rows", { format: "csv" });
    if (csvValidation?.missingMap?.length) {
      alert(`Map required columns: ${csvValidation.missingMap.join(", ")}`);
      finishJob(jobId, "error");
      return;
    }
    const { rows, map } = csvMap;
    const next = [...scenarios];
    const required = ["address", "targetRent"];
    const validRows = rows.filter((row) => {
      return required.every((key) => {
        const header = map?.[key];
        return header && String(row?.[header] || "").trim();
      });
    });
    if (validRows.length !== rows.length && !csvSkipInvalid) {
      alert("Some rows are missing required fields. Enable 'Skip invalid rows' to continue.");
      finishJob(jobId, "error");
      return;
    }
    validRows.forEach((r) => {
      const vals = { ...DEFAULTS };
      Object.entries(map).forEach(([key, header]) => {
        if (!header) return;
        vals[key] = String(r[header] ?? "");
      });
      const name = (vals.address || `Imported ${Date.now() % 10000}`).trim();
      const id = generateSecureId();
      const nowIso = new Date().toISOString();
      next.unshift({
        id,
        name,
        values: vals,
        createdAt: nowIso,
        updatedAt: nowIso,
        tags: [],
        history: [],
        notes: "",
        attachments: [],
        timeline: [makeTimelineEntry("import_csv", { name })],
        deletedAt: null,
        deletedBy: "",
        orgId: activeOrgId,
      });
    });
    setScenarios(next); saveLS(next); setCsvMap(null);
    logEvent("report.import_csv", { count: validRows.length });
    finishJob(jobId);
  };

  /* ----- CSV/Print ----- */
  const csvEscape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rememberExportSnapshot = (kind) => {
    setLastExportSnapshot(JSON.stringify(analysisValues));
    setLastExportAt(new Date().toISOString());
    if (selectedId) {
      updateScenarioById(selectedId, (s) => ({
        ...s,
        timeline: appendTimeline(s, makeTimelineEntry("export", { kind })),
        updatedAt: new Date().toISOString(),
      }));
    }
    logEvent("report.export.snapshot", { kind });
  };
  const downloadCSV = () => {
    if (requireSignedIn("Create an account or sign in to export reports.")) return;
    if (!canExport) {
      setReadOnlyNotice("Your role does not allow exports.");
      return;
    }
    if (!analysisReady) {
      setAnalysisNotice("Generate the analysis before exporting.");
      setRentmaxTab("financing");
      return;
    }
    const ok = consumeUsage("exports", exportLimit, () =>
      alert(exportLimitReachedMessage)
    );
    if (!ok) return;
    const finishProgress = startExportProgress("Exporting CSV");
    const jobId = startJob("export", "Export report CSV", { format: "csv" });
    const h = [
      "Address","Beds","Baths","SqFt","TargetRent","VacancyRatePct","MgmtFeePct",
      "InsuranceMonthly","OtherExpenses","Maintenance","MortgagePI","PropertyTaxAnnual",
      "PurchasePrice","DownPct","RatePct","TermYears","ClosingCostPct","OtherMonthlyCosts",
      "SuggestedRentLow","SuggestedRentMid","SuggestedRentHigh",
      "VacancyMonthly","MgmtFeeMonthly","EffectiveRentMid",
      "PropertyTaxMonthly","OtherFixedCosts","MonthlyPI",
      "MonthlyCashFlow","AnnualProfit","NOI","CapRatePct","CashOnCashPct",
      "ExportTemplate"
    ];
    const values = analysisValues;
    const c = runCalc(values);
    const vals = [
      values.address, values.beds, values.baths, values.sqft, values.targetRent, values.vacancyRatePct, values.mgmtFeePct,
      values.insurance, values.hoa, values.maintenance, values.mortgagePI, values.propertyTaxAnnual,
      values.purchasePrice, values.downPct, values.ratePct, values.termYears, values.closingCostPct, values.otherMonthlyCosts,
      Math.round(c.rentLow), Math.round(c.rentMid), Math.round(c.rentHigh),
      Math.round(c.vacancy), Math.round(c.mgmtFee), Math.round(c.effectiveRentMid),
      Math.round(c.taxMonthly), Math.round(c.otherFixed), Math.round(c.monthlyPI),
      Math.round(c.monthlyCashFlow), Math.round(c.annualProfit), Math.round(c.noi),
      c.capRate==null?"":(Math.round(c.capRate*100)/100),
      c.cashOnCash==null?"":(Math.round(c.cashOnCash*100)/100),
      exportTemplate
    ];
    const content = h.join(",") + "\n" + vals.map(csvEscape).join(",") + "\n";
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rentmax_export.csv";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
    rememberExportSnapshot("report_csv");
    logEvent("report.export_csv", { template: exportTemplate });
    finishProgress();
    finishJob(jobId);
  };
  const printPDF = () => {
    if (!canExport) {
      setReadOnlyNotice("Your role does not allow exports.");
      return;
    }
    if (!analysisReady) {
      setAnalysisNotice("Generate the analysis before exporting a PDF.");
      setRentmaxTab("financing");
      return;
    }
    if (!user && !guestAnalysisUsed) {
      setAnalysisNotice("Generate your free guest analysis before exporting the PDF report.");
      setRentmaxTab("financing");
      return;
    }
    const ok = consumeUsage("exports", exportLimit, () =>
      alert(exportLimitReachedMessage)
    );
    if (!ok) return;
    const finishProgress = startExportProgress("Preparing PDF");
    const jobId = startJob("export", "Export report PDF", { format: "pdf" });
    rememberExportSnapshot("print_pdf");
    logEvent("report.export_pdf", { template: exportTemplate });
    window.print();
    finishProgress();
    finishJob(jobId);
  };

  /* ----- Stripe Checkout ----- */
  async function startCheckout(tier = PLAN_IDS.PRO) {
    const checkoutTier = getCheckoutPlanId(tier);
    if (!user) {
      setShowAuthModal(true);
      setAuthError(getUpgradeAuthMessage(checkoutTier));
      return;
    }
    if (checkoutTier === PLAN_IDS.PRO && isPaid) {
      alert(`You're already ${planLabel}.`);
      return;
    }
    if (checkoutTier === PLAN_IDS.PREMIER && (isPremier || isEnterprise)) {
      alert(`You're already ${planLabel}.`);
      return;
    }
    try {
      logEvent("billing.checkout.start", { plan: checkoutTier });
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token || "";
      const { data } = await requestJson(
        `${API_BASE}/api/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            email: user?.email || "",
            userId: user?.id || "",
            tier: checkoutTier,
          }),
        },
        { retries: 2 }
      );
      if (data?.url) {
        window.location.href = data.url; // Redirect to Stripe Checkout
      } else {
        alert("Unable to start checkout");
        logEvent("billing.checkout.error", { error: "Missing checkout URL" });
      }
    } catch (err) {
      const message = supportMessage(err, "Checkout error");
      alert(message);
      logEvent("billing.checkout.error", { error: message });
    }
  }

  const copyToClipboard = async (value) => {
    const text = String(value ?? "");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "absolute";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
  };

  /* ----- Keyboard power (save, quick switch, esc clear, nudges) ----- */
  const selectRef = useRef(null);
  useEffect(() => {
    const steps = {
      targetRent: 25, insurance: 25, hoa: 25, maintenance: 25,
      mortgagePI: 50, propertyTaxAnnual: 100, sqft: 50, beds: 1, baths: 1,
      purchasePrice: 1000, otherMonthlyCosts: 25, downPct: 1, ratePct: 0.125, termYears: 1,
      vacancyRatePct: 1, mgmtFeePct: 1, closingCostPct: 0.25
    };
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault(); updateCurrentScenario(); return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        try {
          if (globalSearchRef.current) globalSearchRef.current.focus();
          else selectRef.current?.focus();
        } catch {}
        return;
      }
      if (e.key === "Escape" && activeField) {
        e.preventDefault(); setFieldExternal(activeField, ""); return;
      }
      if (!activeField || !(activeField in steps)) return;
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      e.preventDefault();
      const mult = e.shiftKey ? 5 : 1;
      const step = steps[activeField] * mult;
      const cur = toNum(form[activeField]);
      const next = e.key === "ArrowUp" ? cur + step : Math.max(0, cur - step);
      setFieldExternal(activeField, String(next));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeField, form, scenarios]);

  /* ----- Calculations ----- */
  const draftCalc = useMemo(() => runCalc(form), [form]);
  const analysisValues = analysisSnapshot || form;
  const calc = useMemo(() => runCalc(analysisValues), [analysisValues]);
  const analysisReady = Boolean(analysisSnapshot);
  const analysisIsStale = analysisReady && JSON.stringify(form) !== JSON.stringify(analysisSnapshot);

  const generateAnalysis = async () => {
    if (requireGuestAnalysisAvailable()) return;
    if (guardReadOnly()) return;
    const { errors, warnings } = validateAnalysisValues(form, draftCalc);
    setFormErrors(errors);
    setAnalysisWarnings(warnings);
    if (Object.keys(errors).length > 0) {
      setAnalysisNotice("Fix the highlighted fields before generating the analysis.");
      if (errors.address) setRentmaxTab("autofill");
      else if (errors.targetRent || errors.vacancyRatePct || errors.mgmtFeePct || errors.insurance || errors.hoa || errors.maintenance || errors.propertyTaxAnnual) setRentmaxTab("underwrite");
      else setRentmaxTab("financing");
      return;
    }
    const snapshot = { ...form };
    const localSummary = buildGeneratedSummary(snapshot, draftCalc, autofillMeta);
    setAnalysisSnapshot(snapshot);
    setAnalysisGeneratedAt(new Date().toISOString());
    markGuestAnalysisUsed();
    setAiSummaryData(localSummary);
    setAiSummary("Generated from the reviewed RentMax AI inputs and available property data.");
    setAiSummaryError("");
    setAnalysisNotice("");
    setRentmaxTab("ai-summary");
    logEvent("analysis.generate", { address: snapshot.address || "", warnings: warnings.length });
    try {
      const { data: json } = await requestJson(
        `${API_BASE}/api/analyze-report`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            values: snapshot,
            calc: draftCalc,
            meta: autofillMeta,
            warnings,
          }),
        },
        {
          retries: 1,
          baseDelayMs: 500,
          maxDelayMs: 2000,
        }
      );
      if (json?.analysis) {
        setAiSummaryData(json.analysis);
        setAiSummary(json.fallback ? "Generated from RentMax fallback analysis." : "Generated by RentMax AI from reviewed inputs and available property data.");
      }
      if (json?.warning) {
        setAiSummaryError(json.warning);
      }
    } catch (err) {
      logEvent("analysis.ai_unavailable", { error: supportMessage(err, "AI analysis unavailable.") });
    }
  };

  /* ----- Portfolio (table) ----- */
  const [filter, setFilter] = useState("");
  const [sortKey, setSortKey] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");
  const [currentPage, setCurrentPage] = useState(() => {
    const stored = Number(getPref("rentmax_report_page", 1));
    return Number.isFinite(stored) && stored > 0 ? stored : 1;
  });
  const [pageSize, setPageSize] = useState(() => {
    const stored = Number(getPref("rentmax_report_page_size", 10));
    return Number.isFinite(stored) && stored > 0 ? stored : 10;
  });
  const [serverSortEnabled, setServerSortEnabled] = useState(() => getPref("rentmax_server_sort", "0") === "1");
  const [serverSortStatus, setServerSortStatus] = useState("idle");
  const [serverSortError, setServerSortError] = useState("");
  const [compareIds, setCompareIds] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [columnsMenuOpen, setColumnsMenuOpen] = useState(false);
  const [viewsMenuOpen, setViewsMenuOpen] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState(() => {
    const defaults = { name: true, address: true, rent: true, cf: true, noi: true, cap: true, coc: true, tags: true, actions: true, select: true, compare: true };
    if (typeof window === "undefined") {
      return defaults;
    }
    try {
      const stored = JSON.parse(safeStorageGet("rentmax_report_columns") || "null");
      return { ...defaults, ...(stored || {}) };
    } catch {
      return defaults;
    }
  });
  const [savedViews, setSavedViews] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(safeStorageGet("rentmax_saved_views") || "[]");
    } catch {
      return [];
    }
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_report_columns", JSON.stringify(columnVisibility));
  }, [columnVisibility]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_saved_views", JSON.stringify(savedViews));
  }, [savedViews]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_report_page", String(currentPage));
  }, [currentPage]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_report_page_size", String(pageSize));
  }, [pageSize]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_server_sort", serverSortEnabled ? "1" : "0");
  }, [serverSortEnabled]);
  const [inlineEdit, setInlineEdit] = useState(null);
  const columnDefs = [
    { key: "name", label: "Report", sortable: "name", always: true },
    { key: "address", label: "Address", sortable: "address" },
    { key: "rent", label: "Rent", sortable: "rent" },
    { key: "cf", label: "Cash Flow", sortable: "cf" },
    { key: "noi", label: "NOI", sortable: "noi" },
    { key: "cap", label: "Cap %", sortable: "cap" },
    { key: "coc", label: "CoC %", sortable: "coc" },
    { key: "tags", label: "Tags" },
    { key: "actions", label: "Actions", always: true },
    { key: "select", label: "Select" },
    { key: "compare", label: "Compare" },
  ];
  const visibleColumnCount = columnDefs.filter((col) => col.always || columnVisibility[col.key]).length;
  const toggleColumn = (key) => {
    setColumnVisibility((cols) => {
      if (key === "name" || key === "actions") return cols;
      return { ...cols, [key]: !cols[key] };
    });
  };
  const saveCurrentView = () => {
    const name = window.prompt("Name this view");
    if (!name) return;
    const next = [{ name, filter, sortKey, sortDir, columns: columnVisibility }, ...savedViews].slice(0, 8);
    setSavedViews(next);
  };
  const applyView = (view) => {
    if (!view) return;
    setFilter(view.filter || "");
    setSortKey(view.sortKey || "createdAt");
    setSortDir(view.sortDir || "desc");
    if (view.columns) setColumnVisibility(view.columns);
  };
  const deleteView = (name) => {
    setSavedViews((prev) => prev.filter((v) => v.name !== name));
  };
  const startInlineEdit = (id, field, value) => {
    if (guardReadOnly()) return;
    setInlineEdit({ id, field, value: String(value ?? "") });
  };
  const commitInlineEdit = () => {
    if (!inlineEdit) return;
    if (guardReadOnly()) {
      setInlineEdit(null);
      return;
    }
    const clean = inlineEdit.value.trim();
    if (inlineEdit.field === "name") {
      updateScenarioById(inlineEdit.id, { name: clean || "Untitled" });
    }
    if (inlineEdit.field === "address") {
      updateScenarioById(inlineEdit.id, (s) => ({
        ...s,
        values: { ...s.values, address: clean },
      }));
    }
    setInlineEdit(null);
  };
  const sortArrow = (key) => (sortKey === key ? (sortDir === "asc" ? "↑" : "↓") : "");
  const onSort = (key) => {
    setSortKey(key);
    setSortDir((d) => (sortKey === key ? (d === "asc" ? "desc" : "asc") : "desc"));
  };
  useEffect(() => {
    if (!serverSortEnabled) {
      setServerSortStatus("idle");
      setServerSortError("");
      return;
    }
    if (!supabase || !user) {
      setServerSortStatus("unavailable");
      setServerSortError("Connect an account to enable server-side sorting.");
      return;
    }
    const serverMap = { name: "name", createdAt: "created_at", updatedAt: "updated_at" };
    const column = serverMap[sortKey];
    if (!column) {
      setServerSortStatus("idle");
      setServerSortError("Server sorting supports name, created date, and updated date.");
      return;
    }
    setServerSortStatus("loading");
    setServerSortError("");
    supabase
      .from("rentmax_scenarios")
      .select("scenario_id,org_id")
      .eq("user_id", user.id)
      .eq("org_id", activeOrgId)
      .order(column, { ascending: sortDir === "asc" })
      .then(({ data, error }) => {
        if (error) {
          setServerSortStatus("error");
          setServerSortError(error.message || "Server sorting failed.");
          return;
        }
        const order = (data || []).map((row) => row.scenario_id);
        setScenarios((prev) => {
          const map = new Map(prev.map((s) => [s.id, s]));
          const sorted = order.map((id) => map.get(id)).filter(Boolean);
          const remainder = prev.filter((s) => !order.includes(s.id));
          const next = [...sorted, ...remainder];
          saveLS(next);
          return next;
        });
        setServerSortStatus("idle");
      });
  }, [serverSortEnabled, sortKey, sortDir, user, activeOrgId]);

  const portfolio = useMemo(() => {
    const terms = [filter, globalSearch]
      .join(" ")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    let rows = scenariosForOrg.map((s) => {
      const k = runCalc(s.values);
      const hay = [s.name, s.values.address, ...(Array.isArray(s.tags) ? s.tags : [])]
        .map((x) => String(x || ""))
        .join(" ")
        .toLowerCase();
      return {
        id: s.id,
        name: s.name,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt || s.createdAt,
        address: s.values.address,
        tags: Array.isArray(s.tags) ? s.tags : [],
        rent: toNum(s.values.targetRent),
        cf: k.monthlyCashFlow,
        noi: k.noi,
        cap: k.capRate,
        dscr: k.dscr,
        coc: k.cashOnCash,
        _hay: hay,
      };
    });

    if (terms.length) {
      rows = rows.filter(r => terms.every((t) => r._hay.includes(t)));
    }

    rows.sort((a,b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      const A = a[sortKey]; const B = b[sortKey];
      if (A == null && B != null) return 1;
      if (A != null && B == null) return -1;
      if (A == null && B == null) return 0;
      if (typeof A === "string") return dir * A.localeCompare(B);
      return dir * (A - B);
    });

    return rows;
  }, [scenariosForOrg, filter, globalSearch, sortKey, sortDir]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, globalSearch, sortKey, sortDir, pageSize]);

  const totalPages = Math.max(1, Math.ceil(portfolio.length / pageSize));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const pagedPortfolio = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return portfolio.slice(start, start + pageSize);
  }, [portfolio, currentPage, pageSize]);

  useEffect(() => {
    setSelectedIds((ids) => ids.filter((id) => scenarios.some((s) => s.id === id && !s.deletedAt)));
  }, [scenarios]);
  useEffect(() => {
    setCompareIds((ids) => ids.filter((id) => scenarios.some((s) => s.id === id && !s.deletedAt)));
  }, [scenarios]);

  const reportList = useMemo(() => {
    return scenariosForOrg.map((s) => {
      const k = runCalc(s.values);
      return {
        id: s.id,
        name: s.name,
        updatedAt: s.updatedAt || s.createdAt,
        address: s.values.address,
        tags: Array.isArray(s.tags) ? s.tags : [],
        rent: toNum(s.values.targetRent),
        cf: k.monthlyCashFlow,
        noi: k.noi,
        cap: k.capRate,
        dscr: k.dscr,
        coc: k.cashOnCash,
      };
    });
  }, [scenariosForOrg]);
  const reportsLoading = !scenariosLoaded;

  const recentReports = useMemo(() => {
    return [...scenariosForOrg]
      .sort((a, b) => {
        const A = a.updatedAt || a.createdAt;
        const B = b.updatedAt || b.createdAt;
        const aTime = A ? new Date(A).getTime() : 0;
        const bTime = B ? new Date(B).getTime() : 0;
        return bTime - aTime;
      })
      .slice(0, 3);
  }, [scenariosForOrg]);
  const chartRef = useRef(null);
  const [chartsVisible, setChartsVisible] = useState(false);

  const chartData = useMemo(() => {
    return portfolio.slice(0, 10).map((row) => ({
      name: row.name.length > 14 ? `${row.name.slice(0, 14)}...` : row.name,
      cashFlow: Math.round(row.cf || 0),
      capRate: row.cap == null ? null : Math.round(row.cap * 100) / 100,
    }));
  }, [portfolio]);

  const expenseMix = useMemo(() => {
    const items = [
      { label: "Debt service", value: calc.monthlyPI, color: "#1E3D34" },
      { label: "Taxes", value: calc.taxMonthly, color: "#b08b5b" },
      { label: "Ops + other", value: calc.otherFixed, color: "#2D5A4C" },
    ];
    const total = items.reduce((sum, item) => sum + item.value, 0);
    return {
      total,
      items: items.map((item) => ({
        ...item,
        pct: total > 0 ? (item.value / total) * 100 : 0,
      })),
    };
  }, [calc]);

  useEffect(() => {
    if (chartsVisible) return;
    if (typeof window === "undefined") return;
    if (!chartRef.current) return;
    if (!("IntersectionObserver" in window)) {
      setChartsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setChartsVisible(true);
        }
      },
      { rootMargin: "160px" }
    );
    observer.observe(chartRef.current);
    return () => observer.disconnect();
  }, [chartsVisible]);

  const toggleCompare = (id) => {
    setCompareIds((ids) => {
      if (ids.includes(id)) return ids.filter(x => x !== id);
      if (ids.length >= 2) return [ids[1], id];
      return [...ids, id];
    });
  };
  const clearCompare = () => setCompareIds([]);
  useEffect(() => {
    if (compareIds.length >= 2) {
      setCompareEver(true);
    }
  }, [compareIds]);

  const portfolioCSV = () => {
    if (!canExport) {
      setReadOnlyNotice("Your role does not allow exports.");
      return;
    }
    const finishProgress = startExportProgress("Exporting portfolio");
    const jobId = startJob("export", "Export portfolio CSV", { format: "csv" });
    // ⚡ Bolt Performance Optimization: Replace chained .map() and .join() array
    // operations with a single-pass loop and direct string concatenation.
    // This minimizes intermediate memory allocations and CPU overhead for large lists.
    let content = "Report,Address,Rent,MonthlyCF,NOI,CapRate%,CoC%,CreatedAt\n";
    for (let i = 0; i < portfolio.length; i++) {
      const r = portfolio[i];
      const cap = r.cap == null ? "" : (Math.round(r.cap * 100) / 100);
      const coc = r.coc == null ? "" : (Math.round(r.coc * 100) / 100);
      content += csvEscape(r.name) + "," + csvEscape(r.address) + "," +
                 csvEscape(Math.round(r.rent)) + "," + csvEscape(Math.round(r.cf)) + "," +
                 csvEscape(Math.round(r.noi)) + "," + csvEscape(cap) + "," +
                 csvEscape(coc) + "," + csvEscape(r.createdAt) + "\n";
    }
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rentmax_reports.csv";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
    rememberExportSnapshot("portfolio_csv");
    logEvent("report.export_portfolio_csv", { count: portfolio.length });
    finishProgress();
    finishJob(jobId);
  };
  const toggleSelect = (id) => {
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  };
  const selectAll = () => setSelectedIds(portfolio.map((r) => r.id));
  const clearSelected = () => setSelectedIds([]);
  const deleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (guardReadOnly()) return;
    const ok = window.confirm(`Delete ${selectedIds.length} reports? You can undo from Trash.`);
    if (!ok) return;
    softDeleteScenarios(selectedIds, "bulk");
    setSelectedIds([]);
    logEvent("report.bulk_delete", { count: selectedIds.length });
  };
  const exportSelected = () => {
    if (selectedIds.length === 0) return;
    if (!canExport) {
      setReadOnlyNotice("Your role does not allow exports.");
      return;
    }
    const finishProgress = startExportProgress("Exporting selection");
    const jobId = startJob("export", "Export selected reports", { format: "csv" });
    // ⚡ Bolt Performance Optimization: Replace O(N*M) Array.includes() inside filter
    // and chained .map()/.join() operations with an O(1) Set lookup and single-pass string
    // concatenation. This avoids intermediate array allocations and reduces garbage collection.
    const selectedSet = new Set(selectedIds);
    let content = "Report,Address,Rent,MonthlyCF,NOI,CapRate%,CoC%,CreatedAt\n";
    let rowsCount = 0;
    for (let i = 0; i < portfolio.length; i++) {
      const r = portfolio[i];
      if (selectedSet.has(r.id)) {
        rowsCount++;
        const cap = r.cap == null ? "" : (Math.round(r.cap * 100) / 100);
        const coc = r.coc == null ? "" : (Math.round(r.coc * 100) / 100);
        content += csvEscape(r.name) + "," + csvEscape(r.address) + "," +
                   csvEscape(Math.round(r.rent)) + "," + csvEscape(Math.round(r.cf)) + "," +
                   csvEscape(Math.round(r.noi)) + "," + csvEscape(cap) + "," +
                   csvEscape(coc) + "," + csvEscape(r.createdAt) + "\n";
      }
    }
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rentmax_selected_reports.csv";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
    rememberExportSnapshot("selected_csv");
    logEvent("report.export_selected_csv", { count: rowsCount });
    finishProgress();
    finishJob(jobId);
  };
  const addTagToScenario = (id, tag) => {
    if (guardReadOnly()) return;
    const clean = String(tag || "").trim();
    if (!clean) return;
    updateScenarioById(id, (s) => {
      const tags = Array.isArray(s.tags) ? s.tags : [];
      if (tags.map(t => t.toLowerCase()).includes(clean.toLowerCase())) return s;
      return { ...s, tags: [...tags, clean] };
    });
  };
  const removeTagFromScenario = (id, tag) => {
    if (guardReadOnly()) return;
    updateScenarioById(id, (s) => {
      const tags = Array.isArray(s.tags) ? s.tags : [];
      return { ...s, tags: tags.filter((t) => t !== tag) };
    });
  };
  const addTagToSelected = () => {
    if (selectedIds.length === 0) return;
    if (guardReadOnly()) return;
    const tag = window.prompt("Tag name");
    if (!tag) return;
    selectedIds.forEach((id) => addTagToScenario(id, tag));
  };
  const openMergeModal = () => {
    if (selectedIds.length !== 2) return;
    setMergeModal({ ids: [...selectedIds], primaryId: selectedIds[0] });
  };
  const applyMerge = () => {
    if (!mergeModal?.ids || mergeModal.ids.length !== 2) return;
    if (guardReadOnly()) return;
    const [idA, idB] = mergeModal.ids;
    const primaryId = mergeModal.primaryId || idA;
    const secondaryId = primaryId === idA ? idB : idA;
    const primary = scenarios.find((s) => s.id === primaryId);
    const secondary = scenarios.find((s) => s.id === secondaryId);
    if (!primary || !secondary) return;
    const ok = window.confirm(`Merge "${secondary.name}" into "${primary.name}"?`);
    if (!ok) return;
    const mergedValues = { ...(secondary.values || {}) };
    Object.entries(primary.values || {}).forEach(([key, value]) => {
      if (value !== null && value !== undefined && String(value) !== "") {
        mergedValues[key] = value;
      }
    });
    const mergedTags = Array.from(new Set([...(primary.tags || []), ...(secondary.tags || [])]));
    const mergedNotes = primary.notes
      ? secondary.notes
        ? `${primary.notes}\n\n---\n\n${secondary.notes}`
        : primary.notes
      : secondary.notes || "";
    const mergedAttachments = [
      ...(Array.isArray(primary.attachments) ? primary.attachments : []),
      ...(Array.isArray(secondary.attachments) ? secondary.attachments : []),
    ];
    const mergedHistory = [
      ...(Array.isArray(primary.history) ? primary.history : []),
      ...(Array.isArray(secondary.history) ? secondary.history : []),
    ].slice(0, 30);
    const mergedTimeline = [
      ...(Array.isArray(primary.timeline) ? primary.timeline : []),
      ...(Array.isArray(secondary.timeline) ? secondary.timeline : []),
    ];
    updateScenarioById(primaryId, (s) => ({
      ...s,
      values: mergedValues,
      tags: mergedTags,
      notes: mergedNotes,
      attachments: mergedAttachments,
      history: mergedHistory,
      timeline: appendTimeline(
        { ...s, timeline: mergedTimeline },
        makeTimelineEntry("merge", { from: secondaryId, fromName: secondary.name })
      ),
      updatedAt: new Date().toISOString(),
    }));
    softDeleteScenarios([secondaryId], "merge");
    setMergeModal(null);
  };

  /* ----- Right-card finance inputs (masked on blur) ----- */
  const maskOnBlur = (key) => (e) => setFieldExternal(key, maskThousands(e.target.value));
  const unmaskOnFocus = (key) => (e) => {
    clearStickyFocus();
    setFieldExternal(key, String(e.target.value).replace(/,/g,""));
  };
  const setMortgageMode = (mode) => {
    if (guardReadOnly()) return;
    setForm((f) => ({
      ...f,
      useLoan: mode,
      ...(mode === "1" ? {
        downPct: String(f.downPct || "").trim() ? f.downPct : DEFAULTS.downPct,
        ratePct: String(f.ratePct || "").trim() ? f.ratePct : DEFAULTS.ratePct,
        termYears: String(f.termYears || "").trim() ? f.termYears : DEFAULTS.termYears,
      } : {}),
    }));
  };

  const structuredSummaryMetrics = useMemo(() => ([
    { label: "Monthly rent", value: fmtUSD(calc.rentMid) },
    { label: "OpEx before vacancy/mgmt", value: fmtUSD(calc.monthlyOperatingExpenses) },
    { label: "Mortgage payment", value: fmtUSD(calc.monthlyDebtService) },
    { label: "Monthly cash flow", value: fmtUSD(calc.monthlyCashFlow) },
    { label: "Cap rate", value: calc.capRate === null ? "-" : fmtPct(calc.capRate) },
    ...(calc.cashOnCash === null ? [] : [{ label: "Cash-on-cash", value: fmtPct(calc.cashOnCash) }]),
  ]), [calc]);
  const reportSourceLines = useMemo(() => getSourceFooter(autofillMeta), [autofillMeta]);
  const incompleteDataWarning = autofillMeta?.manual || autofillMeta?.dataAvailability?.propertyData === false
    ? "Some values are estimated because full property data was unavailable."
    : "";
  const riskFlags = useMemo(() => {
    const flags = [];
    if (calc.monthlyCashFlow < 0) flags.push("Negative cash flow");
    if (calc.breakEvenOcc != null && calc.breakEvenOcc > 0.9) flags.push("Break-even occupancy above 90%");
    if (calc.expenseRatio != null && calc.expenseRatio > 50) flags.push("OpEx ratio above 50%");
    return flags;
  }, [calc]);

  const _renderSummaryLine = (line, idx) => {
    const isBullet = line.startsWith("-") || line.startsWith("•");
    const cleaned = line.replace(/^[-•]\s*/, "");
    const parts = cleaned.split(/:\s+/, 2);
    const hasLabel = parts.length === 2 && parts[0].length < 40;
    const className = `summaryLine${isBullet ? " summaryBullet" : ""}`;
    return (
      <p key={`${idx}-${cleaned.slice(0, 12)}`} className={className}>
        {hasLabel ? (
          <>
            <span className="summaryLabel">{parts[0]}:</span> {parts[1]}
          </>
        ) : (
          cleaned
        )}
      </p>
    );
  };

  const inlineErrors = useMemo(() => {
    const errs = {};
    const rent = toNum(form.targetRent);
    const vac = toNum(form.vacancyRatePct);
    const mgmt = toNum(form.mgmtFeePct);
    if (rent < 0) errs.targetRent = "Target rent must be 0 or more.";
    if (vac < 0 || vac > 100) errs.vacancyRatePct = "Vacancy must be between 0 and 100.";
    if (mgmt < 0 || mgmt > 100) errs.mgmtFeePct = "Management fee must be between 0 and 100.";
    return errs;
  }, [form]);

  const currentSnapshot = useMemo(() => {
    return JSON.stringify(form);
  }, [form]);
  const isDirty = lastSavedSnapshot && currentSnapshot !== lastSavedSnapshot;
  const hasCurrentInput = useMemo(() => {
    const formChanged = Object.keys(DEFAULTS).some(
      (key) => String(form[key] ?? "") !== String(DEFAULTS[key] ?? "")
    );
    return formChanged || Boolean(autofillMeta);
  }, [form, autofillMeta]);
  const showCurrentInCompare = analysisReady || (hasCurrentInput && (!selectedId || isDirty));
  const currentComparison = useMemo(() => {
    if (!showCurrentInCompare) return null;
    const sourceValues = analysisReady ? analysisValues : form;
    const k = analysisReady ? calc : runCalc(form);
    const name = (scenarioName || "").trim() || "Current property";
    const address = String(sourceValues.address || "").trim();
    return {
      id: "current",
      name,
      address,
      rent: toNum(sourceValues.targetRent),
      cf: k.monthlyCashFlow,
      cap: k.capRate,
      dscr: k.dscr,
      coc: k.cashOnCash,
      updatedAt: null,
    };
  }, [showCurrentInCompare, analysisReady, analysisValues, form, calc, scenarioName]);
  const comparisonPortfolio = useMemo(() => {
    const rows = [];
    if (currentComparison) rows.push(currentComparison);
    const byId = new Map(scenariosForOrg.map((s) => [s.id, s]));
    const selectedCompareRows = compareIds
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((s) => {
        const k = runCalc(s.values || {});
        return {
          id: s.id,
          name: s.name,
          address: s.values?.address || "",
          rent: toNum(s.values?.targetRent),
          cf: k.monthlyCashFlow,
          cap: k.capRate,
          dscr: k.dscr,
          coc: k.cashOnCash,
          updatedAt: s.updatedAt || s.createdAt,
        };
      });
    const fallbackRows = selectedCompareRows.length ? selectedCompareRows : portfolio;
    fallbackRows.forEach((row) => {
      if (rows.length >= 8) return;
      if (rows.some((existing) => existing.id === row.id)) return;
      rows.push(row);
    });
    return rows;
  }, [portfolio, currentComparison, compareIds, scenariosForOrg]);
  const analysisChartData = useMemo(() => {
    return comparisonPortfolio.map((row) => ({
      name: row.name.length > 12 ? `${row.name.slice(0, 12)}...` : row.name,
      rent: Math.round(row.rent || 0),
      cashFlow: Math.round(row.cf || 0),
      capRate: row.cap == null ? null : Math.round(row.cap * 100) / 100,
      dscr: row.dscr == null ? null : Math.round(row.dscr * 100) / 100,
      coc: row.coc == null ? null : Math.round(row.coc * 100) / 100,
    }));
  }, [comparisonPortfolio]);
  const incomeExpenseChartData = useMemo(() => ([
    { name: "Monthly rent", amount: Math.round(calc.rentMid || 0) },
    { name: "Vacancy + Mgmt", amount: Math.round((calc.vacancy || 0) + (calc.mgmtFee || 0)) },
    { name: "OpEx", amount: Math.round(calc.monthlyOperatingExpenses || 0) },
    { name: "Mortgage", amount: Math.round(calc.monthlyDebtService || 0) },
    { name: "Cash flow", amount: Math.round(calc.monthlyCashFlow || 0) },
  ]), [calc]);
  const projectionChartData = useMemo(() => (
    (calc.projection || []).map((row) => ({
      year: `Year ${row.year}`,
      cashFlow: Math.round(row.annualCashFlow || 0),
      equity: Math.round(row.equity || 0),
      loanBalance: Math.round(row.loanBalance || 0),
    }))
  ), [calc]);
  const comparisonRows = useMemo(() => {
    const byId = new Map(scenariosForOrg.map((s) => [s.id, s]));
    const rows = [];
    if (currentComparison) rows.push(currentComparison);
    const baseIds = compareIds.length
      ? compareIds
      : currentComparison
        ? []
        : selectedId
          ? [selectedId]
          : [];
    baseIds
      .map((id) => byId.get(id))
      .filter(Boolean)
      .forEach((s) => {
        const k = runCalc(s.values || {});
        rows.push({
          id: s.id,
          name: s.name,
          address: s.values?.address || "",
          rent: toNum(s.values?.targetRent),
          cf: k.monthlyCashFlow,
          cap: k.capRate,
          dscr: k.dscr,
          coc: k.cashOnCash,
          updatedAt: s.updatedAt || s.createdAt,
        });
      });
    if (rows.length < 2) {
      const existing = new Set(rows.map((row) => row.id));
      portfolio.forEach((row) => {
        if (rows.length >= 3) return;
        if (existing.has(row.id)) return;
        rows.push({
          id: row.id,
          name: row.name,
          address: row.address || "",
          rent: row.rent,
          cf: row.cf,
          cap: row.cap,
          dscr: row.dscr,
          coc: row.coc,
          updatedAt: row.updatedAt,
        });
      });
    }
    return rows.slice(0, 4);
  }, [compareIds, selectedId, scenariosForOrg, portfolio, currentComparison]);
  const revertToLastSaved = () => {
    if (!lastSavedSnapshot) return;
    if (guardReadOnly()) return;
    try {
      const snap = JSON.parse(lastSavedSnapshot);
      if (snap) setForm(snap);
      setFormErrors({});
    } catch {}
  };

  /* ----- Hints (validation) ----- */
  const hints = [];
  if (toNum(form.vacancyRatePct) > 100 || toNum(form.vacancyRatePct) < 0) hints.push("Vacancy % should be 0-100 (clamped in calc).");
  if (toNum(form.mgmtFeePct) > 100 || toNum(form.mgmtFeePct) < 0) hints.push("Management % should be 0-100 (clamped in calc).");
  if (toNum(form.targetRent) < 0) hints.push("Target Rent can't be negative (treated as 0).");
  if (toNum(form.propertyTaxAnnual) < 0) hints.push("Property Tax can't be negative (treated as 0).");
  if (toNum(form.purchasePrice) && draftCalc.noi < 0) hints.push("NOI is negative - cap rate not meaningful.");

  const isDark = resolvedTheme === "dark";
  const chartText = isDark ? "#f8fafc" : "#1d1f22";
  const chartGrid = isDark ? "#2a3a52" : "#ddd8cf";
  const chartBarA = isDark ? "#74C6A7" : "#2D5A4C";
  const chartBarB = isDark ? "#9AD8BE" : "#1E3D34";
  const exportLimit = getUsageLimit(currentPlanId, "exports");
  const autofillLimit = getUsageLimit(currentPlanId, "autofill");
  const exportsLeft = exportLimit === Infinity ? null : Math.max(0, exportLimit - usage.exports);
  const autofillLeft = autofillLimit === Infinity ? null : Math.max(0, autofillLimit - usage.autofill);
  const areaLabel = unitSystem === "sqm" ? "Square meters" : "Square feet";
  const areaLabelShort = unitSystem === "sqm" ? "Sq M" : "Sq Ft";
  const exportTemplateLabel = exportTemplate === "investor" ? "Investor" : exportTemplate === "internal" ? "Internal" : "Lender";
  const checklistItems = [
    { id: "autofill", label: "Run autofill on an address", done: usage.autofill > 0 },
    { id: "save", label: "Save your first report", done: scenarios.length > 0 },
    { id: "compare", label: "Compare two reports", done: compareEver },
    { id: "export", label: "Export a report", done: usage.exports > 0 },
  ];
  const checklistDone = checklistItems.every((item) => item.done);
  const emailVerified = Boolean(user?.email_confirmed_at);
  const isActionBusy = [
    cloudStatus,
    billingStatus,
    portalStatus,
  ].includes("loading");
  const exportDiff = useMemo(() => {
    if (!lastExportSnapshot) return [];
    try {
      const previous = JSON.parse(lastExportSnapshot);
      return diffSnapshots(previous, form);
    } catch {
      return [];
    }
  }, [lastExportSnapshot, form]);
  const tourSteps = [
    { label: "Step 1", title: "Start a report", body: "Use Quick Add to capture an address and rent assumptions in one step." },
    { label: "Step 2", title: "Save and export", body: "Save your report, then export CSV/PDF from the top action bar." },
    { label: "Step 3", title: "Manage account", body: "Use Account to update your profile, subscription, and settings." },
  ];
  const currentTour = tourStep >= 0 ? tourSteps[tourStep] : null;
  const showTourCard = user && currentTour && !showAuthModal && !mergeModal && !["home", "insights", "pricing", "contact", "changelog", ...LEGAL_VIEW_IDS].includes(view);
  const showLegacyReportTable = false;
  const skipTour = () => setTourStep(-1);
  const nextTourStep = () => {
    if (tourStep === 0) setPage("rentmax");
    if (tourStep === 1) setRentmaxTab("analysis");
    if (tourStep >= tourSteps.length - 1) {
      setTourStep(-1);
      return;
    }
    setTourStep((step) => step + 1);
  };
  const submitNpsFeedback = () => {
    if (npsScore == null) return;
    setNpsStatus("loading");
    logEvent("feedback.nps.submit", { score: npsScore, comment: npsComment.trim() });
    if (typeof window !== "undefined") {
      safeStorageSet("rentmax_nps_done", "1");
    }
    setTimeout(() => {
      setNpsStatus("success");
      setShowNpsPrompt(false);
      setNpsComment("");
    }, 250);
  };

  useEffect(() => {
    if (checklistDone) setShowChecklist(false);
  }, [checklistDone]);

  if (typeof window !== "undefined" && window.location.pathname === "/auth/callback") {
    return (
      <div className={`appShell ${resolvedTheme === "dark" ? "theme-dark" : ""}`}>
        <div className="wrap">
          <div className="card">
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">Signing you in...</span>
            </div>
            <div className="row">
              <span className="mono">Please wait</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const breadcrumbs = (() => {
    if (view === "home") return ["Home"];
    if (view === "rentmax") {
      const tabLabels = {
        autofill: "Autofill",
        underwrite: "Underwrite",
        financing: "Financing",
        "ai-summary": "AI Summary",
        analysis: "Analysis",
        visuals: "Visuals",
      };
      return ["RentMax AI", tabLabels[rentmaxTab] || "Autofill"];
    }
    if (view === "reports") return ["RentMax AI", "Reports"];
    if (view === "insights") return ["RentMax AI", "Insights"];
    if (view === "pricing") return ["Pricing"];
    if (view === "account") return ["Account"];
    if (view === "contact") return ["Contact"];
    if (view === "changelog") {
      return ["Updates", "Changelog"];
    }
    if (LEGAL_VIEW_IDS.includes(view)) {
      const label = LEGAL_LINKS.find((link) => link.view === view)?.label || "Legal";
      return ["Legal", label];
    }
    return ["Home"];
  })();
  const activeBrand = brandingByOrg[activeOrgId] || {
    name: "RentMax AI",
    tag: "Simple rental analysis",
    accent: "",
    accent2: "",
  };
  const brandStyles = (activeBrand?.accent || activeBrand?.accent2)
    ? {
        "--accent": activeBrand.accent || "#2D5A4C",
        "--accent-2": activeBrand.accent2 || activeBrand.accent || "#1E3D34",
      }
    : undefined;

  const appContentProps = {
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
  };

  return <AppContent {...appContentProps} />
}
