import React, { useState, useEffect, useRef } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import {
  X,
  Volume2,
  BookmarkCheck,
  Plus,
  Layers,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Info,
} from 'lucide-react';
import {
  KanjiDetail,
  KanjiRadicalComponent,
} from '../../domain/dictionary/kanji-catalog';
import { db } from '../../data/db/dexie-db';
import { SRSCard } from '../../domain/models/types';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { emitAudioWarning, formatTtsErrorMessage } from '../../services/audio-warning';
import { KanjiHandwritingPad } from './KanjiHandwritingPad';
import { buildKanjiStrokeStudioUrl } from '../utils/app-routing';

export interface KanjiDrawerProps {
  kanji: KanjiDetail | null;
  isOpen?: boolean;
  onClose: () => void;
  sentenceContext?: string;
  lessonId?: string;
  onMined?: (kanjiChar: string, deckId?: string) => void;
}

export const KanjiDrawer: React.FC<KanjiDrawerProps> = ({
  kanji,
  isOpen = true,
  onClose,
  sentenceContext,
  lessonId,
  onMined,
}) => {
  // 1. Explicit State for Radical Decomposition
  const [selectedComponent, setSelectedComponent] = useState<KanjiRadicalComponent | null>(null);

  // 2. Explicit State for Example Sentences
  const [showAllExamples, setShowAllExamples] = useState<boolean>(false);

  // 3. Audio synthesis state
  const [activeAudioTarget, setActiveAudioTarget] = useState<string | null>(null);

  // 4. SRS mining & toast state
  const [isMined, setIsMined] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ title: string; deck: string } | null>(null);

  // Reset internal states when kanji changes
  useEffect(() => {
    if (!kanji) {
      setSelectedComponent(null);
      setShowAllExamples(false);
      return;
    }

    setSelectedComponent(null);
    setShowAllExamples(false);
    setIsMined(false);

    db.srs_cards
      .where('itemId')
      .equals(`kanji_${kanji.char}`)
      .first()
      .then((existing) => {
        if (existing) {
          setIsMined(true);
        }
      })
      .catch(() => {});
  }, [kanji]);

  // Handle ESC key to close drawer
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!kanji || !isOpen) {
    return null;
  }

  // Web Speech API Native Japanese Speech Synthesis
  const handleSpeak = (text: string, audioId: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      emitAudioWarning(formatTtsErrorMessage('unsupported'));
      return;
    }
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.9;

    setActiveAudioTarget(audioId);
    utterance.onend = () => setActiveAudioTarget(null);
    utterance.onerror = (e) => {
      setActiveAudioTarget(null);
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        emitAudioWarning(formatTtsErrorMessage(e.error));
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  // 1-Click Add Kanji to User's Active SRS Deck
  const handleAddKanjiToSRS = async () => {
    if (isMined) return;

    let activeDeckId = 'n2.dokkai_kanji';
    let activeDeckName = 'N2 読解漢字 (Dokkai Deck)';
    try {
      const profile = await db.profile.get('current_user');
      if (profile?.currentLessonId) {
        activeDeckId = profile.currentLessonId;
        activeDeckName = `Active Deck: ${profile.currentLessonId.toUpperCase()}`;
      }
    } catch {
      // Fallback to default
    }

    const allReadings = [...kanji.onyomi, ...kanji.kunyomi].join(' / ');
    const newCard: SRSCard = {
      id: `kanji_${kanji.char}_${Date.now()}`,
      itemId: `kanji_${kanji.char}`,
      lessonId: activeDeckId,
      itemType: 'kanji',
      facet: 'meaning',
      prompt: kanji.char,
      reading: allReadings || kanji.char,
      meaning: kanji.meaningEn,
      exampleSentence:
        sentenceContext || (kanji.examples[0] ? kanji.examples[0].sentenceJa : undefined),
      state: 'new',
      intervalDays: 1,
      repetition: 0,
      stability: 1.0,
      difficulty: 3,
      lapses: 0,
      isLeech: false,
      due: new Date().toISOString(),
    };

    try {
      const existing = await db.srs_cards.where('itemId').equals(`kanji_${kanji.char}`).first();
      if (!existing) {
        await db.srs_cards.add(newCard);
      }

      await db.study_events.add({
        id: `evt_kanji_mine_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'exercise_attempted',
        lessonId: activeDeckId,
        data: {
          kanji: kanji.char,
          strokes: kanji.strokes,
          source: 'dokkai_kanji_drawer',
          deckId: activeDeckId,
        },
      });

      setIsMined(true);
      if (onMined) {
        onMined(kanji.char, activeDeckId);
      }
      setToastMessage({
        title: `「${kanji.char}」をSRS単語帳に追加しました`,
        deck: activeDeckName,
      });
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = setTimeout(() => setToastMessage(null), 3500);
    } catch (err) {
      console.error('Failed to add kanji to SRS:', err);
    }
  };

  // Filtered/Paged example sentences
  const displayedExamples = showAllExamples ? kanji.examples : kanji.examples.slice(0, 2);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end select-none">
        {/* Semi-translucent dark glass backdrop */}
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-background/80 backdrop-blur-sm cursor-pointer"
        />

        {/* Slide-Over Drawer Container */}
        <m.div
          role="dialog"
          aria-modal="true"
          aria-label={`Kanji details for ${kanji.char}`}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className="relative z-10 w-full max-w-md bg-card border-l border-border shadow-2xl flex flex-col h-full overflow-hidden"
        >
          {/* Drawer Top Bar */}
          <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--tone-indigo-fg)]">
                KANJI DRAWER · 漢字詳細
              </span>
              <StatusBadge tone="indigo" size="xs" className="font-mono">
                JLPT {kanji.level}
              </StatusBadge>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onClose}
              title="Close (Esc)"
              aria-label="Close drawer"
              className="px-1.5"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Drawer Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            {/* Visual Success Toast Indicator with Emerald Glow */}
            <AnimatePresence>
              {toastMessage && (
                <m.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] p-3.5 rounded-2xl shadow-xs flex items-start space-x-3"
                >
                  <div className="w-7 h-7 rounded-lg bg-card border border-[var(--tone-emerald-border)] flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    <CheckCircle2 className="w-4 h-4 text-[var(--tone-emerald-fg)]" />
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <div className="text-xs font-bold">{toastMessage.title}</div>
                    <div className="text-[11px] font-mono flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                      <span>{toastMessage.deck}</span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setToastMessage(null)}
                    title="Dismiss"
                    aria-label="Dismiss"
                    className="px-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </m.div>
              )}
            </AnimatePresence>

            {/* Character Showcase Card */}
            <div className="bg-[var(--surface-subtle)] border border-border rounded-2xl p-5 shadow-xs relative overflow-hidden flex items-center justify-between">
              <div className="flex items-center space-x-5">
                {/* Big Kanji Display Glyph */}
                <div className="w-20 h-20 rounded-2xl bg-card border border-border flex items-center justify-center shadow-inner relative group">
                  <span className="text-5xl font-bold font-japanese-serif text-foreground">
                    {kanji.char}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground font-mono">
                    <span>
                      総画数: <strong className="text-foreground">{kanji.strokes} 画</strong>
                    </span>
                    <span>·</span>
                    <span>
                      部首: <strong className="text-[var(--tone-indigo-fg)]">{kanji.radical}</strong>
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-foreground font-japanese">
                    {kanji.radicalName}
                  </div>
                  <div className="text-[11px] text-muted-foreground">{kanji.radicalMeaning}</div>
                </div>
              </div>

              {/* Japanese Speech Audio Button */}
              <Button
                type="button"
                variant={activeAudioTarget === 'kanji_main' ? 'primary' : 'secondary'}
                size="md"
                onClick={() =>
                  handleSpeak(
                    kanji.kunyomi[0]?.replace('・', '') || kanji.onyomi[0] || kanji.char,
                    'kanji_main'
                  )
                }
                title="Pronounce Japanese Reading"
                aria-label="Pronounce Japanese Reading"
                className="w-11 h-11 px-0"
              >
                <Volume2 className="w-5 h-5" />
              </Button>
            </div>

            {/* Interactive Offline Stroke-Order Study Card */}
            <PaperCard variant="subtle" padding="sm" className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-foreground">
                  STROKE ORDER (筆順アニメーション)
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {kanji.strokes}画
                </span>
              </div>
              <KanjiHandwritingPad
                char={kanji.char}
                strokeCount={kanji.strokes}
                size="md"
              />
              <a
                href={buildKanjiStrokeStudioUrl({
                  kanji: kanji.char,
                  lessonId,
                  mode: 'quiz',
                  lang: 'my',
                })}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="kanji-drawer-stroke-studio-link"
                className="w-full min-h-10 px-3 py-2 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-xs font-semibold flex items-center justify-center gap-1.5 hover:brightness-95 transition"
              >
                <span>Practice Stroke Order in Kanji Stroke Studio</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </PaperCard>

            {/* ------------------------------------------------------------- */}
            {/* RADICAL DECOMPOSITION SECTION (With Interactive State)        */}
            {/* ------------------------------------------------------------- */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-foreground font-mono">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-primary" />
                  <span>RADICAL BREAKDOWN (部首・構成要素)</span>
                </span>
                <span className="text-[10px] text-muted-foreground font-normal">
                  {kanji.components.length} components · click to inspect
                </span>
              </div>

              {/* Clickable Radical Component Grid */}
              <div className="grid grid-cols-2 gap-2">
                {kanji.components.map((comp, idx) => {
                  const isSelected = selectedComponent?.char === comp.char;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setSelectedComponent(isSelected ? null : comp)
                      }
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] ring-1 ring-ring text-foreground shadow-2xs'
                          : 'bg-[var(--surface-subtle)] border-border hover:bg-muted/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xl font-bold font-japanese text-[var(--tone-indigo-fg)]">
                          {comp.char}
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground">
                          Part {idx + 1}
                        </span>
                      </div>
                      <div className="text-xs font-medium text-foreground font-japanese truncate">
                        {comp.name}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {comp.meaningEn}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Selected Radical Spotlight Card */}
              <AnimatePresence>
                {selectedComponent && (
                  <m.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3.5 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-xs space-y-1.5 overflow-hidden"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[var(--tone-indigo-fg)] font-semibold flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5" />
                        <span>構成要素: {selectedComponent.char} ({selectedComponent.name})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedComponent(null)}
                        aria-label="Clear selected component"
                        className="relative text-muted-foreground hover:text-foreground p-0.5 cursor-pointer after:content-[''] after:absolute after:-inset-2.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-foreground font-medium leading-relaxed">
                      意味・由来: {selectedComponent.meaningEn}
                    </p>
                    <p className="text-[11px] text-muted-foreground font-japanese">
                      この構成要素は「{kanji.char}」の成り立ちにおいて重要な意味的・表音的役割を果たしています。
                    </p>
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            {/* Readings & Meanings */}
            <div className="space-y-3">
              {/* On'yomi */}
              <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-muted-foreground font-mono uppercase block">
                    音読み (On&apos;yomi)
                  </span>
                  <div className="text-sm font-bold text-foreground font-japanese mt-0.5">
                    {kanji.onyomi.length > 0 ? kanji.onyomi.join('、 ') : '—'}
                  </div>
                </div>
                {kanji.onyomi.length > 0 && (
                  <Button
                    type="button"
                    variant={activeAudioTarget === 'onyomi' ? 'primary' : 'secondary'}
                    size="xs"
                    onClick={() => handleSpeak(kanji.onyomi.join('、 '), 'onyomi')}
                    title="Pronounce On'yomi"
                    aria-label="Pronounce On'yomi"
                    className="px-2"
                  >
                    <Volume2 className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {/* Kun'yomi */}
              <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-muted-foreground font-mono uppercase block">
                    訓読み (Kun&apos;yomi)
                  </span>
                  <div className="text-sm font-bold text-foreground font-japanese mt-0.5">
                    {kanji.kunyomi.length > 0
                      ? kanji.kunyomi.map((k) => k.replace('・', '')).join('、 ')
                      : '—'}
                  </div>
                </div>
                {kanji.kunyomi.length > 0 && (
                  <Button
                    type="button"
                    variant={activeAudioTarget === 'kunyomi' ? 'primary' : 'secondary'}
                    size="xs"
                    onClick={() =>
                      handleSpeak(
                        kanji.kunyomi.map((k) => k.replace('・', '')).join('、 '),
                        'kunyomi'
                      )
                    }
                    title="Pronounce Kun'yomi"
                    aria-label="Pronounce Kun'yomi"
                    className="px-2"
                  >
                    <Volume2 className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {/* Meanings */}
              <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border space-y-1.5 text-xs">
                <div>
                  <span className="text-[10px] text-muted-foreground font-mono uppercase block">
                    English Meaning
                  </span>
                  <p className="text-foreground font-semibold">{kanji.meaningEn}</p>
                </div>
                {kanji.meaningMy && (
                  <div className="pt-2 border-t border-border">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-muted-foreground font-mono uppercase">
                        Burmese Meaning
                      </span>
                      {kanji.meaningMy.startsWith('ခန်းဂျီးစာလုံး (') && (
                        <StatusBadge tone="amber" size="xs" className="font-mono">
                          Pending review
                        </StatusBadge>
                      )}
                    </div>
                    <p className="text-[var(--tone-amber-fg)] font-myanmar leading-[1.68] py-0.5">{kanji.meaningMy}</p>
                  </div>
                )}
              </div>
            </div>

            {/* ------------------------------------------------------------- */}
            {/* CONTEXTUAL EXAMPLE SENTENCES (With Interactive Expansion)     */}
            {/* ------------------------------------------------------------- */}
            {kanji.examples.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-foreground font-mono">
                  <div className="flex items-center space-x-1.5">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span>COMPOUNDS &amp; CONTEXT (用例・例文)</span>
                  </div>
                  {kanji.examples.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => setShowAllExamples((prev) => !prev)}
                      rightIcon={
                        showAllExamples ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )
                      }
                    >
                      {showAllExamples ? 'Show Less' : `View All (${kanji.examples.length})`}
                    </Button>
                  )}
                </div>

                <div className="space-y-2">
                  {displayedExamples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border space-y-1.5 transition"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline space-x-2">
                          <span className="text-base font-bold font-japanese text-foreground">
                            {ex.word}
                          </span>
                          <span className="text-xs font-japanese text-[var(--tone-indigo-fg)] font-medium">
                            【{ex.reading}】
                          </span>
                        </div>

                        <Button
                          type="button"
                          variant={activeAudioTarget === `ex_${idx}` ? 'tint-indigo' : 'ghost'}
                          size="xs"
                          onClick={() => handleSpeak(ex.sentenceJa || ex.word, `ex_${idx}`)}
                          title="Speak sentence"
                          aria-label="Speak sentence"
                          className="px-1.5"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>

                      <p className="text-xs text-foreground font-medium">{ex.meaningEn}</p>
                      {ex.meaningMy && (
                        <p className="text-xs text-[var(--tone-amber-fg)] font-myanmar leading-[1.68] py-0.5">{ex.meaningMy}</p>
                      )}

                      <div className="pt-1.5 border-t border-border text-xs text-muted-foreground font-japanese leading-relaxed">
                        「{ex.sentenceJa}」
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Drawer Bottom Action: 1-Click Mine to SRS */}
          <div className="p-4 sm:p-5 border-t border-border bg-[var(--surface-subtle)]">
            {isMined ? (
              <div className="w-full py-3 rounded-2xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] text-xs font-semibold flex items-center justify-center space-x-2 shadow-2xs">
                <BookmarkCheck className="w-4 h-4" />
                <span>✓ SRS漢字帳に追加済み (Linked to Active Deck)</span>
              </div>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleAddKanjiToSRS}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                1-Click Add to SRS (アクティブ単語帳に登録)
              </Button>
            )}
          </div>
        </m.div>
      </div>
    </AnimatePresence>
  );
};

export const KanjiSlideOverDrawer = KanjiDrawer;
