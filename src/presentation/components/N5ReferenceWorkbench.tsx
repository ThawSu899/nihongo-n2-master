import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Volume2,
  Search,
  AlertTriangle,
  X,
  Layers,
  MessageSquare,
  Sparkles,
  CheckCircle,
  XCircle,
  BookOpen,
} from 'lucide-react';
import {
  N5_COUNTERS_TABLE,
  N5_CONVERSATIONAL_EXPRESSIONS,
  N5_CALENDAR_DATES,
  N5_PHONETIC_SHIFTS,
  N5CounterEntry,
} from '../../domain/curriculum/n5-expressions-catalog';
import {
  N5_COMMON_MISTAKES_CATALOG,
} from '../../domain/curriculum/n5-common-mistakes-catalog';
import { Button } from './ui/Button';
import { ModalShell } from './ui/ModalShell';
import { PaperCard } from './ui/PaperCard';
import { SegmentedControl } from './ui/SegmentedControl';
import { emitAudioWarning, formatTtsErrorMessage } from '../../services/audio-warning';
import { StatusBadge } from './ui/StatusBadge';

export interface N5ReferenceWorkbenchProps {
  isOpen?: boolean;
  onClose?: () => void;
  initialTab?: 'counters' | 'expressions' | 'mistakes';
  highlightId?: string;
}

