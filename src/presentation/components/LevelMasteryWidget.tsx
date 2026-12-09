import React, { useMemo } from 'react';
import { Award, BookOpen, CheckCircle2, ChevronRight, Sparkles } from 'lucide-react';
import { PaperCard } from './ui/PaperCard';
import { ProgressBar } from './ui/ProgressBar';
import { StatusBadge, StatusTone } from './ui/StatusBadge';

export interface LevelMasteryStat {
  level: 'N5' | 'N4' | 'N3' | 'N2';
  totalLessons: number;
  completedLessons: number;
  totalVocab: number;
  masteredVocab: number;
  accentColor: string;
  glowBorder: string;
}

export interface LevelMasteryWidgetProps {
  stats: Record<'N5' | 'N4' | 'N3' | 'N2', { completedLessons: number; masteredVocab: number }>;
  onSelectLevel: (level: 'N5' | 'N4' | 'N3' | 'N2') => void;
}

const LEVEL_CONFIGS: Record<
  'N5' | 'N4' | 'N3' | 'N2',
  {
    totalLessons: number;
    totalVocab: number;
    tone: Exclude<StatusTone, 'neutral'>;
    titleInk: string;
    sealGlyph: string;
  }
> = {
  N5: {
    totalLessons: 30,
    totalVocab: 900,
    tone: 'emerald',
    titleInk: 'text-[var(--tone-emerald-fg)]',
    sealGlyph: '始',
  },
  N4: {
    totalLessons: 36,
    totalVocab: 1080,
    tone: 'sky',
    titleInk: 'text-[var(--tone-sky-fg)]',
    sealGlyph: '進',
  },
  N3: {
    totalLessons: 48,
    totalVocab: 1440,
    tone: 'amber',
    titleInk: 'text-[var(--tone-amber-fg)]',
    sealGlyph: '磨',
  },
  N2: {
    totalLessons: 60,
    totalVocab: 1800,
    tone: 'rose',
    titleInk: 'text-[var(--tone-rose-fg)]',
    sealGlyph: '極',
  },
};

