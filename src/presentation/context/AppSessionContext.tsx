import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  ReactNode,
} from 'react';
import { db, AIChatSession, AIChatMessage } from '../../data/db/dexie-db';
import {
  AITutorRequest,
  TutorMode,
  JLPTLevel,
  ExplanationLanguage,
} from '../../../server/gemini-tutor-service';
import { streamAITutor } from '../../services/ai-tutor-client';

export interface SessionChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  mode?: TutorMode;
  savedNoteId?: string;
  isStreaming?: boolean;
}

export interface CurriculumFilterState {
  selectedLevel: 'N5' | 'N4' | 'N3' | 'N2';
  searchQuery: string;
}

export interface LevelDecksFilterState {
  selectedLevel: 'N5' | 'N4' | 'N3' | 'N2';
  bulkTab: 'vocab' | 'kanji';
  studyMode: 'list' | 'drill' | 'quiz';
  searchQuery: string;
  kanjiSearchQuery: string;
  kanjiFilter: 'all' | 'unmastered' | 'mastered';
  selectedLessonFilter: string;
  kanjiViewMode: 'grid' | 'flashcard' | 'quiz';
}

export interface TestsFilterState {
  activeTab:
    | 'tests'
    | 'cram'
    | 'analytics'
    | 'quarantine'
    | 'dokkai'
    | 'choukai'
    | 'scramble'
    | 'pitch'
    | 'conjugation';
}

export interface AITutorSessionState {
  sessions: AIChatSession[];
  activeSessionId: string;
  messagesBySession: Record<string, SessionChatMessage[]>;
  inputDraft: string;
  mode: TutorMode;
  level: JLPTLevel;
  selectedLessonId: string;
  language: ExplanationLanguage;
  attachContext: boolean;
  isSidebarOpen: boolean;
  isKeyPanelCollapsed: boolean;
  streamingSessionId: string | null;
  loadingSessionId: string | null;
  errorBySession: Record<string, string | null>;
  savedNoteMap: Record<string, string>;
  availableFreeModels: string[];
  initialized: boolean;
}

export interface StartTutorStreamParams {
  sessionId: string;
  requestPayload: AITutorRequest;
  mode: TutorMode;
  modelMsgId: string;
}

interface AppSessionContextValue {
  aiTutor: AITutorSessionState;
  setSessions: React.Dispatch<React.SetStateAction<AIChatSession[]>>;
  setActiveSessionId: (id: string) => void;
  setMessagesForSession: (
    sessionId: string,
    updater:
      | SessionChatMessage[]
      | ((prev: SessionChatMessage[]) => SessionChatMessage[])
  ) => void;
  setInputDraft: React.Dispatch<React.SetStateAction<string>>;
  setTutorMode: (mode: TutorMode) => void;
  setTutorLevel: (level: JLPTLevel) => void;
  setSelectedLessonId: React.Dispatch<React.SetStateAction<string>>;
  setTutorLanguage: React.Dispatch<React.SetStateAction<ExplanationLanguage>>;
  setAttachContext: React.Dispatch<React.SetStateAction<boolean>>;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsKeyPanelCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  setErrorForSession: (sessionId: string, error: string | null) => void;
  setSavedNoteMap: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setAvailableFreeModels: React.Dispatch<React.SetStateAction<string[]>>;
  markTutorInitialized: () => void;
  startTutorStream: (params: StartTutorStreamParams) => Promise<void>;
  stopTutorGeneration: () => void;
  abortTutorStream: () => void;

  // Navigation filter states persisted for the session
  curriculumFilter: CurriculumFilterState;
  setCurriculumFilter: React.Dispatch<React.SetStateAction<CurriculumFilterState>>;
  levelDecksFilter: LevelDecksFilterState;
  setLevelDecksFilter: React.Dispatch<React.SetStateAction<LevelDecksFilterState>>;
  testsFilter: TestsFilterState;
  setTestsFilter: React.Dispatch<React.SetStateAction<TestsFilterState>>;
}

const SESSION_FILTERS_KEY = 'nihongo_app_session_filters_v1';

function readStoredFilters<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined' || typeof window.sessionStorage === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.sessionStorage.getItem(`${SESSION_FILTERS_KEY}_${key}`);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function writeStoredFilters<T>(key: string, val: T): void {
  if (typeof window === 'undefined' || typeof window.sessionStorage === 'undefined') {
    return;
  }
  try {
    window.sessionStorage.setItem(`${SESSION_FILTERS_KEY}_${key}`, JSON.stringify(val));
  } catch {
    // Ignore sessionStorage quota issues
  }
}