export const N5ReferenceWorkbench: React.FC<N5ReferenceWorkbenchProps> = ({
  isOpen = true,
  onClose,
  initialTab = 'counters',
  highlightId: _highlightId,
}) => {
  const [activeTab, setActiveTab] = useState<'counters' | 'expressions' | 'mistakes'>(initialTab);
  const [counterSubTab, setCounterSubTab] = useState<'tables' | 'dates' | 'shifts'>('tables');

  // Keep activeTab in sync with initialTab prop if updated externally
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Handle Escape key to close modal
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Interactive Number Tester State
  const [testerCounterKey, setTesterCounterKey] = useState<string>('hon');
  const [testerNumber, setTesterNumber] = useState<number>(3);

  // Expression Filters
  const [expressionCategory, setExpressionCategory] = useState<string>('all');
  const [expressionSearch, setExpressionSearch] = useState<string>('');

  // Mistakes Filters
  const [mistakeCategory, setMistakeCategory] = useState<string>('all');
  const [mistakeSearch, setMistakeSearch] = useState<string>('');

  // Native Speech Synthesis
  const handleSpeak = (text: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      emitAudioWarning(formatTtsErrorMessage('unsupported'));
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.9;
    utterance.onerror = (ev) => {
      if (ev.error !== 'canceled' && ev.error !== 'interrupted') {
        emitAudioWarning(formatTtsErrorMessage(ev.error));
      }
    };
    window.speechSynthesis.speak(utterance);
  };

  // Tester calculation
  const currentTesterCounter: N5CounterEntry = N5_COUNTERS_TABLE[testerCounterKey] || N5_COUNTERS_TABLE['tsu'];
  const testerResultItem = currentTesterCounter.items.find((it) => it.count === testerNumber) || currentTesterCounter.items[0];

  // Filtered Expressions
  const filteredExpressions = useMemo(() => {
    return N5_CONVERSATIONAL_EXPRESSIONS.filter((exp) => {
      const matchCat = expressionCategory === 'all' || exp.category === expressionCategory;
      if (!matchCat) return false;
      if (!expressionSearch.trim()) return true;
      const q = expressionSearch.toLowerCase().trim();
      return (
        exp.japanese.toLowerCase().includes(q) ||
        exp.kana.toLowerCase().includes(q) ||
        exp.romaji.toLowerCase().includes(q) ||
        exp.english.toLowerCase().includes(q) ||
        exp.burmese.toLowerCase().includes(q) ||
        exp.situationMy.toLowerCase().includes(q)
      );
    });
  }, [expressionCategory, expressionSearch]);

  // Filtered Common Mistakes
  const filteredMistakes = useMemo(() => {
    return N5_COMMON_MISTAKES_CATALOG.filter((m) => {
      const matchCat = mistakeCategory === 'all' || m.category === mistakeCategory;
      if (!matchCat) return false;
      if (!mistakeSearch.trim()) return true;
      const q = mistakeSearch.toLowerCase().trim();
      return (
        m.incorrect.toLowerCase().includes(q) ||
        m.correct.toLowerCase().includes(q) ||
        m.ruleJa.toLowerCase().includes(q) ||
        m.ruleEn.toLowerCase().includes(q) ||
        m.ruleMy.toLowerCase().includes(q) ||
        m.warningBurmese.toLowerCase().includes(q) ||
        m.detailedExplanationMy.toLowerCase().includes(q)
      );
    });
  }, [mistakeCategory, mistakeSearch]);

  if (!isOpen) return null;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={() => onClose?.()}
      size="full"
      closeOnEscape={false}
      ariaLabel="N5 Master Reference Workbench"
      containerClassName="p-3 sm:p-6 select-none"
      panelClassName="max-w-5xl rounded-3xl bg-card"
      bodyClassName="p-0 flex flex-col overflow-hidden"
    >
      <div
        data-reference-workbench="root"
        className="flex flex-col max-h-[90vh] overflow-hidden bg-card"
      >
        {/* Top Header */}
        <div
          data-reference-workbench="header"
          className="px-6 py-4 border-b border-border flex items-center justify-between shrink-0 bg-[var(--surface-subtle)]"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-2xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2 flex-wrap">
                <span>N5 Master Reference Workbench</span>
                <StatusBadge tone="indigo" size="xs" className="font-mono font-semibold">
                  JLPT N5
                </StatusBadge>
              </h2>
              <p className="text-xs text-muted-foreground font-myanmar py-0.5">
                အခြေခံ ရေတွက်ပုံများ၊ အသုံးများသော နှုတ်ဆက်စကားများနှင့် သတိပြုရန် အမှားများ
              </p>
            </div>
          </div>

          {onClose && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onClose}
              title="Close (Esc)"
              aria-label="Close (Esc)"
              className="px-2"
            >
              <X className="w-5 h-5" />
            </Button>
          )}
        </div>

        {/* 3 Main Tabs Nav */}
        <div
          data-reference-workbench="tabs"
          className="px-6 pt-3 border-b border-border bg-[var(--surface-subtle)] flex items-center space-x-2 shrink-0 overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => setActiveTab('counters')}
            data-active={activeTab === 'counters'}
            className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition cursor-pointer border-b-2 whitespace-nowrap ${
              activeTab === 'counters'
                ? 'border-primary text-[var(--tone-indigo-fg)] bg-card shadow-2xs'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            <Layers className="w-4 h-4 text-primary" />
            <span>Counters &amp; Dates (အရေအတွက် ရေတွက်ပုံများ)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('expressions')}
            data-active={activeTab === 'expressions'}
            className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition cursor-pointer border-b-2 whitespace-nowrap ${
              activeTab === 'expressions'
                ? 'border-primary text-[var(--tone-indigo-fg)] bg-card shadow-2xs'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-primary" />
            <span>Expressions &amp; Greetings (နှုတ်ဆက်စကားများ)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('mistakes')}
            data-active={activeTab === 'mistakes'}
            className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition cursor-pointer border-b-2 whitespace-nowrap ${
              activeTab === 'mistakes'
                ? 'border-warning text-[var(--tone-amber-fg)] bg-card shadow-2xs'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-[var(--tone-amber-fg)]" />
            <span>Common Traps (言わない! အမှားများ)</span>
          </button>
        </div>

        {/* Tab Contents Container */}
        <div data-reference-workbench="content" className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* ========================================================================= */}
          {/* TAB 1: COUNTERS & DATES                                                   */}
          {/* ========================================================================= */}
          {activeTab === 'counters' && (
            <div className="space-y-6">
              {/* Sub-tab navigation */}
              <SegmentedControl
                ariaLabel="Counters reference views"
                variant="surface"
                size="sm"
                layout="scroll"
                value={counterSubTab}
                onChange={setCounterSubTab}
                options={[
                  { value: 'tables', label: 'All Counters (~つ, ~人, ~本, ~枚...)' },
                  { value: 'dates', label: 'Calendar Dates (1日 – 31日)' },
                  { value: 'shifts', label: 'Phonetic Shifts (300, 600, 800, 八百屋...)' },
                ]}
              />

              {counterSubTab === 'tables' && (
                <>
                  {/* Interactive Number Tester Hero Card */}
                  <PaperCard variant="subtle" padding="md" radius="2xl" className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center space-x-2 text-primary text-xs font-mono font-semibold">
                          <Sparkles className="w-4 h-4" />
                          <span>INTERACTIVE NUMBER TESTER</span>
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-foreground font-myanmar py-0.5">
                          အရေအတွက် ရေတွက်ပုံ အစမ်းလေ့ကျင့်ရန်
                        </h3>
                      </div>

                      {/* Select Counter Type */}
                      <div className="flex items-center space-x-2">
                        <label htmlFor="n5-counter-tester-select" className="text-xs text-muted-foreground font-myanmar py-0.5">ရေတွက်နည်း:</label>
                        <select
                          id="n5-counter-tester-select"
                          value={testerCounterKey}
                          onChange={(e) => setTesterCounterKey(e.target.value)}
                          className="bg-card border border-border rounded-xl px-3 py-1.5 text-xs text-foreground font-mono focus:outline-none focus:border-primary"
                        >
                          <option value="hon">本 (~hon / ရှည်လျားသောအရာ)</option>
                          <option value="nin">人 (~nin / လူဦးရေ)</option>
                          <option value="tsu">つ (~tsu / အထွေထွေပစ္စည်း)</option>
                          <option value="mai">枚 (~mai / အပြားချပ်အရာ)</option>
                          <option value="hai">杯 (~hai / အရည်ခွက်)</option>
                          <option value="hiki">匹 (~hiki / တိရစ္ဆာန်အသေး)</option>
                          <option value="satsu">冊 (~satsu / စာအုပ်)</option>
                          <option value="dai">台 (~dai / စက်ပစ္စည်း/ကား)</option>
                        </select>
                      </div>
                    </div>

                    {/* Number Selector Pills 1..10 */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <Button
                          key={num}
                          type="button"
                          size="xs"
                          variant={testerNumber === num ? 'primary' : 'secondary'}
                          onClick={() => setTesterNumber(num)}
                          className="w-9 h-9 font-mono font-bold px-0"
                        >
                          {num}
                        </Button>
                      ))}
                    </div>

                    {/* Tester Result Box */}
                    <PaperCard variant="default" padding="sm" radius="xl" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl sm:text-3xl font-bold font-japanese text-foreground">
                            {testerResultItem.japanese}
                          </span>
                          <span className="text-base text-[var(--tone-indigo-fg)] font-japanese">
                            （{testerResultItem.kana}）
                          </span>
                          <Button
                            type="button"
                            variant="secondary"
                            size="xs"
                            onClick={(e) => handleSpeak(testerResultItem.kana, e)}
                            title="အသံထွက် နားထောင်မည်"
                            aria-label="အသံထွက် နားထောင်မည်"
                            className="px-1.5"
                          >
                            <Volume2 className="w-4 h-4 text-primary" />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground font-mono">
                          Romaji: <span className="text-foreground font-medium">{testerResultItem.romaji}</span> • {testerResultItem.burmese}
                        </p>
                      </div>

                      {/* Irregular Alert Badge */}
                      <div>
                        {testerResultItem.isIrregular ? (
                          <StatusBadge tone="amber" size="md" icon={<AlertTriangle className="w-3.5 h-3.5" />}>
                            <span className="font-myanmar py-0.5">အထူး အသံပြောင်းလဲမှု (Irregular Sound Change)</span>
                          </StatusBadge>
                        ) : (
                          <StatusBadge tone="emerald" size="md" icon={<CheckCircle className="w-3.5 h-3.5" />}>
                            <span className="font-myanmar py-0.5">ပုံမှန် အသံထွက် (Regular Reading)</span>
                          </StatusBadge>
                        )}
                      </div>
                    </PaperCard>
                  </PaperCard>

                  {/* All Counters Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {Object.entries(N5_COUNTERS_TABLE).map(([key, counter]) => (
                      <PaperCard
                        key={key}
                        variant="default"
                        padding="md"
                        radius="2xl"
                        className="space-y-4"
                      >
                        <div className="flex items-start justify-between border-b border-border pb-3">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xl font-bold font-japanese text-[var(--tone-indigo-fg)]">
                                {`〜${counter.counterKanji}`}
                              </span>
                              <span className="text-xs text-muted-foreground font-mono">
                                （{counter.counterKana}）
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground font-myanmar py-0.5 mt-0.5">
                              {counter.targetCategoryMy}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-muted-foreground block font-mono">မေးခွန်းစကားလုံး:</span>
                            <span className="text-xs font-bold text-[var(--tone-amber-fg)] font-japanese">
                              {counter.questionWord.japanese} ({counter.questionWord.kana})
                            </span>
                          </div>
                        </div>

                        {/* 1-10 Mini Table */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {counter.items.map((it) => (
                            <div
                              key={it.count}
                              className={`p-2 rounded-xl flex items-center justify-between border transition ${
                                it.isIrregular
                                  ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
                                  : 'bg-[var(--surface-subtle)] border-border text-foreground'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <div className="flex items-center space-x-1.5 font-japanese">
                                  <span className="font-bold text-sm text-foreground">{it.japanese}</span>
                                  <span className="text-[11px] text-muted-foreground">({it.kana})</span>
                                </div>
                                <div className="text-[10px] text-muted-foreground font-myanmar py-0.5">
                                  {it.burmese}
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                onClick={(e) => handleSpeak(it.kana, e)}
                                title="Play Audio"
                                aria-label={`Speak ${it.kana}`}
                                className="px-1"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </PaperCard>
                    ))}
                  </div>
                </>
              )}

              {/* Sub-tab: Calendar Dates */}
              {counterSubTab === 'dates' && (
                <div className="space-y-4">
                  <PaperCard variant="subtle" padding="sm" radius="2xl" className="text-xs text-foreground space-y-1 font-myanmar py-0.5">
                    <span className="font-bold text-[var(--tone-indigo-fg)] block text-sm">
                      📅 ဂျပန်ရက်စွဲ ရေတွက်ပုံ (၁ ရက် မှ ၃၁ ရက်နေ့အထိ)
                    </span>
                    <p className="text-muted-foreground leading-relaxed">
                      ၁ ရက်နေ့မှ ၁၀ ရက်နေ့၊ ၁၄ ရက်နေ့၊ ၂၀ ရက်နေ့နှင့် ၂၄ ရက်နေ့များသည် အထူးအသံထွက်ပြောင်းလဲသဖြင့် မဖြစ်မနေ အလွတ်ကျက်မှတ်ထားရန် လိုအပ်ပါသည်။
                    </p>
                  </PaperCard>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {N5_CALENDAR_DATES.map((date) => (
                      <div
                        key={date.day}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between transition ${
                          date.isIrregular
                            ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] shadow-2xs'
                            : 'bg-card border-border text-foreground'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-bold font-japanese text-foreground">
                              {date.japanese}
                            </span>
                            <span className="text-xs text-[var(--tone-indigo-fg)] font-japanese font-medium">
                              （{date.kana}）
                            </span>
                          </div>
                          <div className="text-xs text-muted-foreground font-myanmar py-0.5">
                            {date.burmese}
                          </div>
                          {date.phoneticNoteMy && (
                            <div className="text-[10px] text-[var(--tone-amber-fg)] font-myanmar py-0.5">
                              • {date.phoneticNoteMy}
                            </div>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="secondary"
                          size="xs"
                          onClick={(e) => handleSpeak(date.kana, e)}
                          aria-label={`Speak ${date.kana}`}
                          className="px-1.5"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sub-tab: Irregular Phonetic Shifts */}
              {counterSubTab === 'shifts' && (
                <div className="space-y-4">
                  <PaperCard variant="subtle" padding="sm" radius="2xl" className="text-xs text-foreground space-y-1 font-myanmar py-0.5">
                    <span className="font-bold text-[var(--tone-amber-fg)] block text-sm">
                      ⚡ အထူးအသံပြောင်းလဲမှုများနှင့် အရေးကြီးသော ဂဏန်းဝေါဟာရများ
                    </span>
                    <p className="text-muted-foreground leading-relaxed">
                      ဂဏန်းအရေအတွက်များနှင့် ပေါင်းစပ်ရာတွင် ဖြစ်ပေါ်တတ်သော အသံပျော့ပြောင်းလဲမှု (Rendaku / 連濁) နှင့် အသံတွဲဆက်ပြောင်းလဲမှု (促音化) များကို စုစည်းဖော်ပြထားပါသည်။
                    </p>
                  </PaperCard>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {N5_PHONETIC_SHIFTS.map((shift, idx) => (
                      <PaperCard
                        key={idx}
                        variant="default"
                        padding="sm"
                        radius="2xl"
                        className="space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-baseline space-x-2">
                            <span className="text-lg font-bold font-japanese text-foreground">
                              {shift.baseKanji}
                            </span>
                            <span className="text-sm font-semibold text-[var(--tone-indigo-fg)] font-japanese">
                              （{shift.reading}）
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="secondary"
                            size="xs"
                            onClick={(e) => handleSpeak(shift.reading, e)}
                            aria-label={`Speak ${shift.reading}`}
                            className="px-1.5"
                          >
                            <Volume2 className="w-4 h-4 text-primary" />
                          </Button>
                        </div>
                        <div className="text-xs text-foreground font-myanmar py-0.5 font-medium">
                          {shift.burmese}
                        </div>
                        <p className="text-xs text-muted-foreground font-myanmar py-0.5 leading-relaxed">
                          {shift.explanationMy}
                        </p>
                      </PaperCard>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: SITUATIONAL EXPRESSIONS & GREETINGS                                */}
          {/* ========================================================================= */}
          {activeTab === 'expressions' && (
            <div className="space-y-5">
              {/* Search & Category Filter */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    aria-label="Search situational expressions and greetings"
                    value={expressionSearch}
                    onChange={(e) => setExpressionSearch(e.target.value)}
                    placeholder="နှုတ်ဆက်စကား ရှာဖွေရန် (ဂျပန်၊ အင်္ဂလိပ်၊ မြန်မာ)..."
                    className="w-full bg-card border border-border rounded-xl pl-9.5 pr-4 py-2.5 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                <SegmentedControl
                  ariaLabel="Expression category filters"
                  variant="primary"
                  size="sm"
                  layout="scroll"
                  value={expressionCategory}
                  onChange={setExpressionCategory}
                  options={[
                    { value: 'all', label: 'အားလုံး' },
                    { value: 'greetings', label: 'နှုတ်ဆက်' },
                    { value: 'workplace', label: 'လုပ်ငန်းခွင်' },
                    { value: 'dining', label: 'စားသောက်' },
                    { value: 'hospitality', label: 'ဧည့်ဝတ်' },
                    { value: 'responses', label: 'တုံ့ပြန်စကား' },
                    { value: 'shopping_travel', label: 'ခရီးသွား/ဈေးဝယ်' },
                  ]}
                  className="font-myanmar py-0.5"
                />
              </div>

              {/* Expressions Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredExpressions.map((exp) => (
                  <PaperCard
                    key={exp.id}
                    variant="default"
                    padding="md"
                    radius="2xl"
                    className="space-y-3.5"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5">
                        <h3 className="text-lg font-bold font-japanese text-foreground flex items-center gap-2">
                          <span>{exp.japanese}</span>
                        </h3>
                        <div className="text-xs text-[var(--tone-indigo-fg)] font-mono">
                          {exp.romaji}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="xs"
                        onClick={(e) => handleSpeak(exp.japanese, e)}
                        title="အသံထွက် နားထောင်မည်"
                        aria-label="အသံထွက် နားထောင်မည်"
                        className="px-2"
                      >
                        <Volume2 className="w-4 h-4 text-primary" />
                      </Button>
                    </div>

                    <div className="space-y-1.5 text-xs font-myanmar py-0.5">
                      <p className="text-foreground font-semibold leading-relaxed">
                        {exp.burmese}
                      </p>
                      <p className="text-muted-foreground font-mono text-[11px]">
                        En: {exp.english}
                      </p>
                    </div>

                    {/* Usage Situation & Cultural Nuance */}
                    <div className="bg-[var(--surface-subtle)] border border-border rounded-xl p-3 space-y-1.5 text-xs font-myanmar py-0.5">
                      <div className="text-foreground">
                        <span className="text-[var(--tone-indigo-fg)] font-semibold">သုံးစွဲရမည့် အခြေအနေ: </span>
                        {exp.situationMy}
                      </div>
                      {exp.nuanceMy && (
                        <div className="text-[var(--tone-amber-fg)] text-[11px]">
                          <span className="font-semibold">မှတ်ချက်: </span>
                          {exp.nuanceMy}
                        </div>
                      )}
                    </div>

                    {/* Example Dialogue if present */}
                    {exp.exampleDialogues && exp.exampleDialogues.length > 0 && (
                      <div className="bg-[var(--surface-subtle)] rounded-xl p-2.5 space-y-1 text-xs border border-border">
                        <span className="text-[10px] text-muted-foreground uppercase font-mono block">
                          နမူနာ စကားပြောခန်း (Dialogue Example):
                        </span>
                        {exp.exampleDialogues.map((dlg, dIdx) => (
                          <div key={dIdx} className="space-y-0.5">
                            <div className="flex items-baseline space-x-1 font-japanese text-foreground">
                              <span className="text-[var(--tone-indigo-fg)] font-bold">{dlg.speaker}:</span>
                              <span>{dlg.ja}</span>
                            </div>
                            <div className="text-[11px] text-muted-foreground font-myanmar py-0.5 pl-3">
                              {dlg.my}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </PaperCard>
                ))}
              </div>

              {filteredExpressions.length === 0 && (
                <div className="text-center py-12 text-muted-foreground text-xs font-myanmar py-0.5">
                  ရှာဖွေမှုနှင့် ကိုက်ညီသော နှုတ်ဆက်စကား မရှိပါ။
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: COMMON MISTAKES & LEARNER TRAPS (言わない!)                        */}
          {/* ========================================================================= */}
          {activeTab === 'mistakes' && (
            <div className="space-y-5">
              {/* Search & Category Filter */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    aria-label="Search common mistakes and learner traps"
                    value={mistakeSearch}
                    onChange={(e) => setMistakeSearch(e.target.value)}
                    placeholder="သတိပြုရန် အမှားများ ရှာဖွေရန် (ဥပမာ 寒い, 知っ, 帽子, きれい)..."
                    className="w-full bg-card border border-border rounded-xl pl-9.5 pr-4 py-2.5 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-warning"
                  />
                </div>

                <SegmentedControl
                  ariaLabel="Mistake category filters"
                  variant="primary"
                  size="sm"
                  layout="scroll"
                  value={mistakeCategory}
                  onChange={setMistakeCategory}
                  options={[
                    { value: 'all', label: 'အားလုံး' },
                    { value: 'i_adjective', label: 'い-Adjectives' },
                    { value: 'na_adjective', label: 'な-Adjectives' },
                    { value: 'verb_state', label: 'Verbs (知る)' },
                    { value: 'wear_verb', label: 'ဝတ်ဆင်ခြင်း (着る)' },
                    { value: 'particle_reciprocal', label: 'ဝိဘတ် (と/に)' },
                    { value: 'particle_motion', label: 'လမ်းကြောင်း (を/に)' },
                  ]}
                  className="font-myanmar py-0.5"
                />
              </div>

              {/* Traps Contrastive Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredMistakes.map((mistake) => (
                  <PaperCard
                    key={mistake.id}
                    variant="default"
                    padding="md"
                    radius="3xl"
                    className="space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3.5">
                      {/* Incorrect vs Correct Badges */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {/* ❌ Incorrect */}
                        <div className="p-3 rounded-2xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] space-y-1">
                          <div className="flex items-center space-x-1.5 text-[var(--tone-rose-fg)] font-bold text-xs font-mono">
                            <XCircle className="w-4 h-4" />
                            <span>言わない! (Don&apos;t say)</span>
                          </div>
                          <div className="text-base font-bold font-japanese text-[var(--tone-rose-fg)] line-through">
                            {mistake.incorrect}
                          </div>
                        </div>

                        {/* ⭕ Correct */}
                        <div className="p-3 rounded-2xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] space-y-1">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-1.5 text-[var(--tone-emerald-fg)] font-bold text-xs font-mono">
                              <CheckCircle className="w-4 h-4" />
                              <span>○ Correct (အမှန်)</span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="xs"
                              onClick={(e) => handleSpeak(mistake.correct.replace('○ ', ''), e)}
                              title="Play Audio"
                              aria-label="Play Audio"
                              className="px-1 text-[var(--tone-emerald-fg)]"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                          <div className="text-base font-bold font-japanese text-[var(--tone-emerald-fg)]">
                            {mistake.correct}
                          </div>
                        </div>
                      </div>

                      {/* Burmese Rule Warning */}
                      <div className="text-xs text-[var(--tone-amber-fg)] font-myanmar py-0.5 font-semibold">
                        {mistake.warningBurmese}
                      </div>

                      {/* Explanation Rationale */}
                      <div className="text-xs text-foreground font-myanmar py-0.5 leading-relaxed bg-[var(--surface-subtle)] border border-border rounded-2xl p-3.5 space-y-1">
                        <span className="text-[10px] text-muted-foreground font-mono block uppercase">
                          ဘာသာစကားဆိုင်ရာ ရှင်းလင်းချက် (Rationale):
                        </span>
                        <p className="whitespace-pre-line text-foreground">
                          {mistake.detailedExplanationMy}
                        </p>
                      </div>

                      {/* Example Sentences */}
                      <div className="space-y-1 text-xs">
                        <span className="text-[10px] text-muted-foreground font-mono uppercase block">
                          ဝါကျတွင်း နှိုင်းယှဉ်ချက် (Context):
                        </span>
                        <div className="p-2.5 rounded-xl bg-[var(--surface-subtle)] border border-border space-y-1 font-japanese">
                          <div className="text-[var(--tone-rose-fg)] line-through text-xs">
                            {mistake.exampleContext.incorrectSentence}
                          </div>
                          <div className="text-[var(--tone-emerald-fg)] text-xs font-medium">
                            {mistake.exampleContext.correctSentence}
                          </div>
                          <div className="text-[11px] text-muted-foreground font-myanmar py-0.5 font-sans pt-0.5">
                            {mistake.exampleContext.sentenceMy}
                          </div>
                        </div>
                      </div>
                    </div>
                  </PaperCard>
                ))}
              </div>

              {filteredMistakes.length === 0 && (
                <div className="text-center py-12 text-muted-foreground text-xs font-myanmar py-0.5">
                  ရှာဖွေမှုနှင့် ကိုက်ညီသော အမှားပုံစံ မရှိပါ။
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
};
