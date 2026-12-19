import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Volume2,
  Trash2,
  Mic,
  LogOut,
  Map,
  MessageSquareText,
  Library,
  ShoppingBag,
  User,
  Building2,
  ArrowLeft,
  Globe,
  Menu,
  Cloud,
  CloudOff,
  RefreshCw,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { DEBATE_TOPICS } from './data/topics';
import {
  DebateTopic,
  NavTab,
  Persona,
  QuizAttempt,
  SavedExpression,
  TopicCategory,
  TurnAnalysis,
} from './types';
import { LandingPage } from './components/LandingPage';
import { LearningPath } from './components/LearningPath';
import { PracticeArena } from './components/PracticeArena';
import { World3D } from './components/World3D';
import { TopicLibrary } from './components/TopicLibrary';
import { PricingView } from './components/PricingView';
import { TeacherDashboard } from './components/TeacherDashboard';
import { OnboardingSurveyModal, SurveyResult } from './components/OnboardingSurveyModal';
import { SessionHistoryItem, StudentProfile } from './components/StudentProfile';
import {
  AccountUser,
  ApiError,
  fetchCloudProgress,
  fetchMe,
  getCachedUser,
  getSessionToken,
  loginAccount,
  logoutAccount,
  pushCloudProgress,
  registerAccount,
  setCachedUser,
  setSessionToken,
} from './lib/api';
import {
  CoreProgress,
  DailyQuestProgress,
  SyncStatus,
  addActivityDate,
  applyExtraKeys,
  buildSnapshot,
  computeStreak,
  freshDaily,
  loadLocalProgress,
  normalizeDaily,
  parseRemoteSnapshot,
  persistLocalCore,
  todayKey,
} from './lib/progress';
import { TAB_TITLES, pathForTab, tabFromPath } from './lib/router';

const LANDING_NAV: Array<[NavTab, string]> = [
  ['home', 'Trang chủ'],
  ['learn', 'Lộ trình học'],
  ['arena', 'Phòng luyện nói'],
  ['world', 'Thế giới 3D'],
  ['topics', 'Chủ đề'],
  ['pricing', 'Cửa hàng'],
  ['dashboard', 'Trường học'],
];

const SIDEBAR_ITEMS: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
  { id: 'learn', label: 'Học (Lộ trình)', icon: <Map size={19} /> },
  { id: 'arena', label: 'Phòng Luyện Nói', icon: <MessageSquareText size={19} /> },
  { id: 'world', label: 'Thế giới 3D', icon: <Globe size={19} /> },
  { id: 'topics', label: 'Chủ đề', icon: <Library size={19} /> },
  { id: 'pricing', label: 'Cửa hàng', icon: <ShoppingBag size={19} /> },
  { id: 'profile', label: 'Hồ sơ', icon: <User size={19} /> },
  { id: 'dashboard', label: 'Trường học', icon: <Building2 size={19} /> },
];

const API_KEY_SESSION = 'ai_debate_buddy_gemini_key_session';
const API_KEY_LOCAL = 'ai_debate_buddy_gemini_key';
const QUOTA_KEY = 'speaksharp_free_quota_v1';
const DAILY_FREE_SECONDS = 15 * 60;

function loadDailyQuota(): number {
  try {
    const raw = localStorage.getItem(QUOTA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.date === todayKey() && typeof parsed.remaining === 'number') {
        return Math.max(0, Math.min(DAILY_FREE_SECONDS, Math.floor(parsed.remaining)));
      }
    }
  } catch {
    // ignore storage errors
  }
  return DAILY_FREE_SECONDS;
}

function saveDailyQuota(remaining: number) {
  try {
    localStorage.setItem(QUOTA_KEY, JSON.stringify({ date: todayKey(), remaining }));
  } catch {
    // ignore storage errors
  }
}

function initialApiKey(): string {
  try {
    const sessionKey = sessionStorage.getItem(API_KEY_SESSION);
    if (sessionKey) return sessionKey;
    // Security upgrade: move old plaintext localStorage keys into session-only storage.
    const legacy = localStorage.getItem(API_KEY_LOCAL);
    if (legacy) {
      sessionStorage.setItem(API_KEY_SESSION, legacy);
      localStorage.removeItem(API_KEY_LOCAL);
      return legacy;
    }
  } catch {
    // ignore storage errors
  }
  return '';
}

function initialsOf(name: string): string {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(-2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'HV'
  );
}

