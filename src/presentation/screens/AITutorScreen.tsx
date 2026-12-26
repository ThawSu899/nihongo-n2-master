import React, { Suspense, lazy, useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Send,
  Copy,
  Check,
  BookmarkPlus,
  BookmarkCheck,
  HelpCircle,
  BookOpen,
  Languages,
  WifiOff,
  AlertCircle,
  FileText,
  PanelLeft,
  PanelLeftClose,
  Square,
  Edit2,
  RotateCcw,
  KeyRound,
  Eye,
  EyeOff,
  RefreshCw,
  Globe,
  ChevronUp,
  ChevronDown,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Headphones,
} from 'lucide-react';
import {
  useAppSessionOptional,
  SessionChatMessage,
} from '../context/AppSessionContext';
import { UserProfile, LessonPack } from '../../domain/models/types';
import { LoadingState } from '../components/ui/LoadingState';
import { db, AINoteRecord, AIChatSession, AIChatMessage } from '../../data/db/dexie-db';
import { ContentLoader } from '../../data/content/content-loader';
import {
  TutorMode,
  JLPTLevel,
  ExplanationLanguage,
  AITutorRequest,
  AITutorProvider,
  CompactLessonContext,
} from '../../../server/gemini-tutor-service';
import {
  streamAITutor,
  buildCompactLessonContext,
  fetchFreeModelModels,
  testCustomEndpointConnection,
  CustomEndpointDiagnostic,
  FREEMODEL_ENDPOINT,
} from '../../services/ai-tutor-client';
import { safeReadStorage, safeWriteStorage } from '../../services/storage';
import {
  AI_TUTOR_CHATLIST_STORAGE_KEY,
  AI_TUTOR_KEYPANEL_STORAGE_KEY,
  AI_TUTOR_ACTIVE_SESSION_STORAGE_KEY,
  AI_TUTOR_FREEMODEL_STORAGE_KEY,
  loadStoredFreeModelConfig,
  saveStoredFreeModelConfig,
  MODE_DEFINITIONS,
} from '../components/ai-tutor/ai-tutor-config';
import { AITutorSidebar } from '../components/ai-tutor/AITutorSidebar';

export {
  AI_TUTOR_CHATLIST_STORAGE_KEY,
  AI_TUTOR_KEYPANEL_STORAGE_KEY,
  AI_TUTOR_ACTIVE_SESSION_STORAGE_KEY,
  AI_TUTOR_FREEMODEL_STORAGE_KEY,
};
import { diagnoseLearnerFromDB } from '../../domain/ai-learning/weakness-diagnosis';
import {
  buildLearnerDiagnosticDigest,
  getPersonalizationConsent,
} from '../../domain/ai-learning/learner-context';
import { emitAudioWarning, formatTtsErrorMessage } from '../../services/audio-warning';
import { Button } from '../components/ui/Button';
import { PaperCard } from '../components/ui/PaperCard';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MarkdownMessage } from '../components/MarkdownMessage';
import { useUIFeedbackOptional } from '../context/UIFeedbackContext';
import type { KanjiDetail } from '../../domain/dictionary/kanji-catalog';

const KanjiDrawer = lazy(() =>
  import('../components/KanjiDrawer').then((m) => ({ default: m.KanjiDrawer }))
);

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  mode?: TutorMode;
  savedNoteId?: string;
  isStreaming?: boolean;
}

interface AITutorScreenProps {
  profile: UserProfile;
  initialLessonId?: string;
  onNavigate?: (view: string) => void;
  onOpenLesson?: (lessonId: string) => void;
  onOpenNotesHub?: () => void;
  isViewActive?: boolean;
}

