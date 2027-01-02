import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  Lock,
  Play,
  CheckCircle,
  Search,
  Sparkles,
  RotateCcw,
  Layers,
  X,
  Download,
} from 'lucide-react';
import { ContentLoader } from '../../data/content/content-loader';
import { db } from '../../data/db/dexie-db';
import {
  MasteryRecord,
  SRSCard,
  AuthoringOrigin,
  VerificationStatus,
} from '../../domain/models/types';
import { getUserNotes, UserNotesMap } from '../../domain/notes/lesson-notes';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { EmptyStateCard } from '../components/ui/EmptyStateCard';
import { MetricCard } from '../components/ui/MetricCard';
import { Button } from '../components/ui/Button';
import {
  getLevelOfflineCacheStats,
  warmLevelPacks,
  LevelOfflineCacheStat,
  CacheableLevel,
} from '../../services/offline-pack-cache';
import { buildLevelCheatSheetMarkdown } from '../../services/cheat-sheet-export';
import { extractKanjiForLevel } from '../../domain/curriculum/kanji-extractor';
import { getJlptLevelStyle } from '../../services/level-styles';
import { useAppSessionOptional } from '../context/AppSessionContext';
import { matchesLessonQuery } from '../../domain/search/quick-search-engine';

export function getAuthoringOriginBadge(origin?: AuthoringOrigin) {
  switch (origin) {
    case 'human-authored':
      return (
        <StatusBadge tone="emerald" size="xs" title="Human-authored content">
          ✍️ Human-Authored
        </StatusBadge>
      );
    case 'ai-assisted':
      return (
        <StatusBadge tone="sky" size="xs" title="AI-assisted editorial authoring">
          🤝 AI-Assisted
        </StatusBadge>
      );
    case 'ai-authored':
      return (
        <StatusBadge tone="neutral" size="xs" title="Fully AI-generated content">
          🤖 AI-Authored
        </StatusBadge>
      );
    case 'unknown':
    default:
      // Explicit safe fallback for undefined legacy values
      return (
        <StatusBadge tone="neutral" size="xs" title="Authoring origin unspecified in project records">
          ❔ Origin Unspecified
        </StatusBadge>
      );
  }
}

export function getVerificationStatusBadge(status?: VerificationStatus) {
  switch (status) {
    case 'native-speaker-verified':
      return (
        <StatusBadge tone="emerald" size="xs" title="Verified by native Japanese speaker">
          ✅ Native-Verified
        </StatusBadge>
      );
    case 'editorial-reviewed':
      return (
        <StatusBadge
          tone="indigo"
          size="xs"
          title="Internal editorial pass documented; not native-speaker verified"
        >
          📝 Editorial-Reviewed
        </StatusBadge>
      );
    case 'automated-structure-checked':
      return (
        <StatusBadge
          tone="amber"
          size="xs"
          title="Passed automated schema & reference integrity checks; not linguistically verified"
        >
          🧪 Automated QA Passed
        </StatusBadge>
      );
    case 'unverified':
    default:
      // Explicit safe fallback for undefined legacy values — NEVER map unknown to QA passed
      return (
        <StatusBadge tone="rose" size="xs" title="Pending review">
          ⏳ Pending Review
        </StatusBadge>
      );
  }
}

interface CurriculumScreenProps {
  onSelectLesson: (lessonId: string) => void;
  masteryRecords: Record<string, MasteryRecord>;
  currentLessonId?: string;
  initialLevel?: 'N5' | 'N4' | 'N3' | 'N2';
  srsCards?: SRSCard[];
  deepLinkLessonId?: string | null;
  deepLinkKanji?: string | null;
  onInspectKanji?: (char: string) => void;
  onClearDeepLink?: () => void;
}

