import React, { useMemo } from 'react';
import { Award, BookOpen, CheckCircle2, ChevronRight, Sparkles } from 'lucide-react';
import { PaperCard, PaperCardAccent } from './ui/PaperCard';
import { SectionHeader } from './ui/SectionHeader';
import { StatusBadge } from './ui/StatusBadge';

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
    accent: string;
    progressBar: string;
    cardAccent: PaperCardAccent;
    badgeBg: string;
  }
> = {
  N5: {
    totalLessons: 30,
    totalVocab: 900,
    accent: 'from-emerald-600 to-teal-700 dark:from-emerald-400 dark:to-teal-500',
    progressBar: 'bg-emerald-600 dark:bg-emerald-500',
    cardAccent: 'emerald',
    badgeBg:
      'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  N4: {
    totalLessons: 36,
    totalVocab: 1080,
    accent: 'from-sky-600 to-indigo-700 dark:from-sky-400 dark:to-indigo-400',
    progressBar: 'bg-sky-600 dark:bg-sky-500',
    cardAccent: 'sky',
    badgeBg:
      'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  },
  N3: {
    totalLessons: 48,
    totalVocab: 1440,
    accent: 'from-amber-600 to-orange-700 dark:from-amber-400 dark:to-orange-400',
    progressBar: 'bg-amber-600 dark:bg-amber-500',
    cardAccent: 'amber',
    badgeBg:
      'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  N2: {
    totalLessons: 60,
    totalVocab: 1800,
    accent: 'from-rose-600 to-purple-700 dark:from-rose-400 dark:to-purple-400',
    progressBar: 'bg-rose-600 dark:bg-rose-500',
    cardAccent: 'rose',
    badgeBg:
      'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800',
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
          <div className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-400 shrink-0 shadow-xs">
            <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h3 className="text-foreground font-bold text-base sm:text-lg flex items-center gap-2">
              JLPT Level Progress &amp; Mastery
              <span className="text-xs font-mono font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-border">
                N5–N2
              </span>
            </h3>
            <p className="text-muted-foreground text-xs font-burmese mt-0.5 leading-relaxed">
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
              accent={cfg.cardAccent}
              interactive
              onClick={() => onSelectLevel(lvl)}
              className="flex flex-col justify-between"
            >
              <div>
                {/* Level Title & Badge */}
                <div className="flex items-center justify-between mb-3.5">
                  <span
                    className={`text-xl font-black bg-gradient-to-r ${cfg.accent} bg-clip-text text-transparent`}
                  >
                    {`JLPT ${lvl}`}
                  </span>
                  <span
                    className={`text-[11px] font-mono border px-2 py-0.5 rounded-full ${cfg.badgeBg}`}
                  >
                    {`${cur.completedLessons}/${cfg.totalLessons} Lessons`}
                  </span>
                </div>

                {/* Progress Bar: Lessons */}
                <div className="space-y-1.5 mb-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-muted-foreground" /> သင်ခန်းစာ
                    </span>
                    <span className="font-mono text-foreground font-semibold">{`${lessonPercent}%`}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${cfg.progressBar} transition-all duration-500`}
                      style={{ width: `${lessonPercent}%` }}
                    />
                  </div>
                </div>

                {/* Progress Bar: Vocabularies */}
                <div className="space-y-1.5 mb-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-muted-foreground" /> ဝေါဟာရ ကျွမ်းကျင်မှု
                    </span>
                    <span className="font-mono text-foreground font-semibold">{`${vocabPercent}%`}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${cfg.progressBar} transition-all duration-500`}
                      style={{ width: `${vocabPercent}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-muted-foreground font-mono text-right">
                    {`${cur.masteredVocab}/${cfg.totalVocab} Vocab`}
                  </div>
                </div>
              </div>

              {/* Footer Action */}
              <div className="flex items-center justify-between pt-2.5 border-t border-border text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                <span className="font-burmese text-[11px] flex items-center gap-1 leading-relaxed">
                  <Sparkles className="w-3 h-3 text-amber-500" /> အသေးစိတ်လေ့လာရန်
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