export const AITutorScreen: React.FC<AITutorScreenProps> = ({
  profile,
  initialLessonId,
  onNavigate: _onNavigate,
  onOpenLesson,
  onOpenNotesHub,
  isViewActive = true,
}) => {
  const appSession = useAppSessionOptional();
  const feedback = useUIFeedbackOptional();

  // Provider & FreeModel user-supplied key/model state (never hardcoded)
  const initialFreeModel = useMemo(() => loadStoredFreeModelConfig(), []);
  const [provider, setProvider] = useState<AITutorProvider>(initialFreeModel.provider);
  const [freeModelApiKey, setFreeModelApiKey] = useState<string>(initialFreeModel.apiKey);
  const [freeModelId, setFreeModelId] = useState<string>(initialFreeModel.modelId);
  const [freeModelEndpoint, setFreeModelEndpoint] = useState<string>(
    initialFreeModel.customEndpoint || FREEMODEL_ENDPOINT
  );
  const [showFreeModelKey, setShowFreeModelKey] = useState<boolean>(false);

  // Sidebar & key-panel state (default closed for clean Focus Mode, persisted safely)
  const [localIsSidebarOpen, setLocalIsSidebarOpen] = useState<boolean>(
    () => safeReadStorage(AI_TUTOR_CHATLIST_STORAGE_KEY) === 'true'
  );
  const [localIsKeyPanelCollapsed, setLocalIsKeyPanelCollapsed] = useState<boolean>(() => {
    const saved = safeReadStorage(AI_TUTOR_KEYPANEL_STORAGE_KEY);
    if (saved === 'true' || saved === 'false') return saved === 'true';
    return !(initialFreeModel.provider === 'freemodel' && !initialFreeModel.apiKey.trim());
  });
  const [localSessions, setLocalSessions] = useState<AIChatSession[]>([]);
  const [localActiveSessionId, setLocalActiveSessionId] = useState<string>('');
  const [sessionSearchQuery, setSessionSearchQuery] = useState<string>('');
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');

  // Mode and context controls
  const [localMode, setLocalMode] = useState<TutorMode>('ask');
  const [localLevel, setLocalLevel] = useState<JLPTLevel>(() => (profile?.level as JLPTLevel) || 'N5');
  const [localSelectedLessonId, setLocalSelectedLessonId] = useState<string>(
    () => initialLessonId || profile?.currentLessonId || 'n5.l01'
  );
  const [localLanguage, setLocalLanguage] = useState<ExplanationLanguage>('my');
  const [localAttachContext, setLocalAttachContext] = useState<boolean>(true);

  const isSidebarOpen = appSession ? appSession.aiTutor.isSidebarOpen : localIsSidebarOpen;
  const setIsSidebarOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const setter = appSession ? appSession.setIsSidebarOpen : setLocalIsSidebarOpen;
      setter((prev) => {
        const val = typeof next === 'function' ? next(prev) : next;
        safeWriteStorage(AI_TUTOR_CHATLIST_STORAGE_KEY, String(val));
        return val;
      });
    },
    [appSession]
  );

  const isKeyPanelCollapsed = appSession
    ? appSession.aiTutor.isKeyPanelCollapsed
    : localIsKeyPanelCollapsed;
  const setIsKeyPanelCollapsed = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const setter = appSession ? appSession.setIsKeyPanelCollapsed : setLocalIsKeyPanelCollapsed;
      setter((prev) => {
        const val = typeof next === 'function' ? next(prev) : next;
        safeWriteStorage(AI_TUTOR_KEYPANEL_STORAGE_KEY, String(val));
        return val;
      });
    },
    [appSession]
  );
  const sessions = appSession ? appSession.aiTutor.sessions : localSessions;
  const setSessions = appSession ? appSession.setSessions : setLocalSessions;
  const activeSessionId = appSession ? appSession.aiTutor.activeSessionId : localActiveSessionId;
  const setActiveSessionId = appSession ? appSession.setActiveSessionId : setLocalActiveSessionId;
  const mode = appSession ? appSession.aiTutor.mode : localMode;
  const setMode = appSession ? appSession.setTutorMode : setLocalMode;
  const level = appSession ? appSession.aiTutor.level : localLevel;
  const setLevel = appSession ? appSession.setTutorLevel : setLocalLevel;
  const selectedLessonId = appSession ? appSession.aiTutor.selectedLessonId : localSelectedLessonId;
  const setSelectedLessonId = appSession ? appSession.setSelectedLessonId : setLocalSelectedLessonId;
  const language = appSession ? appSession.aiTutor.language : localLanguage;
  const setLanguage = appSession ? appSession.setTutorLanguage : setLocalLanguage;
  const attachContext = appSession ? appSession.aiTutor.attachContext : localAttachContext;
  const setAttachContext = appSession ? appSession.setAttachContext : setLocalAttachContext;
  const [localAvailableFreeModels, setLocalAvailableFreeModels] = useState<string[]>([]);
  const availableFreeModels = appSession
    ? appSession.aiTutor.availableFreeModels
    : localAvailableFreeModels;
  const setAvailableFreeModels = appSession
    ? appSession.setAvailableFreeModels
    : setLocalAvailableFreeModels;
  const [isLoadingFreeModels, setIsLoadingFreeModels] = useState<boolean>(false);
  const [isTestingEndpoint, setIsTestingEndpoint] = useState<boolean>(false);
  const [endpointDiagnostic, setEndpointDiagnostic] = useState<CustomEndpointDiagnostic | null>(null);
  const [freeModelListError, setFreeModelListError] = useState<string | null>(null);

  useEffect(() => {
    saveStoredFreeModelConfig({
      provider,
      apiKey: freeModelApiKey,
      modelId: freeModelId,
      customEndpoint: freeModelEndpoint,
    });
  }, [provider, freeModelApiKey, freeModelId, freeModelEndpoint]);

  const handleTestFreeModelEndpoint = async () => {
    setFreeModelListError(null);
    setIsTestingEndpoint(true);
    try {
      const diag = await testCustomEndpointConnection(
        freeModelApiKey,
        freeModelEndpoint.trim() || FREEMODEL_ENDPOINT
      );
      setEndpointDiagnostic(diag);
      if (diag.status !== 'ok') {
        setFreeModelListError(diag.message);
      }
    } finally {
      setIsTestingEndpoint(false);
    }
  };

  const handleLoadFreeModelModels = async () => {
    setFreeModelListError(null);
    const activeEp = freeModelEndpoint.trim() || FREEMODEL_ENDPOINT;
    const isLocalEp = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?/i.test(activeEp);
    if (!freeModelApiKey.trim() && !isLocalEp) {
      setFreeModelListError('FreeModel API Key ကို အရင်ထည့်သွင်းပေးပါ (Enter your API key first).');
      return;
    }
    setIsLoadingFreeModels(true);
    try {
      const models = await fetchFreeModelModels(freeModelApiKey, activeEp);
      setAvailableFreeModels(models);
      if (models.length > 0 && !freeModelId.trim()) {
        setFreeModelId(models[0]);
      }
      if (models.length === 0) {
        setFreeModelListError('No models returned. You can enter a model ID manually.');
      }
    } catch (err: any) {
      setFreeModelListError(err?.message || 'Failed to fetch FreeModel models.');
    } finally {
      setIsLoadingFreeModels(false);
    }
  };

  // Lesson pack caching
  const [lessonPack, setLessonPack] = useState<LessonPack | null>(null);
  const [, setIsLoadingPack] = useState<boolean>(false);

  // Chat message state (mirrored to AppSessionContext so streams survive sidebar switching)
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);
  const [localInput, setLocalInput] = useState<string>('');
  const [localIsLoading, setLocalIsLoading] = useState<boolean>(false);
  const [localIsStreaming, setLocalIsStreaming] = useState<boolean>(false);
  const [localErrorMessage, setLocalErrorMessage] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customPresets, setCustomPresets] = useState<string[]>(() => {
    try {
      const saved =
        typeof localStorage !== 'undefined'
          ? localStorage.getItem('nihongo_ai_custom_presets_v1')
          : null;
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [
      'Explain using N4-level Japanese words + Burmese',
      'Break down every particle in my last sentence',
    ];
  });
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [tappedKanji, setTappedKanji] = useState<KanjiDetail | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingMessageDraft, setEditingMessageDraft] = useState<string>('');
  const [localSavedNoteMap, setLocalSavedNoteMap] = useState<Record<string, string>>({});

  const messages: ChatMessage[] = useMemo(() => {
    if (!appSession) return localMessages;
    return (activeSessionId && appSession.aiTutor.messagesBySession[activeSessionId]) || [];
  }, [appSession, activeSessionId, localMessages]);

  const setMessages = useCallback(
    (
      updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[]),
      explicitSessionId?: string
    ) => {
      if (appSession) {
        const sid = explicitSessionId ?? activeSessionId;
        if (!sid) return;
        appSession.setMessagesForSession(
          sid,
          updater as SessionChatMessage[] | ((prev: SessionChatMessage[]) => SessionChatMessage[])
        );
      } else {
        setLocalMessages(updater);
      }
    },
    [appSession, activeSessionId]
  );

  const input = appSession ? appSession.aiTutor.inputDraft : localInput;
  const setInput = appSession ? appSession.setInputDraft : setLocalInput;
  const isLoading = appSession
    ? Boolean(activeSessionId && appSession.aiTutor.loadingSessionId === activeSessionId)
    : localIsLoading;
  const isStreaming = appSession
    ? Boolean(activeSessionId && appSession.aiTutor.streamingSessionId === activeSessionId)
    : localIsStreaming;
  const isAnyStreaming = appSession ? Boolean(appSession.aiTutor.streamingSessionId) : localIsStreaming;
  const errorMessage = appSession
    ? activeSessionId
      ? appSession.aiTutor.errorBySession[activeSessionId] || null
      : null
    : localErrorMessage;
  const setErrorMessage = useCallback(
    (err: string | null, explicitSessionId?: string) => {
      if (appSession) {
        const sid = explicitSessionId ?? activeSessionId;
        if (sid) appSession.setErrorForSession(sid, err);
      } else {
        setLocalErrorMessage(err);
      }
    },
    [appSession, activeSessionId]
  );
  const savedNoteMap = appSession ? appSession.aiTutor.savedNoteMap : localSavedNoteMap;
  const setSavedNoteMap = appSession ? appSession.setSavedNoteMap : setLocalSavedNoteMap;

  const chatEndRef = useRef<HTMLDivElement>(null);
  const messagesScrollRef = useRef<HTMLDivElement>(null);
  const savedMessagesScrollTopRef = useRef<number>(0);
  const wasViewActiveRef = useRef<boolean>(isViewActive);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const activeAbortControllerRef = useRef<AbortController | null>(null);
  const streamingTextRef = useRef<string>('');
  const copyTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const [isListeningVoice, setIsListeningVoice] = useState<boolean>(false);
  const [copiedNotebookLm, setCopiedNotebookLm] = useState<boolean>(false);
  const speechRecognitionSupported =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  const lastAppliedInitialLessonRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
        recognitionRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    if (isListeningVoice && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsListeningVoice(false);
      return;
    }
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;
    try {
      const rec = new SpeechRec();
      rec.lang = 'ja-JP';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event: any) => {
        const transcript = event?.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript).slice(0, 1000));
        }
      };
      rec.onerror = () => setIsListeningVoice(false);
      rec.onend = () => {
        setIsListeningVoice(false);
        recognitionRef.current = null;
      };
      recognitionRef.current = rec;
      setIsListeningVoice(true);
      rec.start();
    } catch {
      setIsListeningVoice(false);
    }
  };

  const handleCopyNotebookLmMarkdown = async () => {
    if (messages.length === 0) return;
    const lines = [
      `# AI Tutor Study Notes — ${level}${selectedLessonId ? ` (${selectedLessonId.toUpperCase()})` : ''}`,
      '',
      ...messages.map((m) =>
        m.role === 'user' ? `## Q: ${m.content}` : `${m.content}\n`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedNotebookLm(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedNotebookLm(false), 2000);
    } catch {
      // ignore clipboard errors gracefully
    }
  };

  useEffect(() => {
    if (!isViewActive && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
    }
  }, [isViewActive]);

  // Monitor network online / offline events
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Retrieve published curriculum map for lesson selection
  const curriculumMap = useMemo(() => {
    return ContentLoader.getCurriculumMap().filter((item) => item.status === 'published');
  }, []);

  const lessonsForSelectedLevel = useMemo(() => {
    return curriculumMap.filter((item) => item.level === level);
  }, [curriculumMap, level]);

  // Adjust selected lesson if level changes (explicit setSelectedLessonId kept stable)
  useEffect(() => {
    const matchesLevel = selectedLessonId.toLowerCase().startsWith(level.toLowerCase());
    if (!matchesLevel && lessonsForSelectedLevel.length > 0) {
      setSelectedLessonId(lessonsForSelectedLevel[0].id);
    }
  }, [level, selectedLessonId, lessonsForSelectedLevel, setSelectedLessonId]);

  // Lazily load selected lesson pack for compact context
  useEffect(() => {
    let isCancelled = false;
    async function loadPack() {
      if (!selectedLessonId) return;
      setIsLoadingPack(true);
      try {
        const pack = await ContentLoader.getLessonPack(selectedLessonId);
        if (!isCancelled && pack) {
          setLessonPack(pack);
        }
      } catch (e) {
        console.warn('[AITutorScreen] Failed to load pack for context:', e);
      } finally {
        if (!isCancelled) setIsLoadingPack(false);
      }
    }
    loadPack();
    return () => {
      isCancelled = true;
    };
  }, [selectedLessonId]);

  // Derive compact context from lesson pack
  const compactContext: CompactLessonContext | undefined = useMemo(() => {
    if (!attachContext || !lessonPack) return undefined;
    return buildCompactLessonContext(lessonPack);
  }, [attachContext, lessonPack]);

  // Auto-scroll chat to bottom while visible, and restore saved scroll position on return
  useEffect(() => {
    if (!isViewActive) return;
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isStreaming, isViewActive]);

  useEffect(() => {
    const prevActive = wasViewActiveRef.current;
    wasViewActiveRef.current = isViewActive;

    if (prevActive && !isViewActive && messagesScrollRef.current) {
      savedMessagesScrollTopRef.current = messagesScrollRef.current.scrollTop;
    } else if (!prevActive && isViewActive && typeof window !== 'undefined') {
      const targetTop = savedMessagesScrollTopRef.current;
      window.requestAnimationFrame(() => {
        if (messagesScrollRef.current) {
          messagesScrollRef.current.scrollTop = targetTop;
        }
      });
    }
  }, [isViewActive]);

  // Helper to generate a welcome message
  const getWelcomeMessage = useCallback(
    (curMode: TutorMode, curLevel: JLPTLevel): ChatMessage => {
      const isBurmese = language === 'my';
      let text = isBurmese
        ? `မင်္ဂလာပါ! ကျွန်တော်သည် JLPT ${curLevel} အတွက် အထူးပြု AI ဂျပန်စာဆရာ (AI 先生) ဖြစ်ပါသည်။ သဒ္ဒါ၊ ဝေါဟာရ၊ ခန်းဂျီး သို့မဟုတ် စာကြောင်းပြင်ဆင်မှုများနှင့် ပတ်သက်၍ သိလိုသည်များကို မေးမြန်းနိုင်ပါသည်။`
        : `Hello! I am your AI Japanese Tutor specializing in JLPT ${curLevel}. Feel free to ask about grammar, vocabulary, kanji, quizzes, or sentence proofreading!`;

      if (curMode === 'quiz') {
        text = isBurmese
          ? `ဉာဏ်စမ်းစစ်ဆေးမှု ကဏ္ဍမှ ကြိုဆိုပါသည်။ JLPT ${curLevel} သင်ခန်းစာများအတွက် ရွေးချယ်မှု မေးခွန်းများကို အဆင့်ဆင့် ဖြေဆိုနိုင်ပါသည်။ အဆင်သင့်ဖြစ်ပါက စတင်မေးမြန်းခိုင်းနိုင်ပါသည်။`
          : `Welcome to the Interactive Quiz mode! I will present JLPT ${curLevel} questions one by one with hints and detailed explanations. Ready to start?`;
      } else if (curMode === 'correction') {
        text = isBurmese
          ? `စာကြောင်းစစ်ဆေးမှု ကဏ္ဍမှ ကြိုဆိုပါသည်။ သင်ရေးသားထားသော ဂျပန်စာကြောင်းကို ရိုက်ထည့်ပေးပါ။ သဒ္ဒါ၊ ဝါစင်္ဂ (助詞) နှင့် သဘာဝကျမှုတို့ကို စစ်ဆေးပြင်ဆင်ပေးပါမည်။`
          : `Welcome to Sentence Correction mode! Paste any Japanese sentences you wrote, and I will review particles, grammar, and natural phrasing.`;
      } else if (curMode === 'learning') {
        text = isBurmese
          ? `ကိုယ်ပိုင် လေ့လာမှု လမ်းညွှန် (Personalized Learning Advisor) မှ ကြိုဆိုပါသည်။ သင်၏ အားနည်းချက်များ၊ မှားလေ့ရှိသော အချက်များနှင့် နေ့စဉ် လေ့လာသင့်သည့် အစီအစဉ်များကို သုံးသပ်အကြံပြုပေးပါမည်။`
          : `Welcome to My Learning Advisor! I analyze your real practice history and errors to provide tailored diagnoses, targeted drill exercises, and daily study advice.`;
      }

      return {
        id: `welcome_${Date.now()}`,
        role: 'model',
        content: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: curMode,
      };
    },
    [language]
  );

  // Load chat messages for a specific session from Dexie (skip overwriting active in-memory session stream)
  const loadSessionMessages = useCallback(
    async (sessionId: string, sessionMode: TutorMode, sessionLevel: JLPTLevel) => {
      if (appSession) {
        const cached = appSession.aiTutor.messagesBySession[sessionId];
        if (cached && cached.length > 0) {
          return;
        }
      }
      try {
        const storedMessages = await db.ai_messages
          .where('sessionId')
          .equals(sessionId)
          .sortBy('createdAt');

        if (storedMessages.length > 0) {
          const mapped: ChatMessage[] = storedMessages.map((m) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            timestamp: !isNaN(new Date(m.createdAt).getTime())
              ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            mode: m.mode,
            savedNoteId: m.savedNoteId,
          }));
          setMessages(mapped, sessionId);
        } else {
          setMessages([getWelcomeMessage(sessionMode, sessionLevel)], sessionId);
        }
      } catch (err) {
        console.error('[AITutorScreen] Failed to load session messages:', err);
        setMessages([getWelcomeMessage(sessionMode, sessionLevel)], sessionId);
      }
    },
    [appSession, getWelcomeMessage, setMessages]
  );

  // Sync explicit initialLessonId when navigated here with a lesson context
  useEffect(() => {
    if (initialLessonId && lastAppliedInitialLessonRef.current !== initialLessonId) {
      lastAppliedInitialLessonRef.current = initialLessonId;
      setSelectedLessonId(initialLessonId);
      const lvl = initialLessonId.split('.')[0]?.toUpperCase() as JLPTLevel;
      if (lvl === 'N5' || lvl === 'N4' || lvl === 'N3' || lvl === 'N2') {
        setLevel(lvl);
      }
    }
  }, [initialLessonId, setSelectedLessonId, setLevel]);

  // Initialize sessions on mount (skip re-init when AppSessionContext is already populated)
  useEffect(() => {
    if (appSession?.aiTutor.initialized && appSession.aiTutor.sessions.length > 0) {
      return;
    }
    let isCancelled = false;

    async function initSessions() {
      try {
        const loadedSessions = await db.ai_sessions.orderBy('updatedAt').reverse().toArray();

        if (isCancelled) return;

        if (loadedSessions.length > 0) {
          setSessions(loadedSessions);
          let preferredId: string | null = null;
          if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
            try {
              preferredId = window.sessionStorage.getItem(AI_TUTOR_ACTIVE_SESSION_STORAGE_KEY);
            } catch {
              preferredId = null;
            }
          }
          const initialSession =
            (preferredId ? loadedSessions.find((s) => s.id === preferredId) : undefined) ||
            loadedSessions[0];
          setActiveSessionId(initialSession.id);
          setMode(initialSession.mode);
          setLevel(initialSession.level);
          if (initialSession.lessonId && !initialLessonId) {
            setSelectedLessonId(initialSession.lessonId);
          }
          await loadSessionMessages(initialSession.id, initialSession.mode, initialSession.level);
          appSession?.markTutorInitialized();
        } else {
          // Create initial default session
          const now = new Date().toISOString();
          const defaultLevel = (profile?.level as JLPTLevel) || 'N5';
          const defaultLesson = initialLessonId || profile?.currentLessonId || 'n5.l01';
          const defaultSession: AIChatSession = {
            id: `session_${Date.now()}`,
            title: 'စကားပြောဆိုမှုအသစ် (New Chat)',
            mode: 'ask',
            level: defaultLevel,
            lessonId: defaultLesson,
            createdAt: now,
            updatedAt: now,
          };
          await db.ai_sessions.put(defaultSession);
          if (isCancelled) return;
          setSessions([defaultSession]);
          setActiveSessionId(defaultSession.id);
          setMode(defaultSession.mode);
          setLevel(defaultSession.level);
          setSelectedLessonId(defaultLesson);
          setMessages([getWelcomeMessage(defaultSession.mode, defaultSession.level)], defaultSession.id);
          appSession?.markTutorInitialized();
        }
      } catch (err) {
        console.error('[AITutorScreen] Failed to initialize AI sessions:', err);
      }
    }

    initSessions();

    return () => {
      isCancelled = true;
    };
  }, [
    appSession,
    profile,
    initialLessonId,
    loadSessionMessages,
    getWelcomeMessage,
    setSessions,
    setActiveSessionId,
    setMode,
    setLevel,
    setSelectedLessonId,
    setMessages,
  ]);

  // Persist active chat session ID for refresh recovery
  useEffect(() => {
    if (!activeSessionId || typeof window === 'undefined' || typeof window.sessionStorage === 'undefined') {
      return;
    }
    try {
      window.sessionStorage.setItem(AI_TUTOR_ACTIVE_SESSION_STORAGE_KEY, activeSessionId);
    } catch {
      // Ignore storage quota errors
    }
  }, [activeSessionId]);

  // Create a brand new session
  const handleCreateNewSession = async (customMode?: TutorMode) => {
    if (appSession) {
      appSession.abortTutorStream();
    } else {
      if (activeAbortControllerRef.current) {
        activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = null;
      }
      setLocalIsStreaming(false);
      setLocalIsLoading(false);
    }
    setErrorMessage(null);

    const targetMode = customMode || mode;
    const now = new Date().toISOString();
    const newSession: AIChatSession = {
      id: `session_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: 'စကားပြောဆိုမှုအသစ် (New Chat)',
      mode: targetMode,
      level,
      lessonId: selectedLessonId,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await db.ai_sessions.put(newSession);
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
      setMode(targetMode);
      setMessages([getWelcomeMessage(targetMode, level)], newSession.id);
    } catch (err) {
      console.error('[AITutorScreen] Failed to create session:', err);
    }
  };

  // Switch to another session
  const handleSelectSession = async (session: AIChatSession) => {
    if (session.id === activeSessionId) return;

    if (appSession) {
      if (appSession.aiTutor.streamingSessionId) {
        appSession.abortTutorStream();
      }
    } else {
      if (activeAbortControllerRef.current) {
        activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = null;
      }
      setLocalIsStreaming(false);
      setLocalIsLoading(false);
    }
    setErrorMessage(null);

    setActiveSessionId(session.id);
    setMode(session.mode);
    setLevel(session.level);
    if (session.lessonId) setSelectedLessonId(session.lessonId);
    await loadSessionMessages(session.id, session.mode, session.level);
  };

  // Delete a session
  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const promptText = 'ဒီစကားပြောဆိုမှု မှတ်တမ်းကို ဖျက်လိုပါသလား။ (Delete chat?)';
    const confirmed = feedback
      ? await feedback.confirmAction({
          title: 'စကားပြောမှတ်တမ်း ဖျက်မည်',
          message: promptText,
          confirmLabel: 'ဖျက်မည် (Delete)',
          destructive: true,
        })
      : true;
    if (!confirmed) {
      return;
    }

    try {
      await db.ai_messages.where('sessionId').equals(sessionId).delete();
      await db.ai_sessions.delete(sessionId);

      const remaining = sessions.filter((s) => s.id !== sessionId);
      setSessions(remaining);

      if (sessionId === activeSessionId) {
        if (remaining.length > 0) {
          handleSelectSession(remaining[0]);
        } else {
          handleCreateNewSession();
        }
      }
    } catch (err) {
      console.error('[AITutorScreen] Failed to delete session:', err);
    }
  };

  // Rename a session
  const handleStartRename = (session: AIChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(session.id);
    setEditingTitle(session.title);
  };

  const handleSaveRename = async (sessionId: string) => {
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      setEditingSessionId(null);
      return;
    }

    try {
      await db.ai_sessions.update(sessionId, {
        title: trimmed,
        updatedAt: new Date().toISOString(),
      });
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, title: trimmed } : s))
      );
    } catch (err) {
      console.error('[AITutorScreen] Failed to rename session:', err);
    } finally {
      setEditingSessionId(null);
    }
  };

  // Copy text to clipboard
  const handleCopy = async (messageId: string, text: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopiedId(messageId);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setCopiedId(null);
          copyTimerRef.current = null;
        }, 2000);
      }
    } catch (e) {
      console.warn('Copy failed:', e);
    }
  };

  // Save explanation to existing Dexie ai_notes table
  const handleSaveToNotes = async (message: ChatMessage, prevUserMessage?: ChatMessage) => {
    try {
      const noteId = `ai_note_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const topicTitle = `${mode.toUpperCase()} - ${lessonPack?.title || selectedLessonId || level}`;

      const note: AINoteRecord = {
        id: noteId,
        topic: topicTitle,
        prompt: prevUserMessage?.content || 'Learner question',
        response: message.content,
        provenance: 'ai',
        status: 'ai_draft',
        createdAt: new Date().toISOString(),
      };

      await db.ai_notes.put(note);
      setSavedNoteMap((prev) => ({ ...prev, [message.id]: noteId }));
      feedback?.showToast('AI Notes ထဲသို့ သိမ်းဆည်းပြီးပါပြီ။', 'success');
    } catch (err: any) {
      console.error('Failed to save AI note:', err);
      setErrorMessage(`Failed to save note: ${err?.message || 'Database error'}`);
    }
  };

  // Clear current conversation messages
  const handleClearChat = async () => {
    if (!activeSessionId) return;
    const promptText = 'စကားပြောဆိုမှု မှတ်တမ်းအားလုံးကို ရှင်းလင်းလိုပါသလား။';
    const confirmed =
      messages.length <= 1
        ? true
        : feedback
          ? await feedback.confirmAction({
              title: 'စကားပြောမှတ်တမ်း ရှင်းလင်းမည်',
              message: promptText,
              confirmLabel: 'ရှင်းလင်းမည် (Clear)',
              destructive: true,
            })
          : true;
    if (confirmed) {
      if (appSession && appSession.aiTutor.streamingSessionId === activeSessionId) {
        appSession.abortTutorStream();
      }
      try {
        await db.ai_messages.where('sessionId').equals(activeSessionId).delete();
        setMessages([getWelcomeMessage(mode, level)], activeSessionId);
        setErrorMessage(null, activeSessionId);
      } catch (err) {
        console.error('[AITutorScreen] Failed to clear chat:', err);
      }
    }
  };

  // Stop Generation button handler (ONLY this / New Chat / Clear Chat should abort active streams)
  const handleStopGeneration = () => {
    if (appSession) {
      appSession.stopTutorGeneration();
      return;
    }

    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }
    setLocalIsStreaming(false);
    setLocalIsLoading(false);

    // Persist whatever was accumulated so far, but ONLY if non-empty
    const finalContent = streamingTextRef.current.trim();
    if (finalContent) {
      setMessages((prev) =>
        prev.map((m) =>
          m.isStreaming ? { ...m, isStreaming: false, content: finalContent } : m
        )
      );
      if (activeSessionId) {
        const msgId = `model_${Date.now()}`;
        const msg: AIChatMessage = {
          id: msgId,
          sessionId: activeSessionId,
          role: 'model',
          content: finalContent,
          mode,
          createdAt: new Date().toISOString(),
        };
        db.ai_messages.put(msg).catch((e) => console.warn('Failed to save partial stream:', e));
      }
    } else {
      // Do NOT save an empty assistant message to IndexedDB, remove empty placeholder from UI
      setMessages((prev) => prev.filter((m) => !(m.isStreaming && !m.content.trim())));
    }
  };

  const handleToggleSpeak = useCallback(
    (messageId: string, rawContent: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        feedback?.showToast('Speech synthesis is unavailable in this browser.', 'warning');
        return;
      }

      if (speakingMessageId === messageId) {
        window.speechSynthesis.cancel();
        setSpeakingMessageId(null);
        return;
      }

      window.speechSynthesis.cancel();
      const plainText = rawContent
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/[*#`_>]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 600);

      if (!plainText) return;

      const utterance = new SpeechSynthesisUtterance(plainText);
      const voices = window.speechSynthesis.getVoices?.() || [];
      const jaVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ja'));
      if (jaVoice) utterance.voice = jaVoice;
      utterance.lang = 'ja-JP';
      utterance.rate = 0.92;
      utterance.onend = () => setSpeakingMessageId((cur) => (cur === messageId ? null : cur));
      utterance.onerror = (e) => {
        setSpeakingMessageId((cur) => (cur === messageId ? null : cur));
        if (e.error !== 'canceled' && e.error !== 'interrupted') {
          emitAudioWarning(formatTtsErrorMessage(e.error));
        }
      };

      setSpeakingMessageId(messageId);
      window.speechSynthesis.speak(utterance);
    },
    [speakingMessageId, feedback]
  );

  const handleInspectKanjiFromReply = useCallback(async (kanjiChar: string) => {
    try {
      const { getOrDecomposeKanjiAsync } = await import('../../domain/dictionary/kanji-catalog');
      setTappedKanji(await getOrDecomposeKanjiAsync(kanjiChar));
    } catch (err) {
      console.warn('[AITutorScreen] Failed to inspect kanji:', err);
    }
  }, []);

  // Shared streaming core for Send, Edit & Resend, and Regenerate
  const streamReplyForConversation = async ({
    currentSessionId,
    promptText,
    historySource,
    messagesBeforeModel,
  }: {
    currentSessionId: string;
    promptText: string;
    historySource: ChatMessage[];
    messagesBeforeModel: ChatMessage[];
  }) => {
    const modelMsgId = `model_${Date.now()}`;
    const placeholderModelMsg: ChatMessage = {
      id: modelMsgId,
      role: 'model',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode,
      isStreaming: true,
    };

    setMessages([...messagesBeforeModel, placeholderModelMsg], currentSessionId);

    const filteredHistory = historySource
      .filter((m) => !m.id.startsWith('welcome_'))
      .filter((m) => m && typeof m.content === 'string' && m.content.trim().length > 0)
      .slice(-8)
      .map((m) => ({
        role: m.role,
        content: m.content.trim(),
      }));

    // If user has consented to diagnostic sharing, build compact learner diagnostic digest
    let learnerContextPayload: any = undefined;
    if (getPersonalizationConsent()) {
      try {
        const diagProfile = await diagnoseLearnerFromDB(level);
        learnerContextPayload = buildLearnerDiagnosticDigest(diagProfile, selectedLessonId);
      } catch (err) {
        console.warn('[AITutorScreen] Failed to build learner context:', err);
      }
    }

    const requestPayload: AITutorRequest = {
      mode,
      level,
      lessonId: selectedLessonId,
      language,
      userMessage: promptText,
      conversationHistory: filteredHistory,
      lessonContext: compactContext,
      learnerContext: learnerContextPayload,
      ...(provider === 'freemodel'
        ? {
            provider: 'freemodel' as const,
            customEndpoint: freeModelEndpoint.trim() || FREEMODEL_ENDPOINT,
            customApiKey: freeModelApiKey.trim(),
            customModel: freeModelId.trim(),
          }
        : {}),
    };

    // Delegate stream execution to global AppSessionContext when available so switching sidebar tabs keeps the stream alive
    if (appSession) {
      await appSession.startTutorStream({
        sessionId: currentSessionId,
        requestPayload,
        mode,
        modelMsgId,
      });
      return;
    }

    // Standalone fallback path for isolated tests
    setLocalIsLoading(true);
    setLocalIsStreaming(true);
    streamingTextRef.current = '';

    const controller = new AbortController();
    activeAbortControllerRef.current = controller;

    try {
      await streamAITutor(
        requestPayload,
        {
          onStart: () => {
            setLocalIsLoading(false);
          },
          onChunk: (chunk: string) => {
            streamingTextRef.current += chunk;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === modelMsgId ? { ...m, content: m.content + chunk } : m
              )
            );
          },
          onDone: async () => {
            setLocalIsStreaming(false);
            setLocalIsLoading(false);
            const finalContent = streamingTextRef.current.trim();
            if (finalContent) {
              setMessages((prev) =>
                prev.map((m) => (m.id === modelMsgId ? { ...m, isStreaming: false, content: finalContent } : m))
              );

              if (currentSessionId) {
                const dbModelMsg: AIChatMessage = {
                  id: modelMsgId,
                  sessionId: currentSessionId,
                  role: 'model',
                  content: finalContent,
                  mode,
                  createdAt: new Date().toISOString(),
                };
                await db.ai_messages.put(dbModelMsg).catch((e) => console.warn('Failed to save message:', e));
              }
            } else {
              setMessages((prev) => prev.filter((m) => m.id !== modelMsgId));
            }
          },
          onError: async (err: Error) => {
            setLocalIsStreaming(false);
            setLocalIsLoading(false);
            const partial = streamingTextRef.current.trim();
            const isTimeout =
              err.message?.includes('timed out') ||
              err.message?.includes('timeout') ||
              err.name === 'TimeoutError';

            if (partial) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === modelMsgId ? { ...m, isStreaming: false, content: partial } : m
                )
              );
              if (currentSessionId) {
                const dbModelMsg: AIChatMessage = {
                  id: modelMsgId,
                  sessionId: currentSessionId,
                  role: 'model',
                  content: partial,
                  mode,
                  createdAt: new Date().toISOString(),
                };
                await db.ai_messages.put(dbModelMsg).catch((e) => console.warn('Failed to save partial stream:', e));
              }
              if (isTimeout) {
                setErrorMessage(
                  'တုံ့ပြန်ချိန်ကုန်ဆုံးသွားသဖြင့် လက်ခံရရှိထားသော အပိုင်းကို သိမ်းဆည်းပြသထားပါသည်။ (Request timed out. Partial answer preserved.)'
                );
              } else {
                setErrorMessage(err.message || 'Stream connection failed.');
              }
            } else {
              setMessages((prev) => prev.filter((m) => m.id !== modelMsgId));
              setErrorMessage(err.message || 'Stream connection failed.');
            }
          },
        },
        controller.signal
      );
    } catch (err: any) {
      if (!controller.signal.aborted) {
        setLocalIsStreaming(false);
        setLocalIsLoading(false);
        const partial = streamingTextRef.current.trim();
        const isTimeout =
          err?.message?.includes('timed out') ||
          err?.message?.includes('timeout') ||
          err?.name === 'TimeoutError';

        if (partial) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === modelMsgId ? { ...m, isStreaming: false, content: partial } : m
            )
          );
          if (currentSessionId) {
            const dbModelMsg: AIChatMessage = {
              id: modelMsgId,
              sessionId: currentSessionId,
              role: 'model',
              content: partial,
              mode,
              createdAt: new Date().toISOString(),
            };
            await db.ai_messages.put(dbModelMsg).catch((e) => console.warn('Failed to save partial stream:', e));
          }
          if (isTimeout) {
            setErrorMessage(
              'တုံ့ပြန်ချိန်ကုန်ဆုံးသွားသဖြင့် လက်ခံရရှိထားသော အပိုင်းကို သိမ်းဆည်းပြသထားပါသည်။ (Request timed out. Partial answer preserved.)'
            );
          } else {
            setErrorMessage(err?.message || 'Failed to connect to AI Tutor. Please try again.');
          }
        } else {
          setMessages((prev) => prev.filter((m) => m.id !== modelMsgId));
          setErrorMessage(err?.message || 'Failed to connect to AI Tutor. Please try again.');
        }
      }
    } finally {
      activeAbortControllerRef.current = null;
    }
  };

  // Send message to Gemini / FreeModel with live streaming
  const handleSendMessage = async (textToSend?: string) => {
    const rawText = textToSend !== undefined ? textToSend : input;
    const text = rawText.trim();
    if (!text || isLoading || isStreaming || isAnyStreaming || isOffline) return;

    if (provider === 'freemodel') {
      if (!freeModelApiKey.trim()) {
        setErrorMessage('FreeModel API Key ကို ကိုယ်တိုင် ထည့်သွင်းပေးပါ (Please enter your FreeModel API key first).');
        return;
      }
      if (!freeModelId.trim()) {
        setErrorMessage('FreeModel Model ID ကို ရွေးချယ် သို့မဟုတ် ရိုက်ထည့်ပေးပါ (Please select or enter a FreeModel model ID).');
        return;
      }
    }

    setErrorMessage(null);

    // Current active session check
    let currentSessionId = activeSessionId;
    if (!currentSessionId) {
      const newSession: AIChatSession = {
        id: `session_${Date.now()}`,
        title: text.slice(0, 30),
        mode,
        level,
        lessonId: selectedLessonId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await db.ai_sessions.put(newSession);
      setSessions([newSession]);
      setActiveSessionId(newSession.id);
      currentSessionId = newSession.id;
    }

    const userMsgId = `user_${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode,
    };

    const dbUserMsg: AIChatMessage = {
      id: userMsgId,
      sessionId: currentSessionId,
      role: 'user',
      content: text,
      mode,
      createdAt: new Date().toISOString(),
    };
    await db.ai_messages.put(dbUserMsg);

    const currentSession = sessions.find((s) => s.id === currentSessionId);
    if (
      currentSession &&
      (currentSession.title.includes('စကားပြောဆိုမှုအသစ်') ||
        currentSession.title.includes('New Chat') ||
        messages.filter((m) => m.role === 'user').length === 0)
    ) {
      const generatedTitle = text.slice(0, 28) + (text.length > 28 ? '...' : '');
      await db.ai_sessions.update(currentSessionId, {
        title: generatedTitle,
        updatedAt: new Date().toISOString(),
      });
      setSessions((prev) =>
        prev.map((s) => (s.id === currentSessionId ? { ...s, title: generatedTitle } : s))
      );
    } else {
      await db.ai_sessions.update(currentSessionId, {
        updatedAt: new Date().toISOString(),
      });
    }

    const newMessages = [...messages, userMessage];
    setInput('');

    await streamReplyForConversation({
      currentSessionId,
      promptText: text,
      historySource: messages,
      messagesBeforeModel: newMessages,
    });
  };

  // Edit user message and re-stream AI reply from that point
  const handleSaveEditedMessage = async (messageId: string) => {
    const trimmed = editingMessageDraft.trim();
    if (!trimmed || !activeSessionId || isLoading || isStreaming || isAnyStreaming || isOffline) {
      return;
    }

    const targetIndex = messages.findIndex((m) => m.id === messageId && m.role === 'user');
    if (targetIndex === -1) return;

    const toDelete = messages.slice(targetIndex + 1).map((m) => m.id);
    if (toDelete.length > 0) {
      await db.ai_messages.bulkDelete(toDelete).catch(() => {});
    }

    const updatedUserMsg: ChatMessage = { ...messages[targetIndex], content: trimmed };
    await db.ai_messages.update(messageId, { content: trimmed }).catch(() => {});

    const prefixMessages = [...messages.slice(0, targetIndex), updatedUserMsg];
    const historyBefore = messages.slice(0, targetIndex);
    setEditingMessageId(null);
    setEditingMessageDraft('');
    setErrorMessage(null);

    await streamReplyForConversation({
      currentSessionId: activeSessionId,
      promptText: trimmed,
      historySource: historyBefore,
      messagesBeforeModel: prefixMessages,
    });
  };

  // Regenerate AI response using its preceding user prompt
  const handleRegenerateMessage = async (modelMessageId: string) => {
    if (!activeSessionId || isLoading || isStreaming || isAnyStreaming || isOffline) return;

    const modelIndex = messages.findIndex((m) => m.id === modelMessageId && m.role === 'model');
    if (modelIndex <= 0) return;

    let userIndex = modelIndex - 1;
    while (userIndex >= 0 && messages[userIndex].role !== 'user') {
      userIndex -= 1;
    }
    if (userIndex < 0) return;

    const userPrompt = messages[userIndex].content.trim();
    if (!userPrompt) return;

    const toDelete = messages.slice(userIndex + 1).map((m) => m.id);
    if (toDelete.length > 0) {
      await db.ai_messages.bulkDelete(toDelete).catch(() => {});
    }

    const prefixMessages = messages.slice(0, userIndex + 1);
    const historyBefore = messages.slice(0, userIndex);
    setErrorMessage(null);

    await streamReplyForConversation({
      currentSessionId: activeSessionId,
      promptText: userPrompt,
      historySource: historyBefore,
      messagesBeforeModel: prefixMessages,
    });
  };

  // Dynamic suggestion chips based on active mode and selected lesson
  const suggestionChips = useMemo(() => {
    const lessonTitle = lessonPack?.title || selectedLessonId;
    switch (mode) {
      case 'grammar':
        return [
          `ဒီသင်ခန်းစာ (${lessonTitle}) ထဲက အဓိက သဒ္ဒါများကို ရှင်းပြပေးပါ`,
          'သဒ္ဒါဖွဲ့စည်းပုံနှင့် သုံးစွဲပုံ ဥပမာစာကြောင်းများ ဖော်ပြပါ',
          'ဆင်တူသဒ္ဒါများနှင့် အဓိပ္ပာယ် ကွဲပြားချက်များ နှိုင်းယှဉ်ပါ',
          'ဒီသဒ္ဒါတွင် မှားတတ်သောအချက်များ (Common Traps)',
        ];
      case 'vocabulary':
        return [
          `ဒီသင်ခန်းစာ (${lessonTitle}) မှ အရေးကြီးသော ဝေါဟာရများ`,
          'တွဲဖက်သုံး စကားစုများ (Collocations) နှင့် အသုံးများပုံ',
          'အနက်ဆင်တူ စကားလုံးများနှင့် ကွဲပြားသော အခြေအနေများ',
          'သဘာဝကျသော ဥပမာစာကြောင်း ၃ ကြောင်း ပြပေးပါ',
        ];
      case 'kanji':
        return [
          `ဒီသင်ခန်းစာ (${lessonTitle}) ပါ ခန်းဂျီးများ၏ ဖတ်နည်းများ`,
          'အွန်ယောမိ (Onyomi) နှင့် ခွန်ယောမိ (Kunyomi) ရှင်းလင်းချက်',
          'အသုံးများသော ခန်းဂျီးတွဲစကားလုံးများ (Jukugo)',
          'ပါဝင်သော အစိတ်အပိုင်းများနှင့် ရေးချက်အရေအတွက်',
        ];
      case 'quiz':
        return [
          `ဒီသင်ခန်းစာ (${lessonTitle}) အတွက် ရွေးချယ်မှု မေးခွန်း ၁ ခု မေးပေးပါ`,
          'သဒ္ဒါအသုံးအနှုန်း စစ်ဆေးသည့် မေးခွန်းမေးပါ',
          'ဝေါဟာရ အဓိပ္ပာယ်စစ်ဆေးသည့် မေးခွန်းမေးပါ',
          'အဖြေအတွက် Hint (သဲလွန်စ) ပေးပါ',
        ];
      case 'correction':
        return [
          'ကျေးဇူးပြု၍ ကျွန်ုပ်ရေးသားထားသော ဂျပန်စာကြောင်းကို စစ်ဆေးပြင်ဆင်ပေးပါ',
          'ပိုမို သဘာဝကျပြီး ယဉ်ကျေးသော အသုံးအနှုန်းဖြစ်အောင် ပြင်ပေးပါ',
          'ဝါစင်္ဂ (助詞 - Particles) အသုံး မှန်/မမှန် စစ်ဆေးပေးပါ',
        ];
      case 'learning':
        return [
          'ကျွန်ုပ်၏ လက်ရှိ အားနည်းချက်များကို သုံးသပ်ပြပါ',
          'မကြာခဏ မှားတတ်သော သဒ္ဒါများအတွက် လေ့ကျင့်ခန်း ပေးပါ',
          'ယနေ့ အတွက် အသင့်တော်ဆုံး လေ့လာမှု အစီအစဉ် ရေးဆွဲပေးပါ',
          'အားနည်းနေသော ဝေါဟာရများကို ပြန်လည်မှတ်မိစေရန် အကြံပြုပါ',
        ];
      case 'ask':
      default:
        return [
          `${level} အဆင့်တွင် အရေးကြီးဆုံး သဒ္ဒါလေ့လာနည်း အကြံပြုချက်များ`,
          `${level} စာမေးပွဲအတွက် အချိန်စီမံခန့်ခွဲမှု နည်းဗျူဟာများ`,
          `ဒီသင်ခန်းစာ (${lessonTitle}) ကို ဘယ်လို ထိရောက်စွာ လေ့လာရမလဲ`,
          'ဂျပန်စကားပြော သဘာဝကျစေရန် အဓိက သတိပြုရမည့်အချက်များ',
        ];
    }
  }, [mode, lessonPack, selectedLessonId, level]);

  // Filtered session list for search
  const filteredSessions = useMemo(() => {
    if (!sessionSearchQuery.trim()) return sessions;
    const q = sessionSearchQuery.toLowerCase();
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.mode.toLowerCase().includes(q) ||
        s.level.toLowerCase().includes(q)
    );
  }, [sessions, sessionSearchQuery]);

  return (
    <PaperCard
      data-testid="aitutor-fullscreen-panel"
      variant="default"
      padding="none"
      radius="xl"
      className={`flex flex-col ${
        appSession ? 'h-full min-h-0' : 'h-[100vh] max-h-[100dvh]'
      } w-full overflow-hidden rounded-none md:rounded-xl border-border`}
    >
      {/* 1. Compact Header Toolbar */}
      <div className="px-3 py-1.5 sm:px-4 bg-[var(--surface-subtle)] border-b border-border flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Button
            data-testid="aitutor-chatlist-toggle"
            type="button"
            variant="secondary"
            size="xs"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            aria-expanded={isSidebarOpen}
            title={isSidebarOpen ? 'Hide Chat List' : 'Show Chat List'}
            aria-label={isSidebarOpen ? 'Hide Chat History' : 'Show Chat History'}
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="w-3.5 h-3.5" />
            ) : (
              <PanelLeft className="w-3.5 h-3.5" />
            )}
          </Button>

          <div className="w-7 h-7 rounded-lg bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] flex items-center justify-center shadow-2xs shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-1.5">
              <h1 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1 truncate">
                <span>AI Japanese Tutor</span>
                <span className="text-[11px] font-normal text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                  (AI 先生)
                </span>
              </h1>
              <StatusBadge tone="indigo" size="xs" className="font-mono text-[10px]">
                {provider === 'freemodel'
                  ? `FreeModel · ${freeModelId.trim() || 'freemodel.in/v1'}`
                  : 'Gemini 3.8 Flash Streaming'}
              </StatusBadge>
            </div>
          </div>
        </div>

        {/* Global Controls: Provider, Key Toggle, Level, Lesson, Language, Clear */}
        <div className="flex flex-wrap items-center gap-1.5 max-w-full">
          {/* Provider Option Toggle */}
          <div data-testid="aitutor-provider-selector" className="shrink-0">
            <SegmentedControl<AITutorProvider>
              variant="primary"
              size="sm"
              ariaLabel="AI Tutor Provider"
              value={provider}
              onChange={(nextProvider) => {
                setProvider(nextProvider);
                if (nextProvider === 'freemodel') {
                  setIsKeyPanelCollapsed(false);
                }
                setErrorMessage(null);
              }}
              className="font-mono"
              options={[
                { value: 'gemini', label: 'Gemini' },
                { value: 'freemodel', label: 'FreeModel' },
              ]}
            />
          </div>

          {provider === 'freemodel' && (
            <Button
              data-testid="aitutor-keypanel-toggle"
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => setIsKeyPanelCollapsed((prev) => !prev)}
              aria-expanded={!isKeyPanelCollapsed}
              title={isKeyPanelCollapsed ? 'Show API Key Panel' : 'Collapse API Key Panel'}
              className="shrink-0"
              rightIcon={
                isKeyPanelCollapsed ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" />
                )
              }
            >
              <span className="font-mono text-[11px]">
                {isKeyPanelCollapsed ? 'API Key' : 'Hide Key'}
              </span>
            </Button>
          )}

          {/* Level Switcher */}
          <div className="shrink-0">
            <SegmentedControl
              variant="primary"
              size="sm"
              ariaLabel="JLPT Level"
              value={level}
              onChange={setLevel}
              className="font-mono"
              options={(['N5', 'N4', 'N3', 'N2'] as JLPTLevel[]).map((lvl) => ({
                value: lvl,
                label: lvl,
              }))}
            />
          </div>

          {/* Lesson Selector */}
          <select
            aria-label="Select lesson context"
            value={selectedLessonId}
            onChange={(e) => setSelectedLessonId(e.target.value)}
            className="text-[11px] bg-card border border-border rounded-xl px-2 py-2 text-foreground focus:outline-none focus:border-indigo-500 shadow-xs max-w-[130px] sm:max-w-[165px] shrink-0 font-myanmar leading-[1.68]"
          >
            {lessonsForSelectedLevel.map((l) => (
              <option key={l.id} value={l.id}>
                {l.id.toUpperCase()}: {l.title}
              </option>
            ))}
          </select>

          {/* Explanation Language Toggle */}
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={() => setLanguage((prev) => (prev === 'my' ? 'en' : 'my'))}
            leftIcon={<Languages className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" />}
            title="ရှင်းလင်းချက်ဘာသာစကား ပြောင်းလဲမည် (Language Toggle)"
            className="shrink-0"
          >
            {language === 'my' ? (
              <span className="font-myanmar leading-[1.68] py-0.5">မြန်မာ</span>
            ) : (
              'English'
            )}
          </Button>

          {/* Notes Hub Shortcut */}
          {onOpenNotesHub && (
            <Button
              data-testid="aitutor-notes-hub-btn"
              type="button"
              variant="secondary"
              size="xs"
              onClick={onOpenNotesHub}
              leftIcon={<FileText className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" />}
              title="Open Notes & Bookmarks Hub"
              className="shrink-0"
            >
              <span className="hidden sm:inline">Notes</span>
            </Button>
          )}

          {/* Clear Current Chat Messages */}
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={handleClearChat}
            className="hover:text-rose-600 shrink-0"
            title="စကားပြောဆိုမှု ရှင်းလင်းမည် (Clear Current Chat)"
            aria-label="Clear Current Chat"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Optional Collapsible FreeModel Endpoint & User API Key Config Strip */}
      {provider === 'freemodel' && !isKeyPanelCollapsed && (
        <div
          data-testid="aitutor-freemodel-panel"
          className="px-3 py-2 sm:px-4 bg-card border-b border-border flex flex-col gap-1.5 shrink-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge tone="emerald" size="xs" className="font-mono">
                <Globe className="w-3 h-3 inline mr-1" />
                OpenAI-Compatible Endpoint
              </StatusBadge>
              <input
                data-testid="freemodel-endpoint-input"
                type="url"
                value={freeModelEndpoint}
                onChange={(e) => setFreeModelEndpoint(e.target.value)}
                placeholder={FREEMODEL_ENDPOINT}
                aria-label="Custom OpenAI-Compatible Endpoint URL"
                className="px-2.5 py-1 text-[11px] font-mono bg-[var(--surface-subtle)] border border-border rounded-lg text-foreground w-60 sm:w-72"
              />
              <span className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                သင်၏ FreeModel သို့မဟုတ် Ollama (`http://localhost:11434/v1`) endpoint နှင့် Key ကို ထည့်သုံးပါ။
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {freeModelApiKey && (
                <button
                  type="button"
                  onClick={() => {
                    setFreeModelApiKey('');
                    setAvailableFreeModels([]);
                  }}
                  className="text-[11px] font-mono text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  Clear Key
                </button>
              )}
              <button
                data-testid="aitutor-keypanel-collapse-inline"
                type="button"
                onClick={() => setIsKeyPanelCollapsed(true)}
                className="inline-flex items-center gap-0.5 text-[11px] font-mono text-muted-foreground hover:text-foreground cursor-pointer"
                title="Collapse Key Panel"
                aria-label="Collapse API Key Panel"
              >
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Collapse</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
            {/* User-Supplied API Key Input */}
            <div className="md:col-span-5 relative flex items-center">
              <KeyRound className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 pointer-events-none" />
              <input
                data-testid="freemodel-apikey-input"
                type={showFreeModelKey ? 'text' : 'password'}
                value={freeModelApiKey}
                onChange={(e) => setFreeModelApiKey(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="Enter your FreeModel API key..."
                aria-label="FreeModel API Key"
                className="w-full pl-8 pr-8 py-1.5 text-xs bg-[var(--surface-subtle)] border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-indigo-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowFreeModelKey((prev) => !prev)}
                className="absolute right-2 text-muted-foreground hover:text-foreground cursor-pointer p-0.5 after:content-[''] after:absolute after:-inset-2.5"
                title={showFreeModelKey ? 'Hide API Key' : 'Show API Key'}
                aria-label={showFreeModelKey ? 'Hide API Key' : 'Show API Key'}
              >
                {showFreeModelKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Model ID Input / Dropdown */}
            <div className="md:col-span-5 flex items-center gap-2">
              <input
                data-testid="freemodel-model-input"
                type="text"
                value={freeModelId}
                onChange={(e) => setFreeModelId(e.target.value)}
                list="freemodel-models-datalist"
                placeholder="Model ID (e.g. from Load Models)..."
                aria-label="FreeModel Model ID"
                className="w-full px-3 py-1.5 text-xs bg-[var(--surface-subtle)] border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-indigo-500 font-mono"
              />
              {availableFreeModels.length > 0 && (
                <datalist id="freemodel-models-datalist">
                  {availableFreeModels.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              )}
            </div>

            {/* Fetch Available Models & Diagnostics */}
            <div className="md:col-span-2 flex items-center justify-end gap-1.5">
              <Button
                data-testid="ai-tutor-test-endpoint-btn"
                type="button"
                variant="secondary"
                size="xs"
                onClick={handleTestFreeModelEndpoint}
                disabled={isTestingEndpoint || isOffline}
              >
                {isTestingEndpoint ? 'Testing...' : 'Test'}
              </Button>
              <Button
                data-testid="freemodel-load-models-btn"
                type="button"
                variant="secondary"
                size="xs"
                fullWidth
                onClick={handleLoadFreeModelModels}
                disabled={isLoadingFreeModels || isOffline}
                leftIcon={
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFreeModels ? 'animate-spin' : ''}`} />
                }
              >
                {isLoadingFreeModels ? 'Loading...' : 'Load Models'}
              </Button>
            </div>
          </div>

          {endpointDiagnostic && (
            <div
              data-testid="ai-tutor-endpoint-status"
              className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border ${
                endpointDiagnostic.status === 'ok'
                  ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                  : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
              }`}
            >
              [{endpointDiagnostic.status}] {endpointDiagnostic.message} ({endpointDiagnostic.latencyMs}ms)
            </div>
          )}

          {availableFreeModels.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono text-muted-foreground uppercase">
                Available ({availableFreeModels.length}):
              </span>
              {availableFreeModels.slice(0, 8).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setFreeModelId(m)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-mono border cursor-pointer transition ${
                    freeModelId === m
                      ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] font-semibold'
                      : 'bg-[var(--surface-subtle)] border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          )}

          {freeModelListError && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400 font-myanmar leading-[1.68] py-0.5">
              {freeModelListError}
            </p>
          )}
        </div>
      )}

      {/* Main Content Body: Sidebar + Chat Area */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {/* Session Sidebar (toggleable drawer on mobile, side column on md+) */}
        {isSidebarOpen && (
          <AITutorSidebar
            sessions={filteredSessions}
            activeSessionId={activeSessionId}
            searchQuery={sessionSearchQuery}
            onSearchQueryChange={setSessionSearchQuery}
            editingSessionId={editingSessionId}
            editingTitle={editingTitle}
            onEditingTitleChange={setEditingTitle}
            onCreateNewSession={() => handleCreateNewSession()}
            onCloseSidebar={() => setIsSidebarOpen(false)}
            onSelectSession={handleSelectSession}
            onStartRename={handleStartRename}
            onSaveRename={handleSaveRename}
            onCancelRename={() => setEditingSessionId(null)}
            onDeleteSession={handleDeleteSession}
          />
        )}

        {/* Chat Main Area */}
        <div className="flex-1 min-h-0 flex flex-col min-w-0 bg-card">
          {/* 2. Combined Compact Mode Tabs + Lesson Context Single Row */}
          <div
            data-testid="aitutor-mode-context-bar"
            className="px-3 sm:px-4 py-1.5 bg-card border-b border-border flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 overflow-hidden shrink-0"
          >
            <div
              data-testid="aitutor-mode-tabs"
              className="flex-1 min-w-0 flex flex-nowrap items-center overflow-x-auto no-scrollbar"
            >
              <SegmentedControl
                variant="primary"
                size="sm"
                layout="scroll"
                ariaLabel="AI Tutor mode"
                value={mode}
                onChange={(nextMode) => {
                  setMode(nextMode);
                  if (activeSessionId) {
                    db.ai_sessions.update(activeSessionId, { mode: nextMode });
                  }
                }}
                className="flex-nowrap shrink-0"
                options={MODE_DEFINITIONS.map((m) => {
                  const Icon = m.icon;
                  return {
                    value: m.id,
                    icon: <Icon className="w-3.5 h-3.5" />,
                    label: (
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <span>{m.nameEn}</span>
                        <span className="hidden xl:inline text-[10px] opacity-85 font-myanmar leading-[1.68] py-0.5">
                          ({m.nameMy})
                        </span>
                      </span>
                    ),
                  };
                })}
              />
            </div>

            {/* Compact Lesson Context Strip inside same row */}
            <div
              data-testid="aitutor-lesson-context-strip"
              className="flex items-center gap-2 px-2 py-1 rounded-lg bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[11px] text-foreground shrink-0 max-w-[260px] sm:max-w-[360px]"
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)] shrink-0" />
              <span className="font-semibold text-[var(--tone-indigo-fg)] whitespace-nowrap">
                {selectedLessonId.toUpperCase()}
              </span>
              <span className="truncate hidden md:inline text-muted-foreground">
                {lessonPack?.title ? lessonPack.title : 'Loading...'}
              </span>
              <label
                className="flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                title="Attach active lesson grammar & vocab context"
              >
                <input
                  type="checkbox"
                  aria-label="Attach active lesson context"
                  checked={attachContext}
                  onChange={(e) => setAttachContext(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-0 w-3 h-3 cursor-pointer"
                />
                <span className="text-[10px] font-medium hidden sm:inline">Context</span>
              </label>
              {onOpenLesson && lessonPack && (
                <button
                  type="button"
                  onClick={() => onOpenLesson(selectedLessonId)}
                  className="text-[10px] text-[var(--tone-indigo-fg)] hover:underline font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Open &rarr;
                </button>
              )}
            </div>
          </div>

          {/* 4. Offline Warning Banner */}
          {isOffline && (
            <div className="p-2.5 bg-[var(--tone-amber-bg)] border-b border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] text-xs flex items-center space-x-2 shrink-0">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span className="font-myanmar leading-[1.68] py-0.5">
                အင်တာနက်လိုင်း မရှိပါ (Offline)။ AI Tutor အသုံးပြုရန် အင်တာနက်ချိတ်ဆက်မှု လိုအပ်ပါသည်။
              </span>
            </div>
          )}

          {/* 5. Chat Messages Scroll Area (full-width w-full px-6) */}
          <div
            ref={messagesScrollRef}
            onScroll={(e) => {
              if (isViewActive) {
                savedMessagesScrollTopRef.current = e.currentTarget.scrollTop;
              }
            }}
            data-testid="aitutor-messages-scroll"
            className="flex-1 min-h-0 overflow-y-auto w-full px-6 py-4 bg-[var(--surface-subtle)]/60"
          >
            <div
              data-testid="aitutor-messages-inner"
              className="w-full space-y-4 text-[16px] leading-[1.7]"
            >
              {messages.map((message, idx) => {
              const isUser = message.role === 'user';
              const prevMessage = idx > 0 ? messages[idx - 1] : undefined;
              const isSaved = Boolean(savedNoteMap[message.id]);

              return (
                <div
                  key={message.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-full`}
                >
                  <div
                    className={`flex items-start space-x-2.5 max-w-[92%] sm:max-w-[85%] ${
                      isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'
                    }`}
                  >
                    {/* Avatar Icon */}
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 shadow-xs ${
                        isUser
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-card text-[var(--tone-indigo-fg)] border border-border'
                      }`}
                    >
                      {isUser ? <HelpCircle className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    </div>

                    {/* Message Content Bubble (16px font, 1.7 line-height, Markdown formatted) */}
                    <div
                      className={`p-3.5 sm:p-4 rounded-2xl text-[16px] leading-[1.7] shadow-xs transition-all ${
                        isUser
                          ? 'bg-primary text-primary-foreground rounded-tr-xs'
                          : 'bg-card text-foreground border border-border rounded-tl-xs'
                      }`}
                    >
                      {editingMessageId === message.id && isUser ? (
                        <div className="space-y-2 min-w-[240px]">
                          <textarea
                            data-testid="aitutor-edit-textarea"
                            aria-label="Edit message"
                            rows={2}
                            value={editingMessageDraft}
                            onChange={(e) => setEditingMessageDraft(e.target.value)}
                            className="w-full rounded-xl bg-primary-foreground/15 border border-primary-foreground/30 px-2.5 py-1.5 text-sm text-primary-foreground placeholder:text-primary-foreground/70 focus:outline-none resize-none"
                          />
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="xs"
                              onClick={() => {
                                setEditingMessageId(null);
                                setEditingMessageDraft('');
                              }}
                              className="text-primary-foreground hover:bg-primary-foreground/15"
                            >
                              Cancel
                            </Button>
                            <Button
                              data-testid="aitutor-edit-save-btn"
                              type="button"
                              variant="secondary"
                              size="xs"
                              disabled={!editingMessageDraft.trim() || isAnyStreaming || isOffline}
                              onClick={() => handleSaveEditedMessage(message.id)}
                            >
                              Save &amp; Resend
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <MarkdownMessage
                          content={message.content}
                          inverted={isUser}
                          isStreaming={Boolean(message.isStreaming)}
                          onKanjiClick={!isUser && !message.isStreaming ? handleInspectKanjiFromReply : undefined}
                        />
                      )}

                      {/* User Message Edit Utility Footer */}
                      {isUser && !isAnyStreaming && editingMessageId !== message.id && (
                        <div className="mt-1.5 pt-1 border-t border-primary-foreground/20 flex items-center justify-end gap-2 text-[10px] text-primary-foreground/85">
                          <span className="font-mono">{message.timestamp}</span>
                          <button
                            data-testid="aitutor-edit-msg-btn"
                            type="button"
                            onClick={() => {
                              setEditingMessageId(message.id);
                              setEditingMessageDraft(message.content);
                            }}
                            className="inline-flex items-center gap-1 hover:text-primary-foreground cursor-pointer"
                            title="Edit prompt and resend"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        </div>
                      )}

                      {/* Model Message Utility Footer */}
                      {!isUser && !message.isStreaming && message.content && (
                        <div className="mt-3 pt-2 border-t border-border flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground">
                          <span className="font-mono">{message.timestamp}</span>

                          <div className="flex items-center flex-wrap gap-3">
                            {/* Speak TTS button */}
                            <button
                              data-testid="aitutor-speak-btn"
                              type="button"
                              onClick={() => handleToggleSpeak(message.id, message.content)}
                              className={`flex items-center space-x-1 cursor-pointer transition ${
                                speakingMessageId === message.id
                                  ? 'text-[var(--tone-indigo-fg)] font-semibold'
                                  : 'hover:text-foreground'
                              }`}
                              title={speakingMessageId === message.id ? 'Stop speaking' : 'Listen to reply (Japanese TTS)'}
                            >
                              {speakingMessageId === message.id ? (
                                <>
                                  <VolumeX className="w-3 h-3" />
                                  <span>Stop</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3 h-3" />
                                  <span>Speak</span>
                                </>
                              )}
                            </button>

                            {/* Regenerate response button */}
                            {!message.id.startsWith('welcome_') && (
                              <button
                                data-testid="aitutor-regenerate-btn"
                                type="button"
                                disabled={isAnyStreaming || isOffline}
                                onClick={() => handleRegenerateMessage(message.id)}
                                className="flex items-center space-x-1 hover:text-foreground cursor-pointer transition disabled:opacity-45"
                                title="Regenerate response"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Regenerate</span>
                              </button>
                            )}

                            {/* Copy button */}
                            <button
                              type="button"
                              onClick={() => handleCopy(message.id, message.content)}
                              className="flex items-center space-x-1 hover:text-foreground cursor-pointer transition"
                              title="Copy text"
                            >
                              {copiedId === message.id ? (
                                <>
                                  <Check className="w-3 h-3 text-[var(--tone-emerald-fg)]" />
                                  <span className="text-[var(--tone-emerald-fg)] font-medium">Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            {/* Save to AI Notes button */}
                            <button
                              type="button"
                              onClick={() => handleSaveToNotes(message, prevMessage)}
                              disabled={isSaved}
                              className={`flex items-center space-x-1 cursor-pointer transition ${
                                isSaved
                                  ? 'text-[var(--tone-emerald-fg)] font-semibold cursor-default'
                                  : 'hover:text-indigo-600 dark:hover:text-indigo-400'
                              }`}
                              title="Save this explanation to your local AI Notes"
                            >
                              {isSaved ? (
                                <>
                                  <BookmarkCheck className="w-3 h-3" />
                                  <span>Saved to Notes</span>
                                </>
                              ) : (
                                <>
                                  <BookmarkPlus className="w-3 h-3" />
                                  <span>Save to Notes</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Loading Spinner Indicator (Before first stream token arrives) */}
            {isLoading && (
              <div className="flex items-start space-x-2.5 max-w-[85%]">
                <div className="w-7 h-7 rounded-lg bg-card text-indigo-600 dark:text-indigo-400 border border-border flex items-center justify-center shrink-0 shadow-xs animate-pulse">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="p-3.5 rounded-2xl rounded-tl-xs bg-card border border-border shadow-xs">
                  <LoadingState
                    size="xs"
                    layout="inline"
                    label="AI 先生 ချိတ်ဆက်စဉ်းစားနေပါသည်..."
                    labelClassName="font-myanmar text-xs text-foreground leading-[1.68] py-0.5"
                  />
                </div>
              </div>
            )}

            {/* Error Alert Banner */}
            {errorMessage && (
              <div className="p-3 bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] rounded-xl text-xs flex items-center justify-between gap-2 shadow-xs">
                <div className="flex items-center space-x-2 min-w-0">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span className="break-words text-foreground">{errorMessage}</span>
                </div>
                <Button
                  type="button"
                  variant="tint-rose"
                  size="xs"
                  onClick={() => handleSendMessage()}
                  disabled={isLoading || isStreaming || isOffline}
                >
                  Try Again
                </Button>
              </div>
            )}

            <div ref={chatEndRef} />
            </div>
          </div>

          {/* 6. Prompt Suggestion Chips & Custom Presets (full-width w-full px-6) */}
          <div className="w-full px-6 py-1.5 bg-card border-t border-border shrink-0 space-y-1">
            {copiedId && (
              <div
                data-testid="aitutor-copied-pill"
                className="text-[11px] font-mono text-[var(--tone-emerald-fg)] font-semibold"
              >
                ✓ Copied response to clipboard
              </div>
            )}
            <div
              data-testid="aitutor-prompt-presets"
              className="w-full flex flex-nowrap items-center space-x-1.5 overflow-x-auto no-scrollbar py-0.5"
            >
              {messages.length > 0 && (
                <button
                  type="button"
                  data-testid="aitutor-copy-notebooklm-btn"
                  onClick={handleCopyNotebookLmMarkdown}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[11px] font-mono whitespace-nowrap cursor-pointer shrink-0 hover:brightness-95"
                  title="Copy this conversation as Markdown for NotebookLM"
                >
                  <Headphones className="w-3 h-3 shrink-0" />
                  <span>{copiedNotebookLm ? 'Copied ✓' : 'NotebookLM'}</span>
                </button>
              )}
              <span className="text-[10px] uppercase font-mono text-muted-foreground shrink-0 font-semibold">
                Presets:
              </span>
              {customPresets.map((preset, idx) => (
                <button
                  key={`${idx}-${preset}`}
                  type="button"
                  onClick={() => setInput(preset)}
                  className="px-2 py-0.5 rounded-lg bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[11px] whitespace-nowrap cursor-pointer shrink-0 hover:brightness-95"
                  title="Insert preset into draft"
                >
                  {preset}
                </button>
              ))}
              {input.trim().length > 0 && !customPresets.includes(input.trim()) && (
                <button
                  type="button"
                  data-testid="aitutor-save-preset-btn"
                  onClick={() => {
                    const trimmed = input.trim();
                    const next = [trimmed, ...customPresets].slice(0, 6);
                    setCustomPresets(next);
                    try {
                      localStorage.setItem('nihongo_ai_custom_presets_v1', JSON.stringify(next));
                    } catch {}
                  }}
                  className="px-2 py-0.5 rounded-lg bg-[var(--surface-subtle)] border border-border text-foreground text-[11px] whitespace-nowrap cursor-pointer shrink-0 hover:bg-muted"
                >
                  + Save Preset
                </button>
              )}
            </div>
            <div
              data-testid="aitutor-suggested-chips"
              className="w-full flex flex-nowrap items-center space-x-1.5 overflow-x-auto no-scrollbar py-0.5"
            >
              <span className="text-[10px] uppercase font-mono text-muted-foreground shrink-0 font-semibold">
                Suggested:
              </span>
              {suggestionChips.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(chip)}
                  disabled={isLoading || isStreaming || isOffline}
                  className="px-2.5 py-1 rounded-xl bg-[var(--surface-subtle)] hover:bg-[var(--tone-indigo-bg)] hover:text-[var(--tone-indigo-fg)] border border-border text-foreground text-xs whitespace-nowrap transition cursor-pointer shrink-0 disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* 7. Bottom Fixed Input Form Area (full-width w-full px-6) */}
          <div
            data-testid="aitutor-input-footer"
            className="w-full px-3 sm:px-6 py-2 sm:py-2.5 bg-[var(--surface-subtle)] border-t border-border shrink-0"
          >
            <div className="w-full">
              {isStreaming && (
                <div className="mb-2 flex justify-center">
                  <Button
                    type="button"
                    variant="tint-rose"
                    size="xs"
                    onClick={handleStopGeneration}
                    leftIcon={<Square className="w-3 h-3 fill-current" />}
                  >
                    ထုတ်ယူမှု ရပ်တန့်မည် (Stop Generation)
                  </Button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-end space-x-2"
              >
                <div className="relative flex-1">
                  <textarea
                    ref={textareaRef}
                    aria-label="Ask AI Tutor message"
                    rows={2}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    disabled={isLoading || isStreaming || isOffline}
                    placeholder={
                      isOffline
                        ? 'အင်တာနက်လိုင်းမရှိပါ (Offline)'
                        : mode === 'quiz'
                        ? 'အဖြေ သို့မဟုတ် "Hint ပေးပါ" ဟု ရိုက်ထည့်ပါ...'
                        : mode === 'correction'
                        ? 'စစ်ဆေးလိုသော ဂျပန်စာကြောင်းကို ရိုက်ထည့်ပါ...'
                        : `${level} သင်ခန်းစာ သို့မဟုတ် ဂျပန်စာအကြောင်း မေးမြန်းပါ... (Shift+Enter for newline)`
                    }
                    maxLength={1000}
                    className="w-full bg-card border border-border rounded-xl px-3 py-2 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition resize-none disabled:opacity-60 shadow-xs"
                  />
                  {input.length > 0 && (
                    <div className="absolute bottom-1.5 right-2 text-[10px] font-mono text-muted-foreground bg-card/90 px-1 rounded">
                      {input.length}/1000
                    </div>
                  )}
                </div>

                {speechRecognitionSupported && (
                  <Button
                    type="button"
                    data-testid="aitutor-voice-input-btn"
                    variant={isListeningVoice ? 'tint-rose' : 'secondary'}
                    size="md"
                    onClick={handleToggleVoiceInput}
                    disabled={isLoading || isStreaming || isOffline}
                    aria-label={isListeningVoice ? 'Stop Japanese voice input' : 'Start Japanese voice input'}
                    aria-pressed={isListeningVoice}
                    title={isListeningVoice ? 'Listening (ja-JP)... tap to stop' : 'Speak Japanese prompt (ja-JP)'}
                    className={`shrink-0 h-[46px] px-3 ${isListeningVoice ? 'animate-pulse' : ''}`}
                  >
                    {isListeningVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </Button>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={!input.trim() || isLoading || isStreaming || isOffline}
                  leftIcon={<Send className="w-4 h-4" />}
                  aria-label="Send message"
                  className="shrink-0 h-[46px]"
                >
                  <span className="hidden sm:inline">Send</span>
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Kanji Drawer when learner taps any Kanji character inside an AI response */}
      {tappedKanji && (
        <Suspense fallback={null}>
          <KanjiDrawer
            kanji={tappedKanji}
            isOpen={Boolean(tappedKanji)}
            onClose={() => setTappedKanji(null)}
          />
        </Suspense>
      )}
    </PaperCard>
  );
};
