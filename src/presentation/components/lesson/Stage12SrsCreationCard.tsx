import React from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { PaperCard } from '../ui/PaperCard';
import { StatusBadge } from '../ui/StatusBadge';

export interface Stage12SrsCreationCardProps {
  onGenerateCards: () => void;
}

export const Stage12SrsCreationCard: React.FC<Stage12SrsCreationCardProps> = ({
  onGenerateCards,
}) => {
  return (
    <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6 text-center font-myanmar">
      <div className="w-20 h-20 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] mx-auto flex items-center justify-center text-[var(--tone-indigo-fg)] shadow-2xs">
        <Layers className="w-10 h-10" />
      </div>

      <div className="space-y-2.5">
        <StatusBadge tone="indigo" size="sm" uppercase className="font-mono font-semibold">
          အဆင့် ၁၂ • SRS စနစ်သို့ ထည့်သွင်းခြင်း
        </StatusBadge>
        <h2 className="text-2xl font-bold text-foreground tracking-tight">
          SRS ကတ်များ ထုတ်ယူခြင်း
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed py-0.5">
          ရေရှည်မှတ်မိစေရန်အတွက် ဝေါဟာရနှင့် ခန်ဂျီတစ်ခုချင်းစီကို မှတ်မိစစ်ဆေးခြင်း၊ ရိုက်ထည့်ဖြေဆိုခြင်း နှင့် အသံထွက်ဖတ်ရှုခြင်း SRS ကတ်များအဖြစ် အလိုအလျောက် ခွဲခြမ်းထည့်သွင်းပေးမည် ဖြစ်ပါသည်။
        </p>
      </div>

      <button
        type="button"
        onClick={onGenerateCards}
        className="px-8 py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm transition shadow-2xs inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span>SRS ကတ်များ ထုတ်ယူပြီး စာမေးပွဲ စတင်မည် →</span>
        <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
          Enter ↵
        </kbd>
        <ArrowRight className="w-4 h-4" />
      </button>
    </PaperCard>
  );
};