export default function App() {
  const [initialProgress] = useState<CoreProgress>(() => loadLocalProgress());

  // ---------- ROUTING ----------
  const [activeTab, setActiveTabState] = useState<NavTab>(() => {
    const fromPath = tabFromPath(window.location.pathname);
    if (!fromPath) {
      if (window.location.pathname !== '/') {
        try {
          window.history.replaceState(null, '', '/');
        } catch {
          // ignore
        }
      }
      return 'home';
    }
    return fromPath;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useCallback((tab: NavTab, opts?: { replace?: boolean }) => {
    const path = pathForTab(tab);
    try {
      if (window.location.pathname !== path) {
        if (opts?.replace) window.history.replaceState({ tab }, '', path);
        else window.history.pushState({ tab }, '', path);
      }
    } catch {
      // ignore history errors
    }
    document.title = TAB_TITLES[tab];
    setActiveTabState(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    document.title = TAB_TITLES[activeTab];
    const onPop = () => {
      const next = tabFromPath(window.location.pathname);
      if (next) {
        setActiveTabState(next);
        document.title = TAB_TITLES[next];
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        try {
          window.history.replaceState(null, '', '/');
        } catch {
          // ignore
        }
        setActiveTabState('home');
      }
      setMobileMenuOpen(false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [activeTab]);

  // ---------- CORE APP STATE ----------
  const [topics, setTopics] = useState<DebateTopic[]>(DEBATE_TOPICS);
  const [activeTopic, setActiveTopic] = useState<DebateTopic>(DEBATE_TOPICS[0]);
  const [topicFilterInit, setTopicFilterInit] = useState<'Tất cả' | TopicCategory>('Tất cả');
  const [persona, setPersona] = useState<Persona>('buddy');
  const [isPro, setIsPro] = useState<boolean>(initialProgress.proDemo);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => loadDailyQuota());
  const [savedExpressions, setSavedExpressions] = useState<SavedExpression[]>(initialProgress.savedExpressions);
  const [completedTopicIds, setCompletedTopicIds] = useState<string[]>(initialProgress.completedTopicIds);
  const [totalXp, setTotalXp] = useState<number>(initialProgress.xp);
  const [sessionHistory, setSessionHistory] = useState<SessionHistoryItem[]>(initialProgress.history);
  const [quizHistory, setQuizHistory] = useState<QuizAttempt[]>(initialProgress.quizHistory);
  const [surveyData, setSurveyData] = useState<SurveyResult | null>(initialProgress.surveyData);
  const [activityDates, setActivityDates] = useState<string[]>(initialProgress.activityDates);
  const [daily, setDaily] = useState<DailyQuestProgress>(() => normalizeDaily(initialProgress.daily));

  const [showSavedModal, setShowSavedModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // ---------- ACCOUNT / CLOUD SYNC ----------
  const [user, setUser] = useState<AccountUser | null>(() => getCachedUser());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const hydratedKeyRef = useRef<string | null>(null);

  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authRole, setAuthRole] = useState<'student' | 'teacher'>('student');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [showSurveyModal, setShowSurveyModal] = useState(false);

  // ---------- AI ENGINE KEY (session-only by default) ----------
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => initialApiKey());
  const [draftApiKey, setDraftApiKey] = useState(geminiApiKey);
  const [rememberApiKey, setRememberApiKey] = useState(false);

  // ---------- TOAST ----------
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3600);
  }, []);
  useEffect(
    () => () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    },
    []
  );

  const streakDays = useMemo(() => computeStreak(activityDates), [activityDates]);

  // "Double XP" reward from the XP shop (active for 30 minutes).
  const withXpBoost = useCallback((xp: number): number => {
    const base = Math.max(0, Math.round(Number(xp) || 0));
    if (base <= 0) return 0;
    try {
      const until = Number(localStorage.getItem('speaksharp_xp_boost_until') || 0);
      if (until > Date.now()) return base * 2;
    } catch {
      // ignore storage errors
    }
    return base;
  }, []);

  // ---------- XP & ACTIVITY ----------
  const awardXp = useCallback((xp: number, source: 'quiz' | 'world' | 'chest' | 'lesson' = 'quiz') => {
    const amount = withXpBoost(xp);
    if (amount <= 0) return;
    setTotalXp((prev) => prev + amount);
    setActivityDates((prev) => addActivityDate(prev));
    setDaily((prev) => {
      const next = normalizeDaily(prev);
      next.xp += amount;
      if (source === 'world') next.world = Math.max(next.world, 1);
      if (source === 'lesson') next.lessons += 1;
      return next;
    });
  }, []);

  const spendXp = useCallback((cost: number) => {
    setTotalXp((prev) => Math.max(0, prev - Math.max(0, Math.round(Number(cost) || 0))));
  }, []);

  const buildCore = useCallback(
    (updatedAt = new Date().toISOString()): CoreProgress => ({
      version: 2,
      xp: totalXp,
      completedTopicIds,
      history: sessionHistory,
      quizHistory,
      savedExpressions,
      surveyData,
      proDemo: isPro,
      activityDates,
      daily: normalizeDaily(daily),
      updatedAt,
    }),
    [
      totalXp,
      completedTopicIds,
      sessionHistory,
      quizHistory,
      savedExpressions,
      surveyData,
      isPro,
      activityDates,
      daily,
    ]
  );

  const applySnapshotToState = useCallback((snap: CoreProgress & { extras?: Record<string, string> }) => {
    setTotalXp(snap.xp);
    setCompletedTopicIds(snap.completedTopicIds);
    setSessionHistory(snap.history);
    setQuizHistory(snap.quizHistory);
    setSavedExpressions(snap.savedExpressions);
    setSurveyData(snap.surveyData);
    setIsPro(snap.proDemo);
    setActivityDates(snap.activityDates);
    setDaily(normalizeDaily(snap.daily));
    applyExtraKeys(snap.extras || {});
  }, []);

  // Verify cached session once on load.
  useEffect(() => {
    const token = getSessionToken();
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const { user: fresh } = await fetchMe();
        if (cancelled) return;
        setUser(fresh);
        setCachedUser(fresh);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          setSessionToken('');
          setCachedUser(null);
          setUser(null);
          setSyncStatus('local');
          showToast('Phiên đăng nhập đã hết hạn. Bạn vẫn có thể luyện ở chế độ khách.');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [showToast]);

  // Pull cloud progress on login, or seed the account with current local progress.
  const userKey = user ? user.id || user.email : '';
  useEffect(() => {
    const token = getSessionToken();
    if (!user || !token) {
      hydratedKeyRef.current = null;
      setSyncStatus('local');
      return;
    }
    let cancelled = false;
    hydratedKeyRef.current = null;
    setSyncStatus('syncing');
    (async () => {
      try {
        const remote = await fetchCloudProgress();
        if (cancelled) return;
        const snap = parseRemoteSnapshot(remote.progress);
        if (snap) {
          applySnapshotToState(snap);
          showToast('Đã đồng bộ tiến độ từ tài khoản của bạn.');
        } else {
          await pushCloudProgress(buildSnapshot(buildCore()));
        }
        if (cancelled) return;
        hydratedKeyRef.current = user.id || user.email;
        setSyncStatus('saved');
        setLastSyncedAt(new Date());
      } catch (err) {
        if (cancelled) return;
        hydratedKeyRef.current = user.id || user.email;
        setSyncStatus('error');
        showToast(err instanceof ApiError ? err.message : 'Chưa đồng bộ được tiến độ lên máy chủ.');
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userKey]);

  // Persist locally on every change, and debounce-push to cloud when logged in.
  useEffect(() => {
    const core = buildCore();
    persistLocalCore(core);

    const token = getSessionToken();
    if (!user || !token || hydratedKeyRef.current !== (user.id || user.email)) return;

    setSyncStatus('saving');
    const timer = window.setTimeout(async () => {
      try {
        await pushCloudProgress(buildSnapshot(core));
        if (hydratedKeyRef.current === (user.id || user.email)) {
          setSyncStatus('saved');
          setLastSyncedAt(new Date());
        }
      } catch {
        if (hydratedKeyRef.current === (user.id || user.email)) setSyncStatus('error');
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [buildCore, user]);

  // ---------- HANDLERS ----------
  const handleConsumeSecond = useCallback(() => {
    setRemainingSeconds((prev) => {
      const next = prev > 0 ? prev - 1 : 0;
      if (next !== prev) saveDailyQuota(next);
      return next;
    });
  }, []);

  // Reset the free quota automatically when the local date rolls over.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const fresh = loadDailyQuota();
      setRemainingSeconds((prev) => (fresh > prev ? fresh : prev));
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSaveExpression = (phrase: string, level: string, contextVi: string) => {
    setSavedExpressions((prev) => {
      if (prev.some((p) => p.phrase === phrase)) {
        return prev.filter((p) => p.phrase !== phrase);
      }
      return [
        {
          id: `expr-${Date.now()}`,
          phrase,
          level,
          contextVi,
          topicTitle: activeTopic.title,
        },
        ...prev,
      ];
    });
  };

  const handleSaveApiKey = () => {
    const trimmed = draftApiKey.trim();
    setGeminiApiKey(trimmed);
    try {
      if (trimmed) sessionStorage.setItem(API_KEY_SESSION, trimmed);
      else sessionStorage.removeItem(API_KEY_SESSION);
      if (trimmed && rememberApiKey) localStorage.setItem(API_KEY_LOCAL, trimmed);
      else localStorage.removeItem(API_KEY_LOCAL);
    } catch {
      // ignore
    }
    setShowSettingsModal(false);
    showToast(
      trimmed
        ? rememberApiKey
          ? 'Đã lưu Gemini key trên thiết bị này.'
          : 'Đã lưu Gemini key tạm thời cho phiên làm việc này.'
        : 'Đã xóa Gemini API key.'
    );
  };

  const clearApiKey = () => {
    setDraftApiKey('');
    setGeminiApiKey('');
    setRememberApiKey(false);
    try {
      sessionStorage.removeItem(API_KEY_SESSION);
      localStorage.removeItem(API_KEY_LOCAL);
    } catch {
      // ignore
    }
    setShowSettingsModal(false);
    showToast('Đã xóa Gemini API key khỏi trình duyệt.');
  };

  const openAuth = (mode: 'login' | 'register') => {
    setAuthError('');
    setAuthPassword('');
    setMobileMenuOpen(false);
    setAuthModalMode(mode);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const email = authEmail.trim();
    if (!email || !authPassword) {
      setAuthError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }
    if (authModalMode === 'register' && authName.trim().length < 2) {
      setAuthError('Vui lòng nhập họ tên (ít nhất 2 ký tự).');
      return;
    }
    setAuthLoading(true);
    try {
      const result =
        authModalMode === 'register'
          ? await registerAccount({
              name: authName.trim(),
              email,
              password: authPassword,
              role: authRole,
            })
          : await loginAccount({ email, password: authPassword });

      setSessionToken(result.token);
      setCachedUser(result.user);
      hydratedKeyRef.current = null;
      setUser(result.user);
      const wasRegister = authModalMode === 'register';
      setAuthModalMode(null);
      setAuthPassword('');
      setAuthName('');
      showToast(
        wasRegister
          ? `Chào ${result.user.name}! Tài khoản của bạn đã sẵn sàng.`
          : `Chào mừng trở lại, ${result.user.name}!`
      );

      if (result.user.role === 'teacher') {
        navigate('dashboard');
      } else {
        navigate('learn');
        if (wasRegister) setShowSurveyModal(true);
      }
    } catch (err) {
      setAuthError(err instanceof ApiError ? err.message : 'Không thể xác thực lúc này. Vui lòng thử lại.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    const hadToken = Boolean(getSessionToken());
    if (hadToken) {
      // Fire request before clearing the token (request reads it synchronously).
      void logoutAccount().catch(() => undefined);
    }
    setSessionToken('');
    setCachedUser(null);
    hydratedKeyRef.current = null;
    setUser(null);
    setSyncStatus('local');
    setLastSyncedAt(null);

    // Do not leave the previous account's progress visible to the next guest on this browser.
    const blank: CoreProgress = {
      version: 2,
      xp: 0,
      completedTopicIds: [],
      history: [],
      quizHistory: [],
      savedExpressions: [],
      surveyData: null,
      proDemo: false,
      activityDates: [],
      daily: freshDaily(),
      updatedAt: new Date().toISOString(),
    };
    applyExtraKeys({});
    applySnapshotToState(blank);
    persistLocalCore(blank);
    setRemainingSeconds(DAILY_FREE_SECONDS);
    saveDailyQuota(DAILY_FREE_SECONDS);
    navigate('home');
    showToast('Đã đăng xuất. Tiến độ của bạn vẫn được lưu trên tài khoản.');
  };

  const handleSurveyComplete = (result: SurveyResult) => {
    setSurveyData(result);
    setPersona(result.preferredPersona);
    const matchedTopic =
      topics.find((t) => t.category === result.goal && t.level === result.level) ||
      topics.find((t) => t.category === result.goal) ||
      topics[0];
    if (matchedTopic) setActiveTopic(matchedTopic);
    setShowSurveyModal(false);
    navigate('learn');
    showToast('Đã cá nhân hóa lộ trình theo mục tiêu của bạn.');
  };

  const handleTurnCompleted = (analysis: TurnAnalysis, xpGained: number) => {
    const gained = withXpBoost(xpGained);
    if (gained > 0) {
      setTotalXp((prev) => prev + gained);
      setActivityDates((prev) => addActivityDate(prev));
      setDaily((prev) => {
        const next = normalizeDaily(prev);
        next.xp += gained;
        return next;
      });
    }
    setCompletedTopicIds((prev) => {
      if (prev.includes(activeTopic.id)) return prev;
      return [...prev, activeTopic.id];
    });
    const entry: SessionHistoryItem = {
      id: `hist-${Date.now()}`,
      topicTitle: activeTopic.title,
      topicTitleVi: activeTopic.titleVi,
      date: new Date().toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      overallScore: analysis.overallScore,
      pronunciationScore: analysis.pronunciationScore,
      grammarScore: analysis.grammarScore,
      fluencyScore: analysis.fluencyScore,
      argumentScore: analysis.argumentScore,
      cefr: analysis.detectedLevel,
      xp: gained,
    };
    setSessionHistory((prev) => [entry, ...prev].slice(0, 50));
  };

  const handleQuizCompleted = (attempt: Omit<QuizAttempt, 'id' | 'date'>) => {
    const entry: QuizAttempt = {
      ...attempt,
      xpEarned: withXpBoost(attempt.xpEarned),
      id: `quiz-${Date.now()}`,
      date: new Date().toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setQuizHistory((prev) => [entry, ...prev].slice(0, 60));
    setDaily((prev) => {
      const next = normalizeDaily(prev);
      next.lessons += 1;
      next.xp += entry.xpEarned;
      return next;
    });
    if (entry.xpEarned > 0) {
      setTotalXp((prev) => prev + entry.xpEarned);
      setActivityDates((prev) => addActivityDate(prev));
    }
    showToast(`Hoàn thành bài "${attempt.topicTitleVi}" · Chính xác ${attempt.accuracy}% · +${entry.xpEarned} XP`);
  };

  const handleCreateCustomTopic = (newTopic: DebateTopic) => {
    setTopics((prev) => [newTopic, ...prev]);
    setActiveTopic(newTopic);
    navigate('arena');
  };

  const speakPhrase = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  const handleLandingPractice = (p?: Persona) => {
    if (p) setPersona(p);
    navigate('arena');
  };

  const isHome = activeTab === 'home';
  const quotaExhausted = !isPro && remainingSeconds <= 0;

  const syncMeta: { label: string; icon: React.ReactNode } =
    syncStatus === 'saved'
      ? { label: 'Đã đồng bộ', icon: <Cloud size={12} /> }
      : syncStatus === 'saving'
      ? { label: 'Đang lưu...', icon: <Loader2 size={12} className="spin" /> }
      : syncStatus === 'syncing'
      ? { label: 'Đang tải tiến độ...', icon: <RefreshCw size={12} className="spin" /> }
      : syncStatus === 'error'
      ? { label: 'Lỗi đồng bộ', icon: <CloudOff size={12} /> }
      : { label: 'Lưu trên thiết bị', icon: <CloudOff size={12} /> };

  return (
    <div className="app-shell">
      {isHome ? (
        <>
          {/* Clean Mango Dark Navbar for Landing Page */}
          <header className="topbar">
            <div className="brand" onClick={() => navigate('home')}>
              <div className="brand-mark">
                <Mic size={18} />
              </div>
              <span className="brand-title">SpeakSharp</span>
            </div>

            <nav className="nav-tabs" aria-label="Điều hướng trang chủ">
              {LANDING_NAV.map(([id, label]) => (
                <button
                  key={id}
                  className={`nav-tab ${activeTab === id ? 'active' : ''}`}
                  onClick={() => {
                    if (id === 'topics') setTopicFilterInit('Tất cả');
                    navigate(id);
                  }}
                >
                  {label}
                </button>
              ))}
            </nav>

            <div className="topbar-right">
              {user ? (
                <>
                  <button className="nav-login-btn" onClick={() => navigate('profile')} title="Mở hồ sơ">
                    {user.name}
                  </button>
                  <button
                    className="btn-gold"
                    style={{ padding: '8px 16px' }}
                    onClick={() => navigate(user.role === 'teacher' ? 'dashboard' : 'learn')}
                  >
                    Vào học
                  </button>
                  <button
                    className="nav-login-btn"
                    title="Đăng xuất"
                    aria-label="Đăng xuất"
                    onClick={handleLogout}
                    style={{ padding: '6px 8px' }}
                  >
                    <LogOut size={15} />
                  </button>
                </>
              ) : (
                <>
                  <button className="nav-login-btn" onClick={() => openAuth('login')}>
                    Đăng nhập
                  </button>
                  <button className="btn-gold" onClick={() => openAuth('register')}>
                    Đăng ký
                  </button>
                </>
              )}
            </div>

            <button
              className="mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </header>

          {mobileMenuOpen && (
            <div className="mobile-nav-panel" onClick={() => setMobileMenuOpen(false)}>
              <div className="mobile-nav-inner" onClick={(e) => e.stopPropagation()}>
                <div className="mobile-nav-label">Khám phá SpeakSharp</div>
                <div className="mobile-nav-links">
                  {LANDING_NAV.map(([id, label]) => (
                    <button
                      key={id}
                      className={`mobile-nav-link ${activeTab === id ? 'active' : ''}`}
                      onClick={() => {
                        if (id === 'topics') setTopicFilterInit('Tất cả');
                        navigate(id);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="mobile-nav-account">
                  {user ? (
                    <>
                      <div className="mobile-nav-user">
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                      </div>
                      <div className="mobile-nav-actions">
                        <button
                          className="btn-gold"
                          onClick={() => navigate(user.role === 'teacher' ? 'dashboard' : 'learn')}
                        >
                          Vào học
                        </button>
                        <button className="btn-secondary" onClick={() => navigate('profile')}>
                          Hồ sơ
                        </button>
                        <button className="btn-secondary" onClick={handleLogout}>
                          Đăng xuất
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="mobile-nav-actions">
                      <button className="btn-gold" onClick={() => openAuth('register')}>
                        Tạo tài khoản miễn phí
                      </button>
                      <button className="btn-secondary" onClick={() => openAuth('login')}>
                        Đăng nhập
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <LandingPage
            topics={topics}
            onStartPractice={handleLandingPractice}
            onSelectCategory={(cat) => {
              setTopicFilterInit(cat);
              navigate('topics');
            }}
            onOpenPricing={() => navigate('pricing')}
            onOpenDashboard={() => navigate('dashboard')}
            onOpenWorld3D={() => navigate('world')}
            onOpenLearn={() => navigate('learn')}
            onOpenAuth={openAuth}
          />
        </>
      ) : (
        /* DUOLINGO /LEARN LEFT-SIDEBAR APP SHELL (UNCLUTTERED) */
        <div className="learn-shell">
          <aside className="learn-sidebar">
            <div
              className="brand sidebar-brand"
              onClick={() => navigate('home')}
              title="Về Trang chủ"
            >
              <div className="brand-mark">
                <Mic size={18} />
              </div>
              <span className="brand-title">SpeakSharp</span>
            </div>

            <nav className="sidebar-nav" aria-label="Điều hướng ứng dụng">
              {SIDEBAR_ITEMS.map((item) => (
                <button
                  key={item.id}
                  className={`sidebar-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => {
                    if (item.id === 'topics') setTopicFilterInit('Tất cả');
                    navigate(item.id);
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="sidebar-mobile-actions">
              <button
                className="sidebar-mobile-icon"
                onClick={() => navigate('home')}
                title="Về Trang chủ"
                aria-label="Về Trang chủ"
              >
                <ArrowLeft size={17} />
              </button>
              {user ? (
                <button
                  className="sidebar-avatar-btn"
                  onClick={() => navigate('profile')}
                  title={`${user.name} · Hồ sơ`}
                  aria-label="Mở hồ sơ"
                >
                  {initialsOf(user.name)}
                </button>
              ) : (
                <button
                  className="sidebar-mobile-icon"
                  onClick={() => openAuth('login')}
                  title="Đăng nhập"
                  aria-label="Đăng nhập"
                >
                  <User size={17} />
                </button>
              )}
            </div>

            <div className="sidebar-footer">
              {user ? (
                <>
                  <div className="sidebar-user-row">
                    <div className="sidebar-avatar-btn" aria-hidden="true">
                      {initialsOf(user.name)}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="sidebar-user-name">{user.name}</div>
                      <div className={`sidebar-sync sync-${syncStatus}`}>
                        {syncMeta.icon}
                        <span>{syncMeta.label}</span>
                      </div>
                    </div>
                    <button
                      className="ghost-link"
                      onClick={handleLogout}
                      title="Đăng xuất"
                      aria-label="Đăng xuất"
                    >
                      <LogOut size={14} />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="sidebar-sync sync-local" style={{ padding: '0 4px 4px' }}>
                    <CloudOff size={12} />
                    <span>Chế độ khách · lưu trên thiết bị</span>
                  </div>
                  <button
                    className="duo-btn-3d gold"
                    style={{ width: '100%', padding: '9px' }}
                    onClick={() => openAuth('register')}
                  >
                    Đăng nhập / Đăng ký
                  </button>
                </>
              )}

              <button
                className="sidebar-nav-btn sidebar-home-btn"
                onClick={() => navigate('home')}
              >
                <ArrowLeft size={15} /> Về Trang chủ
              </button>
            </div>
          </aside>

          <main className="learn-content-area">
            <div key={activeTab} className="page-enter">
              {activeTab === 'learn' && (
                <LearningPath
                  topics={topics}
                  completedTopicIds={completedTopicIds}
                  activeTopicId={activeTopic.id}
                  isPro={isPro}
                  totalXp={totalXp}
                  streakDays={streakDays}
                  dailyQuests={daily}
                  onStartTopic={(t) => {
                    setActiveTopic(t);
                    navigate('arena');
                  }}
                  onEarnXp={(xp, source) => awardXp(xp, source ?? 'quiz')}
                  onOpenWorld3D={() => navigate('world')}
                  onOpenStore={() => navigate('pricing')}
                  onOpenSurvey={() => setShowSurveyModal(true)}
                />
              )}

              {activeTab === 'arena' && (
                <PracticeArena
                  topic={activeTopic}
                  persona={persona}
                  onPersonaChange={setPersona}
                  onOpenTopics={() => {
                    setTopicFilterInit('Tất cả');
                    navigate('topics');
                  }}
                  isPro={isPro}
                  remainingSeconds={remainingSeconds}
                  quotaExhausted={quotaExhausted}
                  onConsumeSecond={handleConsumeSecond}
                  streakDays={streakDays}
                  geminiApiKey={geminiApiKey}
                  savedExpressions={savedExpressions}
                  onSaveExpression={handleSaveExpression}
                  onOpenSaved={() => setShowSavedModal(true)}
                  onOpenSettings={() => {
                    setDraftApiKey(geminiApiKey);
                    setRememberApiKey(Boolean(geminiApiKey && localStorage.getItem(API_KEY_LOCAL)));
                    setShowSettingsModal(true);
                  }}
                  onOpenPricing={() => navigate('pricing')}
                  onRetakeSurvey={() => setShowSurveyModal(true)}
                  surveyGoal={surveyData?.goal}
                  onTurnCompleted={handleTurnCompleted}
                  onQuizCompleted={handleQuizCompleted}
                />
              )}

              {activeTab === 'world' && (
                <World3D
                  userName={user?.name || 'Bạn (Học viên)'}
                  totalXp={totalXp}
                  onEarnXp={(xp) => awardXp(xp, 'world')}
                  onSpendXp={spendXp}
                  onEnterDebateArena={() => navigate('arena')}
                />
              )}

              {activeTab === 'topics' && (
                <TopicLibrary
                  key={topicFilterInit}
                  topics={topics}
                  activeTopicId={activeTopic.id}
                  completedTopicIds={completedTopicIds}
                  isPro={isPro}
                  initialCategory={topicFilterInit}
                  onSelectTopic={(t) => {
                    setActiveTopic(t);
                    navigate('arena');
                  }}
                  onCreateCustomTopic={handleCreateCustomTopic}
                  onUnlockPro={() => {
                    setIsPro(true);
                    showToast('Đã bật Demo Pro trên thiết bị này (chưa thu phí).');
                  }}
                />
              )}

              {activeTab === 'pricing' && (
                <PricingView
                  isPro={isPro}
                  totalXp={totalXp}
                  onSpendXp={spendXp}
                  onTogglePro={setIsPro}
                  onOpenDashboard={() => navigate('dashboard')}
                />
              )}

              {activeTab === 'dashboard' && <TeacherDashboard topics={topics} />}

              {activeTab === 'profile' && (
                <StudentProfile
                  userName={user?.name || 'Khách SpeakSharp'}
                  userEmail={user?.email || 'Chưa đăng nhập'}
                  totalXp={totalXp}
                  streakDays={streakDays}
                  surveyData={surveyData}
                  history={sessionHistory}
                  quizHistory={quizHistory}
                  savedExpressions={savedExpressions}
                  account={user}
                  syncStatus={syncStatus}
                  lastSyncedAt={lastSyncedAt}
                  onOpenAuth={openAuth}
                  onLogout={handleLogout}
                  onStartPractice={() => navigate('arena')}
                  onRetakeSurvey={() => setShowSurveyModal(true)}
                  onOpenSaved={() => setShowSavedModal(true)}
                />
              )}
            </div>
          </main>
        </div>
      )}

      {/* Login / Register Modal */}
      {authModalMode && (
        <div className="modal-backdrop" onClick={() => !authLoading && setAuthModalMode(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 className="display-font" style={{ fontSize: 19, fontWeight: 800 }}>
                {authModalMode === 'login' ? 'Đăng nhập SpeakSharp' : 'Tạo tài khoản miễn phí'}
              </h3>
              <button
                className="icon-btn"
                aria-label="Đóng"
                onClick={() => setAuthModalMode(null)}
                disabled={authLoading}
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} style={{ display: 'grid', gap: 12 }}>
              {authModalMode === 'register' && (
                <div>
                  <label className="field-label" htmlFor="auth-name">
                    Họ và tên
                  </label>
                  <input
                    id="auth-name"
                    className="composer-input"
                    style={{ width: '100%' }}
                    placeholder="Nguyễn Minh Anh"
                    autoComplete="name"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div>
                <label className="field-label" htmlFor="auth-email">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  className="composer-input"
                  style={{ width: '100%' }}
                  placeholder="ban@email.com"
                  autoComplete="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="field-label" htmlFor="auth-password">
                  Mật khẩu
                </label>
                <input
                  id="auth-password"
                  type="password"
                  className="composer-input"
                  style={{ width: '100%' }}
                  placeholder={authModalMode === 'register' ? 'Ít nhất 6 ký tự' : 'Nhập mật khẩu của bạn'}
                  autoComplete={authModalMode === 'register' ? 'new-password' : 'current-password'}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              {authModalMode === 'register' && (
                <div>
                  <span className="field-label">Vai trò của bạn</span>
                  <div className="segmented" style={{ width: '100%' }}>
                    <button
                      type="button"
                      className={`seg-btn ${authRole === 'student' ? 'active' : ''}`}
                      style={{ flex: 1 }}
                      onClick={() => setAuthRole('student')}
                    >
                      Học sinh / Tự học
                    </button>
                    <button
                      type="button"
                      className={`seg-btn ${authRole === 'teacher' ? 'active' : ''}`}
                      style={{ flex: 1 }}
                      onClick={() => setAuthRole('teacher')}
                    >
                      Giáo viên / Trường học
                    </button>
                  </div>
                </div>
              )}

              {authError && (
                <div className="form-error" role="alert">
                  <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                className="btn-gold"
                style={{ width: '100%', marginTop: 4, padding: '11px' }}
                disabled={authLoading}
              >
                {authLoading ? (
                  <>
                    <Loader2 size={16} className="spin" /> Đang xử lý...
                  </>
                ) : authModalMode === 'login' ? (
                  'Đăng nhập'
                ) : (
                  'Bắt đầu miễn phí 15 phút/ngày'
                )}
              </button>

              <p className="auth-note">
                Tài khoản được lưu trên máy chủ SpeakSharp; mật khẩu được băm một chiều (scrypt), không lưu dạng
                văn bản thường. Tiến độ học tập sẽ tự đồng bộ khi đăng nhập.
              </p>

              <div style={{ textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                {authModalMode === 'login' ? (
                  <>
                    Chưa có tài khoản?{' '}
                    <button
                      type="button"
                      className="ghost-link"
                      style={{ color: 'var(--text)', textDecoration: 'underline' }}
                      onClick={() => {
                        setAuthError('');
                        setAuthModalMode('register');
                      }}
                    >
                      Đăng ký ngay
                    </button>
                  </>
                ) : (
                  <>
                    Đã có tài khoản?{' '}
                    <button
                      type="button"
                      className="ghost-link"
                      style={{ color: 'var(--text)', textDecoration: 'underline' }}
                      onClick={() => {
                        setAuthError('');
                        setAuthModalMode('login');
                      }}
                    >
                      Đăng nhập
                    </button>
                  </>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Onboarding Survey Modal */}
      {showSurveyModal && (
        <OnboardingSurveyModal
          userName={user?.name || 'bạn'}
          initialData={surveyData}
          onComplete={handleSurveyComplete}
          onSkip={() => {
            setShowSurveyModal(false);
            navigate('learn');
          }}
        />
      )}

      {/* Saved Expressions Modal */}
      {showSavedModal && (
        <div className="modal-backdrop" onClick={() => setShowSavedModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 className="display-font" style={{ fontSize: 17, fontWeight: 800 }}>
                Sổ tay Better Expressions
              </h3>
              <button className="icon-btn" aria-label="Đóng" onClick={() => setShowSavedModal(false)}>
                <X size={15} />
              </button>
            </div>

            {savedExpressions.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--text-muted)', padding: '16px 0', textAlign: 'center' }}>
                Chưa có mẫu câu nào được lưu. Trong phòng luyện nói, bấm “+ Lưu sổ tay” sau khi AI gợi ý mẫu câu hay.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 360, overflowY: 'auto' }}>
                {savedExpressions.map((item) => (
                  <div key={item.id} className="list-item">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-indigo">{item.level}</span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="ghost-link" onClick={() => speakPhrase(item.phrase)}>
                          <Volume2 size={13} /> Nghe
                        </button>
                        <button
                          className="ghost-link"
                          aria-label={`Xóa mẫu câu ${item.phrase}`}
                          onClick={() => setSavedExpressions((prev) => prev.filter((x) => x.id !== item.id))}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>“{item.phrase}”</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{item.contextVi}</div>
                  </div>
                ))}
              </div>
            )}
            {savedExpressions.length > 0 && (
              <div style={{ marginTop: 12, fontSize: 11.5, color: 'var(--text-muted)' }}>
                Đã lưu {savedExpressions.length} mẫu câu{savedExpressions.length >= 3 ? ' — sổ tay được đồng bộ khi bạn đăng nhập.' : '.'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI Engine Settings Modal */}
      {showSettingsModal && (
        <div className="modal-backdrop" onClick={() => setShowSettingsModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 className="display-font" style={{ fontSize: 17, fontWeight: 800 }}>
                Cài đặt AI Engine
              </h3>
              <button className="icon-btn" aria-label="Đóng" onClick={() => setShowSettingsModal(false)}>
                <X size={15} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Mặc định dùng Smart Engine tích hợp (chạy ngay trên trình duyệt). Nhập Gemini API Key nếu muốn Chatbot
                gọi trực tiếp <code>gemini-2.5-flash</code>.
              </p>
              <input
                type="password"
                className="composer-input"
                style={{ width: '100%' }}
                placeholder="Gemini API Key (tùy chọn)..."
                autoComplete="off"
                value={draftApiKey}
                onChange={(e) => setDraftApiKey(e.target.value)}
              />
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={rememberApiKey}
                  onChange={(e) => setRememberApiKey(e.target.checked)}
                />
                <span>Ghi nhớ key trên thiết bị này (lưu trong localStorage)</span>
              </label>
              <div className="settings-warning">
                Key chỉ được lưu trong trình duyệt của bạn và gửi trực tiếp tới Google Gemini, không gửi lên máy chủ
                SpeakSharp. Nếu không tick “Ghi nhớ”, key sẽ bị xóa khi đóng tab. Không dùng key có quyền quá rộng.
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn-secondary" onClick={clearApiKey}>
                  Xóa key
                </button>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn-secondary" onClick={() => setShowSettingsModal(false)}>
                    Đóng
                  </button>
                  <button className="btn-gold" onClick={handleSaveApiKey}>
                    Lưu
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="app-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