export const LevelMasteryWidget: React.FC<LevelMasteryWidgetProps> = ({ stats, onSelectLevel }) => {
  const levels: ('N5' | 'N4' | 'N3' | 'N2')[] = ['N5', 'N4', 'N3', 'N2'];

  const { totalCompletedLessons, totalMasteredVocab, overallLessonPercent, overallVocabPercent } =
    useMemo(() => {
      const lessons = levels.reduce((acc, lvl) => acc + (stats[lvl]?.completedLessons || 0), 0);
      const vocab = levels.reduce((acc, lvl) => acc + (stats[lvl]?.masteredVocab || 0), 0);
      return {
        totalCompletedLessons: lessons,
        totalMasteredVocab: vocab,
        overallLessonPercent: Math.min(100, Math.round((lessons / 174) * 100)),
        overallVocabPercent: Math.min(100, Math.round((vocab / 5220) * 100)),
      };
    }, [stats]);

  return (
    <PaperCard
      as="section"
      variant="default"
      radius="3xl"
      padding="md"
      aria-label="JLPT Level Progress & Mastery"
      className="space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] shrink-0 shadow-2xs">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-foreground font-bold text-base sm:text-lg flex items-center gap-2">
              JLPT Level Progress &amp; Mastery
              <StatusBadge tone="neutral" size="xs" className="font-mono">
                N5–N2
              </StatusBadge>
            </h3>
            <p className="text-muted-foreground text-xs font-myanmar mt-0.5 leading-relaxed py-0.5">
              အဆင့်အလိုက် သင်ခန်းစာများနှင့် ဝေါဟာရ ကျွမ်းကျင်မှု တိုးတက်မှု အခြေအနေ
            </p>
          </div>
        </div>

        {/* Global Curriculum Progress Indicators */}
        <div className="flex items-center gap-4 text-xs font-mono bg-muted/50 border border-border px-3.5 py-2 rounded-2xl shrink-0 self-start sm:self-auto">
          <div>
            <div className="text-foreground font-bold">
              {`${totalCompletedLessons} `}<span className="text-muted-foreground">/ 174</span>
            </div>
            <div className="text-[10px] text-muted-foreground">{`Lessons (${overallLessonPercent}%)`}</div>
          </div>
          <div className="h-6 w-[1px] bg-border" />
          <div>
            <div className="text-foreground font-bold">
              {`${totalMasteredVocab} `}<span className="text-muted-foreground">/ 5,220</span>
            </div>
            <div className="text-[10px] text-muted-foreground">{`Vocab (${overallVocabPercent}%)`}</div>
          </div>
        </div>
      </div>

      {/* 4-Level Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {levels.map((lvl) => {
          const cfg = LEVEL_CONFIGS[lvl];
          const cur = stats[lvl] || { completedLessons: 0, masteredVocab: 0 };
          const lessonPercent = Math.min(
            100,
            Math.round((cur.completedLessons / cfg.totalLessons) * 100)
          );
          const vocabPercent = Math.min(
            100,
            Math.round((cur.masteredVocab / cfg.totalVocab) * 100)
          );

          return (
            <PaperCard
              key={lvl}
              variant="subtle"
              radius="2xl"
              padding="sm"
              accent={cfg.tone}
              interactive
              onClick={() => onSelectLevel(lvl)}
              className="flex flex-col justify-between group"
            >
              <div>
                {/* Level Title & Hanko Stamp */}
                <div className="flex items-center justify-between mb-3.5 gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`hanko-stamp w-7 h-7 text-xs ${
                        lessonPercent === 100
                          ? 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] -rotate-3'
                          : `bg-[var(--tone-${cfg.tone}-bg)] border-[var(--tone-${cfg.tone}-border)] text-[var(--tone-${cfg.tone}-fg)]`
                      }`}
                    >
                      {lessonPercent === 100 ? '済' : cfg.sealGlyph}
                    </span>
                    <span className={`text-xl font-black font-mono tracking-tight ${cfg.titleInk}`}>
                      {`JLPT ${lvl}`}
                    </span>
                  </div>
                  <StatusBadge tone={cfg.tone} size="xs" className="font-mono">
                    {`${cur.completedLessons}/${cfg.totalLessons} Lessons`}
                  </StatusBadge>
                </div>

                {/* Progress Bar: Lessons */}
                <div className="space-y-1.5 mb-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground flex items-center gap-1.5 font-myanmar py-0.5">
                      <BookOpen className="w-3.5 h-3.5 text-muted-foreground" /> သင်ခန်းစာ
                    </span>
                    <span className="font-mono text-foreground font-semibold tabular-nums">{`${lessonPercent}%`}</span>
                  </div>
                  <ProgressBar value={lessonPercent} tone={cfg.tone} size="xs" />
                </div>

                {/* Progress Bar: Vocabularies */}
                <div className="space-y-1.5 mb-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground flex items-center gap-1.5 font-myanmar py-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-muted-foreground" /> ဝေါဟာရ ကျွမ်းကျင်မှု
                    </span>
                    <span className="font-mono text-foreground font-semibold tabular-nums">{`${vocabPercent}%`}</span>
                  </div>
                  <ProgressBar value={vocabPercent} tone={cfg.tone} size="xs" />
                  <div className="text-[11px] text-muted-foreground font-mono text-right tabular-nums">
                    {`${cur.masteredVocab}/${cfg.totalVocab} Vocab`}
                  </div>
                </div>
              </div>

              {/* Footer Action */}
              <div className="flex items-center justify-between pt-2.5 border-t border-border text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                <span className="font-myanmar text-[11px] flex items-center gap-1 leading-relaxed py-0.5">
                  <Sparkles className="w-3 h-3 text-[var(--tone-amber-fg)]" /> အသေးစိတ်လေ့လာရန်
                </span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </PaperCard>
          );
        })}
      </div>
    </PaperCard>
  );
};