export const CurriculumScreen: React.FC<CurriculumScreenProps> = ({
  onSelectLesson,
  masteryRecords,
  currentLessonId,
  initialLevel = 'N5',
  srsCards,
  deepLinkLessonId = null,
  deepLinkKanji = null,
  onInspectKanji,
  onClearDeepLink,
}) => {
  const appSession = useAppSessionOptional();
  const [localSelectedLevel, setLocalSelectedLevel] = useState<'N5' | 'N4' | 'N3' | 'N2'>(initialLevel);
  const [localSearchQuery, setLocalSearchQuery] = useState('');

  const selectedLevel = appSession ? appSession.curriculumFilter.selectedLevel : localSelectedLevel;
  const searchQuery = appSession ? appSession.curriculumFilter.searchQuery : localSearchQuery;

  const setSelectedLevel = (
    next:
      | 'N5'
      | 'N4'
      | 'N3'
      | 'N2'
      | ((prev: 'N5' | 'N4' | 'N3' | 'N2') => 'N5' | 'N4' | 'N3' | 'N2')
  ) => {
    if (appSession) {
      appSession.setCurriculumFilter((prev) => ({
        ...prev,
        selectedLevel: typeof next === 'function' ? next(prev.selectedLevel) : next,
      }));
    } else {
      setLocalSelectedLevel(next);
    }
  };

  const setSearchQuery = (next: string | ((prev: string) => string)) => {
    if (appSession) {
      appSession.setCurriculumFilter((prev) => ({
        ...prev,
        searchQuery: typeof next === 'function' ? next(prev.searchQuery) : next,
      }));
    } else {
      setLocalSearchQuery(next);
    }
  };

  const [loadedCards, setLoadedCards] = useState<SRSCard[]>(srsCards || []);

  // Fetch SRS cards from indexedDB if not provided or to stay up-to-date
  useEffect(() => {
    if (srsCards && srsCards.length > 0) {
      setLoadedCards(srsCards);
      return;
    }
    let isMounted = true;
    db.srs_cards
      .toArray()
      .then((cards) => {
        if (isMounted) {
          setLoadedCards(cards);
        }
      })
      .catch((err) => {
        console.warn('Failed to load srs_cards for curriculum:', err);
      });
    return () => {
      isMounted = false;
    };
  }, [srsCards, masteryRecords]);

  // Group SRS cards by lessonId for fast lookup
  const cardsByLesson = useMemo(() => {
    const map: Record<string, SRSCard[]> = {};
    for (const card of loadedCards) {
      if (!map[card.lessonId]) {
        map[card.lessonId] = [];
      }
      map[card.lessonId].push(card);
    }
    return map;
  }, [loadedCards]);

  const allItems = useMemo(() => {
    return ContentLoader.getCurriculumMap().map((item) => ({
      ...item,
      status: 'published' as const,
    }));
  }, []);

  const deepLinkLesson = useMemo(() => {
    if (!deepLinkLessonId) return null;
    const targetId = deepLinkLessonId.toLowerCase();
    return allItems.find((item) => item.id.toLowerCase() === targetId) ?? null;
  }, [allItems, deepLinkLessonId]);

  const lastAppliedDeepLinkRef = useRef<string | null>(null);
  useEffect(() => {
    if (!deepLinkLesson || lastAppliedDeepLinkRef.current === deepLinkLesson.id) return;
    lastAppliedDeepLinkRef.current = deepLinkLesson.id;
    if (appSession) {
      appSession.setCurriculumFilter((prev) =>
        prev.selectedLevel === deepLinkLesson.level
          ? prev
          : { ...prev, selectedLevel: deepLinkLesson.level }
      );
    } else {
      setLocalSelectedLevel(deepLinkLesson.level);
    }
  }, [deepLinkLesson, appSession]);

  // Personal Notes, Mastery & Weakness Filtering
  const [userNotes, setUserNotes] = useState<UserNotesMap>(() => getUserNotes());
  const [notesFilter, setNotesFilter] = useState<
    'all' | 'bookmarked' | 'notes' | 'unmastered' | 'weak'
  >('all');
  const [levelCacheStat, setLevelCacheStat] = useState<LevelOfflineCacheStat | null>(null);
  const [isCachingLevel, setIsCachingLevel] = useState<boolean>(false);
  const [isExportingCheatSheet, setIsExportingCheatSheet] = useState<boolean>(false);

  useEffect(() => {
    setUserNotes(getUserNotes());
  }, []);

  useEffect(() => {
    let active = true;
    const lvl = selectedLevel as CacheableLevel;
    getLevelOfflineCacheStats()
      .then((stats) => {
        if (active) setLevelCacheStat(stats.find((s) => s.level === lvl) || null);
      })
      .catch(() => {
        if (active) setLevelCacheStat(null);
      });
    return () => {
      active = false;
    };
  }, [selectedLevel]);

  const handleQuickCacheLevel = async () => {
    const lvl = selectedLevel as CacheableLevel;
    setIsCachingLevel(true);
    try {
      await warmLevelPacks(lvl);
      const stats = await getLevelOfflineCacheStats();
      setLevelCacheStat(stats.find((s) => s.level === lvl) || null);
    } finally {
      setIsCachingLevel(false);
    }
  };

  const handleExportLevelCheatSheet = async () => {
    const lvl = selectedLevel as CacheableLevel;
    setIsExportingCheatSheet(true);
    try {
      const [packs, kanji] = await Promise.all([
        ContentLoader.getPacksForLevel(lvl),
        extractKanjiForLevel(lvl),
      ]);
      const md = buildLevelCheatSheetMarkdown(lvl, packs, kanji);
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jlpt-${lvl.toLowerCase()}-cheat-sheet.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setIsExportingCheatSheet(false);
    }
  };

  const isLessonWeak = (lessonId: string): boolean => {
    const m = masteryRecords[lessonId];
    if (!m?.scores) return false;
    const vals = [m.scores.vocab, m.scores.grammar, m.scores.reading, m.scores.listening].filter(
      (v): v is number => typeof v === 'number' && Number.isFinite(v)
    );
    if (vals.length === 0) return false;
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return avg < 0.8;
  };

  const isLessonMastered = (lessonId: string): boolean => {
    const m = masteryRecords[lessonId];
    return m?.state === 'mastered' || m?.state === 'retained' || Boolean(m?.passedThresholds);
  };

  const filteredItems = allItems.filter((item) => {
    const trimmedSearch = searchQuery.trim();
    const explicitLevelInQuery = trimmedSearch.toLowerCase().match(/\b(n[2345])(?:[\s._-]|$)/)?.[1]?.toUpperCase();
    const matchesLevel = explicitLevelInQuery
      ? item.level === explicitLevelInQuery
      : item.level === selectedLevel;
    const matchesSearch = trimmedSearch === '' || matchesLessonQuery(item, trimmedSearch);

    const matchesNotesFilter =
      notesFilter === 'all' ||
      (notesFilter === 'bookmarked' && Boolean(userNotes[item.id]?.bookmarked)) ||
      (notesFilter === 'notes' && Boolean(userNotes[item.id]?.notes?.trim())) ||
      (notesFilter === 'unmastered' && !isLessonMastered(item.id)) ||
      (notesFilter === 'weak' && isLessonWeak(item.id));

    return matchesLevel && matchesSearch && matchesNotesFilter;
  });

  const levelCounts: Record<'N5' | 'N4' | 'N3' | 'N2', number> = {
    N5: 30,
    N4: 36,
    N3: 48,
    N2: 60,
  };

  // Level-wide completion statistics
  const levelAllItems = useMemo(
    () => allItems.filter((i) => i.level === selectedLevel),
    [allItems, selectedLevel]
  );

  const bookmarkedCountInLevel = useMemo(() => {
    return levelAllItems.filter((i) => Boolean(userNotes[i.id]?.bookmarked)).length;
  }, [levelAllItems, userNotes]);

  const notesCountInLevel = useMemo(() => {
    return levelAllItems.filter((i) => Boolean(userNotes[i.id]?.notes?.trim())).length;
  }, [levelAllItems, userNotes]);

  const unmasteredCountInLevel = useMemo(() => {
    return levelAllItems.filter((i) => !isLessonMastered(i.id)).length;
  }, [levelAllItems, masteryRecords]);

  const weakCountInLevel = useMemo(() => {
    return levelAllItems.filter((i) => isLessonWeak(i.id)).length;
  }, [levelAllItems, masteryRecords]);

  const levelPublishedItems = useMemo(
    () => levelAllItems.filter((i) => i.status === 'published'),
    [levelAllItems]
  );

  const levelCompletedCount = useMemo(() => {
    return levelAllItems.filter((i) => {
      const m = masteryRecords[i.id];
      return m?.state === 'mastered' || m?.state === 'retained' || Boolean(m?.passedThresholds);
    }).length;
  }, [levelAllItems, masteryRecords]);

  const levelPercent =
    levelPublishedItems.length > 0
      ? Math.round((levelCompletedCount / levelPublishedItems.length) * 100)
      : 0;

  const levelTotalSrsMastered = useMemo(() => {
    let count = 0;
    for (const item of levelAllItems) {
      const m = masteryRecords[item.id];
      const isM = m?.state === 'mastered' || m?.state === 'retained' || Boolean(m?.passedThresholds);
      const lCards = cardsByLesson[item.id] || [];
      const packCapacity = Math.max(lCards.length, item.targetVocabCount * 2 + item.targetKanjiCount, 1);
      if (isM) {
        count += packCapacity;
      } else if (lCards.length > 0) {
        count += lCards.filter((c) => c.state === 'review' || c.repetition >= 1 || c.intervalDays >= 1).length;
      }
    }
    return count;
  }, [levelAllItems, masteryRecords, cardsByLesson]);

  const levelOptions = (['N5', 'N4', 'N3', 'N2'] as const).map((lvl) => ({
    value: lvl,
    label: `${lvl} (${levelCounts[lvl]})`,
  }));

  const filterOptions = [
    {
      value: 'all' as const,
      label: 'အားလုံး (All)',
    },
    {
      value: 'unmastered' as const,
      label: `မပြီးသေး (${unmasteredCountInLevel})`,
    },
    {
      value: 'weak' as const,
      label: `အားနည်း <80% (${weakCountInLevel})`,
    },
    {
      value: 'bookmarked' as const,
      label: `★ Bookmarked (${bookmarkedCountInLevel})`,
    },
    {
      value: 'notes' as const,
      label: `📝 Notes (${notesCountInLevel})`,
    },
  ];

  return (
    <PageContainer size="wide" spacing="normal">
      {/* Header & JLPT Level Switcher */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-border pb-4">
        <SectionHeader
          titleAs="h1"
          icon={
            <div className="w-9 h-9 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] flex items-center justify-center">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
          }
          title="Curriculum Map (174 Lessons)"
          subtitle="Complete N5 → N2 curriculum across 174 lesson packs. AI-assisted editorial authoring, not human-reviewed."
        />

        <SegmentedControl
          ariaLabel="Select JLPT Curriculum Level"
          variant="primary"
          size="sm"
          layout="wrap"
          options={levelOptions}
          value={selectedLevel}
          onChange={(lvl) => setSelectedLevel(lvl)}
          className="font-mono self-start xl:self-auto shrink-0 whitespace-nowrap max-w-full"
        />
      </div>

      {/* Level Overview Progress Summary */}
      <PaperCard
        variant="default"
        radius="3xl"
        padding="md"
        accent={getJlptLevelStyle(selectedLevel).accent}
        className={getJlptLevelStyle(selectedLevel).heroWashClass}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                tone={getJlptLevelStyle(selectedLevel).tone}
                size="sm"
                className="font-mono font-bold"
              >
                {selectedLevel} Track
              </StatusBadge>
              <span className="text-sm font-bold text-foreground">
                Level Mastery Overview
              </span>
              {levelCacheStat && (
                <StatusBadge
                  data-testid="curriculum-offline-status"
                  tone={levelCacheStat.cachedPacks >= levelCacheStat.totalPacks && levelCacheStat.totalPacks > 0 ? 'emerald' : 'neutral'}
                  size="xs"
                  className="font-mono"
                >
                  Cached: {levelCacheStat.cachedPacks}/{levelCacheStat.totalPacks} Packs · MP3: {levelCacheStat.cachedAudio}/{levelCacheStat.totalAudio}
                </StatusBadge>
              )}
              <Button
                type="button"
                data-testid="curriculum-cache-level-btn"
                variant="secondary"
                size="xs"
                disabled={isCachingLevel}
                onClick={handleQuickCacheLevel}
                leftIcon={<Download className="w-3 h-3" />}
              >
                {isCachingLevel ? 'Caching...' : `Cache ${selectedLevel} Offline`}
              </Button>
              <Button
                type="button"
                data-testid="curriculum-export-cheatsheet-btn"
                variant="secondary"
                size="xs"
                disabled={isExportingCheatSheet}
                onClick={handleExportLevelCheatSheet}
                leftIcon={<Download className="w-3 h-3" />}
              >
                {isExportingCheatSheet ? 'Exporting...' : `Export ${selectedLevel} Sheet (.md)`}
              </Button>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {levelCompletedCount} of {levelPublishedItems.length} published lessons mastered ({levelPercent}%) • {levelTotalSrsMastered} SRS cards retained
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 lg:w-[460px] shrink-0">
            <MetricCard
              label="Mastered"
              value={`${levelCompletedCount}/${levelPublishedItems.length}`}
              tone={levelCompletedCount > 0 ? 'emerald' : 'neutral'}
              className="!p-3"
            />
            <MetricCard
              label="SRS Retained"
              value={levelTotalSrsMastered}
              tone="indigo"
              className="!p-3"
            />
            <div className="col-span-2 sm:col-span-1 bg-[var(--surface-subtle)] border border-border rounded-2xl p-3 flex flex-col justify-between space-y-2">
              <div className="flex justify-between items-center text-[11px] font-mono">
                <span className="text-muted-foreground uppercase font-semibold">Progress</span>
                <span className="text-[var(--tone-emerald-fg)] font-bold tabular-nums">{levelPercent}%</span>
              </div>
              <div className="w-full h-2 bg-muted border border-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, levelPercent))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </PaperCard>

      {/* Deep-Link Arrival Banner from Kanji Stroke Studio */}
      {(deepLinkLesson || deepLinkKanji) && (
        <PaperCard
          data-testid="curriculum-deeplink-banner"
          variant="subtle"
          radius="2xl"
          padding="sm"
          className="border-[var(--tone-indigo-border)] bg-[var(--tone-indigo-bg)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--tone-indigo-fg)] block">
              KANJI STROKE STUDIO DEEP-LINK
            </span>
            <p className="text-xs sm:text-sm font-medium text-foreground truncate">
              {deepLinkKanji ? `Kanji: 「${deepLinkKanji}」` : ''}
              {deepLinkKanji && deepLinkLesson ? ' · ' : ''}
              {deepLinkLesson ? `${deepLinkLesson.id.toUpperCase()} — ${deepLinkLesson.title}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {deepLinkKanji && onInspectKanji && (
              <Button
                type="button"
                size="xs"
                variant="secondary"
                data-testid="deeplink-inspect-kanji-btn"
                onClick={() => onInspectKanji(deepLinkKanji)}
              >
                {`Inspect Kanji 「${deepLinkKanji}」`}
              </Button>
            )}
            {deepLinkLesson && (
              <Button
                type="button"
                size="xs"
                variant="primary"
                data-testid="deeplink-open-lesson-btn"
                onClick={() => onSelectLesson(deepLinkLesson.id)}
              >
                {`Open Lesson (${deepLinkLesson.id.toUpperCase()})`}
              </Button>
            )}
            {onClearDeepLink && (
              <Button
                type="button"
                size="xs"
                variant="ghost"
                data-testid="deeplink-dismiss-btn"
                onClick={onClearDeepLink}
                aria-label="Dismiss deep-link banner"
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </PaperCard>
      )}

      {/* Search & Filter Controls */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            aria-label={`Search in ${selectedLevel} lessons, topics, grammar`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search in ${selectedLevel} lessons, topics, grammar...`}
            className="w-full bg-card border border-border rounded-2xl pl-11 pr-10 py-2.5 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary shadow-2xs font-japanese transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filterable '★ Bookmarked / Notes' Segmented Control */}
        <SegmentedControl
          ariaLabel="Filter lessons by bookmarks or personal notes"
          variant="primary"
          size="md"
          layout="wrap"
          options={filterOptions}
          value={notesFilter}
          onChange={(val) => setNotesFilter(val)}
          className="font-myanmar shrink-0 py-1.5 max-w-full"
        />
      </div>

      {/* Lessons List Grid or Empty State */}
      {filteredItems.length === 0 ? (
        <EmptyStateCard
          dashed
          tone="indigo"
          illustration="fuji"
          icon={<Search className="w-6 h-6" />}
          title={`No ${selectedLevel} lessons match your filters`}
          description="Try clearing the search query or switching back to All lessons in this JLPT track."
          action={
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setNotesFilter('all');
              }}
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold transition cursor-pointer"
            >
              Show all {selectedLevel} lessons
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const isPlayable = item.status === 'published';
            const sameTitlePeers = allItems.filter(
              (peer) => peer.level === item.level && peer.title.trim() === item.title.trim()
            );
            const peerIdx = sameTitlePeers.findIndex((peer) => peer.id === item.id);
            const displayTitle =
              sameTitlePeers.length > 1 && peerIdx >= 0
                ? `${item.title} (Part ${peerIdx + 1}/${sameTitlePeers.length})`
                : item.title;
            const mastery = masteryRecords[item.id];
            const isMastered =
              mastery?.state === 'mastered' ||
              mastery?.state === 'retained' ||
              Boolean(mastery?.passedThresholds);
            const effectiveFocusId = deepLinkLesson?.id || currentLessonId;
            const isCurrentFocus = Boolean(effectiveFocusId && item.id === effectiveFocusId);
            const isInProgress = !isMastered && (mastery?.state === 'learning' || mastery?.state === 'familiar');

            // SRS card calculations
            const lessonCards = cardsByLesson[item.id] || [];
            const targetCardsCount = item.targetVocabCount * 2 + item.targetKanjiCount;
            const totalPackCards = Math.max(lessonCards.length, targetCardsCount > 0 ? targetCardsCount : 24);

            let masteredCardsCount = 0;
            if (lessonCards.length > 0) {
              masteredCardsCount = lessonCards.filter(
                (c) => c.state === 'review' || c.repetition >= 1 || c.intervalDays >= 1
              ).length;
            }

            let displayMastered = masteredCardsCount;
            let masteryPercentage = 0;

            if (isMastered) {
              displayMastered = totalPackCards;
              masteryPercentage = 100;
            } else if (lessonCards.length > 0) {
              displayMastered = Math.min(masteredCardsCount, totalPackCards);
              masteryPercentage = Math.min(100, Math.round((displayMastered / totalPackCards) * 100));
            } else if (mastery?.scores?.overall) {
              masteryPercentage = Math.min(100, Math.round(mastery.scores.overall * 100));
              displayMastered = Math.round((masteryPercentage / 100) * totalPackCards);
            } else if (isInProgress) {
              masteryPercentage = Math.max(12, Math.round((displayMastered / totalPackCards) * 100));
              displayMastered = Math.max(displayMastered, Math.round((masteryPercentage / 100) * totalPackCards));
            }

            const cardAccent = !isPlayable
              ? 'none'
              : isCurrentFocus
              ? 'indigo'
              : isMastered
              ? 'emerald'
              : isInProgress
              ? 'amber'
              : 'none';

            return (
              <PaperCard
                key={item.id}
                variant={isPlayable ? 'default' : 'subtle'}
                radius="2xl"
                padding="md"
                accent={cardAccent}
                interactive={isPlayable}
                role="button"
                tabIndex={0}
                onClick={() => onSelectLesson(item.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectLesson(item.id);
                  }
                }}
                aria-label={`Study lesson ${item.number}: ${item.title}`}
                className={`flex flex-col justify-between select-none ${
                  isCurrentFocus ? 'border-primary ring-2 ring-primary/20 shadow-md' : ''
                } ${!isPlayable ? 'opacity-65' : ''}`}
              >
                <div className="space-y-3">
                  {/* Top Identifier & Bookmark/Notes Indicators */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[11px] font-mono text-muted-foreground uppercase font-semibold truncate">
                        {item.id} • Lesson {item.number}
                      </span>
                      {userNotes[item.id]?.bookmarked && (
                        <span className="text-[var(--tone-amber-fg)] font-bold text-xs shrink-0" title="Bookmarked lesson">
                          ★
                        </span>
                      )}
                      {userNotes[item.id]?.notes?.trim() && (
                        <span
                          className="text-[10px] text-[var(--tone-indigo-fg)] bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] px-1 rounded font-mono shrink-0"
                          title="Has personal notes"
                        >
                          📝
                        </span>
                      )}
                    </div>

                    {/* Learning State Badge */}
                    {!isPlayable ? (
                      <StatusBadge tone="neutral" size="xs" icon={<Lock className="w-2.5 h-2.5" />}>
                        Locked
                      </StatusBadge>
                    ) : isMastered ? (
                      <StatusBadge tone="emerald" size="xs" icon={<CheckCircle className="w-3 h-3" />}>
                        Completed
                      </StatusBadge>
                    ) : isCurrentFocus ? (
                      <StatusBadge tone="indigo" size="xs" icon={<Sparkles className="w-3 h-3" />}>
                        Current Focus
                      </StatusBadge>
                    ) : isInProgress ? (
                      <StatusBadge tone="amber" size="xs">
                        In Progress
                      </StatusBadge>
                    ) : (
                      <StatusBadge tone="neutral" size="xs">
                        Ready
                      </StatusBadge>
                    )}
                  </div>

                  {/* Authoring & Verification Provenance Badges */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {getAuthoringOriginBadge(item.authoringOrigin)}
                    {getVerificationStatusBadge(item.verificationStatus)}
                    <StatusBadge
                      tone={item.status === 'published' ? 'emerald' : 'neutral'}
                      size="xs"
                    >
                      {item.status === 'published' ? 'Published' : 'Planned'}
                    </StatusBadge>
                  </div>

                  {/* Title & Grammar Topics */}
                  <div className="space-y-1.5">
                    <h3 className={`text-sm sm:text-base font-bold leading-snug ${isPlayable ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {displayTitle}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed font-japanese">
                      {item.grammarTopics.join(' • ')}
                    </p>
                  </div>

                  {/* Target Counts */}
                  <div
                    className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground font-mono"
                    title="Each vocabulary adds 2 SRS facets (Meaning + Reading) plus 1 facet per Kanji"
                  >
                    <span>Target Kanji: {item.targetKanjiCount}</span>
                    <span aria-hidden="true">•</span>
                    <span>Target Vocab: {item.targetVocabCount}</span>
                    <span aria-hidden="true">•</span>
                    <span>{targetCardsCount} SRS Cards (Vocab×2 + Kanji)</span>
                  </div>

                  {/* Visual Progress Bar & Mastery Percentage */}
                  <div className="pt-2.5 pb-0.5 space-y-1.5 border-t border-border">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
                        <Layers className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>SRS Mastery</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                        <span
                          className={
                            isMastered
                              ? 'text-[var(--tone-emerald-fg)] font-bold'
                              : isCurrentFocus
                              ? 'text-[var(--tone-indigo-fg)] font-semibold'
                              : isInProgress
                              ? 'text-[var(--tone-amber-fg)] font-semibold'
                              : 'text-muted-foreground'
                          }
                        >
                          {isPlayable ? `${displayMastered} / ${totalPackCards} cards` : `${totalPackCards} cards planned`}
                        </span>
                        <StatusBadge
                          tone={
                            isMastered
                              ? 'emerald'
                              : isCurrentFocus
                              ? 'indigo'
                              : isInProgress
                              ? 'amber'
                              : 'neutral'
                          }
                          size="xs"
                          className="font-bold font-mono tabular-nums"
                        >
                          {masteryPercentage}%
                        </StatusBadge>
                      </div>
                    </div>

                    {/* Progress Bar Track */}
                    <div
                      role="progressbar"
                      aria-valuenow={masteryPercentage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${item.title} SRS mastery: ${masteryPercentage}%`}
                      className="w-full h-2 bg-muted border border-border rounded-full overflow-hidden"
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isMastered
                            ? 'bg-success'
                            : isCurrentFocus
                            ? 'bg-primary'
                            : isInProgress
                            ? 'bg-warning'
                            : masteryPercentage > 0
                            ? 'bg-muted-foreground'
                            : 'bg-transparent'
                        }`}
                        style={{ width: `${Math.max(masteryPercentage > 0 ? 3 : 0, masteryPercentage)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Row & CTA */}
                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-2">
                  {isPlayable ? (
                    <>
                      <div className="text-xs font-medium min-w-0 truncate">
                        {isMastered ? (
                          <span className="text-[var(--tone-emerald-fg)] flex items-center gap-1.5 text-[11px] font-semibold">
                            <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>Mastered (100%)</span>
                          </span>
                        ) : isCurrentFocus ? (
                          <span className="text-[var(--tone-indigo-fg)] flex items-center gap-1.5 text-[11px] font-semibold">
                            <Sparkles className="w-3.5 h-3.5 shrink-0" />
                            <span>Current Focus • {masteryPercentage}%</span>
                          </span>
                        ) : isInProgress ? (
                          <span className="text-[var(--tone-amber-fg)] text-[11px] font-semibold">
                            In Progress • {masteryPercentage}%
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-[11px]">Ready to start • 0%</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectLesson(item.id);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-2xs cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          isCurrentFocus
                            ? 'bg-primary hover:bg-primary/90 text-primary-foreground'
                            : isMastered
                            ? 'bg-card hover:bg-muted text-foreground border border-border'
                            : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                        }`}
                      >
                        {isMastered ? (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Review</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>{isCurrentFocus ? 'Study Now' : 'Study'}</span>
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <div className="w-full flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="italic">Outline only — content not yet available</span>
                      <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    </div>
                  )}
                </div>
              </PaperCard>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
};