const AppSessionContext = createContext<AppSessionContextValue | null>(null);

export const AppSessionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [sessions, setSessions] = useState<AIChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [messagesBySession, setMessagesBySession] = useState<
    Record<string, SessionChatMessage[]>
  >({});
  const [inputDraft, setInputDraft] = useState<string>('');
  const [mode, setTutorMode] = useState<TutorMode>('ask');
  const [level, setTutorLevel] = useState<JLPTLevel>('N5');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('n5.l01');
  const [language, setTutorLanguage] = useState<ExplanationLanguage>('my');
  const [attachContext, setAttachContext] = useState<boolean>(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return false;
    try {
      return window.localStorage.getItem('nihongo_aitutor_chatlist_open_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [isKeyPanelCollapsed, setIsKeyPanelCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return true;
    try {
      const saved = window.localStorage.getItem('nihongo_aitutor_keypanel_collapsed_v1');
      if (saved === 'true' || saved === 'false') return saved === 'true';
      const fmRaw = window.localStorage.getItem('nihongo_ai_tutor_freemodel_v1');
      if (fmRaw) {
        const parsed = JSON.parse(fmRaw);
        if (parsed?.provider === 'freemodel' && !String(parsed?.apiKey || '').trim()) {
          return false;
        }
      }
      return true;
    } catch {
      return true;
    }
  });
  const [streamingSessionId, setStreamingSessionId] = useState<string | null>(null);
  const [loadingSessionId, setLoadingSessionId] = useState<string | null>(null);
  const [errorBySession, setErrorBySession] = useState<Record<string, string | null>>({});
  const [savedNoteMap, setSavedNoteMap] = useState<Record<string, string>>({});
  const [availableFreeModels, setAvailableFreeModels] = useState<string[]>([]);
  const [initialized, setInitialized] = useState<boolean>(false);

  const activeAbortControllerRef = useRef<AbortController | null>(null);
  const streamingMetaRef = useRef<{
    sessionId: string;
    modelMsgId: string;
    mode: TutorMode;
    text: string;
  } | null>(null);

  // Clean up only if the whole application unmounts
  useEffect(() => {
    return () => {
      if (activeAbortControllerRef.current) {
        activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = null;
      }
    };
  }, []);

  const setMessagesForSession = useCallback(
    (
      sessionId: string,
      updater:
        | SessionChatMessage[]
        | ((prev: SessionChatMessage[]) => SessionChatMessage[])
    ) => {
      setMessagesBySession((prev) => {
        const current = prev[sessionId] || [];
        const next = typeof updater === 'function' ? updater(current) : updater;
        return { ...prev, [sessionId]: next };
      });
    },
    []
  );

  const setErrorForSession = useCallback((sessionId: string, error: string | null) => {
    setErrorBySession((prev) => ({ ...prev, [sessionId]: error }));
  }, []);

  const markTutorInitialized = useCallback(() => {
    setInitialized(true);
  }, []);

  const abortTutorStream = useCallback(() => {
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }
    streamingMetaRef.current = null;
    setStreamingSessionId(null);
    setLoadingSessionId(null);
  }, []);

  const stopTutorGeneration = useCallback(() => {
    const meta = streamingMetaRef.current;
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }
    setStreamingSessionId(null);
    setLoadingSessionId(null);

    if (!meta) return;
    streamingMetaRef.current = null;

    const finalContent = meta.text.trim();
    if (finalContent) {
      setMessagesForSession(meta.sessionId, (prev) =>
        prev.map((m) =>
          m.id === meta.modelMsgId
            ? { ...m, isStreaming: false, content: finalContent }
            : m
        )
      );
      const dbMsg: AIChatMessage = {
        id: meta.modelMsgId,
        sessionId: meta.sessionId,
        role: 'model',
        content: finalContent,
        mode: meta.mode,
        createdAt: new Date().toISOString(),
      };
      db.ai_messages.put(dbMsg).catch((e) => console.warn('Failed to save partial stream:', e));
    } else {
      setMessagesForSession(meta.sessionId, (prev) =>
        prev.filter((m) => !(m.id === meta.modelMsgId && !m.content.trim()))
      );
    }
  }, [setMessagesForSession]);

  const startTutorStream = useCallback(
    async ({ sessionId, requestPayload, mode: curMode, modelMsgId }: StartTutorStreamParams) => {
      if (activeAbortControllerRef.current) {
        activeAbortControllerRef.current.abort();
      }
      const controller = new AbortController();
      activeAbortControllerRef.current = controller;
      streamingMetaRef.current = {
        sessionId,
        modelMsgId,
        mode: curMode,
        text: '',
      };

      setErrorForSession(sessionId, null);
      setLoadingSessionId(sessionId);
      setStreamingSessionId(sessionId);

      const persistPartialOrDrop = async (errMsg?: string) => {
        const partial = (streamingMetaRef.current?.text || '').trim();
        if (partial) {
          setMessagesForSession(sessionId, (prev) =>
            prev.map((m) =>
              m.id === modelMsgId ? { ...m, isStreaming: false, content: partial } : m
            )
          );
          const dbModelMsg: AIChatMessage = {
            id: modelMsgId,
            sessionId,
            role: 'model',
            content: partial,
            mode: curMode,
            createdAt: new Date().toISOString(),
          };
          await db.ai_messages
            .put(dbModelMsg)
            .catch((e) => console.warn('Failed to save partial stream:', e));
        } else {
          setMessagesForSession(sessionId, (prev) =>
            prev.filter((m) => m.id !== modelMsgId)
          );
        }
        if (errMsg) {
          setErrorForSession(sessionId, errMsg);
        }
      };

      try {
        await streamAITutor(
          requestPayload,
          {
            onStart: () => {
              setLoadingSessionId((curr) => (curr === sessionId ? null : curr));
            },
            onChunk: (chunk: string) => {
              if (streamingMetaRef.current?.modelMsgId === modelMsgId) {
                streamingMetaRef.current.text += chunk;
              }
              setMessagesForSession(sessionId, (prev) =>
                prev.map((m) =>
                  m.id === modelMsgId ? { ...m, content: m.content + chunk } : m
                )
              );
            },
            onDone: async () => {
              setStreamingSessionId((curr) => (curr === sessionId ? null : curr));
              setLoadingSessionId((curr) => (curr === sessionId ? null : curr));
              const finalContent = (streamingMetaRef.current?.text || '').trim();
              streamingMetaRef.current = null;
              if (finalContent) {
                setMessagesForSession(sessionId, (prev) =>
                  prev.map((m) =>
                    m.id === modelMsgId
                      ? { ...m, isStreaming: false, content: finalContent }
                      : m
                  )
                );
                const dbModelMsg: AIChatMessage = {
                  id: modelMsgId,
                  sessionId,
                  role: 'model',
                  content: finalContent,
                  mode: curMode,
                  createdAt: new Date().toISOString(),
                };
                await db.ai_messages
                  .put(dbModelMsg)
                  .catch((e) => console.warn('Failed to save message:', e));
              } else {
                setMessagesForSession(sessionId, (prev) =>
                  prev.filter((m) => m.id !== modelMsgId)
                );
              }
            },
            onError: async (err: Error) => {
              setStreamingSessionId((curr) => (curr === sessionId ? null : curr));
              setLoadingSessionId((curr) => (curr === sessionId ? null : curr));
              const isTimeout =
                err.message?.includes('timed out') ||
                err.message?.includes('timeout') ||
                err.name === 'TimeoutError';
              const hasPartial = Boolean((streamingMetaRef.current?.text || '').trim());
              const displayMsg =
                isTimeout && hasPartial
                  ? 'တုံ့ပြန်ချိန်ကုန်ဆုံးသွားသဖြင့် လက်ခံရရှိထားသော အပိုင်းကို သိမ်းဆည်းပြသထားပါသည်။ (Request timed out. Partial answer preserved.)'
                  : err.message || 'Stream connection failed.';
              await persistPartialOrDrop(displayMsg);
              streamingMetaRef.current = null;
            },
          },
          controller.signal
        );
      } catch (err: any) {
        if (!controller.signal.aborted) {
          setStreamingSessionId((curr) => (curr === sessionId ? null : curr));
          setLoadingSessionId((curr) => (curr === sessionId ? null : curr));
          const isTimeout =
            err?.message?.includes('timed out') ||
            err?.message?.includes('timeout') ||
            err?.name === 'TimeoutError';
          const hasPartial = Boolean((streamingMetaRef.current?.text || '').trim());
          const displayMsg =
            isTimeout && hasPartial
              ? 'တုံ့ပြန်ချိန်ကုန်ဆုံးသွားသဖြင့် လက်ခံရရှိထားသော အပိုင်းကို သိမ်းဆည်းပြသထားပါသည်။ (Request timed out. Partial answer preserved.)'
              : err?.message || 'Failed to connect to AI Tutor. Please try again.';
          await persistPartialOrDrop(displayMsg);
          streamingMetaRef.current = null;
        }
      } finally {
        if (activeAbortControllerRef.current === controller) {
          activeAbortControllerRef.current = null;
        }
      }
    },
    [setErrorForSession, setMessagesForSession]
  );

  // Filter states persisted across sidebar section transitions
  const [curriculumFilter, setCurriculumFilter] = useState<CurriculumFilterState>(() =>
    readStoredFilters('curriculum', { selectedLevel: 'N5', searchQuery: '' })
  );
  const [levelDecksFilter, setLevelDecksFilter] = useState<LevelDecksFilterState>(() =>
    readStoredFilters('level_decks', {
      selectedLevel: 'N5',
      bulkTab: 'vocab',
      studyMode: 'list',
      searchQuery: '',
      kanjiSearchQuery: '',
      kanjiFilter: 'all',
      selectedLessonFilter: 'all',
      kanjiViewMode: 'grid',
    })
  );
  const [testsFilter, setTestsFilter] = useState<TestsFilterState>(() =>
    readStoredFilters('tests', { activeTab: 'tests' })
  );

  useEffect(() => {
    writeStoredFilters('curriculum', curriculumFilter);
  }, [curriculumFilter]);

  useEffect(() => {
    writeStoredFilters('level_decks', levelDecksFilter);
  }, [levelDecksFilter]);

  useEffect(() => {
    writeStoredFilters('tests', testsFilter);
  }, [testsFilter]);

  const aiTutor = useMemo<AITutorSessionState>(
    () => ({
      sessions,
      activeSessionId,
      messagesBySession,
      inputDraft,
      mode,
      level,
      selectedLessonId,
      language,
      attachContext,
      isSidebarOpen,
      isKeyPanelCollapsed,
      streamingSessionId,
      loadingSessionId,
      errorBySession,
      savedNoteMap,
      availableFreeModels,
      initialized,
    }),
    [
      sessions,
      activeSessionId,
      messagesBySession,
      inputDraft,
      mode,
      level,
      selectedLessonId,
      language,
      attachContext,
      isSidebarOpen,
      isKeyPanelCollapsed,
      streamingSessionId,
      loadingSessionId,
      errorBySession,
      savedNoteMap,
      availableFreeModels,
      initialized,
    ]
  );

  const value = useMemo<AppSessionContextValue>(
    () => ({
      aiTutor,
      setSessions,
      setActiveSessionId,
      setMessagesForSession,
      setInputDraft,
      setTutorMode,
      setTutorLevel,
      setSelectedLessonId,
      setTutorLanguage,
      setAttachContext,
      setIsSidebarOpen,
      setIsKeyPanelCollapsed,
      setErrorForSession,
      setSavedNoteMap,
      setAvailableFreeModels,
      markTutorInitialized,
      startTutorStream,
      stopTutorGeneration,
      abortTutorStream,
      curriculumFilter,
      setCurriculumFilter,
      levelDecksFilter,
      setLevelDecksFilter,
      testsFilter,
      setTestsFilter,
    }),
    [
      aiTutor,
      setMessagesForSession,
      setErrorForSession,
      markTutorInitialized,
      startTutorStream,
      stopTutorGeneration,
      abortTutorStream,
      curriculumFilter,
      levelDecksFilter,
      testsFilter,
    ]
  );

  return <AppSessionContext.Provider value={value}>{children}</AppSessionContext.Provider>;
};

export function useAppSession(): AppSessionContextValue {
  const ctx = useContext(AppSessionContext);
  if (!ctx) {
    throw new Error('useAppSession must be used within an AppSessionProvider.');
  }
  return ctx;
}

export function useAppSessionOptional(): AppSessionContextValue | null {
  return useContext(AppSessionContext);
}
