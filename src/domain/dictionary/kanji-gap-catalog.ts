import type { KanjiDetail } from './kanji-catalog';

/**
 * Additive Gap Kanji Catalog (600 JLPT N5-N2 Kanji).
 * Spread before existing CURATED_KANJI_CATALOG keys so existing card IDs and entries remain immutable.
 */
export const KANJI_GAP_CATALOG: Record<string, KanjiDetail> = {
  "自": {
    "char": "自",
    "level": "N4",
    "strokes": 6,
    "radical": "自",
    "radicalName": "みずから",
    "radicalMeaning": "Self",
    "components": [
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      }
    ],
    "onyomi": [
      "ジ",
      "シ"
    ],
    "kunyomi": [
      "みずか・ら",
      "おの・ずから",
      "おの・ずと"
    ],
    "meaningEn": "Oneself",
    "meaningMy": "မိမိကိုယ်တိုင် / ကိုယ်ပိုင်",
    "examples": [
      {
        "word": "自転車",
        "reading": "じてんしゃ",
        "meaningEn": "Bicycle",
        "meaningMy": "စက်ဘီး",
        "sentenceJa": "駅から学校まで歩いて行きます。",
        "sentenceEn": "Example context featuring 自転車 (Bicycle)."
      },
      {
        "word": "自動車",
        "reading": "じどうしゃ",
        "meaningEn": "Automobile",
        "meaningMy": "မော်တော်ယာဉ်",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 自動車 (Automobile)."
      },
      {
        "word": "自由に",
        "reading": "じゆうに",
        "meaningEn": "freely",
        "meaningMy": "လွတ်လပ်စွာ",
        "sentenceJa": "図書館のパソコンを使えば、インターネットで自由に資料が探せます。",
        "sentenceEn": "Example context featuring 自由に (freely)."
      }
    ]
  },
  "書": {
    "char": "書",
    "level": "N5",
    "strokes": 10,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "聿",
        "name": "ふで",
        "meaningEn": "Brush"
      },
      {
        "char": "⺕",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      }
    ],
    "onyomi": [
      "ショ"
    ],
    "kunyomi": [
      "か・く",
      "が・き",
      "がき"
    ],
    "meaningEn": "Write",
    "meaningMy": "ရေးသားခြင်း / စာရေးခြင်း",
    "examples": [
      {
        "word": "辞書",
        "reading": "じしょ",
        "meaningEn": "Dictionary",
        "meaningMy": "အဘိဓာန်",
        "sentenceJa": "それは辞書ですか、ノートですか。",
        "sentenceEn": "Example context featuring 辞書 (Dictionary)."
      },
      {
        "word": "書きます",
        "reading": "かきます",
        "meaningEn": "To write",
        "meaningMy": "ရေးသည်",
        "sentenceJa": "一緒に食堂でお茶を飲みませんか。",
        "sentenceEn": "Example context featuring 書きます (To write)."
      },
      {
        "word": "図書館",
        "reading": "としょかん",
        "meaningEn": "Library",
        "meaningMy": "စာကြည့်တိုက်",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring 図書館 (Library)."
      }
    ]
  },
  "当": {
    "char": "当",
    "level": "N3",
    "strokes": 6,
    "radical": "⺌",
    "radicalName": "しょうかんむり",
    "radicalMeaning": "Small top",
    "components": [
      {
        "char": "⺌",
        "name": "しょうかんむり",
        "meaningEn": "Small top"
      },
      {
        "char": "⺕",
        "name": "しょうかんむり",
        "meaningEn": "Small top"
      }
    ],
    "onyomi": [
      "トウ"
    ],
    "kunyomi": [
      "あ・たる",
      "あ・たり",
      "あ・てる",
      "あ・て",
      "まさ・に"
    ],
    "meaningEn": "Hit, Right, Appropriate",
    "meaningMy": "မှန်ကန်ခြင်း / သင့်တော်ခြင်း",
    "examples": [
      {
        "word": "弁当",
        "reading": "べんとう",
        "meaningEn": "Packed lunch",
        "meaningMy": "ထမင်းဗူး",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 弁当 (Packed lunch)."
      },
      {
        "word": "本当に",
        "reading": "ほんとうに",
        "meaningEn": "Really / Truly",
        "meaningMy": "တကယ်ပဲ",
        "sentenceJa": "この料理は本当に美味しいと思います。",
        "sentenceEn": "Example context featuring 本当に (Really / Truly)."
      },
      {
        "word": "お弁当",
        "reading": "おべんとう",
        "meaningEn": "Boxed lunch bento",
        "meaningMy": "ထမင်းဘူး",
        "sentenceJa": "N5の文法と漢字を全部復習しました。",
        "sentenceEn": "Example context featuring お弁当 (Boxed lunch bento)."
      }
    ]
  },
  "動": {
    "char": "動",
    "level": "N4",
    "strokes": 11,
    "radical": "力",
    "radicalName": "ちから",
    "radicalMeaning": "Power / Strength",
    "components": [
      {
        "char": "重",
        "name": "え",
        "meaningEn": "Heavy"
      },
      {
        "char": "千",
        "name": "ち",
        "meaningEn": "Thousand"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ドウ"
    ],
    "kunyomi": [
      "うご・く",
      "うご・かす"
    ],
    "meaningEn": "Move, Motion, Change",
    "meaningMy": "လှုပ်ရှားခြင်း / ရွေ့လျားခြင်း",
    "examples": [
      {
        "word": "自動車",
        "reading": "じどうしゃ",
        "meaningEn": "Automobile",
        "meaningMy": "မော်တော်ယာဉ်",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 自動車 (Automobile)."
      },
      {
        "word": "動き出す",
        "reading": "うごきだす",
        "meaningEn": "To start moving",
        "meaningMy": "စတင်လှုပ်ရှားသည်",
        "sentenceJa": "風が強くて窓が開いたので、立ち上がって窓を閉めました。",
        "sentenceEn": "Example context featuring 動き出す (To start moving)."
      },
      {
        "word": "不動産",
        "reading": "ふどうさん",
        "meaningEn": "Real estate",
        "meaningMy": "အိမ်ခြံမြေ",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring 不動産 (Real estate)."
      }
    ]
  },
  "利": {
    "char": "利",
    "level": "N3",
    "strokes": 7,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "禾",
        "name": "のぎへん",
        "meaningEn": "Grain"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "リ"
    ],
    "kunyomi": [
      "き・く"
    ],
    "meaningEn": "Profit, Advantage, Benefit",
    "meaningMy": "အကျိုးအမြတ် / အသုံးဝင်ခြင်း",
    "examples": [
      {
        "word": "便利",
        "reading": "べんり",
        "meaningEn": "Convenient",
        "meaningMy": "အဆင်ပြေသော",
        "sentenceJa": "日本の交通はとても便利だと思います。",
        "sentenceEn": "Example context featuring 便利 (Convenient)."
      },
      {
        "word": "利用",
        "reading": "りよう",
        "meaningEn": "use; utilization",
        "meaningMy": "အသုံးပြုခြင်း",
        "sentenceJa": "新幹線を利用するなら、事前に指定席のチケットを買っておいたほうが安心です。",
        "sentenceEn": "Example context featuring 利用 (use; utilization)."
      },
      {
        "word": "ご利用",
        "reading": "ごりよう",
        "meaningEn": "Usage (polite)",
        "meaningMy": "အသုံးပြုခြင်း",
        "sentenceJa": "出張の前に、新幹線の切符とホテルの予約を済ませておきます。",
        "sentenceEn": "Example context featuring ご利用 (Usage (polite))."
      }
    ]
  },
  "取": {
    "char": "取",
    "level": "N3",
    "strokes": 8,
    "radical": "又",
    "radicalName": "また",
    "radicalMeaning": "Again / Right hand",
    "components": [
      {
        "char": "耳",
        "name": "みみ",
        "meaningEn": "Ear"
      },
      {
        "char": "又",
        "name": "また",
        "meaningEn": "Again / Right hand"
      }
    ],
    "onyomi": [
      "シュ"
    ],
    "kunyomi": [
      "と・る",
      "と・り",
      "とり",
      "ど・り"
    ],
    "meaningEn": "Take, Fetch, Take Up",
    "meaningMy": "ယူဆောင်ခြင်း / ရယူခြင်း",
    "examples": [
      {
        "word": "取る",
        "reading": "とる",
        "meaningEn": "To take / pick up",
        "meaningMy": "ယူသည်",
        "sentenceJa": "駅を出てこの道をまっすぐ行くと、郵便局があります。",
        "sentenceEn": "Example context featuring 取る (To take / pick up)."
      },
      {
        "word": "取り替える",
        "reading": "とりかえる",
        "meaningEn": "To exchange / replace",
        "meaningMy": "လဲလှယ်သည်",
        "sentenceJa": "風が強くて窓が開いたので、立ち上がって窓を閉めました。",
        "sentenceEn": "Example context featuring 取り替える (To exchange / replace)."
      },
      {
        "word": "取り消す",
        "reading": "とりけす",
        "meaningEn": "To cancel / revoke",
        "meaningMy": "ဖျက်သိမ်းသည်",
        "sentenceJa": "風が強くて窓が開いたので、立ち上がって窓を閉めました。",
        "sentenceEn": "Example context featuring 取り消す (To cancel / revoke)."
      }
    ]
  },
  "引": {
    "char": "引",
    "level": "N3",
    "strokes": 4,
    "radical": "弓",
    "radicalName": "ゆみ",
    "radicalMeaning": "Bow",
    "components": [
      {
        "char": "弓",
        "name": "ゆみ",
        "meaningEn": "Bow"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      }
    ],
    "onyomi": [
      "イン"
    ],
    "kunyomi": [
      "ひ・く",
      "ひ・き",
      "び・き",
      "ひ・ける"
    ],
    "meaningEn": "Pull, Tug, Jerk",
    "meaningMy": "ဆွဲယူခြင်း / လျှော့ချခြင်း",
    "examples": [
      {
        "word": "引く",
        "reading": "ひく",
        "meaningEn": "To pull",
        "meaningMy": "ဆွဲသည်",
        "sentenceJa": "駅を出てこの道をまっすぐ行くと、郵便局があります。",
        "sentenceEn": "Example context featuring 引く (To pull)."
      },
      {
        "word": "引き出し",
        "reading": "ひきだし",
        "meaningEn": "drawer",
        "meaningMy": "အံဆွဲ",
        "sentenceJa": "使ったハサミやペンは、元の引き出しの中に戻してあります。",
        "sentenceEn": "Example context featuring 引き出し (drawer)."
      },
      {
        "word": "引っ越し",
        "reading": "ひっこし",
        "meaningEn": "moving residence",
        "meaningMy": "အိမ်ပြောင်းရွှေ့ခြင်း",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 引っ越し (moving residence)."
      }
    ]
  },
  "相": {
    "char": "相",
    "level": "N3",
    "strokes": 9,
    "radical": "目",
    "radicalName": "め",
    "radicalMeaning": "Eye",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      }
    ],
    "onyomi": [
      "ソウ",
      "ショウ"
    ],
    "kunyomi": [
      "あい"
    ],
    "meaningEn": "Inter-, Mutual, Together",
    "meaningMy": "အပြန်အလှန် / တွဲဖက်",
    "examples": [
      {
        "word": "相談",
        "reading": "そうだん",
        "meaningEn": "consultation; discussion",
        "meaningMy": "တိုင်ပင်ဆွေးနွေးခြင်း",
        "sentenceJa": "詳しい専門家に相談すれば、きっと良い解決策が見つかるはずです。",
        "sentenceEn": "Example context featuring 相談 (consultation; discussion)."
      },
      {
        "word": "ご相談",
        "reading": "ごそうだん",
        "meaningEn": "Consultation (polite)",
        "meaningMy": "တိုင်ပင်ဆွေးနွေးမှု",
        "sentenceJa": "出張の前に、新幹線の切符とホテルの予約を済ませておきます。",
        "sentenceEn": "Example context featuring ご相談 (Consultation (polite))."
      },
      {
        "word": "相談する",
        "reading": "そうだんする",
        "meaningEn": "to consult; to discuss",
        "meaningMy": "တိုင်ပင်ဆွေးနွေးသည်",
        "sentenceJa": "進路について悩んだ末、両親と先生によく相談することにしました。",
        "sentenceEn": "Example context featuring 相談する (to consult; to discuss)."
      }
    ]
  },
  "主": {
    "char": "主",
    "level": "N4",
    "strokes": 5,
    "radical": "丶",
    "radicalName": "てん",
    "radicalMeaning": "Dot",
    "components": [
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "丶",
        "name": "てん",
        "meaningEn": "Dot"
      },
      {
        "char": "王",
        "name": "おう",
        "meaningEn": "King"
      }
    ],
    "onyomi": [
      "シュ",
      "ス",
      "シュウ"
    ],
    "kunyomi": [
      "ぬし",
      "おも",
      "あるじ"
    ],
    "meaningEn": "Lord, Chief, Master",
    "meaningMy": "အဓိက / အရှင်သခင်",
    "examples": [
      {
        "word": "主人",
        "reading": "しゅじん",
        "meaningEn": "Husband / master",
        "meaningMy": "ခင်ပွန်း / အိမ်ရှင်",
        "sentenceJa": "新幹線は飛行機より安いです。",
        "sentenceEn": "Example context featuring 主人 (Husband / master)."
      },
      {
        "word": "ご主人",
        "reading": "ごしゅじん",
        "meaningEn": "Husband (polite)",
        "meaningMy": "ခင်ပွန်းသည်",
        "sentenceJa": "新幹線は飛行機より安いです。",
        "sentenceEn": "Example context featuring ご主人 (Husband (polite))."
      },
      {
        "word": "主張",
        "reading": "しゅちょう",
        "meaningEn": "claim; assertion; advocacy",
        "meaningMy": "အခိုင်အမာပြောဆိုချက်/ရပ်တည်ချက်",
        "sentenceJa": "自分の主張ばかりを押し通そうとせず、他者の見解にも耳を傾けるべきだ。",
        "sentenceEn": "Example context featuring 主張 (claim; assertion; advocacy)."
      }
    ]
  },
  "信": {
    "char": "信",
    "level": "N3",
    "strokes": 9,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "シン"
    ],
    "kunyomi": [],
    "meaningEn": "Faith, Truth, Fidelity",
    "meaningMy": "ယုံကြည်ခြင်း / သစ္စာ",
    "examples": [
      {
        "word": "信号",
        "reading": "しんごう",
        "meaningEn": "Traffic light / Signal",
        "meaningMy": "ယာဉ်ထိန်းမီးရောင်",
        "sentenceJa": "信号を右に曲がると、スーパーがあります。",
        "sentenceEn": "Example context featuring 信号 (Traffic light / Signal)."
      },
      {
        "word": "信号機",
        "reading": "しんごうき",
        "meaningEn": "Traffic light",
        "meaningMy": "မီးပွိုင့်",
        "sentenceJa": "約束の時間に友達が遅れてきて、寒い駅前で一時間も待たされました。",
        "sentenceEn": "Example context featuring 信号機 (Traffic light)."
      },
      {
        "word": "送信",
        "reading": "そうしん",
        "meaningEn": "Transmission / sending",
        "meaningMy": "ပေးပို့ခြင်း",
        "sentenceJa": "社会の一員として、私たちは国の法律をきちんと守らなければなりません。",
        "sentenceEn": "Example context featuring 送信 (Transmission / sending)."
      }
    ]
  },
  "期": {
    "char": "期",
    "level": "N3",
    "strokes": 12,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "其",
        "name": "それ",
        "meaningEn": "That"
      },
      {
        "char": "甘",
        "name": "あまい",
        "meaningEn": "Sweet"
      },
      {
        "char": "廿",
        "name": "にじゅう",
        "meaningEn": "Twenty"
      }
    ],
    "onyomi": [
      "キ",
      "ゴ"
    ],
    "kunyomi": [],
    "meaningEn": "Period, Time, Date",
    "meaningMy": "ကာလ / သတ်မှတ်ချိန်",
    "examples": [
      {
        "word": "定期券",
        "reading": "ていきけん",
        "meaningEn": "Commuter pass",
        "meaningMy": "လစဉ်စီးလက်မှတ်",
        "sentenceJa": "昨日デパートで買った本はとても面白かった。",
        "sentenceEn": "Example context featuring 定期券 (Commuter pass)."
      },
      {
        "word": "期限",
        "reading": "きげん",
        "meaningEn": "Term / time limit",
        "meaningMy": "ကာလကန့်သတ်ချက်",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring 期限 (Term / time limit)."
      },
      {
        "word": "延期",
        "reading": "えんき",
        "meaningEn": "postponement",
        "meaningMy": "ရွှေ့ဆိုင်းခြင်း",
        "sentenceJa": "台風が接近しているため、明日の運動会は延期されるはずです。",
        "sentenceEn": "Example context featuring 延期 (postponement)."
      }
    ]
  },
  "義": {
    "char": "義",
    "level": "N2",
    "strokes": 13,
    "radical": "羊",
    "radicalName": "ひつじ",
    "radicalMeaning": "Sheep",
    "components": [
      {
        "char": "羊",
        "name": "ひつじ",
        "meaningEn": "Sheep"
      },
      {
        "char": "䒑",
        "name": "䒑",
        "meaningEn": "Grass"
      },
      {
        "char": "我",
        "name": "われ",
        "meaningEn": "Ego"
      }
    ],
    "onyomi": [
      "ギ"
    ],
    "kunyomi": [],
    "meaningEn": "Righteousness, Justice, Morality",
    "meaningMy": "တရားမျှတမှု / အဓိပ္ပာယ်",
    "examples": [
      {
        "word": "意義",
        "reading": "いぎ",
        "meaningEn": "Significance / meaning",
        "meaningMy": "အဓိပ္ပာယ်ပြည့်ဝမှု / တန်ဖိုး",
        "sentenceJa": "日本の若者の働き方の変化について、アンケート調査を行いました。",
        "sentenceEn": "Example context featuring 意義 (Significance / meaning)."
      },
      {
        "word": "講義",
        "reading": "こうぎ",
        "meaningEn": "lecture",
        "meaningMy": "တက္ကသိုလ်ပို့ချချက်/သင်ကြားပို့ချမှု",
        "sentenceJa": "教授が熱心に講義をしている最中に、教室のドアを激しく叩く音が聞こえた。",
        "sentenceEn": "Example context featuring 講義 (lecture)."
      },
      {
        "word": "義務",
        "reading": "ぎむ",
        "meaningEn": "duty; obligation",
        "meaningMy": "တာဝန်ဝတ္တရား",
        "sentenceJa": "国民として税金を納めるのは、法律によって定められた義務である。",
        "sentenceEn": "Example context featuring 義務 (duty; obligation)."
      }
    ]
  },
  "入": {
    "char": "入",
    "level": "N5",
    "strokes": 2,
    "radical": "入",
    "radicalName": "いる",
    "radicalMeaning": "Enter",
    "components": [
      {
        "char": "入",
        "name": "いる",
        "meaningEn": "Enter"
      }
    ],
    "onyomi": [
      "ニュウ",
      "ジュ"
    ],
    "kunyomi": [
      "い・る",
      "い・り",
      "い・れる",
      "い・れ",
      "はい・る"
    ],
    "meaningEn": "Enter, Insert",
    "meaningMy": "ဝင်ရောက်ခြင်း / ထည့်သွင်းခြင်း",
    "examples": [
      {
        "word": "入れます",
        "reading": "いれます",
        "meaningEn": "To insert / put in",
        "meaningMy": "ထည့်သည်",
        "sentenceJa": "ここにカードを入れて、暗証番号を押してください。",
        "sentenceEn": "Example context featuring 入れます (To insert / put in)."
      },
      {
        "word": "入る",
        "reading": "はいる",
        "meaningEn": "To enter",
        "meaningMy": "ဝင်ရောက်သည်",
        "sentenceJa": "駅を出てこの道をまっすぐ行くと、郵便局があります。",
        "sentenceEn": "Example context featuring 入る (To enter)."
      },
      {
        "word": "入れる",
        "reading": "いれる",
        "meaningEn": "To put into (transitive)",
        "meaningMy": "ထည့်သွင်းသည်",
        "sentenceJa": "将来の夢をかなえるために、一生懸命日本語を勉強しています。",
        "sentenceEn": "Example context featuring 入れる (To put into (transitive))."
      }
    ]
  },
  "内": {
    "char": "内",
    "level": "N3",
    "strokes": 4,
    "radical": "冂",
    "radicalName": "けいがまえ",
    "radicalMeaning": "Upside down box",
    "components": [
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "ナイ",
      "ダイ"
    ],
    "kunyomi": [
      "うち"
    ],
    "meaningEn": "Inside, Within, Between",
    "meaningMy": "အတွင်းပိုင်း / အထဲ",
    "examples": [
      {
        "word": "家内",
        "reading": "かない",
        "meaningEn": "Wife (humble in-group)",
        "meaningMy": "အိမ်သူဇနီး",
        "sentenceJa": "新幹線は飛行機より安いです。",
        "sentenceEn": "Example context featuring 家内 (Wife (humble in-group))."
      },
      {
        "word": "案内",
        "reading": "あんない",
        "meaningEn": "guidance; showing around",
        "meaningMy": "လမ်းပြလမ်းညွှန်မှု",
        "sentenceJa": "日本からお客様が来たら、京都の古いお寺を案内しようと考えています。",
        "sentenceEn": "Example context featuring 案内 (guidance; showing around)."
      },
      {
        "word": "案内所",
        "reading": "あんないしょ",
        "meaningEn": "information desk; inquiry office",
        "meaningMy": "စုံစမ်းရေးဌာန",
        "sentenceJa": "駅の観光案内所へ行けば、無料の市街地図がもらえますよ。",
        "sentenceEn": "Example context featuring 案内所 (information desk; inquiry office)."
      }
    ]
  },
  "間": {
    "char": "間",
    "level": "N5",
    "strokes": 12,
    "radical": "門",
    "radicalName": "もん",
    "radicalMeaning": "Gate",
    "components": [
      {
        "char": "門",
        "name": "もん",
        "meaningEn": "Gate"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "カン",
      "ケン"
    ],
    "kunyomi": [
      "あいだ",
      "ま",
      "あい"
    ],
    "meaningEn": "Interval, Space",
    "meaningMy": "အကြား / အချိန်ကာလ",
    "examples": [
      {
        "word": "時間",
        "reading": "じかん",
        "meaningEn": "Hours (duration)",
        "meaningMy": "နာရီ (ကြာချိန်)",
        "sentenceJa": "一か月に二回、国へ電話をかけます。",
        "sentenceEn": "Example context featuring 時間 (Hours (duration))."
      },
      {
        "word": "間に合う",
        "reading": "まにあう",
        "meaningEn": "To be on time (plain)",
        "meaningMy": "အချိန်မီသည်",
        "sentenceJa": "走ったので、会議の時間に間に合うことができました。",
        "sentenceEn": "Example context featuring 間に合う (To be on time (plain))."
      },
      {
        "word": "昼間",
        "reading": "ひるま",
        "meaningEn": "Daytime",
        "meaningMy": "နေ့ခင်းကြောင်တောင်",
        "sentenceJa": "N5の文法と漢字を全部復習しました。",
        "sentenceEn": "Example context featuring 昼間 (Daytime)."
      }
    ]
  },
  "無": {
    "char": "無",
    "level": "N5",
    "strokes": 12,
    "radical": "灬",
    "radicalName": "れっか",
    "radicalMeaning": "Fire bottom",
    "components": [
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "灬",
        "name": "れっか",
        "meaningEn": "Fire bottom"
      }
    ],
    "onyomi": [
      "ム",
      "ブ"
    ],
    "kunyomi": [
      "な・い"
    ],
    "meaningEn": "Nothingness, None, Ain't",
    "meaningMy": "မရှိခြင်း / အချည်းနှီး",
    "examples": [
      {
        "word": "無くす",
        "reading": "なくす",
        "meaningEn": "To lose an item",
        "meaningMy": "ပျောက်ဆုံးသည်",
        "sentenceJa": "明日もし曇りで雨が降ったら、山登りに行きません。",
        "sentenceEn": "Example context featuring 無くす (To lose an item)."
      },
      {
        "word": "無理をする",
        "reading": "むりをする",
        "meaningEn": "To overwork / overstrain oneself",
        "meaningMy": "အတင်းအကြပ် အပင်ပန်းခံသည်",
        "sentenceJa": "今日は無理をしないで、家でゆっくり休んだほうがいいです。",
        "sentenceEn": "Example context featuring 無理をする (To overwork / overstrain oneself)."
      },
      {
        "word": "無料",
        "reading": "むりょう",
        "meaningEn": "free of charge; gratis",
        "meaningMy": "အခမဲ့",
        "sentenceJa": "この公園の野外コンサートは入場無料なので、チケットを買わなくてもいいですよ。",
        "sentenceEn": "Example context featuring 無料 (free of charge; gratis)."
      }
    ]
  },
  "念": {
    "char": "念",
    "level": "N3",
    "strokes": 8,
    "radical": "心",
    "radicalName": "こころ",
    "radicalMeaning": "Heart",
    "components": [
      {
        "char": "今",
        "name": "いま",
        "meaningEn": "Now"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "ネン"
    ],
    "kunyomi": [],
    "meaningEn": "Wish, Sense, Idea",
    "meaningMy": "ဆန္ဒ / အတွေးအာရုံ",
    "examples": [
      {
        "word": "残念",
        "reading": "ざんねん",
        "meaningEn": "Regrettable / Unfortunate / Pity",
        "meaningMy": "နှမြောစရာ / စိတ်မကောင်းစရာ",
        "sentenceJa": "一緒に行けなくて、本当に残念です。",
        "sentenceEn": "Example context featuring 残念 (Regrettable / Unfortunate / Pity)."
      },
      {
        "word": "概念",
        "reading": "がいねん",
        "meaningEn": "Concept / general idea",
        "meaningMy": "သဘောတရားအယူအဆ",
        "sentenceJa": "日本の若者の働き方の変化について、アンケート調査を行いました。",
        "sentenceEn": "Example context featuring 概念 (Concept / general idea)."
      },
      {
        "word": "理念",
        "reading": "りねん",
        "meaningEn": "Ideal / philosophy",
        "meaningMy": "အခြေခံသဘောတရားခံယူချက်",
        "sentenceJa": "日本の若者の働き方の変化について、アンケート調査を行いました。",
        "sentenceEn": "Example context featuring 理念 (Ideal / philosophy)."
      }
    ]
  },
  "回": {
    "char": "回",
    "level": "N3",
    "strokes": 6,
    "radical": "囗",
    "radicalName": "くにがまえ",
    "radicalMeaning": "Enclosure",
    "components": [
      {
        "char": "囗",
        "name": "くにがまえ",
        "meaningEn": "Enclosure"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "カイ",
      "エ"
    ],
    "kunyomi": [
      "まわ・る",
      "まわ・り",
      "まわ・す",
      "まわ・し",
      "もとお・る"
    ],
    "meaningEn": "-times, Round, Game",
    "meaningMy": "အကြိမ် / လှည့်ပတ်ခြင်း",
    "examples": [
      {
        "word": "一回",
        "reading": "いっかい",
        "meaningEn": "Once / one time",
        "meaningMy": "တစ်ကြိမ်",
        "sentenceJa": "箸でご飯を食べます。",
        "sentenceEn": "Example context featuring 一回 (Once / one time)."
      },
      {
        "word": "二回",
        "reading": "にかい",
        "meaningEn": "Twice / two times",
        "meaningMy": "နှစ်ကြိမ်",
        "sentenceJa": "箸でご飯を食べます。",
        "sentenceEn": "Example context featuring 二回 (Twice / two times)."
      },
      {
        "word": "三回",
        "reading": "さんかい",
        "meaningEn": "Three times",
        "meaningMy": "သုံးကြိမ်",
        "sentenceJa": "箸でご飯を食べます。",
        "sentenceEn": "Example context featuring 三回 (Three times)."
      }
    ]
  },
  "然": {
    "char": "然",
    "level": "N3",
    "strokes": 12,
    "radical": "灬",
    "radicalName": "れっか",
    "radicalMeaning": "Fire bottom",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "犬",
        "name": "いぬ",
        "meaningEn": "Dog"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "ゼン",
      "ネン"
    ],
    "kunyomi": [
      "しか",
      "しか・り",
      "しか・し",
      "さ"
    ],
    "meaningEn": "Sort Of Thing, So, If So",
    "meaningMy": "သဘာဝအတိုင်း / ထိုသို့",
    "examples": [
      {
        "word": "全然",
        "reading": "ぜんぜん",
        "meaningEn": "Not at all",
        "meaningMy": "လုံးဝ",
        "sentenceJa": "午後は市役所へ行く用事があります。",
        "sentenceEn": "Example context featuring 全然 (Not at all)."
      },
      {
        "word": "偶然",
        "reading": "ぐうぜん",
        "meaningEn": "by chance; coincidentally",
        "meaningMy": "မတော်တဆ/တိုက်ဆိုင်စွာ",
        "sentenceJa": "昨日新宿のデパートで、偶然昔の担任の先生を見かけたらしい。",
        "sentenceEn": "Example context featuring 偶然 (by chance; coincidentally)."
      },
      {
        "word": "必然",
        "reading": "ひつぜん",
        "meaningEn": "Inevitable / necessity",
        "meaningMy": "မလွဲမသွေဖြစ်ရမည့်အရာ",
        "sentenceJa": "毎日ジョギングを続けることで、確かな健康効果が期待できます。",
        "sentenceEn": "Example context featuring 必然 (Inevitable / necessity)."
      }
    ]
  },
  "収": {
    "char": "収",
    "level": "N3",
    "strokes": 4,
    "radical": "又",
    "radicalName": "また",
    "radicalMeaning": "Again / Right hand",
    "components": [
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      },
      {
        "char": "又",
        "name": "また",
        "meaningEn": "Again / Right hand"
      }
    ],
    "onyomi": [
      "シュウ"
    ],
    "kunyomi": [
      "おさ・める",
      "おさ・まる"
    ],
    "meaningEn": "Income, Obtain, Reap",
    "meaningMy": "သိမ်းဆည်းခြင်း / ဝင်ငွေရခြင်း",
    "examples": [
      {
        "word": "回収日",
        "reading": "かいしゅうび",
        "meaningEn": "Collection day",
        "meaningMy": "အမှိုက်သိမ်းသည့်နေ့",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring 回収日 (Collection day)."
      },
      {
        "word": "領収書",
        "reading": "りょうしゅうしょ",
        "meaningEn": "Formal receipt",
        "meaningMy": "ငွေရပြေစာ",
        "sentenceJa": "東京の観光案内なら、東京に十年住んでいる私に任せてください。",
        "sentenceEn": "Example context featuring 領収書 (Formal receipt)."
      },
      {
        "word": "領収証",
        "reading": "りょうしゅうしょう",
        "meaningEn": "Official receipt of payment",
        "meaningMy": "ငွေရပြေစာ",
        "sentenceJa": "大学の受験に向けて、毎日たくさんの時間を使って勉強しています。",
        "sentenceEn": "Example context featuring 領収証 (Official receipt of payment)."
      }
    ]
  },
  "場": {
    "char": "場",
    "level": "N4",
    "strokes": 12,
    "radical": "土",
    "radicalName": "つち",
    "radicalMeaning": "Earth",
    "components": [
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "昜",
        "name": "よう",
        "meaningEn": "Open"
      },
      {
        "char": "旦",
        "name": "あきらか",
        "meaningEn": "Daybreak"
      }
    ],
    "onyomi": [
      "ジョウ",
      "チョウ"
    ],
    "kunyomi": [
      "ば"
    ],
    "meaningEn": "Location, Place",
    "meaningMy": "နေရာ / အခင်းအကျင်း",
    "examples": [
      {
        "word": "工場",
        "reading": "こうじょう",
        "meaningEn": "Factory / plant",
        "meaningMy": "စက်ရုံ",
        "sentenceJa": "日本で富士山に登ったことがあります。",
        "sentenceEn": "Example context featuring 工場 (Factory / plant)."
      },
      {
        "word": "場所",
        "reading": "ばしょ",
        "meaningEn": "Place / Location",
        "meaningMy": "နေရာ",
        "sentenceJa": "ここは去年友達と初めて会った場所です。",
        "sentenceEn": "Example context featuring 場所 (Place / Location)."
      },
      {
        "word": "タクシー乗り場",
        "reading": "タクシーのりば",
        "meaningEn": "Taxi stand",
        "meaningMy": "တက္ကစီဂိတ်",
        "sentenceJa": "約束の時間に友達が遅れてきて、寒い駅前で一時間も待たされました。",
        "sentenceEn": "Example context featuring タクシー乗り場 (Taxi stand)."
      }
    ]
  },
  "違": {
    "char": "違",
    "level": "N3",
    "strokes": 13,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "韋",
        "name": "そむく",
        "meaningEn": "Tanned Leather Radical (no. 178)"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "⻌",
        "name": "しんにょう",
        "meaningEn": "Road / Walk"
      }
    ],
    "onyomi": [
      "イ"
    ],
    "kunyomi": [
      "ちが・う",
      "ちが・い",
      "ちが・える",
      "たが・う",
      "たが・える"
    ],
    "meaningEn": "Difference, Differ",
    "meaningMy": "ကွဲပြားခြင်း / ချိုးဖောက်ခြင်း",
    "examples": [
      {
        "word": "駐車違反",
        "reading": "ちゅうしゃいはん",
        "meaningEn": "parking violation",
        "meaningMy": "မဆင်မခြင်ယာဉ်ရပ်နားမှု ဖောက်ဖျက်ခြင်း",
        "sentenceJa": "ここに車を止めると、駐車違反になって警察に罰金を払わなければなりません。",
        "sentenceEn": "Example context featuring 駐車違反 (parking violation)."
      },
      {
        "word": "違反",
        "reading": "いはん",
        "meaningEn": "Violation / breach",
        "meaningMy": "ချိုးဖောက်မှု",
        "sentenceJa": "約束の時間に友達が遅れてきて、寒い駅前で一時間も待たされました。",
        "sentenceEn": "Example context featuring 違反 (Violation / breach)."
      },
      {
        "word": "間違える",
        "reading": "まちがえる",
        "meaningEn": "to make a mistake; to err",
        "meaningMy": "မှားယွင်းသည်",
        "sentenceJa": "何度も確認したので、計算の数字を間違えているはずがありません。",
        "sentenceEn": "Example context featuring 間違える (to make a mistake; to err)."
      }
    ]
  },
  "込": {
    "char": "込",
    "level": "N3",
    "strokes": 5,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "入",
        "name": "いる",
        "meaningEn": "Enter"
      },
      {
        "char": "⻌",
        "name": "しんにょう",
        "meaningEn": "Road / Walk"
      }
    ],
    "onyomi": [],
    "kunyomi": [
      "こ・む",
      "こ・み",
      "こ・める"
    ],
    "meaningEn": "Crowded, Mixture, In Bulk",
    "meaningMy": "ပြည့်ကျပ်ခြင်း / ထည့်သွင်းခြင်း",
    "examples": [
      {
        "word": "乗り込む",
        "reading": "のりこむ",
        "meaningEn": "To board a train / car",
        "meaningMy": "တက်ရောက်စီးနင်းသည်",
        "sentenceJa": "風が強くて窓が開いたので、立ち上がって窓を閉めました。",
        "sentenceEn": "Example context featuring 乗り込む (To board a train / car)."
      },
      {
        "word": "申し込む",
        "reading": "もうしこむ",
        "meaningEn": "To apply for / propose",
        "meaningMy": "လျှောက်ထားတင်ပြသည်",
        "sentenceJa": "風が強くて窓が開いたので、立ち上がって窓を閉めました。",
        "sentenceEn": "Example context featuring 申し込む (To apply for / propose)."
      },
      {
        "word": "申込",
        "reading": "もうしこみ",
        "meaningEn": "Application / proposal",
        "meaningMy": "လျှောက်လွှာ",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring 申込 (Application / proposal)."
      }
    ]
  },
  "地": {
    "char": "地",
    "level": "N4",
    "strokes": 6,
    "radical": "土",
    "radicalName": "つち",
    "radicalMeaning": "Earth",
    "components": [
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "也",
        "name": "なり",
        "meaningEn": "To Be (classical)"
      },
      {
        "char": "乙",
        "name": "おつ",
        "meaningEn": "Second / Hook"
      }
    ],
    "onyomi": [
      "チ",
      "ジ"
    ],
    "kunyomi": [],
    "meaningEn": "Ground, Earth",
    "meaningMy": "မြေပြင် / ကမ္ဘာမြေ",
    "examples": [
      {
        "word": "地下鉄",
        "reading": "ちかてつ",
        "meaningEn": "Subway",
        "meaningMy": "မြေအောက်ရထား",
        "sentenceJa": "毎朝、電車で学校へ行きます。",
        "sentenceEn": "Example context featuring 地下鉄 (Subway)."
      },
      {
        "word": "地下",
        "reading": "ちか",
        "meaningEn": "Basement / underground",
        "meaningMy": "မြေအောက်",
        "sentenceJa": "箸でご飯を食べます。",
        "sentenceEn": "Example context featuring 地下 (Basement / underground)."
      },
      {
        "word": "地震",
        "reading": "じしん",
        "meaningEn": "Earthquake",
        "meaningMy": "ငလျင်လှုပ်ခြင်း",
        "sentenceJa": "東京本社から参りました、営業部の田中と申します。",
        "sentenceEn": "Example context featuring 地震 (Earthquake)."
      }
    ]
  },
  "交": {
    "char": "交",
    "level": "N3",
    "strokes": 6,
    "radical": "亠",
    "radicalName": "なべぶた",
    "radicalMeaning": "Lid",
    "components": [
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "父",
        "name": "ちち",
        "meaningEn": "Father"
      }
    ],
    "onyomi": [
      "コウ"
    ],
    "kunyomi": [
      "まじ・わる",
      "まじ・える",
      "ま・じる",
      "まじ・る",
      "ま・ざる"
    ],
    "meaningEn": "Mingle, Mixing, Association",
    "meaningMy": "ရောနှောခြင်း / ဆက်ဆံခြင်း",
    "examples": [
      {
        "word": "交番",
        "reading": "こうばん",
        "meaningEn": "Police box",
        "meaningMy": "ရဲကင်းစခန်း",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring 交番 (Police box)."
      },
      {
        "word": "交差点",
        "reading": "こうさてん",
        "meaningEn": "Intersection",
        "meaningMy": "လမ်းဆုံ",
        "sentenceJa": "週末は公園でテニスをしたり、散歩をしたりします。",
        "sentenceEn": "Example context featuring 交差点 (Intersection)."
      },
      {
        "word": "交通",
        "reading": "こうつう",
        "meaningEn": "Transport / Traffic",
        "meaningMy": "သယ်ယူပို့ဆောင်ရေး / ယာဉ်အသွားအလာ",
        "sentenceJa": "日本の交通はとても便利だと思います。",
        "sentenceEn": "Example context featuring 交通 (Transport / Traffic)."
      }
    ]
  },
  "長": {
    "char": "長",
    "level": "N5",
    "strokes": 8,
    "radical": "長",
    "radicalName": "ながい",
    "radicalMeaning": "Long",
    "components": [
      {
        "char": "長",
        "name": "ながい",
        "meaningEn": "Long"
      }
    ],
    "onyomi": [
      "チョウ"
    ],
    "kunyomi": [
      "なが・い",
      "おさ"
    ],
    "meaningEn": "Long, Leader, Superior",
    "meaningMy": "ရှည်လျားသော / ခေါင်းဆောင်",
    "examples": [
      {
        "word": "社長",
        "reading": "しゃちょう",
        "meaningEn": "Company president",
        "meaningMy": "ကုမ္ပဏီဥက္ကဋ္ဌ / သူဌေး",
        "sentenceJa": "社長は「今日の会議は三時からです」と言いました。",
        "sentenceEn": "Example context featuring 社長 (Company president)."
      },
      {
        "word": "部長",
        "reading": "ぶちょう",
        "meaningEn": "Department manager",
        "meaningMy": "ဌာနမှူး",
        "sentenceJa": "部長はもうすぐ戻ると言っていました。",
        "sentenceEn": "Example context featuring 部長 (Department manager)."
      },
      {
        "word": "長い",
        "reading": "ながい",
        "meaningEn": "Long length",
        "meaningMy": "ရှည်လျားသော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 長い (Long length)."
      }
    ]
  },
  "面": {
    "char": "面",
    "level": "N3",
    "strokes": 9,
    "radical": "面",
    "radicalName": "めん",
    "radicalMeaning": "Face",
    "components": [
      {
        "char": "面",
        "name": "めん",
        "meaningEn": "Face"
      }
    ],
    "onyomi": [
      "メン",
      "ベン"
    ],
    "kunyomi": [
      "おも",
      "おもて",
      "つら"
    ],
    "meaningEn": "Mask, Face, Features",
    "meaningMy": "မျက်နှာပြင် / ရှုထောင့်",
    "examples": [
      {
        "word": "面白い",
        "reading": "おもしろい",
        "meaningEn": "Interesting / funny",
        "meaningMy": "စိတ်ဝင်စားဖွယ်ကောင်းသော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 面白い (Interesting / funny)."
      },
      {
        "word": "画面",
        "reading": "がめん",
        "meaningEn": "screen; display",
        "meaningMy": "မျက်နှာပြင် (ဖုန်း/တီဗွီ)",
        "sentenceJa": "暗い部屋でスマートフォンの画面を長時間見すぎると、目が疲れます。",
        "sentenceEn": "Example context featuring 画面 (screen; display)."
      },
      {
        "word": "面倒",
        "reading": "めんどう",
        "meaningEn": "Troublesome / bother",
        "meaningMy": "စိတ်ရှုပ်စရာကောင်းသော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 面倒 (Troublesome / bother)."
      }
    ]
  },
  "者": {
    "char": "者",
    "level": "N4",
    "strokes": 8,
    "radical": "耂",
    "radicalName": "おいかんむり",
    "radicalMeaning": "Old top",
    "components": [
      {
        "char": "耂",
        "name": "おいかんむり",
        "meaningEn": "Old top"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "シャ"
    ],
    "kunyomi": [
      "もの"
    ],
    "meaningEn": "Someone, Person",
    "meaningMy": "ပုဂ္ဂိုလ် / ပြုလုပ်သူ",
    "examples": [
      {
        "word": "医者",
        "reading": "いしゃ",
        "meaningEn": "Doctor / Physician",
        "meaningMy": "ဆရာဝန်",
        "sentenceJa": "病院へ行って、医者に診てもらったほうがいいですよ。",
        "sentenceEn": "Example context featuring 医者 (Doctor / Physician)."
      },
      {
        "word": "筆者",
        "reading": "ひっしゃ",
        "meaningEn": "writer; author",
        "meaningMy": "စာရေးသူ",
        "sentenceJa": "筆者の最も伝えたい意見は、最後の段落に明確に述べられています。",
        "sentenceEn": "Example context featuring 筆者 (writer; author)."
      },
      {
        "word": "保護者会",
        "reading": "ほごしゃかい",
        "meaningEn": "PTA parents meeting",
        "meaningMy": "မိဘဆရာအသင်းအစည်းအဝေး",
        "sentenceJa": "N4の文法と漢字を総合的に復習して、確かな基礎力を身につけました。",
        "sentenceEn": "Example context featuring 保護者会 (PTA parents meeting)."
      }
    ]
  },
  "格": {
    "char": "格",
    "level": "N3",
    "strokes": 10,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "各",
        "name": "おのおの",
        "meaningEn": "Each"
      },
      {
        "char": "夂",
        "name": "しゅう",
        "meaningEn": "Late"
      }
    ],
    "onyomi": [
      "カク",
      "コウ",
      "キャク",
      "ゴウ"
    ],
    "kunyomi": [],
    "meaningEn": "Status, Rank, Capacity",
    "meaningMy": "အဆင့်အတန်း / စည်းကမ်း",
    "examples": [
      {
        "word": "合格",
        "reading": "ごうかく",
        "meaningEn": "Passing an examination",
        "meaningMy": "စာမေးပွဲအောင်မြင်ခြင်း",
        "sentenceJa": "一生懸命勉強したから、きっと試験に合格するでしょう。",
        "sentenceEn": "Example context featuring 合格 (Passing an examination)."
      },
      {
        "word": "格好",
        "reading": "かっこう",
        "meaningEn": "appearance; shape; dress",
        "meaningMy": "ဝတ်စားဆင်ယင်မှု/ပုံပန်းသွင်ပြင်",
        "sentenceJa": "そんな派手な格好をして、まるでこれからパーティーに行くみたいですね。",
        "sentenceEn": "Example context featuring 格好 (appearance; shape; dress)."
      },
      {
        "word": "不合格",
        "reading": "ふごうかく",
        "meaningEn": "Failing an exam",
        "meaningMy": "စာမေးပွဲကျရှုံးခြင်း",
        "sentenceJa": "憧れの選手に直接サインをもらえて、本当に夢みたいです！",
        "sentenceEn": "Example context featuring 不合格 (Failing an exam)."
      }
    ]
  },
  "科": {
    "char": "科",
    "level": "N3",
    "strokes": 9,
    "radical": "禾",
    "radicalName": "のぎへん",
    "radicalMeaning": "Grain",
    "components": [
      {
        "char": "禾",
        "name": "のぎへん",
        "meaningEn": "Grain"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "カ"
    ],
    "kunyomi": [],
    "meaningEn": "Department, Course, Section",
    "meaningMy": "ဘာသာရပ် / ဌာနခွဲ",
    "examples": [
      {
        "word": "歯科",
        "reading": "しか",
        "meaningEn": "Dentistry",
        "meaningMy": "သွားရောဂါကုသဌာန",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 歯科 (Dentistry)."
      },
      {
        "word": "内科",
        "reading": "ないか",
        "meaningEn": "Internal medicine",
        "meaningMy": "အတွင်းလူနာဌာန",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 内科 (Internal medicine)."
      },
      {
        "word": "外科",
        "reading": "げか",
        "meaningEn": "Surgery department",
        "meaningMy": "ခွဲစိတ်ဌာန",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 外科 (Surgery department)."
      }
    ]
  },
  "後": {
    "char": "後",
    "level": "N5",
    "strokes": 9,
    "radical": "彳",
    "radicalName": "ぎょうにんべん",
    "radicalMeaning": "Step",
    "components": [
      {
        "char": "彳",
        "name": "ぎょうにんべん",
        "meaningEn": "Step"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "幺",
        "name": "ちいさい",
        "meaningEn": "Short Thread Radical (no. 52)"
      }
    ],
    "onyomi": [
      "ゴ",
      "コウ"
    ],
    "kunyomi": [
      "のち",
      "うし・ろ",
      "うしろ",
      "あと",
      "おく・れる"
    ],
    "meaningEn": "Behind, Back, Later",
    "meaningMy": "အနောက် / နောက်ပိုင်း",
    "examples": [
      {
        "word": "午後",
        "reading": "ごご",
        "meaningEn": "P.M. / Afternoon",
        "meaningMy": "မွန်းလွဲပိုင်း",
        "sentenceJa": "授業は午前九時から午後三時までです。",
        "sentenceEn": "Example context featuring 午後 (P.M. / Afternoon)."
      },
      {
        "word": "後ろ",
        "reading": "うしろ",
        "meaningEn": "Behind / Back",
        "meaningMy": "အနောက်",
        "sentenceJa": "鞄の後ろに鍵がありますよ。",
        "sentenceEn": "Example context featuring 後ろ (Behind / Back)."
      },
      {
        "word": "明後日",
        "reading": "あさって",
        "meaningEn": "Day after tomorrow",
        "meaningMy": "သန်ဘက်ခါ",
        "sentenceJa": "机の上に辞書とノートがあります。",
        "sentenceEn": "Example context featuring 明後日 (Day after tomorrow)."
      }
    ]
  },
  "家": {
    "char": "家",
    "level": "N4",
    "strokes": 10,
    "radical": "宀",
    "radicalName": "うかんむり",
    "radicalMeaning": "Roof",
    "components": [
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "豕",
        "name": "いのこ",
        "meaningEn": "Pig"
      }
    ],
    "onyomi": [
      "カ",
      "ケ"
    ],
    "kunyomi": [
      "いえ",
      "や",
      "うち"
    ],
    "meaningEn": "House, Home, Family",
    "meaningMy": "အိမ် / မိသားစု",
    "examples": [
      {
        "word": "家",
        "reading": "うち",
        "meaningEn": "Home / House",
        "meaningMy": "အိမ်",
        "sentenceJa": "午後六時にうちへ帰ります。",
        "sentenceEn": "Example context featuring 家 (Home / House)."
      },
      {
        "word": "家族",
        "reading": "かぞく",
        "meaningEn": "Family",
        "meaningMy": "မိသားစု",
        "sentenceJa": "りんごを三つとみかんを五つ買いました。",
        "sentenceEn": "Example context featuring 家族 (Family)."
      },
      {
        "word": "家内",
        "reading": "かない",
        "meaningEn": "Wife (humble in-group)",
        "meaningMy": "အိမ်သူဇနီး",
        "sentenceJa": "新幹線は飛行機より安いです。",
        "sentenceEn": "Example context featuring 家内 (Wife (humble in-group))."
      }
    ]
  },
  "持": {
    "char": "持",
    "level": "N4",
    "strokes": 9,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "寺",
        "name": "てら",
        "meaningEn": "Buddhist Temple"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      }
    ],
    "onyomi": [
      "ジ"
    ],
    "kunyomi": [
      "も・つ",
      "も・ち",
      "も・てる"
    ],
    "meaningEn": "Hold, Have",
    "meaningMy": "ကိုင်ဆောင်ခြင်း / ပိုင်ဆိုင်ခြင်း",
    "examples": [
      {
        "word": "持つ",
        "reading": "もつ",
        "meaningEn": "To hold / possess",
        "meaningMy": "ကိုင်ဆောင်သည်",
        "sentenceJa": "駅を出てこの道をまっすぐ行くと、郵便局があります。",
        "sentenceEn": "Example context featuring 持つ (To hold / possess)."
      },
      {
        "word": "持ち帰る",
        "reading": "もちかえる",
        "meaningEn": "To take home / takeout",
        "meaningMy": "အိမ်သို့သယ်ယူသည်",
        "sentenceJa": "風が強くて窓が開いたので、立ち上がって窓を閉めました。",
        "sentenceEn": "Example context featuring 持ち帰る (To take home / takeout)."
      },
      {
        "word": "お持ちする",
        "reading": "おもちする",
        "meaningEn": "to carry; to hold (humble)",
        "meaningMy": "ကိုင်ဆောင်ပေးသည်/သယ်ယူပေးသည် (နှိမ့်ချစကား)",
        "sentenceJa": "重そうなお荷物ですね。改札口まで私がお持ちいたしましょうか。",
        "sentenceEn": "Example context featuring お持ちする (to carry; to hold (humble))."
      }
    ]
  },
  "何": {
    "char": "何",
    "level": "N5",
    "strokes": 7,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "可",
        "name": "べき",
        "meaningEn": "Can"
      },
      {
        "char": "丁",
        "name": "ひのと",
        "meaningEn": "Street"
      }
    ],
    "onyomi": [
      "カ"
    ],
    "kunyomi": [
      "なに",
      "なん"
    ],
    "meaningEn": "What",
    "meaningMy": "ဘာ / မည်သည့်အရာ",
    "examples": [
      {
        "word": "何時",
        "reading": "なんじ",
        "meaningEn": "What time",
        "meaningMy": "ဘယ်အချိန် / ဘယ်နှစ်နာရီ",
        "sentenceJa": "日本語の授業は何時から何時までですか。",
        "sentenceEn": "Example context featuring 何時 (What time)."
      },
      {
        "word": "何分",
        "reading": "なんぷん",
        "meaningEn": "What minute",
        "meaningMy": "ဘယ်နှစ်မိနစ်",
        "sentenceJa": "これは何分です。",
        "sentenceEn": "Example context featuring 何分 (What minute)."
      },
      {
        "word": "何人",
        "reading": "なんにん",
        "meaningEn": "How many people",
        "meaningMy": "လူဘယ်နှစ်ယောက်",
        "sentenceJa": "今、午前九時半です。",
        "sentenceEn": "Example context featuring 何人 (How many people)."
      }
    ]
  },
  "前": {
    "char": "前",
    "level": "N5",
    "strokes": 9,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "刂",
        "name": "りっとう",
        "meaningEn": "Knife right"
      }
    ],
    "onyomi": [
      "ゼン"
    ],
    "kunyomi": [
      "まえ"
    ],
    "meaningEn": "In Front, Before",
    "meaningMy": "အရှေ့ / မတိုင်မီ",
    "examples": [
      {
        "word": "午前",
        "reading": "ごぜん",
        "meaningEn": "A.M. / Morning",
        "meaningMy": "နံနက်ပိုင်း",
        "sentenceJa": "今、午前九時半です。",
        "sentenceEn": "Example context featuring 午前 (A.M. / Morning)."
      },
      {
        "word": "前",
        "reading": "まえ",
        "meaningEn": "In front of",
        "meaningMy": "အရှေ့",
        "sentenceJa": "駅の前に交番とコンビニがあります。",
        "sentenceEn": "Example context featuring 前 (In front of)."
      },
      {
        "word": "お名前",
        "reading": "おなまえ",
        "meaningEn": "Your name (honorific)",
        "meaningMy": "လူကြီးမင်း၏အမည်",
        "sentenceJa": "出張の前に、新幹線の切符とホテルの予約を済ませておきます。",
        "sentenceEn": "Example context featuring お名前 (Your name (honorific))."
      }
    ]
  },
  "有": {
    "char": "有",
    "level": "N4",
    "strokes": 6,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "ユウ",
      "ウ"
    ],
    "kunyomi": [
      "あ・る"
    ],
    "meaningEn": "Possess, Have, Exist",
    "meaningMy": "ရှိခြင်း / ပိုင်ဆိုင်မှု",
    "examples": [
      {
        "word": "有名",
        "reading": "ゆうめい",
        "meaningEn": "Famous",
        "meaningMy": "ကျော်ကြားသော",
        "sentenceJa": "京都は古くて有名な町です。",
        "sentenceEn": "Example context featuring 有名 (Famous)."
      },
      {
        "word": "有給",
        "reading": "ゆうきゅう",
        "meaningEn": "Paid leave",
        "meaningMy": "လစာပြည့်ခွင့်",
        "sentenceJa": "私は紅葉の季節に、京都の有名な寺院を二度訪れたことがあります。",
        "sentenceEn": "Example context featuring 有給 (Paid leave)."
      },
      {
        "word": "有給休暇",
        "reading": "ゆうきゅうきゅうか",
        "meaningEn": "Paid annual leave",
        "meaningMy": "လစာပြည့်နှစ်စဉ်ခွင့်",
        "sentenceJa": "綿密な調査と分析を重ねた結果、全員が納得できる最終的な結論に至った。",
        "sentenceEn": "Example context featuring 有給休暇 (Paid annual leave)."
      }
    ]
  },
  "乗": {
    "char": "乗",
    "level": "N3",
    "strokes": 9,
    "radical": "丿",
    "radicalName": "の",
    "radicalMeaning": "Slash",
    "components": [
      {
        "char": "千",
        "name": "ち",
        "meaningEn": "Thousand"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "ジョウ",
      "ショウ"
    ],
    "kunyomi": [
      "の・る",
      "の・り",
      "の・せる"
    ],
    "meaningEn": "Ride, Power, Multiplication",
    "meaningMy": "စီးနင်းခြင်း / တက်စီးခြင်း",
    "examples": [
      {
        "word": "乗り換えます",
        "reading": "のりかえます",
        "meaningEn": "To transfer / change trains",
        "meaningMy": "လွှဲပြောင်းစီးနင်းသည်",
        "sentenceJa": "新宿駅で電車を降りて、地下鉄に乗り換えます。",
        "sentenceEn": "Example context featuring 乗り換えます (To transfer / change trains)."
      },
      {
        "word": "乗る",
        "reading": "のる",
        "meaningEn": "To ride / board",
        "meaningMy": "စီးသည်",
        "sentenceJa": "駅を出てこの道をまっすぐ行くと、郵便局があります。",
        "sentenceEn": "Example context featuring 乗る (To ride / board)."
      },
      {
        "word": "乗り換える",
        "reading": "のりかえる",
        "meaningEn": "To transfer trains / vehicles",
        "meaningMy": "ယာဉ်ပြောင်းစီးသည်",
        "sentenceJa": "風が強くて窓が開いたので、立ち上がって窓を閉めました。",
        "sentenceEn": "Example context featuring 乗り換える (To transfer trains / vehicles)."
      }
    ]
  },
  "議": {
    "char": "議",
    "level": "N3",
    "strokes": 20,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "義",
        "name": "ぎ",
        "meaningEn": "Righteousness"
      }
    ],
    "onyomi": [
      "ギ"
    ],
    "kunyomi": [],
    "meaningEn": "Deliberation, Consultation, Debate",
    "meaningMy": "ဆွေးနွေးခြင်း / အစည်းအဝေး",
    "examples": [
      {
        "word": "会議",
        "reading": "かいぎ",
        "meaningEn": "Meeting / Conference",
        "meaningMy": "အစည်းအဝေး",
        "sentenceJa": "社長は「今日の会議は三時からです」と言いました。",
        "sentenceEn": "Example context featuring 会議 (Meeting / Conference)."
      },
      {
        "word": "会議室",
        "reading": "かいぎしつ",
        "meaningEn": "Conference / meeting room",
        "meaningMy": "အစည်းအဝေးခန်း",
        "sentenceJa": "私は紅葉の季節に、京都の有名な寺院を二度訪れたことがあります。",
        "sentenceEn": "Example context featuring 会議室 (Conference / meeting room)."
      },
      {
        "word": "協議",
        "reading": "きょうぎ",
        "meaningEn": "Deliberation / consultation",
        "meaningMy": "ညှိနှိုင်းတိုင်ပင်ဆွေးနွေးခြင်း",
        "sentenceJa": "会社でフルタイムの仕事を続けつつ、夜間大学院に通って研究を進めている。",
        "sentenceEn": "Example context featuring 協議 (Deliberation / consultation)."
      }
    ]
  },
  "投": {
    "char": "投",
    "level": "N3",
    "strokes": 7,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "殳",
        "name": "るまた",
        "meaningEn": "Weapon"
      },
      {
        "char": "几",
        "name": "きにょう",
        "meaningEn": "Table"
      }
    ],
    "onyomi": [
      "トウ"
    ],
    "kunyomi": [
      "な・げる",
      "な・げ"
    ],
    "meaningEn": "Throw, Discard, Abandon",
    "meaningMy": "ပစ်ပေါက်ခြင်း / ရင်းနှီးမြှုပ်နှံခြင်း",
    "examples": [
      {
        "word": "投げる",
        "reading": "なげる",
        "meaningEn": "to throw",
        "meaningMy": "ပစ်ပေါက်သည်",
        "sentenceJa": "川や池に向かって石やゴミを投げてはいけません。",
        "sentenceEn": "Example context featuring 投げる (to throw)."
      },
      {
        "word": "投資",
        "reading": "とうし",
        "meaningEn": "Investment",
        "meaningMy": "ရင်းနှီးမြှုပ်နှံမှု",
        "sentenceJa": "国際フォーラムの開催に際して、世界各国から著名な専門家が集まった。",
        "sentenceEn": "Example context featuring 投資 (Investment)."
      },
      {
        "word": "投票",
        "reading": "とうひょう",
        "meaningEn": "Voting / poll",
        "meaningMy": "မဲပေးခြင်း",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 投票 (Voting / poll)."
      }
    ]
  },
  "状": {
    "char": "状",
    "level": "N3",
    "strokes": 7,
    "radical": "犬",
    "radicalName": "いぬ",
    "radicalMeaning": "Dog",
    "components": [
      {
        "char": "⺦",
        "name": "いぬ",
        "meaningEn": "Dog"
      },
      {
        "char": "犬",
        "name": "いぬ",
        "meaningEn": "Dog"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "ジョウ"
    ],
    "kunyomi": [],
    "meaningEn": "Status Quo, Conditions, Circumstances",
    "meaningMy": "အခြေအနေ / ပုံစံ",
    "examples": [
      {
        "word": "症状",
        "reading": "しょうじょう",
        "meaningEn": "Symptom",
        "meaningMy": "ရောဂါလက္ခဏာ",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 症状 (Symptom)."
      },
      {
        "word": "状況",
        "reading": "じょうきょう",
        "meaningEn": "situation; state of affairs; conditions",
        "meaningMy": "အခြေအနေ/အဖြစ်အပျက်",
        "sentenceJa": "現在の作業状況は、全体の半分まで進んだところです。",
        "sentenceEn": "Example context featuring 状況 (situation; state of affairs; conditions)."
      },
      {
        "word": "状態",
        "reading": "じょうたい",
        "meaningEn": "State / condition",
        "meaningMy": "အခြေအနေ / အနေအထား",
        "sentenceJa": "毎日ジョギングを続けることで、確かな健康効果が期待できます。",
        "sentenceEn": "Example context featuring 状態 (State / condition)."
      }
    ]
  },
  "歩": {
    "char": "歩",
    "level": "N4",
    "strokes": 8,
    "radical": "止",
    "radicalName": "とめる",
    "radicalMeaning": "Stop",
    "components": [
      {
        "char": "止",
        "name": "とめる",
        "meaningEn": "Stop"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      },
      {
        "char": "少",
        "name": "すくない",
        "meaningEn": "Few"
      }
    ],
    "onyomi": [
      "ホ",
      "ブ",
      "フ"
    ],
    "kunyomi": [
      "ある・く",
      "あゆ・む"
    ],
    "meaningEn": "Walk, Counter For Steps",
    "meaningMy": "လမ်းလျှောက်ခြင်း / ခြေလှမ်း",
    "examples": [
      {
        "word": "歩いて",
        "reading": "あるいて",
        "meaningEn": "On foot / Walking",
        "meaningMy": "ခြေလျင်ဖြင့်",
        "sentenceJa": "駅から学校まで歩いて行きます。",
        "sentenceEn": "Example context featuring 歩いて (On foot / Walking)."
      },
      {
        "word": "散歩します",
        "reading": "さんぽします",
        "meaningEn": "To take a walk",
        "meaningMy": "လမ်းလျှောက်သည်",
        "sentenceJa": "週末は公園へ散歩に行きませんか。",
        "sentenceEn": "Example context featuring 散歩します (To take a walk)."
      },
      {
        "word": "散歩",
        "reading": "さんぽ",
        "meaningEn": "Stroll / Walk",
        "meaningMy": "လမ်းလျှောက်ခြင်း",
        "sentenceJa": "涼しい日には、公園を散歩したり、本を読んだりします。",
        "sentenceEn": "Example context featuring 散歩 (Stroll / Walk)."
      }
    ]
  },
  "指": {
    "char": "指",
    "level": "N3",
    "strokes": 9,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "旨",
        "name": "むね",
        "meaningEn": "Delicious"
      },
      {
        "char": "匕",
        "name": "さじ",
        "meaningEn": "Spoon"
      }
    ],
    "onyomi": [
      "シ"
    ],
    "kunyomi": [
      "ゆび",
      "さ・す",
      "さ・し"
    ],
    "meaningEn": "Finger, Point To, Indicate",
    "meaningMy": "လက်ချောင်း / ညွှန်ပြခြင်း",
    "examples": [
      {
        "word": "指",
        "reading": "ゆび",
        "meaningEn": "Finger / toe",
        "meaningMy": "လက်ချောင်း",
        "sentenceJa": "すみませんが、ちょっと手伝ってください。",
        "sentenceEn": "Example context featuring 指 (Finger / toe)."
      },
      {
        "word": "指輪",
        "reading": "ゆびわ",
        "meaningEn": "Ring jewelry",
        "meaningMy": "လက်စွပ်",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 指輪 (Ring jewelry)."
      },
      {
        "word": "指定席",
        "reading": "していせき",
        "meaningEn": "Reserved seat",
        "meaningMy": "ကြိုတင်သတ်မှတ်ထိုင်ခုံ",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 指定席 (Reserved seat)."
      }
    ]
  },
  "身": {
    "char": "身",
    "level": "N5",
    "strokes": 7,
    "radical": "身",
    "radicalName": "み",
    "radicalMeaning": "Somebody",
    "components": [
      {
        "char": "身",
        "name": "み",
        "meaningEn": "Somebody"
      }
    ],
    "onyomi": [
      "シン"
    ],
    "kunyomi": [
      "み"
    ],
    "meaningEn": "Somebody, Person, One's Station In Life",
    "meaningMy": "ကိုယ်ခန္ဓာ / ကိုယ်တိုင်",
    "examples": [
      {
        "word": "独身",
        "reading": "どくしん",
        "meaningEn": "Single / Unmarried",
        "meaningMy": "လူလွတ်",
        "sentenceJa": "木村さんはまだ結婚していなくて、独身です。",
        "sentenceEn": "Example context featuring 独身 (Single / Unmarried)."
      },
      {
        "word": "刺身",
        "reading": "さしみ",
        "meaningEn": "Raw sliced fish",
        "meaningMy": "ငါးစိမ်းလွှာ",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 刺身 (Raw sliced fish)."
      },
      {
        "word": "身分証明書",
        "reading": "みぶんしょうめいしょ",
        "meaningEn": "identification card; ID document",
        "meaningMy": "မှတ်ပုံတင်/သက်သေခံကတ်ပြား",
        "sentenceJa": "携帯電話を契約する際には、在留カードなどの身分証明書を見せなければなりません。",
        "sentenceEn": "Example context featuring 身分証明書 (identification card; ID document)."
      }
    ]
  },
  "便": {
    "char": "便",
    "level": "N3",
    "strokes": 9,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "更",
        "name": "さら",
        "meaningEn": "Grow Late"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "ベン",
      "ビン"
    ],
    "kunyomi": [
      "たよ・り"
    ],
    "meaningEn": "Convenience, Facility, Excrement",
    "meaningMy": "အဆင်ပြေမှု / စာပို့စနစ်",
    "examples": [
      {
        "word": "郵便局",
        "reading": "ゆうびんきょく",
        "meaningEn": "Post office",
        "meaningMy": "စာတိုက်",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring 郵便局 (Post office)."
      },
      {
        "word": "便利",
        "reading": "べんり",
        "meaningEn": "Convenient",
        "meaningMy": "အဆင်ပြေသော",
        "sentenceJa": "日本の交通はとても便利だと思います。",
        "sentenceEn": "Example context featuring 便利 (Convenient)."
      },
      {
        "word": "不便",
        "reading": "ふべん",
        "meaningEn": "Inconvenient",
        "meaningMy": "အဆင်မပြေသော",
        "sentenceJa": "バスがない町は少し不便だと思います。",
        "sentenceEn": "Example context featuring 不便 (Inconvenient)."
      }
    ]
  },
  "文": {
    "char": "文",
    "level": "N4",
    "strokes": 4,
    "radical": "文",
    "radicalName": "ぶん",
    "radicalMeaning": "Literature / Script",
    "components": [
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "乂",
        "name": "おさめる",
        "meaningEn": "Mow"
      }
    ],
    "onyomi": [
      "ブン",
      "モン"
    ],
    "kunyomi": [
      "ふみ",
      "あや"
    ],
    "meaningEn": "Sentence, Literature, Style",
    "meaningMy": "စာကြောင်း / စာပေ",
    "examples": [
      {
        "word": "ご注文",
        "reading": "ごちゅうもん",
        "meaningEn": "Order (polite)",
        "meaningMy": "အမှာစာ / မှာယူမှု",
        "sentenceJa": "出張の前に、新幹線の切符とホテルの予約を済ませておきます。",
        "sentenceEn": "Example context featuring ご注文 (Order (polite))."
      },
      {
        "word": "注文",
        "reading": "ちゅうもん",
        "meaningEn": "Order (at restaurant)",
        "meaningMy": "မှာယူခြင်း",
        "sentenceJa": "電源が入らないので、このパソコンは故障しているのかもしれません。",
        "sentenceEn": "Example context featuring 注文 (Order (at restaurant))."
      },
      {
        "word": "文法",
        "reading": "ぶんぽう",
        "meaningEn": "Grammar",
        "meaningMy": "သဒ္ဒါ",
        "sentenceJa": "将来日本の大学に入学するために、毎日四時間日本語を勉強しています。",
        "sentenceEn": "Example context featuring 文法 (Grammar)."
      }
    ]
  },
  "支": {
    "char": "支",
    "level": "N3",
    "strokes": 4,
    "radical": "支",
    "radicalName": "しにょう",
    "radicalMeaning": "Branch",
    "components": [
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "又",
        "name": "また",
        "meaningEn": "Again / Right hand"
      }
    ],
    "onyomi": [
      "シ"
    ],
    "kunyomi": [
      "ささ・える",
      "つか・える",
      "か・う"
    ],
    "meaningEn": "Branch, Support, Sustain",
    "meaningMy": "ထောက်ပံ့ခြင်း / ဌာနခွဲ",
    "examples": [
      {
        "word": "支払う",
        "reading": "しはらう",
        "meaningEn": "to pay; to disburse",
        "meaningMy": "ငွေပေးချေသည်",
        "sentenceJa": "電気代と水道代は、毎月二十五日までにコンビニで支払わなければなりません。",
        "sentenceEn": "Example context featuring 支払う (to pay; to disburse)."
      },
      {
        "word": "支える",
        "reading": "ささえる",
        "meaningEn": "To support / prop up",
        "meaningMy": "ထောက်ပံ့သည် / မသည်",
        "sentenceJa": "先生、お忙しいところ恐縮ですが、この作文を添削していただけませんか。",
        "sentenceEn": "Example context featuring 支える (To support / prop up)."
      },
      {
        "word": "支持率",
        "reading": "しじりつ",
        "meaningEn": "Approval rating percentage",
        "meaningMy": "ထောက်ခံမှုနှုန်းထား",
        "sentenceJa": "現地に到着し次第、すぐに担当者へ電話でご報告いたします。",
        "sentenceEn": "Example context featuring 支持率 (Approval rating percentage)."
      }
    ]
  },
  "放": {
    "char": "放",
    "level": "N3",
    "strokes": 8,
    "radical": "攵",
    "radicalName": "のぶん",
    "radicalMeaning": "Strike / Action",
    "components": [
      {
        "char": "方",
        "name": "ほう",
        "meaningEn": "Direction"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "攵",
        "name": "のぶん",
        "meaningEn": "Strike / Action"
      }
    ],
    "onyomi": [
      "ホウ"
    ],
    "kunyomi": [
      "はな・す",
      "っぱな・し",
      "はな・つ",
      "はな・れる",
      "こ・く"
    ],
    "meaningEn": "Set Free, Release, Fire",
    "meaningMy": "လွှတ်ပေးခြင်း / ထုတ်လွှင့်ခြင်း",
    "examples": [
      {
        "word": "生放送",
        "reading": "なまほうそう",
        "meaningEn": "Live broadcast",
        "meaningMy": "တိုက်ရိုက်ထုတ်လွှင့်မှု",
        "sentenceJa": "現地に到着し次第、すぐに担当者へ電話でご報告いたします。",
        "sentenceEn": "Example context featuring 生放送 (Live broadcast)."
      },
      {
        "word": "食べ放題",
        "reading": "たべほうだい",
        "meaningEn": "All-you-can-eat buffet",
        "meaningMy": "စိတ်ကြိုက်အဝစားစနစ်",
        "sentenceJa": "天然資源の枯渇を防ぐため、再生可能エネルギーの技術開発が急速に進められている。",
        "sentenceEn": "Example context featuring 食べ放題 (All-you-can-eat buffet)."
      },
      {
        "word": "飲み放題",
        "reading": "のみほうだい",
        "meaningEn": "All-you-can-drink system",
        "meaningMy": "စိတ်ကြိုက်အဝသောက်စနစ်",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 飲み放題 (All-you-can-drink system)."
      }
    ]
  },
  "公": {
    "char": "公",
    "level": "N4",
    "strokes": 4,
    "radical": "八",
    "radicalName": "はち",
    "radicalMeaning": "Eight",
    "components": [
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      },
      {
        "char": "厶",
        "name": "む",
        "meaningEn": "Private"
      }
    ],
    "onyomi": [
      "コウ",
      "ク"
    ],
    "kunyomi": [
      "おおやけ"
    ],
    "meaningEn": "Public, Prince, Official",
    "meaningMy": "အများပြည်သူ / တရားဝင်",
    "examples": [
      {
        "word": "公園",
        "reading": "こうえん",
        "meaningEn": "Public park",
        "meaningMy": "ပန်းခြံ",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring 公園 (Public park)."
      },
      {
        "word": "公務員",
        "reading": "こうむいん",
        "meaningEn": "Civil servant / public official",
        "meaningMy": "နိုင်ငံ့ဝန်ထမ်း",
        "sentenceJa": "先生の許可をもらったので、教室でスマートフォンの辞書を使ってもいいです。",
        "sentenceEn": "Example context featuring 公務員 (Civil servant / public official)."
      },
      {
        "word": "公衆電話",
        "reading": "こうしゅうでんわ",
        "meaningEn": "Public payphone telephone",
        "meaningMy": "အများပြည်သူသုံးဖုန်း",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 公衆電話 (Public payphone telephone)."
      }
    ]
  },
  "再": {
    "char": "再",
    "level": "N2",
    "strokes": 6,
    "radical": "冂",
    "radicalName": "けいがまえ",
    "radicalMeaning": "Upside down box",
    "components": [
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "冉",
        "name": "あやうい",
        "meaningEn": "Red"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      }
    ],
    "onyomi": [
      "サイ",
      "サ"
    ],
    "kunyomi": [
      "ふたた・び"
    ],
    "meaningEn": "Again, Twice, Second Time",
    "meaningMy": "ထပ်မံ၍ / ဒုတိယအကြိမ်",
    "examples": [
      {
        "word": "再来年",
        "reading": "さらいねん",
        "meaningEn": "Year after next",
        "meaningMy": "နောင်နှစ်တစ်ဖက်",
        "sentenceJa": "N5の文法と漢字を全部復習しました。",
        "sentenceEn": "Example context featuring 再来年 (Year after next)."
      },
      {
        "word": "再診",
        "reading": "さいしん",
        "meaningEn": "Follow-up medical consultation",
        "meaningMy": "နောက်တစ်ကြိမ်ပြန်လည်ပြသခြင်း",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 再診 (Follow-up medical consultation)."
      },
      {
        "word": "再会",
        "reading": "さいかい",
        "meaningEn": "reunion; meeting again",
        "meaningMy": "ပြန်လည်တွေ့ဆုံခြင်း",
        "sentenceJa": "高校時代の恩師と再会して以来、定期的に手紙をやり取りする関係が続いている。",
        "sentenceEn": "Example context featuring 再会 (reunion; meeting again)."
      }
    ]
  },
  "改": {
    "char": "改",
    "level": "N2",
    "strokes": 7,
    "radical": "攵",
    "radicalName": "のぶん",
    "radicalMeaning": "Strike / Action",
    "components": [
      {
        "char": "己",
        "name": "おのれ",
        "meaningEn": "Self"
      },
      {
        "char": "攵",
        "name": "のぶん",
        "meaningEn": "Strike / Action"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      }
    ],
    "onyomi": [
      "カイ"
    ],
    "kunyomi": [
      "あらた・める",
      "あらた・まる"
    ],
    "meaningEn": "Reformation, Change, Modify",
    "meaningMy": "ပြုပြင်ပြောင်းလဲခြင်း / စစ်ဆေးခြင်း",
    "examples": [
      {
        "word": "改札口",
        "reading": "かいさつぐち",
        "meaningEn": "Ticket barrier / gate",
        "meaningMy": "လက်မှတ်စစ်ဆေးသည့်ဂိတ်",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 改札口 (Ticket barrier / gate)."
      },
      {
        "word": "改善する",
        "reading": "かいぜんする",
        "meaningEn": "to improve; to reform; to make better",
        "meaningMy": "ပိုမိုကောင်းမွန်အောင် ပြုပြင်သည်",
        "sentenceJa": "生活習慣を改善したおかげで、体調を崩しにくくなりました。",
        "sentenceEn": "Example context featuring 改善する (to improve; to reform; to make better)."
      },
      {
        "word": "改善",
        "reading": "かいぜん",
        "meaningEn": "improvement; betterment; Kaizen",
        "meaningMy": "တိုးတက်ကောင်းမွန်အောင် ပြုပြင်ခြင်း",
        "sentenceJa": "利用者の率直な意見を聞きつつ、サービスの改善を地道に積み重ねている。",
        "sentenceEn": "Example context featuring 改善 (improvement; betterment; Kaizen)."
      }
    ]
  },
  "説": {
    "char": "説",
    "level": "N3",
    "strokes": 14,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "兌",
        "name": "よろこぶ",
        "meaningEn": "Exchange"
      }
    ],
    "onyomi": [
      "セツ",
      "ゼイ"
    ],
    "kunyomi": [
      "と・く"
    ],
    "meaningEn": "Opinion, Theory, Explanation",
    "meaningMy": "ရှင်းပြခြင်း / သီအိုရီ",
    "examples": [
      {
        "word": "ご説明する",
        "reading": "ごせつめいする",
        "meaningEn": "to explain (humble/polite)",
        "meaningMy": "ရှင်းပြသည် (နှိမ့်ချစကား)",
        "sentenceJa": "新しい契約内容について、私から詳しくご説明いたします。",
        "sentenceEn": "Example context featuring ご説明する (to explain (humble/polite))."
      },
      {
        "word": "説明書",
        "reading": "せつめいしょ",
        "meaningEn": "instruction manual; user guide",
        "meaningMy": "လမ်းညွှန်ရှင်းလင်းချက်စာအုပ်",
        "sentenceJa": "イラストが多く使われている説明書は、とても読みやすくて助かります。",
        "sentenceEn": "Example context featuring 説明書 (instruction manual; user guide)."
      },
      {
        "word": "仮説",
        "reading": "かせつ",
        "meaningEn": "Hypothesis",
        "meaningMy": "ယူဆချက် / ယာယီအဆို",
        "sentenceJa": "今回のアンケートは、日本語を学ぶ留学生を対象として実施されました。",
        "sentenceEn": "Example context featuring 仮説 (Hypothesis)."
      }
    ]
  },
  "失": {
    "char": "失",
    "level": "N3",
    "strokes": 5,
    "radical": "大",
    "radicalName": "だい",
    "radicalMeaning": "Big",
    "components": [
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "夫",
        "name": "おっと",
        "meaningEn": "Husband"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "シツ"
    ],
    "kunyomi": [
      "うしな・う",
      "う・せる"
    ],
    "meaningEn": "Lose, Error, Fault",
    "meaningMy": "ဆုံးရှုံးခြင်း / အမှား",
    "examples": [
      {
        "word": "失敗する",
        "reading": "しっぱいする",
        "meaningEn": "To fail / make a mistake",
        "meaningMy": "ကျရှုံးမှားယွင်းသည်",
        "sentenceJa": "私の休日の趣味は、公園の美しい風景をスケッチブックに描くことです。",
        "sentenceEn": "Example context featuring 失敗する (To fail / make a mistake)."
      },
      {
        "word": "失望",
        "reading": "しつぼう",
        "meaningEn": "Disappointment / despair",
        "meaningMy": "စိတ်ပျက်လက်လျှော့ခြင်း",
        "sentenceJa": "日常会話が理解できる程度の日本語能力を身につけたいです。",
        "sentenceEn": "Example context featuring 失望 (Disappointment / despair)."
      },
      {
        "word": "損失",
        "reading": "そんしつ",
        "meaningEn": "Loss / financial deficit",
        "meaningMy": "ဆုံးရှုံးနစ်နာမှု",
        "sentenceJa": "新しい都市再開発の計画をめぐって、住民と行政の間で激しい議論が続いている。",
        "sentenceEn": "Example context featuring 損失 (Loss / financial deficit)."
      }
    ]
  },
  "和": {
    "char": "和",
    "level": "N3",
    "strokes": 8,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "禾",
        "name": "のぎへん",
        "meaningEn": "Grain"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "ワ",
      "オ",
      "カ"
    ],
    "kunyomi": [
      "やわ・らぐ",
      "やわ・らげる",
      "なご・む",
      "なご・やか",
      "あ・える"
    ],
    "meaningEn": "Harmony, Japanese Style, Peace",
    "meaningMy": "ငြိမ်းချမ်းမှု / ဂျပန်စတိုင်",
    "examples": [
      {
        "word": "調和",
        "reading": "ちょうわ",
        "meaningEn": "Harmony / accord",
        "meaningMy": "သဟဇာတဖြစ်မှု",
        "sentenceJa": "毎日ジョギングを続けることで、確かな健康効果が期待できます。",
        "sentenceEn": "Example context featuring 調和 (Harmony / accord)."
      },
      {
        "word": "違和感",
        "reading": "いわかん",
        "meaningEn": "Sense of incongruity",
        "meaningMy": "ကွဲလွဲနေသလိုခံစားရမှု",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 違和感 (Sense of incongruity)."
      },
      {
        "word": "平和",
        "reading": "へいわ",
        "meaningEn": "Peace / harmony",
        "meaningMy": "ငြိမ်းချမ်းရေး",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 平和 (Peace / harmony)."
      }
    ]
  },
  "付": {
    "char": "付",
    "level": "N3",
    "strokes": 5,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "寸",
        "name": "すん",
        "meaningEn": "Inch / Measurement"
      }
    ],
    "onyomi": [
      "フ"
    ],
    "kunyomi": [
      "つ・ける",
      "づ・ける",
      "つ・け",
      "づ・け",
      "づけ"
    ],
    "meaningEn": "Adhere, Attach, Refer To",
    "meaningMy": "ကပ်တွယ်ခြင်း / ပူးတွဲခြင်း",
    "examples": [
      {
        "word": "受付",
        "reading": "うけつけ",
        "meaningEn": "Reception desk",
        "meaningMy": "ဧည့်ကြိုကောင်တာ",
        "sentenceJa": "受付はあそこです。",
        "sentenceEn": "Example context featuring 受付 (Reception desk)."
      },
      {
        "word": "片付ける",
        "reading": "かたづける",
        "meaningEn": "to tidy up; to clean up",
        "meaningMy": "သိမ်းဆည်းသန့်ရှင်းသည်",
        "sentenceJa": "母親は遊び終わった子供に散らかったおもちゃを片付けさせました。",
        "sentenceEn": "Example context featuring 片付ける (to tidy up; to clean up)."
      },
      {
        "word": "付き合う",
        "reading": "つきあう",
        "meaningEn": "to keep company with; to go along with",
        "meaningMy": "အဖော်လိုက်ပေးသည်/တွဲခေါ်သည်",
        "sentenceJa": "買い物好きな姉に一日中付き合わされて、足が棒のようになりました。",
        "sentenceEn": "Example context featuring 付き合う (to keep company with; to go along with)."
      }
    ]
  },
  "少": {
    "char": "少",
    "level": "N4",
    "strokes": 4,
    "radical": "小",
    "radicalName": "しょう",
    "radicalMeaning": "Small",
    "components": [
      {
        "char": "小",
        "name": "しょう",
        "meaningEn": "Small"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "すく・ない",
      "すこ・し"
    ],
    "meaningEn": "Few, Little",
    "meaningMy": "နည်းပါးသော / အနည်းငယ်",
    "examples": [
      {
        "word": "少ない",
        "reading": "すくない",
        "meaningEn": "Few / scarce",
        "meaningMy": "နည်းပါးသော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 少ない (Few / scarce)."
      },
      {
        "word": "少し",
        "reading": "すこし",
        "meaningEn": "A little bit",
        "meaningMy": "အနည်းငယ်",
        "sentenceJa": "午後は市役所へ行く用事があります。",
        "sentenceEn": "Example context featuring 少し (A little bit)."
      },
      {
        "word": "少なめ",
        "reading": "すくなめ",
        "meaningEn": "Small portion",
        "meaningMy": "အနည်းငယ်သာ",
        "sentenceJa": "電源が入らないので、このパソコンは故障しているのかもしれません。",
        "sentenceEn": "Example context featuring 少なめ (Small portion)."
      }
    ]
  },
  "締": {
    "char": "締",
    "level": "N2",
    "strokes": 15,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "帝",
        "name": "みかど",
        "meaningEn": "Sovereign"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "テイ"
    ],
    "kunyomi": [
      "し・まる",
      "し・まり",
      "し・める",
      "し・め",
      "じ・め"
    ],
    "meaningEn": "Tighten, Tie, Shut",
    "meaningMy": "တင်းကျပ်ခြင်း / ပိတ်သိမ်းခြင်း",
    "examples": [
      {
        "word": "締切",
        "reading": "しめきり",
        "meaningEn": "Deadline / closing date",
        "meaningMy": "နောက်ဆုံးရက်",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring 締切 (Deadline / closing date)."
      },
      {
        "word": "締め切り",
        "reading": "しめきり",
        "meaningEn": "deadline; due date",
        "meaningMy": "နောက်ဆုံးသတ်မှတ်ရက်",
        "sentenceJa": "締め切りを一日でも過ぎた課題は、一切受け取ってもらえません。",
        "sentenceEn": "Example context featuring 締め切り (deadline; due date)."
      },
      {
        "word": "締める",
        "reading": "しめる",
        "meaningEn": "To tie a necktie",
        "meaningMy": "စည်းနှောင်သည် (လည်စည်း)",
        "sentenceJa": "先生の許可をもらったので、教室でスマートフォンの辞書を使ってもいいです。",
        "sentenceEn": "Example context featuring 締める (To tie a necktie)."
      }
    ]
  },
  "別": {
    "char": "別",
    "level": "N4",
    "strokes": 7,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "勹",
        "name": "つつむ",
        "meaningEn": "Wrapping Enclosure"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ベツ"
    ],
    "kunyomi": [
      "わか・れる",
      "わ・ける"
    ],
    "meaningEn": "Separate, Branch Off, Diverge",
    "meaningMy": "ခွဲခြားခြင်း / သီးခြား",
    "examples": [
      {
        "word": "ゴミ分別",
        "reading": "ゴミぶんべつ",
        "meaningEn": "Garbage sorting",
        "meaningMy": "အမှိုက်ခွဲခြားခြင်း",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring ゴミ分別 (Garbage sorting)."
      },
      {
        "word": "差別",
        "reading": "さべつ",
        "meaningEn": "Discrimination",
        "meaningMy": "ခွဲခြားဆက်ဆံမှု",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 差別 (Discrimination)."
      },
      {
        "word": "餞別",
        "reading": "せんべつ",
        "meaningEn": "Farewell parting gift",
        "meaningMy": "နှုတ်ဆက်လက်ဆောင်ကြေး",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring 餞別 (Farewell parting gift)."
      }
    ]
  },
  "打": {
    "char": "打",
    "level": "N3",
    "strokes": 5,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "丁",
        "name": "ひのと",
        "meaningEn": "Street"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "ダ",
      "ダアス"
    ],
    "kunyomi": [
      "う・つ",
      "う・ち",
      "ぶ・つ"
    ],
    "meaningEn": "Strike, Hit, Knock",
    "meaningMy": "ရိုက်နှက်ခြင်း / တိုက်ခိုက်ခြင်း",
    "examples": [
      {
        "word": "打ち破る",
        "reading": "うちやぶる",
        "meaningEn": "To defeat / shatter",
        "meaningMy": "ချေမှုန်းအောင်နိုင်သည်",
        "sentenceJa": "煙が充満する建物から、何とかして脱出しようとする人々が非常口へ殺到した。",
        "sentenceEn": "Example context featuring 打ち破る (To defeat / shatter)."
      },
      {
        "word": "打ち勝つ",
        "reading": "うちかつ",
        "meaningEn": "To conquer / overcome",
        "meaningMy": "အောင်ပွဲဆင်နွှဲသည်",
        "sentenceJa": "煙が充満する建物から、何とかして脱出しようとする人々が非常口へ殺到した。",
        "sentenceEn": "Example context featuring 打ち勝つ (To conquer / overcome)."
      },
      {
        "word": "打ち明ける",
        "reading": "うちあける",
        "meaningEn": "To confide / reveal heart",
        "meaningMy": "ရင်ဖွင့်ပြောပြသည်",
        "sentenceJa": "暗闇の中に潜む未知の危険に対して、誰もが強い恐怖を感じる。",
        "sentenceEn": "Example context featuring 打ち明ける (To confide / reveal heart)."
      }
    ]
  },
  "裁": {
    "char": "裁",
    "level": "N2",
    "strokes": 12,
    "radical": "衣",
    "radicalName": "ころも",
    "radicalMeaning": "Clothes",
    "components": [
      {
        "char": "𢦏",
        "name": "𢦏",
        "meaningEn": "To Cut"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "サイ"
    ],
    "kunyomi": [
      "た・つ",
      "さば・く"
    ],
    "meaningEn": "Tailor, Judge, Decision",
    "meaningMy": "ဆုံးဖြတ်စီရင်ခြင်း / ချုပ်လုပ်ခြင်း",
    "examples": [
      {
        "word": "裁判所",
        "reading": "さいばんしょ",
        "meaningEn": "Law court",
        "meaningMy": "တရားရုံး",
        "sentenceJa": "現代社会において、地球環境の保護と経済活動の両立は最重要の課題である。",
        "sentenceEn": "Example context featuring 裁判所 (Law court)."
      },
      {
        "word": "裁縫",
        "reading": "さいほう",
        "meaningEn": "Sewing / needlework",
        "meaningMy": "အဝတ်ချုပ်လုပ်ငန်း",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 裁縫 (Sewing / needlework)."
      },
      {
        "word": "裁量",
        "reading": "さいりょう",
        "meaningEn": "Discretion / independent judgment",
        "meaningMy": "မိမိဆင်ခြင်တုံတရားဖြင့်ဆုံးဖြတ်ပိုင်ခွင့်",
        "sentenceJa": "玄関のドアを開けたとたんに、冷たい冬の風が吹き込んできて一瞬で体が震えた。",
        "sentenceEn": "Example context featuring 裁量 (Discretion / independent judgment)."
      }
    ]
  },
  "教": {
    "char": "教",
    "level": "N4",
    "strokes": 11,
    "radical": "攵",
    "radicalName": "のぶん",
    "radicalMeaning": "Strike / Action",
    "components": [
      {
        "char": "孝",
        "name": "こう",
        "meaningEn": "Filial Piety"
      },
      {
        "char": "耂",
        "name": "おいかんむり",
        "meaningEn": "Old top"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      }
    ],
    "onyomi": [
      "キョウ"
    ],
    "kunyomi": [
      "おし・える",
      "おそ・わる"
    ],
    "meaningEn": "Teach, Faith, Doctrine",
    "meaningMy": "သင်ကြားပေးခြင်း / ဘာသာရေး",
    "examples": [
      {
        "word": "教室",
        "reading": "きょうしつ",
        "meaningEn": "Classroom",
        "meaningMy": "စာသင်ခန်း",
        "sentenceJa": "これは教室です。",
        "sentenceEn": "Example context featuring 教室 (Classroom)."
      },
      {
        "word": "教えます",
        "reading": "おしえます",
        "meaningEn": "To teach / inform",
        "meaningMy": "သင်ပြသည် / ပြောပြသည်",
        "sentenceJa": "木村さんに英語を教えます。",
        "sentenceEn": "Example context featuring 教えます (To teach / inform)."
      },
      {
        "word": "教会",
        "reading": "きょうかい",
        "meaningEn": "Christian church",
        "meaningMy": "ခရစ်ယာန်ဘုရားကျောင်း",
        "sentenceJa": "日本で富士山に登ったことがあります。",
        "sentenceEn": "Example context featuring 教会 (Christian church)."
      }
    ]
  },
  "残": {
    "char": "残",
    "level": "N3",
    "strokes": 10,
    "radical": "歹",
    "radicalName": "がつへん",
    "radicalMeaning": "Death / Decay",
    "components": [
      {
        "char": "歹",
        "name": "がつへん",
        "meaningEn": "Death / Decay"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "夕",
        "name": "ゆう",
        "meaningEn": "Evening"
      }
    ],
    "onyomi": [
      "ザン",
      "サン"
    ],
    "kunyomi": [
      "のこ・る",
      "のこ・す",
      "そこな・う",
      "のこ・り"
    ],
    "meaningEn": "Remainder, Leftover, Balance",
    "meaningMy": "ကျန်ရှိခြင်း / အကြွင်းအကျန်",
    "examples": [
      {
        "word": "残業します",
        "reading": "ざんぎょうします",
        "meaningEn": "To work overtime",
        "meaningMy": "အချိန်ပိုလုပ်သည်",
        "sentenceJa": "明日は休みですから、今日は残業しなくてもいいです。",
        "sentenceEn": "Example context featuring 残業します (To work overtime)."
      },
      {
        "word": "残念",
        "reading": "ざんねん",
        "meaningEn": "Regrettable / Unfortunate / Pity",
        "meaningMy": "နှမြောစရာ / စိတ်မကောင်းစရာ",
        "sentenceJa": "一緒に行けなくて、本当に残念です。",
        "sentenceEn": "Example context featuring 残念 (Regrettable / Unfortunate / Pity)."
      },
      {
        "word": "残す",
        "reading": "のこす",
        "meaningEn": "To leave behind (transitive)",
        "meaningMy": "ချန်ထားသည်",
        "sentenceJa": "安全のために、工場の規則をしっかり守ってください。",
        "sentenceEn": "Example context featuring 残す (To leave behind (transitive))."
      }
    ]
  },
  "線": {
    "char": "線",
    "level": "N2",
    "strokes": 15,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "泉",
        "name": "いずみ",
        "meaningEn": "Spring"
      },
      {
        "char": "白",
        "name": "しろ",
        "meaningEn": "White"
      }
    ],
    "onyomi": [
      "セン"
    ],
    "kunyomi": [
      "すじ"
    ],
    "meaningEn": "Line, Track",
    "meaningMy": "မျဉ်းကြောင်း / ရထားလမ်း",
    "examples": [
      {
        "word": "新幹線",
        "reading": "しんかんせん",
        "meaningEn": "Bullet train",
        "meaningMy": "ကျည်ဆံရထား",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 新幹線 (Bullet train)."
      },
      {
        "word": "回線",
        "reading": "かいせん",
        "meaningEn": "Network telephone line",
        "meaningMy": "ဆက်သွယ်ရေးလိုင်း",
        "sentenceJa": "留学生を対象とした、日本文化を分かりやすく紹介する初心者向けガイドブックを作成した。",
        "sentenceEn": "Example context featuring 回線 (Network telephone line)."
      },
      {
        "word": "紫外線",
        "reading": "しがいせん",
        "meaningEn": "Ultraviolet UV rays",
        "meaningMy": "ခရမ်းလွန်ရောင်ခြည်",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring 紫外線 (Ultraviolet UV rays)."
      }
    ]
  },
  "越": {
    "char": "越",
    "level": "N3",
    "strokes": 12,
    "radical": "走",
    "radicalName": "はしる",
    "radicalMeaning": "Run",
    "components": [
      {
        "char": "走",
        "name": "はしる",
        "meaningEn": "Run"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "龰",
        "name": "はしる",
        "meaningEn": "Run"
      }
    ],
    "onyomi": [
      "エツ",
      "オツ"
    ],
    "kunyomi": [
      "こ・す",
      "ご・し",
      "こ・える",
      "ご・え"
    ],
    "meaningEn": "Surpass, Cross Over, Move To",
    "meaningMy": "ကျော်လွန်ခြင်း / ဖြတ်ကျော်ခြင်း",
    "examples": [
      {
        "word": "乗り越える",
        "reading": "のりこえる",
        "meaningEn": "To climb over / overcome",
        "meaningMy": "ကျော်လွှားလွန်မြောက်သည်",
        "sentenceJa": "風が強くて窓が開いたので、立ち上がって窓を閉めました。",
        "sentenceEn": "Example context featuring 乗り越える (To climb over / overcome)."
      },
      {
        "word": "引っ越し",
        "reading": "ひっこし",
        "meaningEn": "moving residence",
        "meaningMy": "အိမ်ပြောင်းရွှေ့ခြင်း",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 引っ越し (moving residence)."
      },
      {
        "word": "引越し",
        "reading": "ひっこし",
        "meaningEn": "Moving house",
        "meaningMy": "အိမ်ပြောင်းရွှေ့ခြင်း",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring 引越し (Moving house)."
      }
    ]
  },
  "数": {
    "char": "数",
    "level": "N3",
    "strokes": 13,
    "radical": "攵",
    "radicalName": "のぶん",
    "radicalMeaning": "Strike / Action",
    "components": [
      {
        "char": "娄",
        "name": "つなぐ",
        "meaningEn": "Surname"
      },
      {
        "char": "米",
        "name": "こめ",
        "meaningEn": "Rice"
      },
      {
        "char": "女",
        "name": "おんな",
        "meaningEn": "Woman"
      }
    ],
    "onyomi": [
      "スウ",
      "ス",
      "サク",
      "ソク"
    ],
    "kunyomi": [
      "かず",
      "かぞ・える",
      "しばしば",
      "せ・める",
      "わずらわ・しい"
    ],
    "meaningEn": "Number, Strength, Fate",
    "meaningMy": "အရေအတွက် / ကိန်းဂဏန်း",
    "examples": [
      {
        "word": "回数券",
        "reading": "かいすうけん",
        "meaningEn": "Coupon ticket booklet",
        "meaningMy": "အကြိမ်ရေလက်မှတ်တွဲ",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 回数券 (Coupon ticket booklet)."
      },
      {
        "word": "手数料",
        "reading": "てすうりょう",
        "meaningEn": "Service fee / commission",
        "meaningMy": "ဝန်ဆောင်ခ",
        "sentenceJa": "東京の観光案内なら、東京に十年住んでいる私に任せてください。",
        "sentenceEn": "Example context featuring 手数料 (Service fee / commission)."
      },
      {
        "word": "変数",
        "reading": "へんすう",
        "meaningEn": "Variable parameter",
        "meaningMy": "ပြောင်းလဲနိုင်သောကိန်း",
        "sentenceJa": "綿密な調査と分析を重ねた結果、全員が納得できる最終的な結論に至った。",
        "sentenceEn": "Example context featuring 変数 (Variable parameter)."
      }
    ]
  },
  "免": {
    "char": "免",
    "level": "N2",
    "strokes": 8,
    "radical": "儿",
    "radicalName": "ひとあし",
    "radicalMeaning": "Human legs",
    "components": [
      {
        "char": "𠂊",
        "name": "ひとあし",
        "meaningEn": "Human legs"
      },
      {
        "char": "儿",
        "name": "ひとあし",
        "meaningEn": "Human legs"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "メン"
    ],
    "kunyomi": [
      "まぬか・れる",
      "まぬが・れる"
    ],
    "meaningEn": "Excuse, Dismissal",
    "meaningMy": "ကင်းလွတ်ခွင့် / လိုင်စင်",
    "examples": [
      {
        "word": "免許",
        "reading": "めんきょ",
        "meaningEn": "License",
        "meaningMy": "လိုင်စင်",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring 免許 (License)."
      },
      {
        "word": "免許証",
        "reading": "めんきょしょう",
        "meaningEn": "license; license certificate",
        "meaningMy": "လိုင်စင်လက်မှတ်",
        "sentenceJa": "身分証明書として運転免許証を提示すれば、住民票を提出しなくても済みます。",
        "sentenceEn": "Example context featuring 免許証 (license; license certificate)."
      },
      {
        "word": "免疫",
        "reading": "めんえき",
        "meaningEn": "Immunity / resistance",
        "meaningMy": "ရောဂါပြီးစနစ်",
        "sentenceJa": "社会の公正さを維持するために、福祉制度の改革を進めるべきだ。",
        "sentenceEn": "Example context featuring 免疫 (Immunity / resistance)."
      }
    ]
  },
  "追": {
    "char": "追",
    "level": "N3",
    "strokes": 9,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "𠂤",
        "name": "たい",
        "meaningEn": "To Store Up"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "⻌",
        "name": "しんにょう",
        "meaningEn": "Road / Walk"
      }
    ],
    "onyomi": [
      "ツイ"
    ],
    "kunyomi": [
      "お・う"
    ],
    "meaningEn": "Chase, Drive Away, Follow",
    "meaningMy": "လိုက်ဖမ်းခြင်း / နောက်မှလိုက်ခြင်း",
    "examples": [
      {
        "word": "追い抜く",
        "reading": "おいぬく",
        "meaningEn": "To overtake / surpass",
        "meaningMy": "ကျော်တက်သည်",
        "sentenceJa": "先生、お忙しいところ恐縮ですが、この作文を添削していただけませんか。",
        "sentenceEn": "Example context featuring 追い抜く (To overtake / surpass)."
      },
      {
        "word": "追い詰める",
        "reading": "おいつめる",
        "meaningEn": "To corner / drive to wall",
        "meaningMy": "ထောင့်စွန်းသို့ပိတ်ဆို့ဖိအားပေးသည်",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 追い詰める (To corner / drive to wall)."
      },
      {
        "word": "追及",
        "reading": "ついきゅう",
        "meaningEn": "pursuit; investigation; pressing hard",
        "meaningMy": "အပူတပြင်းလိုက်လံစုံစမ်းခြင်း/ဖော်ထုတ်ခြင်း",
        "sentenceJa": "事故の原因を徹底的に追及し、二度と同じ過ちを繰り返さない体制を整えた。",
        "sentenceEn": "Example context featuring 追及 (pursuit; investigation; pressing hard)."
      }
    ]
  },
  "執": {
    "char": "執",
    "level": "N2",
    "strokes": 11,
    "radical": "土",
    "radicalName": "つち",
    "radicalMeaning": "Earth",
    "components": [
      {
        "char": "幸",
        "name": "さいわい",
        "meaningEn": "Happiness"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "𢆉",
        "name": "つち",
        "meaningEn": "Earth"
      }
    ],
    "onyomi": [
      "シツ",
      "シュウ"
    ],
    "kunyomi": [
      "と・る"
    ],
    "meaningEn": "Tenacious, Take Hold, Grasp",
    "meaningMy": "စွဲလမ်းခြင်း / လက်ကိုင်ပြုခြင်း",
    "examples": [
      {
        "word": "執着",
        "reading": "しゅうちゃく",
        "meaningEn": "Attachment / obsession",
        "meaningMy": "တွယ်တာစွဲလမ်းခြင်း",
        "sentenceJa": "夏の暑い日には、冷たいスイカを食べるに限ります。",
        "sentenceEn": "Example context featuring 執着 (Attachment / obsession)."
      },
      {
        "word": "執行猶予",
        "reading": "しっこうゆうよ",
        "meaningEn": "Stay of execution / suspended sentence",
        "meaningMy": "ထောင်ဒဏ်ဆိုင်းငံ့ခွင့်",
        "sentenceJa": "現代社会において、地球環境の保護と経済活動の両立は最重要の課題である。",
        "sentenceEn": "Example context featuring 執行猶予 (Stay of execution / suspended sentence)."
      },
      {
        "word": "固執",
        "reading": "こしつ",
        "meaningEn": "Stubborn adherence / persistence",
        "meaningMy": "ခေါင်းမာစွာဆုပ်ကိုင်ထားခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 固執 (Stubborn adherence / persistence)."
      }
    ]
  },
  "為": {
    "char": "為",
    "level": "N2",
    "strokes": 9,
    "radical": "灬",
    "radicalName": "れっか",
    "radicalMeaning": "Fire bottom",
    "components": [
      {
        "char": "丶",
        "name": "てん",
        "meaningEn": "Dot"
      },
      {
        "char": "勹",
        "name": "つつむ",
        "meaningEn": "Wrapping Enclosure"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "イ"
    ],
    "kunyomi": [
      "ため",
      "な・る",
      "な・す",
      "す・る",
      "たり"
    ],
    "meaningEn": "Do, Change, Make",
    "meaningMy": "ပြုလုပ်ခြင်း / အကျိုးငှာ",
    "examples": [
      {
        "word": "為替",
        "reading": "かわせ",
        "meaningEn": "Foreign currency exchange",
        "meaningMy": "နိုင်ငံခြားငွေလဲလှယ်နှုန်း",
        "sentenceJa": "国際フォーラムの開催に際して、世界各国から著名な専門家が集まった。",
        "sentenceEn": "Example context featuring 為替 (Foreign currency exchange)."
      },
      {
        "word": "為替両替",
        "reading": "かわせりょうがえ",
        "meaningEn": "Foreign currency exchange",
        "meaningMy": "နိုင်ငံခြားငွေလဲလှယ်ခြင်း",
        "sentenceJa": "N3の全課を総合的に復習することで、確固たる基礎力が完成します。",
        "sentenceEn": "Example context featuring 為替両替 (Foreign currency exchange)."
      },
      {
        "word": "為替レート",
        "reading": "かわせレート",
        "meaningEn": "Foreign currency exchange rate",
        "meaningMy": "ငွေလဲလှယ်နှုန်းထား",
        "sentenceJa": "仮にその仮定が正しいとしたら、我々の事業計画を根本から見直さなければならない。",
        "sentenceEn": "Example context featuring 為替レート (Foreign currency exchange rate)."
      }
    ]
  },
  "流": {
    "char": "流",
    "level": "N3",
    "strokes": 10,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "㐬",
        "name": "㐬",
        "meaningEn": "A Cup With Pendants"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "リュウ",
      "ル"
    ],
    "kunyomi": [
      "なが・れる",
      "なが・れ",
      "なが・す"
    ],
    "meaningEn": "Current, A Sink, Flow",
    "meaningMy": "စီးဆင်းခြင်း / ရေစီးကြောင်း",
    "examples": [
      {
        "word": "流通",
        "reading": "りゅうつう",
        "meaningEn": "Distribution / circulation of goods",
        "meaningMy": "ကုန်စည်ဖြန့်ဖြူးမှု",
        "sentenceJa": "深夜勤務の工場では、安全確保のため8時間ごとに作業員が交替する。",
        "sentenceEn": "Example context featuring 流通 (Distribution / circulation of goods)."
      },
      {
        "word": "物流",
        "reading": "ぶつりゅう",
        "meaningEn": "Logistics / cargo freight",
        "meaningMy": "သယ်ယူပို့ဆောင်ရေးထောက်ပံ့မှု",
        "sentenceJa": "深夜勤務の工場では、安全確保のため8時間ごとに作業員が交替する。",
        "sentenceEn": "Example context featuring 物流 (Logistics / cargo freight)."
      },
      {
        "word": "交流",
        "reading": "こうりゅう",
        "meaningEn": "cultural exchange; interaction; networking",
        "meaningMy": "အပြန်အလှန်ကူးလူးဆက်ဆံမှု/မိတ်ဖွဲ့ဖလှယ်ခြင်း",
        "sentenceJa": "スポーツや音楽の交流を通して、国境を越えた友情と相互理解を深めることができる。",
        "sentenceEn": "Example context featuring 交流 (cultural exchange; interaction; networking)."
      }
    ]
  },
  "室": {
    "char": "室",
    "level": "N4",
    "strokes": 9,
    "radical": "宀",
    "radicalName": "うかんむり",
    "radicalMeaning": "Roof",
    "components": [
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "至",
        "name": "いたる",
        "meaningEn": "Climax"
      }
    ],
    "onyomi": [
      "シツ"
    ],
    "kunyomi": [
      "むろ"
    ],
    "meaningEn": "Room, Apartment, Chamber",
    "meaningMy": "အခန်း / အိမ်ခန်း",
    "examples": [
      {
        "word": "教室",
        "reading": "きょうしつ",
        "meaningEn": "Classroom",
        "meaningMy": "စာသင်ခန်း",
        "sentenceJa": "これは教室です。",
        "sentenceEn": "Example context featuring 教室 (Classroom)."
      },
      {
        "word": "会議室",
        "reading": "かいぎしつ",
        "meaningEn": "Conference / meeting room",
        "meaningMy": "အစည်းအဝေးခန်း",
        "sentenceJa": "私は紅葉の季節に、京都の有名な寺院を二度訪れたことがあります。",
        "sentenceEn": "Example context featuring 会議室 (Conference / meeting room)."
      },
      {
        "word": "職員室",
        "reading": "しょくいんしつ",
        "meaningEn": "Staff room / teachers room",
        "meaningMy": "ဆရာဆရာမများနားနေခန်း",
        "sentenceJa": "電車のドアが閉まって、ちょうど出発するところです。",
        "sentenceEn": "Example context featuring 職員室 (Staff room / teachers room)."
      }
    ]
  },
  "散": {
    "char": "散",
    "level": "N3",
    "strokes": 12,
    "radical": "攵",
    "radicalName": "のぶん",
    "radicalMeaning": "Strike / Action",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "攵",
        "name": "のぶん",
        "meaningEn": "Strike / Action"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      }
    ],
    "onyomi": [
      "サン"
    ],
    "kunyomi": [
      "ち・る",
      "ち・らす",
      "ち・らかす",
      "ち・らかる",
      "ち・らばる"
    ],
    "meaningEn": "Scatter, Disperse, Spend",
    "meaningMy": "ပြန့်ကျဲခြင်း / လမ်းလျှောက်ခြင်း",
    "examples": [
      {
        "word": "散歩します",
        "reading": "さんぽします",
        "meaningEn": "To take a walk",
        "meaningMy": "လမ်းလျှောက်သည်",
        "sentenceJa": "週末は公園へ散歩に行きませんか。",
        "sentenceEn": "Example context featuring 散歩します (To take a walk)."
      },
      {
        "word": "散歩",
        "reading": "さんぽ",
        "meaningEn": "Stroll / Walk",
        "meaningMy": "လမ်းလျှောက်ခြင်း",
        "sentenceJa": "涼しい日には、公園を散歩したり、本を読んだりします。",
        "sentenceEn": "Example context featuring 散歩 (Stroll / Walk)."
      },
      {
        "word": "散らかす",
        "reading": "ちらかす",
        "meaningEn": "To scatter / make messy (transitive)",
        "meaningMy": "ရှုပ်ပွစေသည်",
        "sentenceJa": "温泉でゆっくり休みたいなら、群馬県の草津温泉が一番のおすすめです。",
        "sentenceEn": "Example context featuring 散らかす (To scatter / make messy (transitive))."
      }
    ]
  },
  "歯": {
    "char": "歯",
    "level": "N3",
    "strokes": 12,
    "radical": "歯",
    "radicalName": "は",
    "radicalMeaning": "Tooth",
    "components": [
      {
        "char": "止",
        "name": "とめる",
        "meaningEn": "Stop"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      },
      {
        "char": "米",
        "name": "こめ",
        "meaningEn": "Rice"
      }
    ],
    "onyomi": [
      "シ"
    ],
    "kunyomi": [
      "よわい",
      "は",
      "よわ・い",
      "よわい・する"
    ],
    "meaningEn": "Tooth, Cog",
    "meaningMy": "သွား / စက်သွား",
    "examples": [
      {
        "word": "歯",
        "reading": "は",
        "meaningEn": "Tooth / teeth",
        "meaningMy": "သွား",
        "sentenceJa": "私は新しいパソコンがほしいです。",
        "sentenceEn": "Example context featuring 歯 (Tooth / teeth)."
      },
      {
        "word": "歯ブラシ",
        "reading": "はブラシ",
        "meaningEn": "Toothbrush",
        "meaningMy": "သွားတိုက်တံ",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 歯ブラシ (Toothbrush)."
      },
      {
        "word": "歯科",
        "reading": "しか",
        "meaningEn": "Dentistry",
        "meaningMy": "သွားရောဂါကုသဌာန",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 歯科 (Dentistry)."
      }
    ]
  },
  "究": {
    "char": "究",
    "level": "N4",
    "strokes": 7,
    "radical": "穴",
    "radicalName": "あな",
    "radicalMeaning": "Cave / Hole",
    "components": [
      {
        "char": "穴",
        "name": "あな",
        "meaningEn": "Cave / Hole"
      },
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      }
    ],
    "onyomi": [
      "キュウ",
      "ク"
    ],
    "kunyomi": [
      "きわ・める"
    ],
    "meaningEn": "Research, Study",
    "meaningMy": "သုတေသနပြုခြင်း / စူးစမ်းခြင်း",
    "examples": [
      {
        "word": "研究します",
        "reading": "けんきゅうします",
        "meaningEn": "To research",
        "meaningMy": "သုတေသနပြုသည်",
        "sentenceJa": "研究所で日本の経済を研究しています。",
        "sentenceEn": "Example context featuring 研究します (To research)."
      },
      {
        "word": "研究",
        "reading": "けんきゅう",
        "meaningEn": "research; study",
        "meaningMy": "သုတေသန",
        "sentenceJa": "大学院では環境問題の専門分野について深く研究する予定です。",
        "sentenceEn": "Example context featuring 研究 (research; study)."
      },
      {
        "word": "共同研究",
        "reading": "きょうどうけんきゅう",
        "meaningEn": "Joint collaborative research",
        "meaningMy": "ပူးတွဲသုတေသန",
        "sentenceJa": "これほど明確な証拠がある以上、会社側の判断を受け入れざるを得ない。",
        "sentenceEn": "Example context featuring 共同研究 (Joint collaborative research)."
      }
    ]
  },
  "服": {
    "char": "服",
    "level": "N4",
    "strokes": 8,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "卩",
        "name": "わりふ",
        "meaningEn": "Seal Radical (no. 26)"
      },
      {
        "char": "又",
        "name": "また",
        "meaningEn": "Again / Right hand"
      }
    ],
    "onyomi": [
      "フク"
    ],
    "kunyomi": [],
    "meaningEn": "Clothing, Admit, Obey",
    "meaningMy": "အဝတ်အစား / လိုက်နာခြင်း",
    "examples": [
      {
        "word": "服",
        "reading": "ふく",
        "meaningEn": "Clothes",
        "meaningMy": "အဝတ်အစား",
        "sentenceJa": "店で新しい服を買ってもいいですか。",
        "sentenceEn": "Example context featuring 服 (Clothes)."
      },
      {
        "word": "克服する",
        "reading": "こくふくする",
        "meaningEn": "to overcome; to conquer (weakness, illness)",
        "meaningMy": "ကျော်လွှားအောင်မြင်သည်",
        "sentenceJa": "苦手だったリスニングの練習を重ね、聞き取れない弱点を克服しました。",
        "sentenceEn": "Example context featuring 克服する (to overcome; to conquer (weakness, illness))."
      },
      {
        "word": "克服",
        "reading": "こくふく",
        "meaningEn": "Overcoming / conquest",
        "meaningMy": "အောင်မြင်စွာကျော်လွှားခြင်း",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 克服 (Overcoming / conquest)."
      }
    ]
  },
  "熱": {
    "char": "熱",
    "level": "N3",
    "strokes": 15,
    "radical": "灬",
    "radicalName": "れっか",
    "radicalMeaning": "Fire bottom",
    "components": [
      {
        "char": "埶",
        "name": "うえる",
        "meaningEn": "Art"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "儿",
        "name": "ひとあし",
        "meaningEn": "Human legs"
      }
    ],
    "onyomi": [
      "ネツ"
    ],
    "kunyomi": [
      "あつ・い"
    ],
    "meaningEn": "Heat, Temperature, Fever",
    "meaningMy": "အပူရှိန် / ကိုယ်ပူဖျားခြင်း",
    "examples": [
      {
        "word": "熱",
        "reading": "ねつ",
        "meaningEn": "Fever / Heat",
        "meaningMy": "အဖျား / အပူချိန်",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 熱 (Fever / Heat)."
      },
      {
        "word": "熱い",
        "reading": "あつい",
        "meaningEn": "Hot to touch",
        "meaningMy": "ပူသော (အရာဝတ္ထု)",
        "sentenceJa": "明日もし曇りで雨が降ったら、山登りに行きません。",
        "sentenceEn": "Example context featuring 熱い (Hot to touch)."
      },
      {
        "word": "光熱費",
        "reading": "こうねつひ",
        "meaningEn": "Utility costs",
        "meaningMy": "မီးနှင့်ရေစရိတ်",
        "sentenceJa": "東京本社から参りました、営業部の田中と申します。",
        "sentenceEn": "Example context featuring 光熱費 (Utility costs)."
      }
    ]
  },
  "財": {
    "char": "財",
    "level": "N3",
    "strokes": 10,
    "radical": "貝",
    "radicalName": "かい",
    "radicalMeaning": "Shell / Money",
    "components": [
      {
        "char": "貝",
        "name": "かい",
        "meaningEn": "Shell / Money"
      },
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "ザイ",
      "サイ",
      "ゾク"
    ],
    "kunyomi": [
      "たから"
    ],
    "meaningEn": "Property, Money, Wealth",
    "meaningMy": "စည်းစိမ်ဥစ္စာ / ငွေကြေး",
    "examples": [
      {
        "word": "財布",
        "reading": "さいふ",
        "meaningEn": "Wallet",
        "meaningMy": "ပိုက်ဆံအိတ်",
        "sentenceJa": "週末、みんなと日本語でたくさん話す。",
        "sentenceEn": "Example context featuring 財布 (Wallet)."
      },
      {
        "word": "公共財",
        "reading": "こうきょうざい",
        "meaningEn": "Public good",
        "meaningMy": "အများပြည်သူသုံးကုန်စည်",
        "sentenceJa": "仮にその仮定が正しいとしたら、我々の事業計画を根本から見直さなければならない。",
        "sentenceEn": "Example context featuring 公共財 (Public good)."
      },
      {
        "word": "財政",
        "reading": "ざいせい",
        "meaningEn": "Public finance",
        "meaningMy": "အစိုးရဘဏ္ဍာရေး",
        "sentenceJa": "電車のドアが開くか開かないかのうちに、乗客は我先にとホームへ飛び出した。",
        "sentenceEn": "Example context featuring 財政 (Public finance)."
      }
    ]
  },
  "石": {
    "char": "石",
    "level": "N3",
    "strokes": 5,
    "radical": "石",
    "radicalName": "いし",
    "radicalMeaning": "Stone",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "セキ",
      "シャク",
      "コク"
    ],
    "kunyomi": [
      "いし"
    ],
    "meaningEn": "Stone",
    "meaningMy": "ကျောက်တုံး / ကျောက်ခဲ",
    "examples": [
      {
        "word": "石鹸",
        "reading": "せっけん",
        "meaningEn": "Soap",
        "meaningMy": "ဆပ်ပြာ",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 石鹸 (Soap)."
      },
      {
        "word": "石油",
        "reading": "せきゆ",
        "meaningEn": "Petroleum oil",
        "meaningMy": "ရေနံဆီ",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 石油 (Petroleum oil)."
      },
      {
        "word": "一石二鳥",
        "reading": "いっせきにちょう",
        "meaningEn": "Killing two birds with one stone",
        "meaningMy": "ခဲတစ်လုံးတည်းဖြင့် ငှက်နှစ်ကောင်ပစ်ခြင်း",
        "sentenceJa": "同僚が手伝ってくれたおかげで、難しいプロジェクトが大成功を収めた。",
        "sentenceEn": "Example context featuring 一石二鳥 (Killing two birds with one stone)."
      }
    ]
  },
  "券": {
    "char": "券",
    "level": "N2",
    "strokes": 8,
    "radical": "刀",
    "radicalName": "かたな",
    "radicalMeaning": "Knife / Sword",
    "components": [
      {
        "char": "𠔉",
        "name": "𠔉",
        "meaningEn": "Component"
      },
      {
        "char": "二",
        "name": "ふた",
        "meaningEn": "Two"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "ケン"
    ],
    "kunyomi": [],
    "meaningEn": "Ticket",
    "meaningMy": "လက်မှတ် / စာချုပ်",
    "examples": [
      {
        "word": "定期券",
        "reading": "ていきけん",
        "meaningEn": "Commuter pass",
        "meaningMy": "လစဉ်စီးလက်မှတ်",
        "sentenceJa": "昨日デパートで買った本はとても面白かった。",
        "sentenceEn": "Example context featuring 定期券 (Commuter pass)."
      },
      {
        "word": "回数券",
        "reading": "かいすうけん",
        "meaningEn": "Coupon ticket booklet",
        "meaningMy": "အကြိမ်ရေလက်မှတ်တွဲ",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 回数券 (Coupon ticket booklet)."
      },
      {
        "word": "乗車券",
        "reading": "じょうしゃけん",
        "meaningEn": "Passenger train ticket",
        "meaningMy": "ရထားစီးလက်မှတ်",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 乗車券 (Passenger train ticket)."
      }
    ]
  },
  "折": {
    "char": "折",
    "level": "N3",
    "strokes": 7,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "斤",
        "name": "きん",
        "meaningEn": "Axe"
      }
    ],
    "onyomi": [
      "セツ",
      "シャク"
    ],
    "kunyomi": [
      "お・る",
      "おり",
      "お・り",
      "お・れる"
    ],
    "meaningEn": "Fold, Break, Fracture",
    "meaningMy": "ခေါက်ခြင်း / ကျိုးပဲ့ခြင်း",
    "examples": [
      {
        "word": "折る",
        "reading": "おる",
        "meaningEn": "To snap / bend (transitive)",
        "meaningMy": "ချိုးသည်",
        "sentenceJa": "安全のために、工場の規則をしっかり守ってください。",
        "sentenceEn": "Example context featuring 折る (To snap / bend (transitive))."
      },
      {
        "word": "折れる",
        "reading": "おれる",
        "meaningEn": "To break / snap (intransitive)",
        "meaningMy": "ကျိုးသွားသည်",
        "sentenceJa": "安全のために、工場の規則をしっかり守ってください。",
        "sentenceEn": "Example context featuring 折れる (To break / snap (intransitive))."
      },
      {
        "word": "骨折",
        "reading": "こっせつ",
        "meaningEn": "Bone fracture",
        "meaningMy": "အရိုးကျိုးခြင်း",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 骨折 (Bone fracture)."
      }
    ]
  },
  "診": {
    "char": "診",
    "level": "N2",
    "strokes": 12,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "シン"
    ],
    "kunyomi": [
      "み・る"
    ],
    "meaningEn": "Checkup, Seeing, Diagnose",
    "meaningMy": "ရောဂါစစ်ဆေးခြင်း",
    "examples": [
      {
        "word": "診察",
        "reading": "しんさつ",
        "meaningEn": "Medical examination",
        "meaningMy": "ကျန်းမာရေးစစ်ဆေးမှု",
        "sentenceJa": "出張の前に、新幹線の切符とホテルの予約を済ませておきます。",
        "sentenceEn": "Example context featuring 診察 (Medical examination)."
      },
      {
        "word": "診察券",
        "reading": "しんさつけん",
        "meaningEn": "Patient clinic ID card",
        "meaningMy": "ဆေးရုံဆေးခန်းလူနာကတ်",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 診察券 (Patient clinic ID card)."
      },
      {
        "word": "初診",
        "reading": "しょしん",
        "meaningEn": "First medical consultation",
        "meaningMy": "ပထမဆုံးအကြိမ်ဆရာဝန်နှင့်ပြသခြင်း",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 初診 (First medical consultation)."
      }
    ]
  },
  "納": {
    "char": "納",
    "level": "N2",
    "strokes": 10,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "内",
        "name": "うち",
        "meaningEn": "Inside"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      }
    ],
    "onyomi": [
      "ノウ",
      "ナッ",
      "ナ",
      "ナン"
    ],
    "kunyomi": [
      "おさ・める",
      "おさ・まる"
    ],
    "meaningEn": "Settlement, Obtain, Reap",
    "meaningMy": "လက်ခံသဘောတူခြင်း / ပေးသွင်းခြင်း",
    "examples": [
      {
        "word": "納得する",
        "reading": "なっとくする",
        "meaningEn": "to be convinced; to consent",
        "meaningMy": "သဘောပေါက်နားလည်လက်ခံသည်",
        "sentenceJa": "戦争のドキュメンタリー番組を見て、平和の大切さについて深く考えさせられました。",
        "sentenceEn": "Example context featuring 納得する (to be convinced; to consent)."
      },
      {
        "word": "納豆",
        "reading": "なっとう",
        "meaningEn": "Fermented soybeans",
        "meaningMy": "ပဲပုပ်",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 納豆 (Fermented soybeans)."
      },
      {
        "word": "納税",
        "reading": "のうぜい",
        "meaningEn": "Tax payment",
        "meaningMy": "အခွန်ပေးဆောင်ခြင်း",
        "sentenceJa": "新しい都市再開発の計画をめぐって、住民と行政の間で激しい議論が続いている。",
        "sentenceEn": "Example context featuring 納税 (Tax payment)."
      }
    ]
  },
  "共": {
    "char": "共",
    "level": "N3",
    "strokes": 6,
    "radical": "八",
    "radicalName": "はち",
    "radicalMeaning": "Eight",
    "components": [
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "キョウ"
    ],
    "kunyomi": [
      "とも",
      "とも・に",
      "ども"
    ],
    "meaningEn": "Together, Both, Neither",
    "meaningMy": "အတူတကွ / နှစ်ဦးနှစ်ဖက်",
    "examples": [
      {
        "word": "共通",
        "reading": "きょうつう",
        "meaningEn": "Common / shared",
        "meaningMy": "ဘုံတူညီသော",
        "sentenceJa": "毎日ジョギングを続けることで、確かな健康効果が期待できます。",
        "sentenceEn": "Example context featuring 共通 (Common / shared)."
      },
      {
        "word": "共感",
        "reading": "きょうかん",
        "meaningEn": "Empathy / sympathy",
        "meaningMy": "ခံစားချက်ချင်းထပ်တူကျခြင်း",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 共感 (Empathy / sympathy)."
      },
      {
        "word": "共同研究",
        "reading": "きょうどうけんきゅう",
        "meaningEn": "Joint collaborative research",
        "meaningMy": "ပူးတွဲသုတေသန",
        "sentenceJa": "これほど明確な証拠がある以上、会社側の判断を受け入れざるを得ない。",
        "sentenceEn": "Example context featuring 共同研究 (Joint collaborative research)."
      }
    ]
  },
  "遺": {
    "char": "遺",
    "level": "N2",
    "strokes": 15,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "貴",
        "name": "たっとい",
        "meaningEn": "Precious"
      },
      {
        "char": "中",
        "name": "なか",
        "meaningEn": "In"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "イ",
      "ユイ"
    ],
    "kunyomi": [
      "のこ・す"
    ],
    "meaningEn": "Bequeath, Leave Behind, Reserve",
    "meaningMy": "ချန်ထားရစ်ခြင်း / အမွေ",
    "examples": [
      {
        "word": "遺言",
        "reading": "ゆいごん",
        "meaningEn": "Last will and testament",
        "meaningMy": "သေတမ်းစာ",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 遺言 (Last will and testament)."
      },
      {
        "word": "遺産",
        "reading": "いさん",
        "meaningEn": "Inheritance / heritage",
        "meaningMy": "အမွေအနှစ်",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 遺産 (Inheritance / heritage)."
      },
      {
        "word": "遺憾",
        "reading": "いかん",
        "meaningEn": "Regrettable / Deplorable",
        "meaningMy": "ဝမ်းနည်းစဖွယ်ဖြစ်သော",
        "sentenceJa": "人命救助を最優先すべき局面において、躊躇や妥協は到底あり得ない。",
        "sentenceEn": "Example context featuring 遺憾 (Regrettable / Deplorable)."
      }
    ]
  },
  "階": {
    "char": "階",
    "level": "N2",
    "strokes": 12,
    "radical": "⻖",
    "radicalName": "こざとへん",
    "radicalMeaning": "Mound left",
    "components": [
      {
        "char": "⻖",
        "name": "こざとへん",
        "meaningEn": "Mound left"
      },
      {
        "char": "皆",
        "name": "みな",
        "meaningEn": "All"
      },
      {
        "char": "比",
        "name": "くらべる",
        "meaningEn": "Compare"
      }
    ],
    "onyomi": [
      "カイ"
    ],
    "kunyomi": [
      "きざはし"
    ],
    "meaningEn": "Storey, Stair, Counter For Storeys Of A Building",
    "meaningMy": "အထပ် / လှေကားထစ်",
    "examples": [
      {
        "word": "一階",
        "reading": "いっかい",
        "meaningEn": "First floor",
        "meaningMy": "ပထမထပ်",
        "sentenceJa": "箸でご飯を食べます。",
        "sentenceEn": "Example context featuring 一階 (First floor)."
      },
      {
        "word": "二階",
        "reading": "にかい",
        "meaningEn": "Second floor",
        "meaningMy": "ဒုတိယထပ်",
        "sentenceJa": "箸でご飯を食べます。",
        "sentenceEn": "Example context featuring 二階 (Second floor)."
      },
      {
        "word": "三階",
        "reading": "さんがい",
        "meaningEn": "Third floor",
        "meaningMy": "တတိယထပ်",
        "sentenceJa": "箸でご飯を食べます。",
        "sentenceEn": "Example context featuring 三階 (Third floor)."
      }
    ]
  },
  "平": {
    "char": "平",
    "level": "N3",
    "strokes": 5,
    "radical": "干",
    "radicalName": "ほす",
    "radicalMeaning": "Dry",
    "components": [
      {
        "char": "干",
        "name": "ほす",
        "meaningEn": "Dry"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "ヘイ",
      "ビョウ",
      "ヒョウ"
    ],
    "kunyomi": [
      "たい・ら",
      "だいら",
      "ひら"
    ],
    "meaningEn": "Even, Flat, Peace",
    "meaningMy": "ညီညာသော / ငြိမ်းချမ်းသော",
    "examples": [
      {
        "word": "平日",
        "reading": "へいじつ",
        "meaningEn": "Weekday",
        "meaningMy": "ရုံးဖွင့်ရက်",
        "sentenceJa": "机の上に辞書とノートがあります。",
        "sentenceEn": "Example context featuring 平日 (Weekday)."
      },
      {
        "word": "平和",
        "reading": "へいわ",
        "meaningEn": "Peace / harmony",
        "meaningMy": "ငြိမ်းချမ်းရေး",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 平和 (Peace / harmony)."
      },
      {
        "word": "平等",
        "reading": "びょうどう",
        "meaningEn": "Equality / impartiality",
        "meaningMy": "တန်းတူညီမျှမှု",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 平等 (Equality / impartiality)."
      }
    ]
  },
  "研": {
    "char": "研",
    "level": "N4",
    "strokes": 9,
    "radical": "石",
    "radicalName": "いし",
    "radicalMeaning": "Stone",
    "components": [
      {
        "char": "石",
        "name": "いし",
        "meaningEn": "Stone"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "开",
        "name": "开",
        "meaningEn": "Open"
      }
    ],
    "onyomi": [
      "ケン"
    ],
    "kunyomi": [
      "と・ぐ"
    ],
    "meaningEn": "Polish, Study Of, Sharpen",
    "meaningMy": "သွေးခြင်း / သုတေသနလုပ်ခြင်း",
    "examples": [
      {
        "word": "研究します",
        "reading": "けんきゅうします",
        "meaningEn": "To research",
        "meaningMy": "သုတေသနပြုသည်",
        "sentenceJa": "研究所で日本の経済を研究しています。",
        "sentenceEn": "Example context featuring 研究します (To research)."
      },
      {
        "word": "研究",
        "reading": "けんきゅう",
        "meaningEn": "research; study",
        "meaningMy": "သုတေသန",
        "sentenceJa": "大学院では環境問題の専門分野について深く研究する予定です。",
        "sentenceEn": "Example context featuring 研究 (research; study)."
      },
      {
        "word": "共同研究",
        "reading": "きょうどうけんきゅう",
        "meaningEn": "Joint collaborative research",
        "meaningMy": "ပူးတွဲသုတေသန",
        "sentenceJa": "これほど明確な証拠がある以上、会社側の判断を受け入れざるを得ない。",
        "sentenceEn": "Example context featuring 共同研究 (Joint collaborative research)."
      }
    ]
  },
  "油": {
    "char": "油",
    "level": "N2",
    "strokes": 8,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "由",
        "name": "よし",
        "meaningEn": "Wherefore"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "ユ",
      "ユウ"
    ],
    "kunyomi": [
      "あぶら"
    ],
    "meaningEn": "Oil, Fat",
    "meaningMy": "ဆီ / စက်ဆီ",
    "examples": [
      {
        "word": "醤油",
        "reading": "しょうゆ",
        "meaningEn": "Soy sauce",
        "meaningMy": "ပဲငံပြာရည်",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 醤油 (Soy sauce)."
      },
      {
        "word": "油",
        "reading": "あぶら",
        "meaningEn": "Cooking oil",
        "meaningMy": "ဆီ",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 油 (Cooking oil)."
      },
      {
        "word": "油断",
        "reading": "ゆだん",
        "meaningEn": "negligence; carelessness; inattention",
        "meaningMy": "ပေါ့ဆမှု/သတိလက်လွတ်ဖြစ်မှု",
        "sentenceJa": "優勢に試合を進めていても、一瞬の油断が大きな敗因になりかねない。",
        "sentenceEn": "Example context featuring 油断 (negligence; carelessness; inattention)."
      }
    ]
  },
  "図": {
    "char": "図",
    "level": "N4",
    "strokes": 7,
    "radical": "囗",
    "radicalName": "くにがまえ",
    "radicalMeaning": "Enclosure",
    "components": [
      {
        "char": "囗",
        "name": "くにがまえ",
        "meaningEn": "Enclosure"
      },
      {
        "char": "⺍",
        "name": "くにがまえ",
        "meaningEn": "Enclosure"
      },
      {
        "char": "乂",
        "name": "おさめる",
        "meaningEn": "Mow"
      }
    ],
    "onyomi": [
      "ズ",
      "ト"
    ],
    "kunyomi": [
      "え",
      "はか・る"
    ],
    "meaningEn": "Map, Drawing, Plan",
    "meaningMy": "ပုံကြမ်း / မြေပုံ",
    "examples": [
      {
        "word": "図書館",
        "reading": "としょかん",
        "meaningEn": "Library",
        "meaningMy": "စာကြည့်တိုက်",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring 図書館 (Library)."
      },
      {
        "word": "図々しい",
        "reading": "ずうずうしい",
        "meaningEn": "Brazen / audacious",
        "meaningMy": "ရဲတင်းမျက်နှာထူသော",
        "sentenceJa": "部屋の明かりが消えていて静かなので、家族はみんな出かけたようです。",
        "sentenceEn": "Example context featuring 図々しい (Brazen / audacious)."
      },
      {
        "word": "図書室",
        "reading": "としょしつ",
        "meaningEn": "School library room",
        "meaningMy": "စာကြည့်တိုက်ခန်း",
        "sentenceJa": "電車のドアが閉まって、ちょうど出発するところです。",
        "sentenceEn": "Example context featuring 図書室 (School library room)."
      }
    ]
  },
  "停": {
    "char": "停",
    "level": "N2",
    "strokes": 11,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "亭",
        "name": "てい",
        "meaningEn": "Pavilion"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "テイ"
    ],
    "kunyomi": [
      "と・める",
      "と・まる"
    ],
    "meaningEn": "Halt, Stopping",
    "meaningMy": "ရပ်တန့်ခြင်း / မှတ်တိုင်",
    "examples": [
      {
        "word": "バス停",
        "reading": "バスてい",
        "meaningEn": "Bus stop",
        "meaningMy": "ဘတ်စ်ကားမှတ်တိုင်",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring バス停 (Bus stop)."
      },
      {
        "word": "各駅停車",
        "reading": "かくえきていしゃ",
        "meaningEn": "Local train (stops each station)",
        "meaningMy": "ဘူတာတိုင်းရပ်ရထား",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 各駅停車 (Local train (stops each station))."
      },
      {
        "word": "停電",
        "reading": "ていでん",
        "meaningEn": "Power outage",
        "meaningMy": "မီးပျက်ခြင်း",
        "sentenceJa": "東京本社から参りました、営業部の田中と申します。",
        "sentenceEn": "Example context featuring 停電 (Power outage)."
      }
    ]
  },
  "携": {
    "char": "携",
    "level": "N2",
    "strokes": 13,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "隽",
        "name": "隽",
        "meaningEn": "Superior"
      },
      {
        "char": "隹",
        "name": "とり",
        "meaningEn": "Bird"
      }
    ],
    "onyomi": [
      "ケイ"
    ],
    "kunyomi": [
      "たずさ・える",
      "たずさ・わる"
    ],
    "meaningEn": "Portable, Carry (in Hand), Armed With",
    "meaningMy": "သယ်ဆောင်ခြင်း / လက်ကိုင်",
    "examples": [
      {
        "word": "携帯",
        "reading": "けいたい",
        "meaningEn": "Mobile phone",
        "meaningMy": "လက်ကိုင်ဖုန်း",
        "sentenceJa": "週末、みんなと日本語でたくさん話す。",
        "sentenceEn": "Example context featuring 携帯 (Mobile phone)."
      },
      {
        "word": "携帯電話",
        "reading": "けいたいでんわ",
        "meaningEn": "Cellular mobile phone",
        "meaningMy": "လက်ကိုင်ဖုန်း",
        "sentenceJa": "社会の一員として、私たちは国の法律をきちんと守らなければなりません。",
        "sentenceEn": "Example context featuring 携帯電話 (Cellular mobile phone)."
      },
      {
        "word": "提携",
        "reading": "ていけい",
        "meaningEn": "Alliance / cooperation / tie-up",
        "meaningMy": "မဟာမိတ်ပူးပေါင်းဆောင်ရွက်ခြင်း",
        "sentenceJa": "若くて体力が最高潮にあるうちに、世界中を旅して多様な文化に触れておくべきだ。",
        "sentenceEn": "Example context featuring 提携 (Alliance / cooperation / tie-up)."
      }
    ]
  },
  "返": {
    "char": "返",
    "level": "N3",
    "strokes": 7,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "反",
        "name": "そる",
        "meaningEn": "Anti-"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      },
      {
        "char": "又",
        "name": "また",
        "meaningEn": "Again / Right hand"
      }
    ],
    "onyomi": [
      "ヘン"
    ],
    "kunyomi": [
      "かえ・す",
      "かえ・る"
    ],
    "meaningEn": "Return, Answer, Fade",
    "meaningMy": "ပြန်ပေးခြင်း / ပြန်ကြားခြင်း",
    "examples": [
      {
        "word": "返す",
        "reading": "かえす",
        "meaningEn": "To return an item",
        "meaningMy": "ပြန်ပေးသည်",
        "sentenceJa": "駅を出てこの道をまっすぐ行くと、郵便局があります。",
        "sentenceEn": "Example context featuring 返す (To return an item)."
      },
      {
        "word": "ご返事",
        "reading": "ごへんじ",
        "meaningEn": "Reply / response (polite)",
        "meaningMy": "အကြောင်းပြန်စာ",
        "sentenceJa": "出張の前に、新幹線の切符とホテルの予約を済ませておきます。",
        "sentenceEn": "Example context featuring ご返事 (Reply / response (polite))."
      },
      {
        "word": "折り返し",
        "reading": "おりかえし",
        "meaningEn": "by return (call back, reply immediately)",
        "meaningMy": "ချက်ချင်းပြန်လည် (ဖုန်းပြန်ခေါ်ခြင်း စသည်)",
        "sentenceJa": "山田が戻りましたら、至急そちらへ折り返しお電話を差し上げます。",
        "sentenceEn": "Example context featuring 折り返し (by return (call back, reply immediately))."
      }
    ]
  },
  "単": {
    "char": "単",
    "level": "N3",
    "strokes": 9,
    "radical": "十",
    "radicalName": "じゅう",
    "radicalMeaning": "Ten",
    "components": [
      {
        "char": "⺍",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "丶",
        "name": "てん",
        "meaningEn": "Dot"
      },
      {
        "char": "甲",
        "name": "きのえ",
        "meaningEn": "Armor"
      }
    ],
    "onyomi": [
      "タン"
    ],
    "kunyomi": [
      "ひとえ"
    ],
    "meaningEn": "Simple, One, Single",
    "meaningMy": "ရိုးရှင်းသော / တစ်ခုတည်း",
    "examples": [
      {
        "word": "簡単",
        "reading": "かんたん",
        "meaningEn": "Simple / Easy",
        "meaningMy": "ရိုးရှင်းသော / လွယ်ကူသော",
        "sentenceJa": "操作が簡単でも、使いにくい機械は買いません。",
        "sentenceEn": "Example context featuring 簡単 (Simple / Easy)."
      },
      {
        "word": "単純",
        "reading": "たんじゅん",
        "meaningEn": "simple; straightforward",
        "meaningMy": "ရိုးရှင်းသော",
        "sentenceJa": "単純な構造の機械のほうが、故障したときに直しやすい。",
        "sentenceEn": "Example context featuring 単純 (simple; straightforward)."
      },
      {
        "word": "単語",
        "reading": "たんご",
        "meaningEn": "Vocabulary / word",
        "meaningMy": "ဝေါဟာရ",
        "sentenceJa": "将来日本の大学に入学するために、毎日四時間日本語を勉強しています。",
        "sentenceEn": "Example context featuring 単語 (Vocabulary / word)."
      }
    ]
  },
  "多": {
    "char": "多",
    "level": "N4",
    "strokes": 6,
    "radical": "夕",
    "radicalName": "ゆう",
    "radicalMeaning": "Evening",
    "components": [
      {
        "char": "夕",
        "name": "ゆう",
        "meaningEn": "Evening"
      }
    ],
    "onyomi": [
      "タ"
    ],
    "kunyomi": [
      "おお・い",
      "まさ・に",
      "まさ・る"
    ],
    "meaningEn": "Many, Frequent, Much",
    "meaningMy": "များပြားသော / အကြိမ်များစွာ",
    "examples": [
      {
        "word": "多い",
        "reading": "おおい",
        "meaningEn": "Many in number",
        "meaningMy": "များပြားသော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 多い (Many in number)."
      },
      {
        "word": "高温多湿",
        "reading": "こうおんたしつ",
        "meaningEn": "High temperature and humidity",
        "meaningMy": "အပူချိန်နှင့်စိုထိုင်းဆမြင့်မားမှု",
        "sentenceJa": "大学の受験に向けて、毎日たくさんの時間を使って勉強しています。",
        "sentenceEn": "Example context featuring 高温多湿 (High temperature and humidity)."
      },
      {
        "word": "多様",
        "reading": "たよう",
        "meaningEn": "Diverse / Varied",
        "meaningMy": "စုံလင်ကွဲပြားသော",
        "sentenceJa": "彼女は寂しげな視線を窓の外に向けながら、遠い故郷の家族を思い出していた。",
        "sentenceEn": "Example context featuring 多様 (Diverse / Varied)."
      }
    ]
  },
  "酸": {
    "char": "酸",
    "level": "N2",
    "strokes": 14,
    "radical": "酉",
    "radicalName": "とり",
    "radicalMeaning": "Wine / Alcohol",
    "components": [
      {
        "char": "酉",
        "name": "とり",
        "meaningEn": "Wine / Alcohol"
      },
      {
        "char": "西",
        "name": "にし",
        "meaningEn": "West"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "サン"
    ],
    "kunyomi": [
      "す・い"
    ],
    "meaningEn": "Acid, Bitterness, Sour",
    "meaningMy": "အချဉ်ဓာတ် / အက်စစ်",
    "examples": [
      {
        "word": "酸っぱい",
        "reading": "すっぱい",
        "meaningEn": "Sour taste",
        "meaningMy": "ချဉ်သော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 酸っぱい (Sour taste)."
      },
      {
        "word": "二酸化炭素",
        "reading": "にさんかたんそ",
        "meaningEn": "Carbon dioxide CO2",
        "meaningMy": "ကာဗွန်ဒိုင်အောက်ဆိုဒ်",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 二酸化炭素 (Carbon dioxide CO2)."
      },
      {
        "word": "有酸素運動",
        "reading": "ゆうさんそうんどう",
        "meaningEn": "Aerobic exercise",
        "meaningMy": "အောက်ဆီဂျင်သုံးအားကစား",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring 有酸素運動 (Aerobic exercise)."
      }
    ]
  },
  "非": {
    "char": "非",
    "level": "N3",
    "strokes": 8,
    "radical": "非",
    "radicalName": "あらず",
    "radicalMeaning": "Wrong / Negative",
    "components": [
      {
        "char": "非",
        "name": "あらず",
        "meaningEn": "Wrong / Negative"
      }
    ],
    "onyomi": [
      "ヒ"
    ],
    "kunyomi": [
      "あら・ず"
    ],
    "meaningEn": "Un-, Mistake, Negative",
    "meaningMy": "မဟုတ်သော / အရေးပေါ်",
    "examples": [
      {
        "word": "非常口",
        "reading": "ひじょうぐち",
        "meaningEn": "emergency exit",
        "meaningMy": "အရေးပေါ်ထွက်ပေါက်",
        "sentenceJa": "火事や地震のときは、エレベーターを使わずに非常口から逃げてください。",
        "sentenceEn": "Example context featuring 非常口 (emergency exit)."
      },
      {
        "word": "非常ベル",
        "reading": "ひじょうベル",
        "meaningEn": "Emergency alarm bell",
        "meaningMy": "အရေးပေါ်ဘေးအချက်ပေးခေါင်းလောင်း",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 非常ベル (Emergency alarm bell)."
      },
      {
        "word": "非常に",
        "reading": "ひじょうに",
        "meaningEn": "extremely; remarkably; unusually",
        "meaningMy": "အလွန်ပင်/ထူးကဲစွာ",
        "sentenceJa": "年末は猫の手も借りたいほど非常に忙しい日々が続きます。",
        "sentenceEn": "Example context featuring 非常に (extremely; remarkably; unusually)."
      }
    ]
  },
  "宿": {
    "char": "宿",
    "level": "N3",
    "strokes": 11,
    "radical": "宀",
    "radicalName": "うかんむり",
    "radicalMeaning": "Roof",
    "components": [
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "佰",
        "name": "おさ",
        "meaningEn": "Hundred"
      }
    ],
    "onyomi": [
      "シュク"
    ],
    "kunyomi": [
      "やど",
      "やど・る",
      "やど・す"
    ],
    "meaningEn": "Inn, Lodging, Relay Station",
    "meaningMy": "တည်းခိုခန်း / အိမ်စာ",
    "examples": [
      {
        "word": "宿題",
        "reading": "しゅくだい",
        "meaningEn": "homework",
        "meaningMy": "အိမ်စာ",
        "sentenceJa": "週末に遊びに行きたいので、金曜日の夜までに宿題を全部やってしまいました。",
        "sentenceEn": "Example context featuring 宿題 (homework)."
      },
      {
        "word": "合宿",
        "reading": "がっしゅく",
        "meaningEn": "Training camp retreat",
        "meaningMy": "စခန်းသွင်းလေ့ကျင့်ပွဲ",
        "sentenceJa": "どんなに困難な状況であっても、決して諦めずに努力を続ける。",
        "sentenceEn": "Example context featuring 合宿 (Training camp retreat)."
      },
      {
        "word": "宿泊予約",
        "reading": "しゅくはくよやく",
        "meaningEn": "Hotel accommodation room reservation",
        "meaningMy": "ဟိုတယ်တည်းခိုခန်းကြိုတင်ဘွတ်ကင်",
        "sentenceJa": "N3の全課を総合的に復習することで、確固たる基礎力が完成します。",
        "sentenceEn": "Example context featuring 宿泊予約 (Hotel accommodation room reservation)."
      }
    ]
  },
  "客": {
    "char": "客",
    "level": "N3",
    "strokes": 9,
    "radical": "宀",
    "radicalName": "うかんむり",
    "radicalMeaning": "Roof",
    "components": [
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "各",
        "name": "おのおの",
        "meaningEn": "Each"
      }
    ],
    "onyomi": [
      "キャク",
      "カク"
    ],
    "kunyomi": [],
    "meaningEn": "Guest, Visitor, Customer",
    "meaningMy": "ဧည့်သည် / ဖောက်သည်",
    "examples": [
      {
        "word": "お客様",
        "reading": "おきゃくさま",
        "meaningEn": "Guest / customer",
        "meaningMy": "ဧည့်သည်တော် / ဖောက်သည်",
        "sentenceJa": "出張の前に、新幹線の切符とホテルの予約を済ませておきます。",
        "sentenceEn": "Example context featuring お客様 (Guest / customer)."
      },
      {
        "word": "客間",
        "reading": "きゃくま",
        "meaningEn": "Guest parlor room",
        "meaningMy": "ဧည့်ခန်းမ",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 客間 (Guest parlor room)."
      },
      {
        "word": "顧客",
        "reading": "こきゃく",
        "meaningEn": "Customer / patron",
        "meaningMy": "ဖောက်သည်ဧည့်သည်",
        "sentenceJa": "深夜勤務の工場では、安全確保のため8時間ごとに作業員が交替する。",
        "sentenceEn": "Example context featuring 顧客 (Customer / patron)."
      }
    ]
  },
  "骨": {
    "char": "骨",
    "level": "N2",
    "strokes": 10,
    "radical": "骨",
    "radicalName": "ほね",
    "radicalMeaning": "Bone",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "コツ"
    ],
    "kunyomi": [
      "ほね"
    ],
    "meaningEn": "Skeleton, Bone, Remains",
    "meaningMy": "အရိုး / အခြေခံ",
    "examples": [
      {
        "word": "骨",
        "reading": "ほね",
        "meaningEn": "Bone",
        "meaningMy": "အရိုး",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 骨 (Bone)."
      },
      {
        "word": "骨折",
        "reading": "こっせつ",
        "meaningEn": "Bone fracture",
        "meaningMy": "အရိုးကျိုးခြင်း",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 骨折 (Bone fracture)."
      },
      {
        "word": "骨董品",
        "reading": "こっとうひん",
        "meaningEn": "Antique / curio",
        "meaningMy": "ရှေးဟောင်းပစ္စည်း",
        "sentenceJa": "天然資源の枯渇を防ぐため、再生可能エネルギーの技術開発が急速に進められている。",
        "sentenceEn": "Example context featuring 骨董品 (Antique / curio)."
      }
    ]
  },
  "器": {
    "char": "器",
    "level": "N2",
    "strokes": 15,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "キ"
    ],
    "kunyomi": [
      "うつわ"
    ],
    "meaningEn": "Utensil, Vessel, Receptacle",
    "meaningMy": "အိုးခွက် / စက်ကိရိယာ",
    "examples": [
      {
        "word": "炊飯器",
        "reading": "すいはんき",
        "meaningEn": "Rice cooker",
        "meaningMy": "ထမင်းပေါင်းအိုး",
        "sentenceJa": "電源が入らないので、このパソコンは故障しているのかもしれません。",
        "sentenceEn": "Example context featuring 炊飯器 (Rice cooker)."
      },
      {
        "word": "充電器",
        "reading": "じゅうでんき",
        "meaningEn": "Battery charger",
        "meaningMy": "အားသွင်းကြိုး / အားသွင်းခေါင်း",
        "sentenceJa": "社会の一員として、私たちは国の法律をきちんと守らなければなりません。",
        "sentenceEn": "Example context featuring 充電器 (Battery charger)."
      },
      {
        "word": "消火器",
        "reading": "しょうかき",
        "meaningEn": "Fire extinguisher bottle",
        "meaningMy": "မီးသတ်ဆေးဘူး",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 消火器 (Fire extinguisher bottle)."
      }
    ]
  },
  "記": {
    "char": "記",
    "level": "N3",
    "strokes": 10,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "己",
        "name": "おのれ",
        "meaningEn": "Self"
      }
    ],
    "onyomi": [
      "キ"
    ],
    "kunyomi": [
      "しる・す"
    ],
    "meaningEn": "Scribe, Account, Narrative",
    "meaningMy": "မှတ်တမ်းတင်ခြင်း / ရေးမှတ်ခြင်း",
    "examples": [
      {
        "word": "記事",
        "reading": "きじ",
        "meaningEn": "article; news story",
        "meaningMy": "ဆောင်းပါး/သတင်းဖော်ပြချက်",
        "sentenceJa": "今朝の新聞記事によると、来月から電気料金が少し値下げされるらしい。",
        "sentenceEn": "Example context featuring 記事 (article; news story)."
      },
      {
        "word": "筆記用具",
        "reading": "ひっきようぐ",
        "meaningEn": "Writing utensils",
        "meaningMy": "စာရေးကိရိယာ",
        "sentenceJa": "将来日本の大学に入学するために、毎日四時間日本語を勉強しています。",
        "sentenceEn": "Example context featuring 筆記用具 (Writing utensils)."
      },
      {
        "word": "記念",
        "reading": "きねん",
        "meaningEn": "commemoration; memory; anniversary",
        "meaningMy": "အထိမ်းအမှတ်",
        "sentenceJa": "新美術館の開館を記念して、特別展覧会が開催されることになった。",
        "sentenceEn": "Example context featuring 記念 (commemoration; memory; anniversary)."
      }
    ]
  },
  "民": {
    "char": "民",
    "level": "N3",
    "strokes": 5,
    "radical": "氏",
    "radicalName": "うじ",
    "radicalMeaning": "Clan",
    "components": [
      {
        "char": "氏",
        "name": "うじ",
        "meaningEn": "Clan"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "ミン"
    ],
    "kunyomi": [
      "たみ"
    ],
    "meaningEn": "People, Nation, Subjects",
    "meaningMy": "ပြည်သူလူထု / နိုင်ငံသား",
    "examples": [
      {
        "word": "民主主義",
        "reading": "みんしゅしゅぎ",
        "meaningEn": "Democracy",
        "meaningMy": "ဒီမိုကရေစီဝါဒ",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 民主主義 (Democracy)."
      },
      {
        "word": "難民",
        "reading": "なんみん",
        "meaningEn": "Refugees",
        "meaningMy": "ဒုက္ခသည်များ",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 難民 (Refugees)."
      },
      {
        "word": "植民地",
        "reading": "しょくみんち",
        "meaningEn": "Colony / territory",
        "meaningMy": "ကိုလိုနီနယ်မြေ",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 植民地 (Colony / territory)."
      }
    ]
  },
  "寄": {
    "char": "寄",
    "level": "N3",
    "strokes": 11,
    "radical": "宀",
    "radicalName": "うかんむり",
    "radicalMeaning": "Roof",
    "components": [
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "奇",
        "name": "くしき",
        "meaningEn": "Strange"
      }
    ],
    "onyomi": [
      "キ"
    ],
    "kunyomi": [
      "よ・る",
      "よ・り",
      "よ・せる"
    ],
    "meaningEn": "Draw Near, Stop In, Bring Near",
    "meaningMy": "ချဉ်းကပ်ခြင်း / ဝင်ရောက်လည်ပတ်ခြင်း",
    "examples": [
      {
        "word": "寄り道",
        "reading": "よりみち",
        "meaningEn": "dropping by on the way; making a detour",
        "meaningMy": "လမ်းကြုံဝင်ခြင်း/လမ်းလွှဲဝင်ကြည့်ခြင်း",
        "sentenceJa": "取引先へ訪問したついでに、近くの有名書店に寄り道をした。",
        "sentenceEn": "Example context featuring 寄り道 (dropping by on the way; making a detour)."
      },
      {
        "word": "立ち寄る",
        "reading": "たちよる",
        "meaningEn": "To drop by / stop over",
        "meaningMy": "ခေတ္တဝင်ရောက်လည်ပတ်သည်",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 立ち寄る (To drop by / stop over)."
      },
      {
        "word": "寄りかかる",
        "reading": "よりかかる",
        "meaningEn": "To lean against / depend on",
        "meaningMy": "မှီခိုသည် / မှီတွယ်သည်",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 寄りかかる (To lean against / depend on)."
      }
    ]
  },
  "余": {
    "char": "余",
    "level": "N3",
    "strokes": 7,
    "radical": "人",
    "radicalName": "ひと",
    "radicalMeaning": "Person",
    "components": [
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      },
      {
        "char": "小",
        "name": "しょう",
        "meaningEn": "Small"
      }
    ],
    "onyomi": [
      "ヨ"
    ],
    "kunyomi": [
      "あま・る",
      "あま・り",
      "あま・す",
      "あんま・り"
    ],
    "meaningEn": "Too Much, Myself, Surplus",
    "meaningMy": "ပိုလျှံခြင်း / အပို",
    "examples": [
      {
        "word": "余震",
        "reading": "よしん",
        "meaningEn": "Aftershock of earthquake",
        "meaningMy": "ငလျင်နောက်ဆက်တွဲလှုပ်ခတ်မှု",
        "sentenceJa": "現代社会において、地球環境の保護と経済活動の両立は最重要の課題である。",
        "sentenceEn": "Example context featuring 余震 (Aftershock of earthquake)."
      },
      {
        "word": "平均余命",
        "reading": "へいきんよめい",
        "meaningEn": "Average life expectancy remaining",
        "meaningMy": "ကျန်ရှိသောပျမ်းမျှသက်တမ်း",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 平均余命 (Average life expectancy remaining)."
      },
      {
        "word": "余儀",
        "reading": "よぎ",
        "meaningEn": "Unavoidable / Other consideration",
        "meaningMy": "အခြားရွေးချယ်စရာမရှိခြင်း",
        "sentenceJa": "恩師の突然の訃報に接し、深い悲しみに涙を流さずにはいられなかった。",
        "sentenceEn": "Example context featuring 余儀 (Unavoidable / Other consideration)."
      }
    ]
  },
  "小": {
    "char": "小",
    "level": "N5",
    "strokes": 3,
    "radical": "小",
    "radicalName": "しょう",
    "radicalMeaning": "Small",
    "components": [
      {
        "char": "小",
        "name": "しょう",
        "meaningEn": "Small"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "ちい・さい",
      "こ",
      "お",
      "さ"
    ],
    "meaningEn": "Little, Small",
    "meaningMy": "သေးငယ်သော / နည်းသော",
    "examples": [
      {
        "word": "小さい",
        "reading": "ちいさい",
        "meaningEn": "Small / Little",
        "meaningMy": "သေးငယ်သော",
        "sentenceJa": "この辞書はあまり高くありません。安いです。",
        "sentenceEn": "Example context featuring 小さい (Small / Little)."
      },
      {
        "word": "小麦粉",
        "reading": "こむぎこ",
        "meaningEn": "Wheat flour",
        "meaningMy": "ဂျုံမှုန့်",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 小麦粉 (Wheat flour)."
      },
      {
        "word": "小売",
        "reading": "こうり",
        "meaningEn": "Retail sale",
        "meaningMy": "လက်လီအရောင်း",
        "sentenceJa": "深夜勤務の工場では、安全確保のため8時間ごとに作業員が交替する。",
        "sentenceEn": "Example context featuring 小売 (Retail sale)."
      }
    ]
  },
  "楽": {
    "char": "楽",
    "level": "N4",
    "strokes": 13,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "白",
        "name": "しろ",
        "meaningEn": "White"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "冫",
        "name": "にすい",
        "meaningEn": "Ice"
      }
    ],
    "onyomi": [
      "ガク",
      "ラク",
      "ゴウ"
    ],
    "kunyomi": [
      "たの・しい",
      "たの・しむ",
      "この・む"
    ],
    "meaningEn": "Music, Comfort, Ease",
    "meaningMy": "ပျော်ရွှင်မှု / ဂီတ",
    "examples": [
      {
        "word": "音楽",
        "reading": "おんがく",
        "meaningEn": "Music",
        "meaningMy": "ဂီတ / သီချင်း",
        "sentenceJa": "音楽が好きですから、クラシックのコンサートへ行きます。",
        "sentenceEn": "Example context featuring 音楽 (Music)."
      },
      {
        "word": "楽しい",
        "reading": "たのしい",
        "meaningEn": "Enjoyable / Fun",
        "meaningMy": "ပျော်စရာကောင်းသော",
        "sentenceJa": "おとといの旅行はとても楽しかったです。",
        "sentenceEn": "Example context featuring 楽しい (Enjoyable / Fun)."
      },
      {
        "word": "楽",
        "reading": "らく",
        "meaningEn": "Easy / comfortable",
        "meaningMy": "သက်သောင့်သက်သာရှိသော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 楽 (Easy / comfortable)."
      }
    ]
  },
  "歌": {
    "char": "歌",
    "level": "N4",
    "strokes": 14,
    "radical": "欠",
    "radicalName": "あくび",
    "radicalMeaning": "Lack / Yawn",
    "components": [
      {
        "char": "哥",
        "name": "あに",
        "meaningEn": "Big Brother"
      },
      {
        "char": "可",
        "name": "べき",
        "meaningEn": "Can"
      },
      {
        "char": "丁",
        "name": "ひのと",
        "meaningEn": "Street"
      }
    ],
    "onyomi": [
      "カ"
    ],
    "kunyomi": [
      "うた",
      "うた・う"
    ],
    "meaningEn": "Song, Sing",
    "meaningMy": "သီချင်း / သီဆိုခြင်း",
    "examples": [
      {
        "word": "歌",
        "reading": "うた",
        "meaningEn": "Song",
        "meaningMy": "သီချင်း",
        "sentenceJa": "スミスさんはテニスがとても上手です。",
        "sentenceEn": "Example context featuring 歌 (Song)."
      },
      {
        "word": "歌います",
        "reading": "うたいます",
        "meaningEn": "To sing",
        "meaningMy": "သီဆိုသည်",
        "sentenceJa": "カラオケで日本の歌を上手に歌うことができます。",
        "sentenceEn": "Example context featuring 歌います (To sing)."
      },
      {
        "word": "歌う",
        "reading": "うたう",
        "meaningEn": "To sing",
        "meaningMy": "သီချင်းဆိုသည်",
        "sentenceJa": "駅を出てこの道をまっすぐ行くと、郵便局があります。",
        "sentenceEn": "Example context featuring 歌う (To sing)."
      }
    ]
  },
  "祭": {
    "char": "祭",
    "level": "N2",
    "strokes": 11,
    "radical": "示",
    "radicalName": "しめす",
    "radicalMeaning": "Spirit / Show",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "示",
        "name": "しめす",
        "meaningEn": "Spirit / Show"
      }
    ],
    "onyomi": [
      "サイ"
    ],
    "kunyomi": [
      "まつ・る",
      "まつ・り",
      "まつり"
    ],
    "meaningEn": "Ritual, Offer Prayers, Celebrate",
    "meaningMy": "ပွဲတော် / ပူဇော်ပွဲ",
    "examples": [
      {
        "word": "祭",
        "reading": "まつり",
        "meaningEn": "Festival",
        "meaningMy": "ပွဲတော်",
        "sentenceJa": "京都のお祭りはとてもにぎやかでした。",
        "sentenceEn": "Example context featuring 祭 (Festival)."
      },
      {
        "word": "文化祭",
        "reading": "ぶんかさい",
        "meaningEn": "School cultural festival",
        "meaningMy": "ယဉ်ကျေးမှုပွဲတော်",
        "sentenceJa": "N4の文法と漢字を総合的に復習して、確かな基礎力を身につけました。",
        "sentenceEn": "Example context featuring 文化祭 (School cultural festival)."
      },
      {
        "word": "祭礼",
        "reading": "さいれい",
        "meaningEn": "Ritual festival",
        "meaningMy": "ဘာသာရေးပွဲတော်",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 祭礼 (Ritual festival)."
      }
    ]
  },
  "背": {
    "char": "背",
    "level": "N3",
    "strokes": 9,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "北",
        "name": "きた",
        "meaningEn": "North"
      },
      {
        "char": "匕",
        "name": "さじ",
        "meaningEn": "Spoon"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "ハイ"
    ],
    "kunyomi": [
      "せ",
      "せい",
      "そむ・く",
      "そむ・ける"
    ],
    "meaningEn": "Stature, Height, Back",
    "meaningMy": "ကျောကုန်း / အရပ်အမောင်း",
    "examples": [
      {
        "word": "背中",
        "reading": "せなか",
        "meaningEn": "Back",
        "meaningMy": "ကျောကုန်း",
        "sentenceJa": "すみませんが、ちょっと手伝ってください。",
        "sentenceEn": "Example context featuring 背中 (Back)."
      },
      {
        "word": "背景",
        "reading": "はいけい",
        "meaningEn": "Background / context",
        "meaningMy": "နောက်ခံအကြောင်းတရား",
        "sentenceJa": "今回のアンケートは、日本語を学ぶ留学生を対象として実施されました。",
        "sentenceEn": "Example context featuring 背景 (Background / context)."
      },
      {
        "word": "背任罪",
        "reading": "はいにんざい",
        "meaningEn": "Breach of trust crime",
        "meaningMy": "ယုံကြည်အပ်နှံမှုကိုဖောက်ဖျက်မှုရာဇဝတ်မှု",
        "sentenceJa": "昨年度の業績に比べて、今年度は輸出事業が著しい伸びを見せている。",
        "sentenceEn": "Example context featuring 背任罪 (Breach of trust crime)."
      }
    ]
  },
  "置": {
    "char": "置",
    "level": "N3",
    "strokes": 13,
    "radical": "罒",
    "radicalName": "あみがしら",
    "radicalMeaning": "Net",
    "components": [
      {
        "char": "罒",
        "name": "あみがしら",
        "meaningEn": "Net"
      },
      {
        "char": "直",
        "name": "ただちに",
        "meaningEn": "Straightaway"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "チ"
    ],
    "kunyomi": [
      "お・く",
      "お・き"
    ],
    "meaningEn": "Placement, Put, Set",
    "meaningMy": "ထားရှိခြင်း / နေရာချခြင်း",
    "examples": [
      {
        "word": "置きます",
        "reading": "おきます",
        "meaningEn": "To put / place",
        "meaningMy": "ထားသည်",
        "sentenceJa": "荷物はここに置いてもいいですか。",
        "sentenceEn": "Example context featuring 置きます (To put / place)."
      },
      {
        "word": "置く",
        "reading": "おく",
        "meaningEn": "To place / put",
        "meaningMy": "ထားသည်",
        "sentenceJa": "駅を出てこの道をまっすぐ行くと、郵便局があります。",
        "sentenceEn": "Example context featuring 置く (To place / put)."
      },
      {
        "word": "物置",
        "reading": "ものおき",
        "meaningEn": "Storage shed / storehouse",
        "meaningMy": "ပစ္စည်းသိုလှောင်ရုံ",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 物置 (Storage shed / storehouse)."
      }
    ]
  },
  "脱": {
    "char": "脱",
    "level": "N2",
    "strokes": 11,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "兌",
        "name": "よろこぶ",
        "meaningEn": "Exchange"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "ダツ"
    ],
    "kunyomi": [
      "ぬ・ぐ",
      "ぬ・げる"
    ],
    "meaningEn": "Undress, Removing, Escape From",
    "meaningMy": "ချွတ်ခြင်း / လွတ်မြောက်ခြင်း",
    "examples": [
      {
        "word": "脱ぎます",
        "reading": "ぬぎます",
        "meaningEn": "To take off (shoes/clothes)",
        "meaningMy": "ချွတ်သည် (အဝတ်/ဖိနပ်)",
        "sentenceJa": "靴を脱いで、スリッパを履いてください。",
        "sentenceEn": "Example context featuring 脱ぎます (To take off (shoes/clothes))."
      },
      {
        "word": "脱ぐ",
        "reading": "ぬぐ",
        "meaningEn": "To take off clothes",
        "meaningMy": "အဝတ်ချွတ်သည်",
        "sentenceJa": "明日もし曇りで雨が降ったら、山登りに行きません。",
        "sentenceEn": "Example context featuring 脱ぐ (To take off clothes)."
      },
      {
        "word": "脱出",
        "reading": "だっしゅつ",
        "meaningEn": "escape; breakout; extrication",
        "meaningMy": "လွတ်မြောက်ခြင်း/ထွက်ပြေးလွတ်မြောက်မှု",
        "sentenceJa": "罠にかかった動物が必死にもがいて、檻から脱出しようとしていた。",
        "sentenceEn": "Example context featuring 脱出 (escape; breakout; extrication)."
      }
    ]
  },
  "神": {
    "char": "神",
    "level": "N3",
    "strokes": 9,
    "radical": "礻",
    "radicalName": "しめすへん",
    "radicalMeaning": "Spirit left",
    "components": [
      {
        "char": "礻",
        "name": "しめすへん",
        "meaningEn": "Spirit left"
      },
      {
        "char": "申",
        "name": "もうす",
        "meaningEn": "Have The Honor To"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "シン",
      "ジン"
    ],
    "kunyomi": [
      "かみ",
      "かん",
      "こう"
    ],
    "meaningEn": "Gods, Mind, Soul",
    "meaningMy": "ဘုရား / နတ်ဘုရား / စိတ်ဝိညာဉ်",
    "examples": [
      {
        "word": "神社",
        "reading": "じんじゃ",
        "meaningEn": "Shinto shrine",
        "meaningMy": "ရှင်းတိုဘုရားကျောင်း",
        "sentenceJa": "日本で富士山に登ったことがあります。",
        "sentenceEn": "Example context featuring 神社 (Shinto shrine)."
      },
      {
        "word": "神輿",
        "reading": "みこし",
        "meaningEn": "Portable shrine",
        "meaningMy": "ပွဲတော်ထမ်းစင်နတ်ကွန်း",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 神輿 (Portable shrine)."
      },
      {
        "word": "精神",
        "reading": "せいしん",
        "meaningEn": "Mind / spirit / psyche",
        "meaningMy": "စိတ်ပိုင်းဆိုင်ရာစွမ်းရည်",
        "sentenceJa": "社会の公正さを維持するために、福祉制度の改革を進めるべきだ。",
        "sentenceEn": "Example context featuring 精神 (Mind / spirit / psyche)."
      }
    ]
  },
  "工": {
    "char": "工",
    "level": "N4",
    "strokes": 3,
    "radical": "工",
    "radicalName": "こう",
    "radicalMeaning": "Craft",
    "components": [
      {
        "char": "工",
        "name": "こう",
        "meaningEn": "Craft"
      }
    ],
    "onyomi": [
      "コウ",
      "ク",
      "グ"
    ],
    "kunyomi": [],
    "meaningEn": "Craft, Construction, Katakana E Radical (no. 48)",
    "meaningMy": "လက်မှုပညာ / ဆောက်လုပ်ရေး",
    "examples": [
      {
        "word": "工場",
        "reading": "こうじょう",
        "meaningEn": "Factory / plant",
        "meaningMy": "စက်ရုံ",
        "sentenceJa": "日本で富士山に登ったことがあります。",
        "sentenceEn": "Example context featuring 工場 (Factory / plant)."
      },
      {
        "word": "着工",
        "reading": "ちゃっこう",
        "meaningEn": "start of construction; breaking ground",
        "meaningMy": "စတင်ဆောက်လုပ်ခြင်း",
        "sentenceJa": "地域の安全性を確認しつつ、新しい橋の建設工事を着工した。",
        "sentenceEn": "Example context featuring 着工 (start of construction; breaking ground)."
      },
      {
        "word": "工夫",
        "reading": "くふう",
        "meaningEn": "device; scheme; inventive thinking; ingenuity",
        "meaningMy": "တီထွင်ကြံဆမှု/နည်းလမ်းရှာကြံမှု",
        "sentenceJa": "複雑な専門用語をできるだけ使わず、平易な表現で説明するよう工夫している。",
        "sentenceEn": "Example context featuring 工夫 (device; scheme; inventive thinking; ingenuity)."
      }
    ]
  },
  "布": {
    "char": "布",
    "level": "N2",
    "strokes": 5,
    "radical": "巾",
    "radicalName": "はば",
    "radicalMeaning": "Cloth / Towel",
    "components": [
      {
        "char": "巾",
        "name": "はば",
        "meaningEn": "Cloth / Towel"
      }
    ],
    "onyomi": [
      "フ"
    ],
    "kunyomi": [
      "ぬの"
    ],
    "meaningEn": "Linen, Cloth, Spread",
    "meaningMy": "အထည်စ / ဖြန့်ကြက်ခြင်း",
    "examples": [
      {
        "word": "布団",
        "reading": "ふとん",
        "meaningEn": "Futon bedding",
        "meaningMy": "မွေ့ရာ",
        "sentenceJa": "週末、みんなと日本語でたくさん話す。",
        "sentenceEn": "Example context featuring 布団 (Futon bedding)."
      },
      {
        "word": "財布",
        "reading": "さいふ",
        "meaningEn": "Wallet",
        "meaningMy": "ပိုက်ဆံအိတ်",
        "sentenceJa": "週末、みんなと日本語でたくさん話す。",
        "sentenceEn": "Example context featuring 財布 (Wallet)."
      },
      {
        "word": "湿布",
        "reading": "しっぷ",
        "meaningEn": "Compress / poultice",
        "meaningMy": "အကိုက်အခဲပျောက်ကပ်ခွာ",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 湿布 (Compress / poultice)."
      }
    ]
  },
  "筆": {
    "char": "筆",
    "level": "N2",
    "strokes": 12,
    "radical": "竹",
    "radicalName": "たけ",
    "radicalMeaning": "Bamboo",
    "components": [
      {
        "char": "竹",
        "name": "たけ",
        "meaningEn": "Bamboo"
      },
      {
        "char": "聿",
        "name": "ふで",
        "meaningEn": "Brush"
      },
      {
        "char": "⺕",
        "name": "たけ",
        "meaningEn": "Bamboo"
      }
    ],
    "onyomi": [
      "ヒツ"
    ],
    "kunyomi": [
      "ふで"
    ],
    "meaningEn": "Writing Brush, Writing, Painting Brush",
    "meaningMy": "စုတ်တံ / ခဲတံ",
    "examples": [
      {
        "word": "鉛筆",
        "reading": "えんぴつ",
        "meaningEn": "Pencil",
        "meaningMy": "ခဲတံ",
        "sentenceJa": "日本語はとても面白い言語だと思う。",
        "sentenceEn": "Example context featuring 鉛筆 (Pencil)."
      },
      {
        "word": "万年筆",
        "reading": "まんねんひつ",
        "meaningEn": "Fountain pen",
        "meaningMy": "မင်စမ်းဖောင်တိန်",
        "sentenceJa": "日本語はとても面白い言語だと思う。",
        "sentenceEn": "Example context featuring 万年筆 (Fountain pen)."
      },
      {
        "word": "筆者",
        "reading": "ひっしゃ",
        "meaningEn": "writer; author",
        "meaningMy": "စာရေးသူ",
        "sentenceJa": "筆者の最も伝えたい意見は、最後の段落に明確に述べられています。",
        "sentenceEn": "Example context featuring 筆者 (writer; author)."
      }
    ]
  },
  "遅": {
    "char": "遅",
    "level": "N3",
    "strokes": 12,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "尸",
        "name": "しかばね",
        "meaningEn": "Flag / Roof"
      },
      {
        "char": "羊",
        "name": "ひつじ",
        "meaningEn": "Sheep"
      },
      {
        "char": "䒑",
        "name": "䒑",
        "meaningEn": "Grass"
      }
    ],
    "onyomi": [
      "チ"
    ],
    "kunyomi": [
      "おく・れる",
      "おく・らす",
      "おそ・い"
    ],
    "meaningEn": "Slow, Late, Back",
    "meaningMy": "နှေးကွေးသော / နောက်ကျခြင်း",
    "examples": [
      {
        "word": "遅れる",
        "reading": "おくれる",
        "meaningEn": "To be late",
        "meaningMy": "နောက်ကျသည်",
        "sentenceJa": "約束の時間に少し遅れると言いました。",
        "sentenceEn": "Example context featuring 遅れる (To be late)."
      },
      {
        "word": "遅い",
        "reading": "おそい",
        "meaningEn": "Slow / late",
        "meaningMy": "နှေးသော / နောက်ကျသော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 遅い (Slow / late)."
      },
      {
        "word": "遅延",
        "reading": "ちえん",
        "meaningEn": "Delay / tardiness",
        "meaningMy": "နောက်ကျကြန့်ကြာမှု",
        "sentenceJa": "先生は日本語の授業で、学生たちに作文を書かせました。",
        "sentenceEn": "Example context featuring 遅延 (Delay / tardiness)."
      }
    ]
  },
  "眼": {
    "char": "眼",
    "level": "N2",
    "strokes": 11,
    "radical": "目",
    "radicalName": "め",
    "radicalMeaning": "Eye",
    "components": [
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      },
      {
        "char": "艮",
        "name": "うしとら",
        "meaningEn": "Northeast (oriental Zodiac)"
      }
    ],
    "onyomi": [
      "ガン",
      "ゲン"
    ],
    "kunyomi": [
      "まなこ",
      "め"
    ],
    "meaningEn": "Eyeball",
    "meaningMy": "မျက်စိ / မျက်လုံးအိမ်",
    "examples": [
      {
        "word": "眼鏡",
        "reading": "めがね",
        "meaningEn": "Eyeglasses",
        "meaningMy": "မျက်မှန်",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 眼鏡 (Eyeglasses)."
      },
      {
        "word": "眼科",
        "reading": "がんか",
        "meaningEn": "Ophthalmology eye clinic",
        "meaningMy": "မျက်စိဆေးခန်း",
        "sentenceJa": "最近の若い世代の会話では、多くの略語や言葉の省略が話題になっています。",
        "sentenceEn": "Example context featuring 眼科 (Ophthalmology eye clinic)."
      },
      {
        "word": "慧眼",
        "reading": "けいがん",
        "meaningEn": "Insight / keen discernment",
        "meaningMy": "စူးရှထက်မြက်သောအမြင်",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 慧眼 (Insight / keen discernment)."
      }
    ]
  },
  "曲": {
    "char": "曲",
    "level": "N3",
    "strokes": 6,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "廾",
        "name": "にじゅうあし",
        "meaningEn": "Two hands"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      }
    ],
    "onyomi": [
      "キョク"
    ],
    "kunyomi": [
      "ま・がる",
      "ま・げる",
      "くま"
    ],
    "meaningEn": "Bend, Music, Melody",
    "meaningMy": "ကွေးကောက်ခြင်း / တေးသီချင်း",
    "examples": [
      {
        "word": "曲がる",
        "reading": "まがる",
        "meaningEn": "To turn (plain)",
        "meaningMy": "ကွေ့သည်",
        "sentenceJa": "信号を右に曲がると、スーパーがあります。",
        "sentenceEn": "Example context featuring 曲がる (To turn (plain))."
      },
      {
        "word": "戯曲",
        "reading": "ぎきょく",
        "meaningEn": "Drama / theater play script",
        "meaningMy": "ဇာတ်ညွှန်းပြဇာတ်",
        "sentenceJa": "客観的な評価基準に基づいて、全社員の業績を公平に査定する。",
        "sentenceEn": "Example context featuring 戯曲 (Drama / theater play script)."
      },
      {
        "word": "交響曲",
        "reading": "こうきょうきょく",
        "meaningEn": "Symphony orchestra piece",
        "meaningMy": "ဆင်ဖိုနီဂီတသံစဉ်",
        "sentenceJa": "留学生を対象とした、日本文化を分かりやすく紹介する初心者向けガイドブックを作成した。",
        "sentenceEn": "Example context featuring 交響曲 (Symphony orchestra piece)."
      }
    ]
  },
  "優": {
    "char": "優",
    "level": "N3",
    "strokes": 17,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "憂",
        "name": "うれえる",
        "meaningEn": "Melancholy"
      },
      {
        "char": "百",
        "name": "もも",
        "meaningEn": "Hundred"
      }
    ],
    "onyomi": [
      "ユウ",
      "ウ"
    ],
    "kunyomi": [
      "やさ・しい",
      "すぐ・れる",
      "まさ・る"
    ],
    "meaningEn": "Tenderness, Excel, Surpass",
    "meaningMy": "ကြင်နာသော / ထူးချွန်သော",
    "examples": [
      {
        "word": "優しい",
        "reading": "やさしい",
        "meaningEn": "Gentle / kind",
        "meaningMy": "ကြင်နာသော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 優しい (Gentle / kind)."
      },
      {
        "word": "俳優",
        "reading": "はいゆう",
        "meaningEn": "actor; actress",
        "meaningMy": "သရုပ်ဆောင်/ရုပ်ရှင်မင်းသား/မင်းသမီး",
        "sentenceJa": "佐藤君は背が高くてスタイルが良いから、有名な俳優みたいだね。",
        "sentenceEn": "Example context featuring 俳優 (actor; actress)."
      },
      {
        "word": "優先席",
        "reading": "ゆうせんせき",
        "meaningEn": "Priority seating for elderly",
        "meaningMy": "ဦးစားပေးထိုင်ခုံ",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 優先席 (Priority seating for elderly)."
      }
    ]
  },
  "逃": {
    "char": "逃",
    "level": "N3",
    "strokes": 9,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "兆",
        "name": "きざす",
        "meaningEn": "Portent"
      },
      {
        "char": "儿",
        "name": "ひとあし",
        "meaningEn": "Human legs"
      },
      {
        "char": "冫",
        "name": "にすい",
        "meaningEn": "Ice"
      }
    ],
    "onyomi": [
      "トウ"
    ],
    "kunyomi": [
      "に・げる",
      "に・がす",
      "のが・す",
      "のが・れる"
    ],
    "meaningEn": "Escape, Flee, Shirk",
    "meaningMy": "ထွက်ပြေးခြင်း / ရှောင်လွှဲခြင်း",
    "examples": [
      {
        "word": "逃げる",
        "reading": "にげる",
        "meaningEn": "to run away; to escape",
        "meaningMy": "ထွက်ပြေးသည်",
        "sentenceJa": "警報が鳴ったら、荷物を持たずに急いで外へ逃げろ！",
        "sentenceEn": "Example context featuring 逃げる (to run away; to escape)."
      },
      {
        "word": "見逃す",
        "reading": "みのがす",
        "meaningEn": "To overlook / miss seeing",
        "meaningMy": "မျက်ခြည်ပြတ်လွတ်သွားသည်",
        "sentenceJa": "外国人観光客の視点から見ると、日本の駅の案内表示は非常に分かりやすい。",
        "sentenceEn": "Example context featuring 見逃す (To overlook / miss seeing)."
      },
      {
        "word": "逃げ出す",
        "reading": "にげだす",
        "meaningEn": "To run away / flee",
        "meaningMy": "ထွက်ပြေးလွတ်မြောက်သည်",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 逃げ出す (To run away / flee)."
      }
    ]
  },
  "預": {
    "char": "預",
    "level": "N2",
    "strokes": 13,
    "radical": "頁",
    "radicalName": "おおがい",
    "radicalMeaning": "Head / Page",
    "components": [
      {
        "char": "予",
        "name": "あらかじめ",
        "meaningEn": "Beforehand"
      },
      {
        "char": "マ",
        "name": "おおがい",
        "meaningEn": "Head / Page"
      },
      {
        "char": "了",
        "name": "りょう",
        "meaningEn": "Complete"
      }
    ],
    "onyomi": [
      "ヨ"
    ],
    "kunyomi": [
      "あず・ける",
      "あず・かる"
    ],
    "meaningEn": "Deposit, Custody, Leave With",
    "meaningMy": "အပ်နှံခြင်း / ထိန်းသိမ်းခြင်း",
    "examples": [
      {
        "word": "預ける",
        "reading": "あずける",
        "meaningEn": "To entrust / deposit (transitive)",
        "meaningMy": "အပ်နှံသည်",
        "sentenceJa": "駅から近ければ近いほど、通勤や買い物が便利になります。",
        "sentenceEn": "Example context featuring 預ける (To entrust / deposit (transitive))."
      },
      {
        "word": "預かる",
        "reading": "あずかる",
        "meaningEn": "To take custody of (intransitive)",
        "meaningMy": "ထိန်းသိမ်းစောင့်ရှောက်သည်",
        "sentenceJa": "駅から近ければ近いほど、通勤や買い物が便利になります。",
        "sentenceEn": "Example context featuring 預かる (To take custody of (intransitive))."
      },
      {
        "word": "荷物預かり",
        "reading": "にもつあずかり",
        "meaningEn": "Baggage storage",
        "meaningMy": "ခရီးဆောင်အိတ်အပ်နှံရာနေရာ",
        "sentenceJa": "先生は日本語の授業で、学生たちに作文を書かせました。",
        "sentenceEn": "Example context featuring 荷物預かり (Baggage storage)."
      }
    ]
  },
  "秘": {
    "char": "秘",
    "level": "N2",
    "strokes": 10,
    "radical": "禾",
    "radicalName": "のぎへん",
    "radicalMeaning": "Grain",
    "components": [
      {
        "char": "禾",
        "name": "のぎへん",
        "meaningEn": "Grain"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "ヒ"
    ],
    "kunyomi": [
      "ひ・める",
      "ひそ・か",
      "かく・す"
    ],
    "meaningEn": "Secret, Conceal",
    "meaningMy": "လျှို့ဝှက်ချက် / ဖုံးကွယ်ခြင်း",
    "examples": [
      {
        "word": "便秘",
        "reading": "べんぴ",
        "meaningEn": "Constipation",
        "meaningMy": "ဝမ်းချုပ်ခြင်း",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 便秘 (Constipation)."
      },
      {
        "word": "黙秘権",
        "reading": "もくひけん",
        "meaningEn": "Right to remain silent",
        "meaningMy": "နှုတ်ဆိတ်နေပိုင်ခွင့်",
        "sentenceJa": "短期間での過剰な成果を求めるあまり、深夜までの過酷な労働で心身の疲労が蓄積した。",
        "sentenceEn": "Example context featuring 黙秘権 (Right to remain silent)."
      },
      {
        "word": "神秘主義",
        "reading": "しんぴしゅぎ",
        "meaningEn": "Mysticism doctrine",
        "meaningMy": "ဆန်းကြယ်လျှို့ဝှက်ဝါဒ",
        "sentenceJa": "大敗するかと思いきや、終了直前に劇的な逆転ゴールが決まって勝利した。",
        "sentenceEn": "Example context featuring 神秘主義 (Mysticism doctrine)."
      }
    ]
  },
  "栄": {
    "char": "栄",
    "level": "N2",
    "strokes": 9,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "⺍",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "エイ",
      "ヨウ"
    ],
    "kunyomi": [
      "さか・える",
      "は・え",
      "ば・え",
      "は・える",
      "え"
    ],
    "meaningEn": "Flourish, Prosperity, Honor",
    "meaningMy": "စည်ပင်ဝပြောခြင်း / ဂုဏ်သိက္ခာ",
    "examples": [
      {
        "word": "栄養",
        "reading": "えいよう",
        "meaningEn": "Nutrition",
        "meaningMy": "အာဟာရ",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 栄養 (Nutrition)."
      },
      {
        "word": "栄養素",
        "reading": "えいようそ",
        "meaningEn": "Nutrient substance",
        "meaningMy": "အာဟာရဓာတ်",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 栄養素 (Nutrient substance)."
      },
      {
        "word": "虚栄心",
        "reading": "きょえいしん",
        "meaningEn": "Vanity / vainglory pride",
        "meaningMy": "အပေါ်ယံဂုဏ်မောက်မာလိုစိတ်",
        "sentenceJa": "大敗するかと思いきや、終了直前に劇的な逆転ゴールが決まって勝利した。",
        "sentenceEn": "Example context featuring 虚栄心 (Vanity / vainglory pride)."
      }
    ]
  },
  "養": {
    "char": "養",
    "level": "N2",
    "strokes": 15,
    "radical": "食",
    "radicalName": "しょく",
    "radicalMeaning": "Food / Eat",
    "components": [
      {
        "char": "羊",
        "name": "ひつじ",
        "meaningEn": "Sheep"
      },
      {
        "char": "䒑",
        "name": "䒑",
        "meaningEn": "Grass"
      },
      {
        "char": "食",
        "name": "しょく",
        "meaningEn": "Food / Eat"
      }
    ],
    "onyomi": [
      "ヨウ",
      "リョウ"
    ],
    "kunyomi": [
      "やしな・う"
    ],
    "meaningEn": "Foster, Bring Up, Rear",
    "meaningMy": "မွေးမြူခြင်း / အာဟာရဖြည့်ခြင်း",
    "examples": [
      {
        "word": "栄養",
        "reading": "えいよう",
        "meaningEn": "Nutrition",
        "meaningMy": "အာဟာရ",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 栄養 (Nutrition)."
      },
      {
        "word": "教養",
        "reading": "きょうよう",
        "meaningEn": "Cultivation / culture / education",
        "meaningMy": "ယဉ်ကျေးသောအသိပညာ",
        "sentenceJa": "日常会話が理解できる程度の日本語能力を身につけたいです。",
        "sentenceEn": "Example context featuring 教養 (Cultivation / culture / education)."
      },
      {
        "word": "栄養素",
        "reading": "えいようそ",
        "meaningEn": "Nutrient substance",
        "meaningMy": "အာဟာရဓာတ်",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 栄養素 (Nutrient substance)."
      }
    ]
  },
  "燃": {
    "char": "燃",
    "level": "N2",
    "strokes": 16,
    "radical": "火",
    "radicalName": "ひ",
    "radicalMeaning": "Fire",
    "components": [
      {
        "char": "火",
        "name": "ひ",
        "meaningEn": "Fire"
      },
      {
        "char": "然",
        "name": "しか",
        "meaningEn": "Sort Of Thing"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "ネン"
    ],
    "kunyomi": [
      "も・える",
      "も・やす",
      "も・す"
    ],
    "meaningEn": "Burn, Blaze, Glow",
    "meaningMy": "မီးလောင်ခြင်း / လောင်ကျွမ်းခြင်း",
    "examples": [
      {
        "word": "燃えるゴミ",
        "reading": "もえるゴミ",
        "meaningEn": "Burnable trash",
        "meaningMy": "မီးရှို့နိုင်သောအမှိုက်",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring 燃えるゴミ (Burnable trash)."
      },
      {
        "word": "燃えないゴミ",
        "reading": "もえないゴミ",
        "meaningEn": "Non-burnable trash",
        "meaningMy": "မီးမလောင်သောအမှိုက်",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring 燃えないゴミ (Non-burnable trash)."
      },
      {
        "word": "燃える",
        "reading": "もえる",
        "meaningEn": "to burn; to be flammable",
        "meaningMy": "လောင်ကျွမ်းသည်/မီးလောင်လွယ်သည်",
        "sentenceJa": "乾燥した冬の季節は火事が発生しやすく、燃えやすい枯れ草に注意が必要です。",
        "sentenceEn": "Example context featuring 燃える (to burn; to be flammable)."
      }
    ]
  },
  "到": {
    "char": "到",
    "level": "N3",
    "strokes": 8,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "至",
        "name": "いたる",
        "meaningEn": "Climax"
      },
      {
        "char": "厶",
        "name": "む",
        "meaningEn": "Private"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      }
    ],
    "onyomi": [
      "トウ"
    ],
    "kunyomi": [
      "いた・る"
    ],
    "meaningEn": "Arrival, Proceed, Reach",
    "meaningMy": "ရောက်ရှိခြင်း / ဆိုက်ရောက်ခြင်း",
    "examples": [
      {
        "word": "到着する",
        "reading": "とうちゃくする",
        "meaningEn": "to arrive; to reach a destination",
        "meaningMy": "ဆိုက်ရောက်သည်",
        "sentenceJa": "田中さんはたった今空港に到着したところだそうです。",
        "sentenceEn": "Example context featuring 到着する (to arrive; to reach a destination)."
      },
      {
        "word": "到着",
        "reading": "とうちゃく",
        "meaningEn": "arrival",
        "meaningMy": "ဆိုက်ရောက်ခြင်း",
        "sentenceJa": "現地に到着し次第、すぐに担当者へ電話でご報告いたします。",
        "sentenceEn": "Example context featuring 到着 (arrival)."
      },
      {
        "word": "到底",
        "reading": "とうてい",
        "meaningEn": "Possibly cannot (with neg)",
        "meaningMy": "မည်သို့မျှမဖြစ်နိုင်",
        "sentenceJa": "体力の限界を感じたときは、無理をせずに休息を取るほかない。",
        "sentenceEn": "Example context featuring 到底 (Possibly cannot (with neg))."
      }
    ]
  },
  "継": {
    "char": "継",
    "level": "N2",
    "strokes": 13,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "米",
        "name": "こめ",
        "meaningEn": "Rice"
      }
    ],
    "onyomi": [
      "ケイ"
    ],
    "kunyomi": [
      "つ・ぐ",
      "まま"
    ],
    "meaningEn": "Inherit, Succeed, Continue",
    "meaningMy": "ဆက်ခံခြင်း / ဆက်လက်လုပ်ဆောင်ခြင်း",
    "examples": [
      {
        "word": "継続する",
        "reading": "けいぞくする",
        "meaningEn": "to continue; to persist; to carry on",
        "meaningMy": "ဆက်လက်လုပ်ဆောင်သည်",
        "sentenceJa": "語学学習において何よりも大切なのは、諦めずに毎日継続することです。",
        "sentenceEn": "Example context featuring 継続する (to continue; to persist; to carry on)."
      },
      {
        "word": "受け継ぐ",
        "reading": "うけつぐ",
        "meaningEn": "To inherit / take over heritage",
        "meaningMy": "အမွေဆက်ခံယူသည်",
        "sentenceJa": "部長は部下に対して、安全確認を徹底するように言った。",
        "sentenceEn": "Example context featuring 受け継ぐ (To inherit / take over heritage)."
      },
      {
        "word": "継続",
        "reading": "けいぞく",
        "meaningEn": "continuation, persistence",
        "meaningMy": "စဉ်ဆက်မပြတ်လုပ်ဆောင်ခြင်း",
        "sentenceJa": "若くて体力があるうちに、海外での生活など様々な挑戦を体験するべきだ。",
        "sentenceEn": "Example context featuring 継続 (continuation, persistence)."
      }
    ]
  },
  "想": {
    "char": "想",
    "level": "N3",
    "strokes": 13,
    "radical": "心",
    "radicalName": "こころ",
    "radicalMeaning": "Heart",
    "components": [
      {
        "char": "相",
        "name": "あい",
        "meaningEn": "Inter-"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      }
    ],
    "onyomi": [
      "ソウ",
      "ソ"
    ],
    "kunyomi": [
      "おも・う"
    ],
    "meaningEn": "Concept, Think, Idea",
    "meaningMy": "တွေးမြင်ချက် / စိတ်ကူး",
    "examples": [
      {
        "word": "理想",
        "reading": "りそう",
        "meaningEn": "Ideal",
        "meaningMy": "စံပြစံနမူနာ",
        "sentenceJa": "日常会話が理解できる程度の日本語能力を身につけたいです。",
        "sentenceEn": "Example context featuring 理想 (Ideal)."
      },
      {
        "word": "予想",
        "reading": "よそう",
        "meaningEn": "expectation; anticipation; forecast",
        "meaningMy": "ကြိုတင်ခန့်မှန်းချက်",
        "sentenceJa": "当初の予想に反して、新製品は発売初日から爆発的な人気を博した。",
        "sentenceEn": "Example context featuring 予想 (expectation; anticipation; forecast)."
      },
      {
        "word": "仮想現実",
        "reading": "かそうげんじつ",
        "meaningEn": "Virtual reality (VR)",
        "meaningMy": "အတုမဲ့လက်တွေ့ဘဝ",
        "sentenceJa": "留学生を対象とした、日本文化を分かりやすく紹介する初心者向けガイドブックを作成した。",
        "sentenceEn": "Example context featuring 仮想現実 (Virtual reality (VR))."
      }
    ]
  },
  "密": {
    "char": "密",
    "level": "N2",
    "strokes": 11,
    "radical": "宀",
    "radicalName": "うかんむり",
    "radicalMeaning": "Roof",
    "components": [
      {
        "char": "宓",
        "name": "やすらか",
        "meaningEn": "Quiet"
      },
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      }
    ],
    "onyomi": [
      "ミツ"
    ],
    "kunyomi": [
      "ひそ・か"
    ],
    "meaningEn": "Secrecy, Density (pop), Minuteness",
    "meaningMy": "သိပ်သည်းသော / လျှို့ဝှက်သော",
    "examples": [
      {
        "word": "親密",
        "reading": "しんみつ",
        "meaningEn": "Intimate / close",
        "meaningMy": "ရင်းနှီးကျွမ်းဝင်သော",
        "sentenceJa": "夏の暑い日には、冷たいスイカを食べるに限ります。",
        "sentenceEn": "Example context featuring 親密 (Intimate / close)."
      },
      {
        "word": "骨密度",
        "reading": "こつみつど",
        "meaningEn": "Bone mineral density",
        "meaningMy": "အရိုးသိပ်သည်းဆ",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 骨密度 (Bone mineral density)."
      },
      {
        "word": "過密",
        "reading": "かみつ",
        "meaningEn": "Overcrowded / Tight schedule",
        "meaningMy": "ကြပ်ညပ်လွန်းသော",
        "sentenceJa": "批判を恐れて沈黙するどころか、彼は公の場で堂々と不正を告発した。",
        "sentenceEn": "Example context featuring 過密 (Overcrowded / Tight schedule)."
      }
    ]
  },
  "催": {
    "char": "催",
    "level": "N2",
    "strokes": 13,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "崔",
        "name": "がけ",
        "meaningEn": "Cliff"
      },
      {
        "char": "山",
        "name": "やま",
        "meaningEn": "Mountain"
      }
    ],
    "onyomi": [
      "サイ"
    ],
    "kunyomi": [
      "もよう・す",
      "もよお・す"
    ],
    "meaningEn": "Sponsor, Hold (a Meeting), Give (a Dinner)",
    "meaningMy": "ကျင်းပခြင်း / တိုက်တွန်းခြင်း",
    "examples": [
      {
        "word": "開催",
        "reading": "かいさい",
        "meaningEn": "holding (a meeting, exhibition, event); hosting",
        "meaningMy": "ကျင်းပခြင်း/ပြုလုပ်ခြင်း",
        "sentenceJa": "国際フォーラムの開催に際して、世界各国から著名な専門家が集まった。",
        "sentenceEn": "Example context featuring 開催 (holding (a meeting, exhibition, event); hosting)."
      },
      {
        "word": "催し",
        "reading": "もよおし",
        "meaningEn": "event; gathering; festivities",
        "meaningMy": "အခမ်းအနား/ပွဲလမ်းသဘင်",
        "sentenceJa": "盆踊りをはじめとする伝統的な夏の催しに、多くの地域住民が集まった。",
        "sentenceEn": "Example context featuring 催し (event; gathering; festivities)."
      },
      {
        "word": "催促",
        "reading": "さいそく",
        "meaningEn": "urging, pressing",
        "meaningMy": "အမြန်တောင်းဆိုသတိပေးခြင်း",
        "sentenceJa": "納期が迫っていたので、取引先に納品を急ぐように催促の電話で頼んだ。",
        "sentenceEn": "Example context featuring 催促 (urging, pressing)."
      }
    ]
  },
  "蓄": {
    "char": "蓄",
    "level": "N2",
    "strokes": 13,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "畜",
        "name": "ちく",
        "meaningEn": "Livestock"
      },
      {
        "char": "玄",
        "name": "げん",
        "meaningEn": "Profound / Dark"
      }
    ],
    "onyomi": [
      "チク"
    ],
    "kunyomi": [
      "たくわ・える"
    ],
    "meaningEn": "Amass, Raise, Hoard",
    "meaningMy": "စုဆောင်းသိုလှောင်ခြင်း",
    "examples": [
      {
        "word": "蓄積",
        "reading": "ちくせき",
        "meaningEn": "accumulation; piling up; store",
        "meaningMy": "စုဆောင်းမိခြင်း/စုပုံလာခြင်း",
        "sentenceJa": "長時間の残業が続くと、知らず知らずのうちに疲労が蓄積してしまう。",
        "sentenceEn": "Example context featuring 蓄積 (accumulation; piling up; store)."
      },
      {
        "word": "蓄え",
        "reading": "たくわえ",
        "meaningEn": "store; savings; reserve; supply",
        "meaningMy": "စုဆောင်းထားသောအရာ/သိုလှောင်ထားမှု",
        "sentenceJa": "将来の不測の事態に備えて、十分な資金の蓄えを準備しておくことが賢明だ。",
        "sentenceEn": "Example context featuring 蓄え (store; savings; reserve; supply)."
      },
      {
        "word": "蓄電設備",
        "reading": "ちくでんせつび",
        "meaningEn": "Electrical battery energy storage equipment",
        "meaningMy": "လျှပ်စစ်သိုလှောင်ကိရိယာစနစ်",
        "sentenceJa": "分かりやすく説明するために、身近な実例をいくつか挙げてください。",
        "sentenceEn": "Example context featuring 蓄電設備 (Electrical battery energy storage equipment)."
      }
    ]
  },
  "刑": {
    "char": "刑",
    "level": "N2",
    "strokes": 6,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "开",
        "name": "开",
        "meaningEn": "Open"
      },
      {
        "char": "干",
        "name": "ほす",
        "meaningEn": "Dry"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "ケイ"
    ],
    "kunyomi": [],
    "meaningEn": "Punish, Penalty, Sentence",
    "meaningMy": "ပြစ်ဒဏ် / အပြစ်ပေးခြင်း",
    "examples": [
      {
        "word": "刑務所",
        "reading": "けいむしょ",
        "meaningEn": "Prison / penitentiary",
        "meaningMy": "အကျဉ်းထောင်",
        "sentenceJa": "客観的な評価基準に基づいて、全社員の業績を公平に査定する。",
        "sentenceEn": "Example context featuring 刑務所 (Prison / penitentiary)."
      },
      {
        "word": "死刑",
        "reading": "しけい",
        "meaningEn": "Death penalty / capital punishment",
        "meaningMy": "သေဒဏ်",
        "sentenceJa": "短期間での過剰な成果を求めるあまり、深夜までの過酷な労働で心身の疲労が蓄積した。",
        "sentenceEn": "Example context featuring 死刑 (Death penalty / capital punishment)."
      },
      {
        "word": "実刑",
        "reading": "じっけい",
        "meaningEn": "Unsuspended sentence served",
        "meaningMy": "ထောင်ဒဏ်ကျခံစေခြင်း",
        "sentenceJa": "今月末日を限りに、創業から半世紀続いた老舗喫茶店が閉店することになった。",
        "sentenceEn": "Example context featuring 実刑 (Unsuspended sentence served)."
      }
    ]
  },
  "量": {
    "char": "量",
    "level": "N2",
    "strokes": 12,
    "radical": "里",
    "radicalName": "さと",
    "radicalMeaning": "Village",
    "components": [
      {
        "char": "旦",
        "name": "あきらか",
        "meaningEn": "Daybreak"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "リョウ"
    ],
    "kunyomi": [
      "はか・る"
    ],
    "meaningEn": "Quantity, Measure, Weight",
    "meaningMy": "ပမာဏ / အလေးချိန်တိုင်းတာခြင်း",
    "examples": [
      {
        "word": "内容量",
        "reading": "ないようりょう",
        "meaningEn": "Net content volume / weight",
        "meaningMy": "အသားတင်ပါဝင်မှုပမာဏ",
        "sentenceJa": "子供たちに夢や希望を与えるような素晴らしい本を贈りたい。",
        "sentenceEn": "Example context featuring 内容量 (Net content volume / weight)."
      },
      {
        "word": "裁量",
        "reading": "さいりょう",
        "meaningEn": "Discretion / independent judgment",
        "meaningMy": "မိမိဆင်ခြင်တုံတရားဖြင့်ဆုံးဖြတ်ပိုင်ခွင့်",
        "sentenceJa": "玄関のドアを開けたとたんに、冷たい冬の風が吹き込んできて一瞬で体が震えた。",
        "sentenceEn": "Example context featuring 裁量 (Discretion / independent judgment)."
      },
      {
        "word": "排出量",
        "reading": "はいしゅつりょう",
        "meaningEn": "Emission volume amount",
        "meaningMy": "စွန့်ထုတ်မှုပမာဏ",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 排出量 (Emission volume amount)."
      }
    ]
  },
  "諸": {
    "char": "諸",
    "level": "N2",
    "strokes": 15,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "者",
        "name": "もの",
        "meaningEn": "Someone"
      }
    ],
    "onyomi": [
      "ショ"
    ],
    "kunyomi": [
      "もろ"
    ],
    "meaningEn": "Various, Many, Several",
    "meaningMy": "အမျိုးမျိုးသော / အထွေထွေ",
    "examples": [
      {
        "word": "諸問題",
        "reading": "しょもんだい",
        "meaningEn": "Various problems / manifold issues",
        "meaningMy": "ပြဿနာအရပ်ရပ်",
        "sentenceJa": "絶対的な自信があっても、事前の準備なしに1日で高度なプログラミング言語をマスターできっこない。",
        "sentenceEn": "Example context featuring 諸問題 (Various problems / manifold issues)."
      },
      {
        "word": "諸事情",
        "reading": "しょじじょう",
        "meaningEn": "Various circumstances / reasons",
        "meaningMy": "အကြောင်းကိစ္စအမျိုးမျိုး",
        "sentenceJa": "絶対的な自信があっても、事前の準備なしに1日で高度なプログラミング言語をマスターできっこない。",
        "sentenceEn": "Example context featuring 諸事情 (Various circumstances / reasons)."
      },
      {
        "word": "諸外国",
        "reading": "しょがいこく",
        "meaningEn": "Various foreign nations",
        "meaningMy": "နိုင်ငံတကာတိုင်းပြည်များ",
        "sentenceJa": "絶対的な自信があっても、事前の準備なしに1日で高度なプログラミング言語をマスターできっこない。",
        "sentenceEn": "Example context featuring 諸外国 (Various foreign nations)."
      }
    ]
  },
  "枚": {
    "char": "枚",
    "level": "N2",
    "strokes": 8,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "攵",
        "name": "のぶん",
        "meaningEn": "Strike / Action"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      }
    ],
    "onyomi": [
      "マイ",
      "バイ"
    ],
    "kunyomi": [],
    "meaningEn": "Sheet Of..., Counter For Flat Thin Objects Or Sheets",
    "meaningMy": "အချပ်အရေအတွက်",
    "examples": [
      {
        "word": "一枚",
        "reading": "いちまい",
        "meaningEn": "One flat sheet",
        "meaningMy": "တစ်ရွက်",
        "sentenceJa": "毎朝、電車で学校へ行きます。",
        "sentenceEn": "Example context featuring 一枚 (One flat sheet)."
      },
      {
        "word": "二枚",
        "reading": "にまい",
        "meaningEn": "Two flat sheets",
        "meaningMy": "နှစ်ရွက်",
        "sentenceJa": "毎朝、電車で学校へ行きます。",
        "sentenceEn": "Example context featuring 二枚 (Two flat sheets)."
      },
      {
        "word": "三枚",
        "reading": "さんまい",
        "meaningEn": "Three flat sheets",
        "meaningMy": "သုံးရွက်",
        "sentenceJa": "毎朝、電車で学校へ行きます。",
        "sentenceEn": "Example context featuring 三枚 (Three flat sheets)."
      }
    ]
  },
  "毎": {
    "char": "毎",
    "level": "N5",
    "strokes": 6,
    "radical": "毋",
    "radicalName": "なかれ",
    "radicalMeaning": "Do not",
    "components": [
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "毋",
        "name": "なかれ",
        "meaningEn": "Do not"
      }
    ],
    "onyomi": [
      "マイ"
    ],
    "kunyomi": [
      "ごと",
      "ごと・に"
    ],
    "meaningEn": "Every",
    "meaningMy": "တိုင်း / နေ့စဉ်မပြတ်",
    "examples": [
      {
        "word": "毎日",
        "reading": "まいにち",
        "meaningEn": "Every day",
        "meaningMy": "နေ့တိုင်း",
        "sentenceJa": "りんごを三つとみかんを五つ買いました。",
        "sentenceEn": "Example context featuring 毎日 (Every day)."
      },
      {
        "word": "毎週",
        "reading": "まいしゅう",
        "meaningEn": "Every week",
        "meaningMy": "အပတ်တိုင်း",
        "sentenceJa": "りんごを三つとみかんを五つ買いました。",
        "sentenceEn": "Example context featuring 毎週 (Every week)."
      },
      {
        "word": "毎月",
        "reading": "まいつき",
        "meaningEn": "Every month",
        "meaningMy": "လတိုင်း",
        "sentenceJa": "りんごを三つとみかんを五つ買いました。",
        "sentenceEn": "Example context featuring 毎月 (Every month)."
      }
    ]
  },
  "司": {
    "char": "司",
    "level": "N2",
    "strokes": 5,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "シ"
    ],
    "kunyomi": [
      "つかさど・る"
    ],
    "meaningEn": "Director, Official, Govt Office",
    "meaningMy": "အုပ်ချုပ်သူ / ဌာနမှူး",
    "examples": [
      {
        "word": "上司",
        "reading": "じょうし",
        "meaningEn": "Supervisor / boss",
        "meaningMy": "အထက်လူကြီး",
        "sentenceJa": "私は新しいパソコンがほしいです。",
        "sentenceEn": "Example context featuring 上司 (Supervisor / boss)."
      },
      {
        "word": "寿司",
        "reading": "すし",
        "meaningEn": "Sushi",
        "meaningMy": "ဆူရှီ",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 寿司 (Sushi)."
      },
      {
        "word": "司会",
        "reading": "しかい",
        "meaningEn": "Master of ceremonies / MC",
        "meaningMy": "အခမ်းအနားမှူး",
        "sentenceJa": "二つの計画を並行して進めながら、同時に進行状況を確認する習慣をつけている。",
        "sentenceEn": "Example context featuring 司会 (Master of ceremonies / MC)."
      }
    ]
  },
  "刻": {
    "char": "刻",
    "level": "N3",
    "strokes": 8,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "亥",
        "name": "い",
        "meaningEn": "Sign Of The Hog"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "コク"
    ],
    "kunyomi": [
      "きざ・む",
      "きざ・み"
    ],
    "meaningEn": "Engrave, Cut Fine, Chop",
    "meaningMy": "ထွင်းထုခြင်း / နုတ်နုတ်စဉ်းခြင်း",
    "examples": [
      {
        "word": "時刻表",
        "reading": "じこくひょう",
        "meaningEn": "Timetable",
        "meaningMy": "အချိန်ဇယား",
        "sentenceJa": "駅で電車の時刻表をもらってもいいですか。",
        "sentenceEn": "Example context featuring 時刻表 (Timetable)."
      },
      {
        "word": "刻む",
        "reading": "きざむ",
        "meaningEn": "To chop / mince",
        "meaningMy": "နုပ်နုပ်စင်းသည်",
        "sentenceJa": "このスマートフォンの画面は丈夫で、落としても壊れにくいです。",
        "sentenceEn": "Example context featuring 刻む (To chop / mince)."
      },
      {
        "word": "遅刻",
        "reading": "ちこく",
        "meaningEn": "Tardiness / being late",
        "meaningMy": "နောက်ကျခြင်း",
        "sentenceJa": "将来日本の大学に入学するために、毎日四時間日本語を勉強しています。",
        "sentenceEn": "Example context featuring 遅刻 (Tardiness / being late)."
      }
    ]
  },
  "病": {
    "char": "病",
    "level": "N4",
    "strokes": 10,
    "radical": "疒",
    "radicalName": "やまいだれ",
    "radicalMeaning": "Sickness",
    "components": [
      {
        "char": "疒",
        "name": "やまいだれ",
        "meaningEn": "Sickness"
      },
      {
        "char": "丙",
        "name": "ひのえ",
        "meaningEn": "Third Class"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "ビョウ",
      "ヘイ"
    ],
    "kunyomi": [
      "や・む",
      "や・み",
      "やまい"
    ],
    "meaningEn": "Ill, Sick",
    "meaningMy": "ဖျားနာခြင်း / ရောဂါ",
    "examples": [
      {
        "word": "病院",
        "reading": "びょういん",
        "meaningEn": "Hospital / Clinic",
        "meaningMy": "ဆေးရုံ",
        "sentenceJa": "今日、病院へ行って薬をもらわなければなりません。",
        "sentenceEn": "Example context featuring 病院 (Hospital / Clinic)."
      },
      {
        "word": "病気",
        "reading": "びょうき",
        "meaningEn": "Illness / Sickness",
        "meaningMy": "ရောဂါ / နေမကောင်းဖြစ်ခြင်း",
        "sentenceJa": "風邪の病気で熱が三十八度ありますから、病院へ行ったほうがいいです。",
        "sentenceEn": "Example context featuring 病気 (Illness / Sickness)."
      },
      {
        "word": "臆病",
        "reading": "おくびょう",
        "meaningEn": "Cowardly / timid",
        "meaningMy": "သတ္တိကြောင်သော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 臆病 (Cowardly / timid)."
      }
    ]
  },
  "掃": {
    "char": "掃",
    "level": "N2",
    "strokes": 11,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "帚",
        "name": "ほうき",
        "meaningEn": "Broom"
      },
      {
        "char": "⺕",
        "name": "てへん",
        "meaningEn": "Hand left"
      }
    ],
    "onyomi": [
      "ソウ",
      "シュ"
    ],
    "kunyomi": [
      "は・く"
    ],
    "meaningEn": "Sweep, Brush",
    "meaningMy": "တံမြက်စည်းလှဲခြင်း / သန့်ရှင်းခြင်း",
    "examples": [
      {
        "word": "掃除します",
        "reading": "そうじします",
        "meaningEn": "To clean (a room)",
        "meaningMy": "သန့်ရှင်းရေးလုပ်သည်",
        "sentenceJa": "休みの日に一人で部屋をきれいに掃除したことがあります。",
        "sentenceEn": "Example context featuring 掃除します (To clean (a room))."
      },
      {
        "word": "掃除",
        "reading": "そうじ",
        "meaningEn": "Cleaning",
        "meaningMy": "သန့်ရှင်းရေး",
        "sentenceJa": "休みの日は部屋を掃除したり、洗濯したりします。",
        "sentenceEn": "Example context featuring 掃除 (Cleaning)."
      },
      {
        "word": "掃除機",
        "reading": "そうじき",
        "meaningEn": "Vacuum cleaner",
        "meaningMy": "ဖုန်စုပ်စက်",
        "sentenceJa": "週末、みんなと日本語でたくさん話す。",
        "sentenceEn": "Example context featuring 掃除機 (Vacuum cleaner)."
      }
    ]
  },
  "弱": {
    "char": "弱",
    "level": "N2",
    "strokes": 10,
    "radical": "弓",
    "radicalName": "ゆみ",
    "radicalMeaning": "Bow",
    "components": [
      {
        "char": "弓",
        "name": "ゆみ",
        "meaningEn": "Bow"
      },
      {
        "char": "冫",
        "name": "にすい",
        "meaningEn": "Ice"
      }
    ],
    "onyomi": [
      "ジャク"
    ],
    "kunyomi": [
      "よわ・い",
      "よわ・る",
      "よわ・まる",
      "よわ・める"
    ],
    "meaningEn": "Weak, Frail",
    "meaningMy": "အားနည်းသော / ပျော့ညံ့သော",
    "examples": [
      {
        "word": "弱い",
        "reading": "よわい",
        "meaningEn": "Weak",
        "meaningMy": "အားနည်းသော",
        "sentenceJa": "私はお酒があまり飲めなくて、とても弱いです。",
        "sentenceEn": "Example context featuring 弱い (Weak)."
      },
      {
        "word": "脆弱",
        "reading": "ぜいじゃく",
        "meaningEn": "Fragile / vulnerable / brittle",
        "meaningMy": "အားနည်းထိခိုက်လွယ်သော",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 脆弱 (Fragile / vulnerable / brittle)."
      },
      {
        "word": "脆弱性",
        "reading": "ぜいじゃくせい",
        "meaningEn": "System software vulnerability",
        "meaningMy": "လုံခြုံရေးအားနည်းချက်",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 脆弱性 (System software vulnerability)."
      }
    ]
  },
  "荷": {
    "char": "荷",
    "level": "N2",
    "strokes": 10,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "何",
        "name": "なに",
        "meaningEn": "What"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      }
    ],
    "onyomi": [
      "カ"
    ],
    "kunyomi": [
      "に"
    ],
    "meaningEn": "Baggage, Shoulder-pole Load, Bear (a Burden)",
    "meaningMy": "ခရီးဆောင်အိတ် / ဝန်စည်စလယ်",
    "examples": [
      {
        "word": "荷物",
        "reading": "にもつ",
        "meaningEn": "Baggage / luggage",
        "meaningMy": "အထုပ်အပိုး",
        "sentenceJa": "週末、みんなと日本語でたくさん話す。",
        "sentenceEn": "Example context featuring 荷物 (Baggage / luggage)."
      },
      {
        "word": "荷物預かり",
        "reading": "にもつあずかり",
        "meaningEn": "Baggage storage",
        "meaningMy": "ခရီးဆောင်အိတ်အပ်နှံရာနေရာ",
        "sentenceJa": "先生は日本語の授業で、学生たちに作文を書かせました。",
        "sentenceEn": "Example context featuring 荷物預かり (Baggage storage)."
      },
      {
        "word": "荷札",
        "reading": "にふだ",
        "meaningEn": "Baggage tag / label",
        "meaningMy": "လိပ်စာကတ်ပြား",
        "sentenceJa": "二つの計画を並行して進めながら、同時に進行状況を確認する習慣をつけている。",
        "sentenceEn": "Example context featuring 荷札 (Baggage tag / label)."
      }
    ]
  },
  "束": {
    "char": "束",
    "level": "N3",
    "strokes": 7,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ソク"
    ],
    "kunyomi": [
      "たば",
      "たば・ねる",
      "つか",
      "つか・ねる"
    ],
    "meaningEn": "Bundle, Sheaf, Ream",
    "meaningMy": "စည်းနှောင်ခြင်း / အစည်း",
    "examples": [
      {
        "word": "約束",
        "reading": "やくそく",
        "meaningEn": "Promise / Appointment",
        "meaningMy": "ကတိ / ချိန်းဆိုချက်",
        "sentenceJa": "約束の時間に少し遅れると言いました。",
        "sentenceEn": "Example context featuring 約束 (Promise / Appointment)."
      },
      {
        "word": "約束する",
        "reading": "やくそくする",
        "meaningEn": "To make a promise",
        "meaningMy": "ကတိပြုသည်",
        "sentenceJa": "私の休日の趣味は、公園の美しい風景をスケッチブックに描くことです。",
        "sentenceEn": "Example context featuring 約束する (To make a promise)."
      },
      {
        "word": "結束バンド",
        "reading": "けっそくバンド",
        "meaningEn": "Cable tie strap",
        "meaningMy": "ကြိုးစည်းကြိုး",
        "sentenceJa": "十分な事前準備を終えたあとで、本番のプレゼンテーションに臨んだ。",
        "sentenceEn": "Example context featuring 結束バンド (Cable tie strap)."
      }
    ]
  },
  "被": {
    "char": "被",
    "level": "N2",
    "strokes": 10,
    "radical": "衤",
    "radicalName": "ころもへん",
    "radicalMeaning": "Clothes left",
    "components": [
      {
        "char": "衤",
        "name": "ころもへん",
        "meaningEn": "Clothes left"
      },
      {
        "char": "皮",
        "name": "けがわ",
        "meaningEn": "Skin"
      }
    ],
    "onyomi": [
      "ヒ"
    ],
    "kunyomi": [
      "こうむ・る",
      "おお・う",
      "かぶ・る",
      "かぶ・せる"
    ],
    "meaningEn": "Incur, Cover, Veil",
    "meaningMy": "ခံရခြင်း / ဖုံးအုပ်ခြင်း",
    "examples": [
      {
        "word": "被る",
        "reading": "かぶる",
        "meaningEn": "To put on hat",
        "meaningMy": "ဦးထုပ်ဆောင်းသည်",
        "sentenceJa": "明日もし曇りで雨が降ったら、山登りに行きません。",
        "sentenceEn": "Example context featuring 被る (To put on hat)."
      },
      {
        "word": "被害",
        "reading": "ひがい",
        "meaningEn": "damage; harm; casualty; injury",
        "meaningMy": "ထိခိုက်နစ်နာမှု/ပျက်စီးဆုံးရှုံးမှု",
        "sentenceJa": "大型台風の直撃による被害額は、数億円に達すると見込まれています。",
        "sentenceEn": "Example context featuring 被害 (damage; harm; casualty; injury)."
      },
      {
        "word": "被告",
        "reading": "ひこく",
        "meaningEn": "Defendant / accused",
        "meaningMy": "တရားခံ",
        "sentenceJa": "現代社会において、地球環境の保護と経済活動の両立は最重要の課題である。",
        "sentenceEn": "Example context featuring 被告 (Defendant / accused)."
      }
    ]
  },
  "医": {
    "char": "医",
    "level": "N4",
    "strokes": 7,
    "radical": "匸",
    "radicalName": "かくしがまえ",
    "radicalMeaning": "Hiding enclosure",
    "components": [
      {
        "char": "匸",
        "name": "かくしがまえ",
        "meaningEn": "Hiding enclosure"
      },
      {
        "char": "矢",
        "name": "や",
        "meaningEn": "Arrow"
      },
      {
        "char": "天",
        "name": "あまつ",
        "meaningEn": "Heavens"
      }
    ],
    "onyomi": [
      "イ"
    ],
    "kunyomi": [
      "い・やす",
      "い・する",
      "くすし"
    ],
    "meaningEn": "Doctor, Medicine",
    "meaningMy": "ဆရာဝန် / ဆေးပညာ",
    "examples": [
      {
        "word": "医者",
        "reading": "いしゃ",
        "meaningEn": "Doctor / Physician",
        "meaningMy": "ဆရာဝန်",
        "sentenceJa": "病院へ行って、医者に診てもらったほうがいいですよ。",
        "sentenceEn": "Example context featuring 医者 (Doctor / Physician)."
      },
      {
        "word": "医師",
        "reading": "いし",
        "meaningEn": "Medical doctor",
        "meaningMy": "ဆရာဝန်",
        "sentenceJa": "先生の許可をもらったので、教室でスマートフォンの辞書を使ってもいいです。",
        "sentenceEn": "Example context featuring 医師 (Medical doctor)."
      },
      {
        "word": "再生医療",
        "reading": "さいせいいりょう",
        "meaningEn": "Regenerative medicine",
        "meaningMy": "ဆဲလ်ပြန်လည်ရှင်သန်ကုသဆေးပညာ",
        "sentenceJa": "公の場では個人的な感情を抑え、冷静に議論を進めることが求められる。",
        "sentenceEn": "Example context featuring 再生医療 (Regenerative medicine)."
      }
    ]
  },
  "故": {
    "char": "故",
    "level": "N2",
    "strokes": 9,
    "radical": "攵",
    "radicalName": "のぶん",
    "radicalMeaning": "Strike / Action",
    "components": [
      {
        "char": "古",
        "name": "ふるい",
        "meaningEn": "Old"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "コ"
    ],
    "kunyomi": [
      "ゆえ",
      "ふる・い",
      "もと"
    ],
    "meaningEn": "Happenstance, Especially, Intentionally",
    "meaningMy": "မတော်တဆ / အကြောင်းရင်း",
    "examples": [
      {
        "word": "事故",
        "reading": "じこ",
        "meaningEn": "Accident",
        "meaningMy": "မတော်တဆမှု",
        "sentenceJa": "ごめんなさい、タクシーが事故で遅れたんです。",
        "sentenceEn": "Example context featuring 事故 (Accident)."
      },
      {
        "word": "故障",
        "reading": "こしょう",
        "meaningEn": "Breakdown / Malfunction",
        "meaningMy": "စက်ချွတ်ယွင်းမှု / ပျက်စီးမှု",
        "sentenceJa": "機械の故障でエレベーターが止まりました。",
        "sentenceEn": "Example context featuring 故障 (Breakdown / Malfunction)."
      },
      {
        "word": "故に",
        "reading": "ゆえに",
        "meaningEn": "Therefore / consequently",
        "meaningMy": "ထို့ကြောင့်ဖြစ်သည်",
        "sentenceJa": "退屈な週末を家でただ寝て過ごすくらいなら、一人で遠くへ旅に出たほうがずっといい。",
        "sentenceEn": "Example context featuring 故に (Therefore / consequently)."
      }
    ]
  },
  "鳥": {
    "char": "鳥",
    "level": "N4",
    "strokes": 11,
    "radical": "鳥",
    "radicalName": "とり",
    "radicalMeaning": "Bird",
    "components": [
      {
        "char": "灬",
        "name": "れっか",
        "meaningEn": "Fire bottom"
      }
    ],
    "onyomi": [
      "チョウ"
    ],
    "kunyomi": [
      "とり"
    ],
    "meaningEn": "Bird, Chicken",
    "meaningMy": "ငှက် / ကြက်",
    "examples": [
      {
        "word": "鳥",
        "reading": "とり",
        "meaningEn": "bird",
        "meaningMy": "ငှက်",
        "sentenceJa": "森の中に入ると、いろいろな鳥の美しい鳴き声が聞こえます。",
        "sentenceEn": "Example context featuring 鳥 (bird)."
      },
      {
        "word": "焼き鳥",
        "reading": "やきとり",
        "meaningEn": "Grilled skewered chicken",
        "meaningMy": "ကြက်သားကင်ချောင်း",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 焼き鳥 (Grilled skewered chicken)."
      },
      {
        "word": "鳥居",
        "reading": "とりい",
        "meaningEn": "Shrine archway gate",
        "meaningMy": "တိုရီအီနတ်တံခါး",
        "sentenceJa": "体力の限界を感じたときは、無理をせずに休息を取るほかない。",
        "sentenceEn": "Example context featuring 鳥居 (Shrine archway gate)."
      }
    ]
  },
  "具": {
    "char": "具",
    "level": "N3",
    "strokes": 8,
    "radical": "八",
    "radicalName": "はち",
    "radicalMeaning": "Eight",
    "components": [
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "グ"
    ],
    "kunyomi": [
      "そな・える",
      "つぶさ・に"
    ],
    "meaningEn": "Tool, Utensil, Means",
    "meaningMy": "ကိရိယာ / အသုံးအဆောင်",
    "examples": [
      {
        "word": "道具",
        "reading": "どうぐ",
        "meaningEn": "tool; instrument",
        "meaningMy": "ကိရိယာ/တန်ဆာပလာ",
        "sentenceJa": "適切な道具があれば、自分で自転車を直すことができます。",
        "sentenceEn": "Example context featuring 道具 (tool; instrument)."
      },
      {
        "word": "筆記用具",
        "reading": "ひっきようぐ",
        "meaningEn": "Writing utensils",
        "meaningMy": "စာရေးကိရိယာ",
        "sentenceJa": "将来日本の大学に入学するために、毎日四時間日本語を勉強しています。",
        "sentenceEn": "Example context featuring 筆記用具 (Writing utensils)."
      },
      {
        "word": "具体的",
        "reading": "ぐたいてき",
        "meaningEn": "gutaiteki",
        "meaningMy": "တိကျခိုင်မာသော/လက်တွေ့ကျသော",
        "sentenceJa": "次の選挙に関する重要書類を項目ごとにきちんと分類して整理します。",
        "sentenceEn": "Example context featuring 具体的 (gutaiteki)."
      }
    ]
  },
  "焼": {
    "char": "焼",
    "level": "N2",
    "strokes": 12,
    "radical": "火",
    "radicalName": "ひ",
    "radicalMeaning": "Fire",
    "components": [
      {
        "char": "火",
        "name": "ひ",
        "meaningEn": "Fire"
      },
      {
        "char": "尭",
        "name": "たかい",
        "meaningEn": "High"
      },
      {
        "char": "卉",
        "name": "くさ",
        "meaningEn": "Grass"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "や・く",
      "や・き",
      "や・ける"
    ],
    "meaningEn": "Bake, Burning",
    "meaningMy": "မီးဖုတ်ခြင်း / ကင်ခြင်း",
    "examples": [
      {
        "word": "焼く",
        "reading": "やく",
        "meaningEn": "To grill / bake (transitive)",
        "meaningMy": "ကင်သည် / ဖုတ်သည်",
        "sentenceJa": "安全のために、工場の規則をしっかり守ってください。",
        "sentenceEn": "Example context featuring 焼く (To grill / bake (transitive))."
      },
      {
        "word": "焼ける",
        "reading": "やける",
        "meaningEn": "To be grilled / toasted (intransitive)",
        "meaningMy": "ကျက်သည် / လောင်သည်",
        "sentenceJa": "安全のために、工場の規則をしっかり守ってください。",
        "sentenceEn": "Example context featuring 焼ける (To be grilled / toasted (intransitive))."
      },
      {
        "word": "焼き鳥",
        "reading": "やきとり",
        "meaningEn": "Grilled skewered chicken",
        "meaningMy": "ကြက်သားကင်ချောင်း",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 焼き鳥 (Grilled skewered chicken)."
      }
    ]
  },
  "隠": {
    "char": "隠",
    "level": "N2",
    "strokes": 14,
    "radical": "⻖",
    "radicalName": "こざとへん",
    "radicalMeaning": "Mound left",
    "components": [
      {
        "char": "⻖",
        "name": "こざとへん",
        "meaningEn": "Mound left"
      },
      {
        "char": "⺤",
        "name": "こざとへん",
        "meaningEn": "Mound left"
      },
      {
        "char": "⺕",
        "name": "こざとへん",
        "meaningEn": "Mound left"
      }
    ],
    "onyomi": [
      "イン",
      "オン"
    ],
    "kunyomi": [
      "かく・す",
      "かく・し",
      "かく・れる",
      "かか・す",
      "よ・る"
    ],
    "meaningEn": "Conceal, Hide, Cover",
    "meaningMy": "ပုန်းကွယ်ခြင်း / ဖုံးကွယ်ခြင်း",
    "examples": [
      {
        "word": "隠す",
        "reading": "かくす",
        "meaningEn": "To hide something (transitive)",
        "meaningMy": "ဝှက်ထားသည်",
        "sentenceJa": "駅から近ければ近いほど、通勤や買い物が便利になります。",
        "sentenceEn": "Example context featuring 隠す (To hide something (transitive))."
      },
      {
        "word": "隠れる",
        "reading": "かくれる",
        "meaningEn": "To hide oneself (intransitive)",
        "meaningMy": "ပုန်းအောင်းသည်",
        "sentenceJa": "駅から近ければ近いほど、通勤や買い物が便利になります。",
        "sentenceEn": "Example context featuring 隠れる (To hide oneself (intransitive))."
      },
      {
        "word": "隠蔽",
        "reading": "いんぺい",
        "meaningEn": "Concealment / cover-up",
        "meaningMy": "ဖုံးကွယ်ဖုံးဖိထားခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 隠蔽 (Concealment / cover-up)."
      }
    ]
  },
  "針": {
    "char": "針",
    "level": "N2",
    "strokes": 10,
    "radical": "金",
    "radicalName": "かね",
    "radicalMeaning": "Metal / Gold",
    "components": [
      {
        "char": "金",
        "name": "かね",
        "meaningEn": "Metal / Gold"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "シン"
    ],
    "kunyomi": [
      "はり"
    ],
    "meaningEn": "Needle, Pin, Staple",
    "meaningMy": "အပ် / မူဝါဒလမ်းညွှန်",
    "examples": [
      {
        "word": "方針",
        "reading": "ほうしん",
        "meaningEn": "policy; course of action",
        "meaningMy": "မူဝါဒ/ဦးတည်ချက်",
        "sentenceJa": "会社の新方針により、全社員が週に二日リモートワークをすることになりました。",
        "sentenceEn": "Example context featuring 方針 (policy; course of action)."
      },
      {
        "word": "指針",
        "reading": "ししん",
        "meaningEn": "guideline; beacon; guiding principle",
        "meaningMy": "လမ်းညွှန်ချက်/ဦးတည်ချက်မူဝါဒ",
        "sentenceJa": "個人情報の取り扱いに関する新たな指針が、委員会によって策定された。",
        "sentenceEn": "Example context featuring 指針 (guideline; beacon; guiding principle)."
      },
      {
        "word": "針金",
        "reading": "はりがね",
        "meaningEn": "Metal wire",
        "meaningMy": "သံကြိုး / သတ္တုကြိုး",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 針金 (Metal wire)."
      }
    ]
  },
  "必": {
    "char": "必",
    "level": "N3",
    "strokes": 5,
    "radical": "心",
    "radicalName": "こころ",
    "radicalMeaning": "Heart",
    "components": [
      {
        "char": "心",
        "name": "こころ",
        "meaningEn": "Heart"
      },
      {
        "char": "丶",
        "name": "てん",
        "meaningEn": "Dot"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ヒツ"
    ],
    "kunyomi": [
      "かなら・ず"
    ],
    "meaningEn": "Invariably, Certain, Inevitable",
    "meaningMy": "မလွဲမသွေ / မဖြစ်မနေ",
    "examples": [
      {
        "word": "必ず",
        "reading": "かならず",
        "meaningEn": "Certainly / without fail",
        "meaningMy": "သေချာပေါက်",
        "sentenceJa": "このスマートフォンの画面は丈夫で、落としても壊れにくいです。",
        "sentenceEn": "Example context featuring 必ず (Certainly / without fail)."
      },
      {
        "word": "必然",
        "reading": "ひつぜん",
        "meaningEn": "Inevitable / necessity",
        "meaningMy": "မလွဲမသွေဖြစ်ရမည့်အရာ",
        "sentenceJa": "毎日ジョギングを続けることで、確かな健康効果が期待できます。",
        "sentenceEn": "Example context featuring 必然 (Inevitable / necessity)."
      },
      {
        "word": "必修科目",
        "reading": "ひっしゅうかもく",
        "meaningEn": "Compulsory subject",
        "meaningMy": "မသင်မနေရဘာသာရပ်",
        "sentenceJa": "これほど明確な証拠がある以上、会社側の判断を受け入れざるを得ない。",
        "sentenceEn": "Example context featuring 必修科目 (Compulsory subject)."
      }
    ]
  },
  "革": {
    "char": "革",
    "level": "N2",
    "strokes": 9,
    "radical": "革",
    "radicalName": "かわ",
    "radicalMeaning": "Leather",
    "components": [
      {
        "char": "廿",
        "name": "にじゅう",
        "meaningEn": "Twenty"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "カク"
    ],
    "kunyomi": [
      "かわ"
    ],
    "meaningEn": "Leather, Skin, Reform",
    "meaningMy": "သားရေ / ပြုပြင်ပြောင်းလဲမှု",
    "examples": [
      {
        "word": "吊り革",
        "reading": "つりかわ",
        "meaningEn": "Strap / hanging strap in train",
        "meaningMy": "ရထားတွဲတွင်းလက်ဆွဲကွင်း",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 吊り革 (Strap / hanging strap in train)."
      },
      {
        "word": "改革",
        "reading": "かいかく",
        "meaningEn": "Reform / innovation",
        "meaningMy": "ပြုပြင်ပြောင်းလဲရေး",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 改革 (Reform / innovation)."
      },
      {
        "word": "変革",
        "reading": "へんかく",
        "meaningEn": "Transformation / Radical reform",
        "meaningMy": "ပြုပြင်ပြောင်းလဲမှု / အသွင်ကူးပြောင်းမှု",
        "sentenceJa": "法改正を契機に、業界全体で抜本的な組織改革を断行する機運が高まった。",
        "sentenceEn": "Example context featuring 変革 (Transformation / Radical reform)."
      }
    ]
  },
  "擦": {
    "char": "擦",
    "level": "N2",
    "strokes": 17,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "察",
        "name": "さつ",
        "meaningEn": "Guess"
      },
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      }
    ],
    "onyomi": [
      "サツ"
    ],
    "kunyomi": [
      "す・る",
      "す・れる",
      "ず・れ",
      "こす・る",
      "こす・れる"
    ],
    "meaningEn": "Grate, Rub, Scratch",
    "meaningMy": "ပွတ်တိုက်ခြင်း / ခြစ်မိခြင်း",
    "examples": [
      {
        "word": "摩擦",
        "reading": "まさつ",
        "meaningEn": "Friction / strife",
        "meaningMy": "ပွတ်တိုက်မှု / သဘောထားကွဲလွဲမှု",
        "sentenceJa": "夏の暑い日には、冷たいスイカを食べるに限ります。",
        "sentenceEn": "Example context featuring 摩擦 (Friction / strife)."
      },
      {
        "word": "擦れ違う",
        "reading": "すれちがう",
        "meaningEn": "To pass by each other / miss each other",
        "meaningMy": "ဘေးချင်းကပ်ဖြတ်သွားသည်",
        "sentenceJa": "同僚が手伝ってくれたおかげで、難しいプロジェクトが大成功を収めた。",
        "sentenceEn": "Example context featuring 擦れ違う (To pass by each other / miss each other)."
      },
      {
        "word": "摩擦力",
        "reading": "まさつりょく",
        "meaningEn": "Frictional force",
        "meaningMy": "ပွတ်တိုက်အား",
        "sentenceJa": "今月末日を限りに、創業から半世紀続いた老舗喫茶店が閉店することになった。",
        "sentenceEn": "Example context featuring 摩擦力 (Frictional force)."
      }
    ]
  },
  "誤": {
    "char": "誤",
    "level": "N3",
    "strokes": 14,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "呉",
        "name": "くれる",
        "meaningEn": "Give"
      }
    ],
    "onyomi": [
      "ゴ"
    ],
    "kunyomi": [
      "あやま・る"
    ],
    "meaningEn": "Mistake, Err, Do Wrong",
    "meaningMy": "မှားယွင်းခြင်း / နားလည်မှုလွဲခြင်း",
    "examples": [
      {
        "word": "誤解",
        "reading": "ごかい",
        "meaningEn": "misunderstanding; miscomprehension",
        "meaningMy": "အထင်လွဲမှားမှု",
        "sentenceJa": "お互いの言葉足らずが原因で、深刻な誤解が生じてしまった。",
        "sentenceEn": "Example context featuring 誤解 (misunderstanding; miscomprehension)."
      },
      {
        "word": "誤差",
        "reading": "ごさ",
        "meaningEn": "Error / margin of error",
        "meaningMy": "အမှားအယွင်းကွာဟချက်",
        "sentenceJa": "綿密な調査と分析を重ねた結果、全員が納得できる最終的な結論に至った。",
        "sentenceEn": "Example context featuring 誤差 (Error / margin of error)."
      },
      {
        "word": "試行錯誤",
        "reading": "しこうさくご",
        "meaningEn": "Trial and error",
        "meaningMy": "မှားမှားမှန်မှန်စမ်းသပ်လုပ်ဆောင်ခြင်း",
        "sentenceJa": "同僚が手伝ってくれたおかげで、難しいプロジェクトが大成功を収めた。",
        "sentenceEn": "Example context featuring 試行錯誤 (Trial and error)."
      }
    ]
  },
  "詰": {
    "char": "詰",
    "level": "N2",
    "strokes": 13,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "吉",
        "name": "よし",
        "meaningEn": "Good Luck"
      }
    ],
    "onyomi": [
      "キツ",
      "キチ"
    ],
    "kunyomi": [
      "つ・める",
      "つ・め",
      "づ・め",
      "つ・まる",
      "つ・む"
    ],
    "meaningEn": "Packed, Close, Pressed",
    "meaningMy": "ထည့်သိပ်ခြင်း / စစ်မေးခြင်း",
    "examples": [
      {
        "word": "問い詰める",
        "reading": "といつめる",
        "meaningEn": "To press someone for an answer",
        "meaningMy": "အကျပ်ကိုင်မေးမြန်းသည်",
        "sentenceJa": "暗闇の中に潜む未知の危険に対して、誰もが強い恐怖を感じる。",
        "sentenceEn": "Example context featuring 問い詰める (To press someone for an answer)."
      },
      {
        "word": "追い詰める",
        "reading": "おいつめる",
        "meaningEn": "To corner / drive to wall",
        "meaningMy": "ထောင့်စွန်းသို့ပိတ်ဆို့ဖိအားပေးသည်",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 追い詰める (To corner / drive to wall)."
      },
      {
        "word": "突き詰める",
        "reading": "つきつめる",
        "meaningEn": "To investigate thoroughly / get to bottom",
        "meaningMy": "အစအဆုံးအမြစ်ပြတ်စူးစမ်းသည်",
        "sentenceJa": "部長は部下に対して、安全確認を徹底するように言った。",
        "sentenceEn": "Example context featuring 突き詰める (To investigate thoroughly / get to bottom)."
      }
    ]
  },
  "駆": {
    "char": "駆",
    "level": "N2",
    "strokes": 14,
    "radical": "馬",
    "radicalName": "うま",
    "radicalMeaning": "Horse",
    "components": [
      {
        "char": "馬",
        "name": "うま",
        "meaningEn": "Horse"
      },
      {
        "char": "灬",
        "name": "れっか",
        "meaningEn": "Fire bottom"
      },
      {
        "char": "区",
        "name": "く",
        "meaningEn": "Ward"
      }
    ],
    "onyomi": [
      "ク"
    ],
    "kunyomi": [
      "か・ける",
      "か・る"
    ],
    "meaningEn": "Drive, Run, Gallop",
    "meaningMy": "မောင်းနှင်ခြင်း / အပြေးအလွှားသွားခြင်း",
    "examples": [
      {
        "word": "駆けつける",
        "reading": "かけつける",
        "meaningEn": "To rush to scene / hasten",
        "meaningMy": "အပြေးအလွှားရောက်လာသည်",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 駆けつける (To rush to scene / hasten)."
      },
      {
        "word": "駆け引き",
        "reading": "かけひき",
        "meaningEn": "Bargaining / tactical maneuvering",
        "meaningMy": "အကွက်ချကစားညှိနှိုင်းမှု",
        "sentenceJa": "同僚が手伝ってくれたおかげで、難しいプロジェクトが大成功を収めた。",
        "sentenceEn": "Example context featuring 駆け引き (Bargaining / tactical maneuvering)."
      },
      {
        "word": "駆使する",
        "reading": "くしする",
        "meaningEn": "To make full use of / command fully",
        "meaningMy": "ကျွမ်းကျင်စွာအသုံးချခိုင်းစေသည်",
        "sentenceJa": "客観的な調査結果に基づいて、経営方針の大幅な見直しを行った。",
        "sentenceEn": "Example context featuring 駆使する (To make full use of / command fully)."
      }
    ]
  },
  "募": {
    "char": "募",
    "level": "N2",
    "strokes": 12,
    "radical": "力",
    "radicalName": "ちから",
    "radicalMeaning": "Power / Strength",
    "components": [
      {
        "char": "莫",
        "name": "くれ",
        "meaningEn": "Must Not"
      },
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "ボ"
    ],
    "kunyomi": [
      "つの・る"
    ],
    "meaningEn": "Recruit, Campaign, Gather (contributions)",
    "meaningMy": "စုဆောင်းခြင်း / ခေါ်ယူခြင်း",
    "examples": [
      {
        "word": "募る",
        "reading": "つのる",
        "meaningEn": "to recruit; solicit; invite (participants/funds)",
        "meaningMy": "ဖိတ်ခေါ်စုဆောင်းသည်/လူခေါ်ယူသည်",
        "sentenceJa": "地域防災訓練の実施にあたり、広く一般のボランティア参加者を募っている。",
        "sentenceEn": "Example context featuring 募る (to recruit; solicit; invite (participants/funds))."
      },
      {
        "word": "募金",
        "reading": "ぼきん",
        "meaningEn": "Fund-raising campaign",
        "meaningMy": "ရန်ပုံငွေကောက်ခံခြင်း",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring 募金 (Fund-raising campaign)."
      },
      {
        "word": "公募増資",
        "reading": "こうぼぞうし",
        "meaningEn": "Public stock offering for capital raise",
        "meaningMy": "အများပြည်သူသို့ရှယ်ယာရောင်းချငွေတိုးခြင်း",
        "sentenceJa": "社長は海外営業部長を兼任し、出張を兼ねて各国の重要顧客を歴訪している。",
        "sentenceEn": "Example context featuring 公募増資 (Public stock offering for capital raise)."
      }
    ]
  },
  "鑑": {
    "char": "鑑",
    "level": "N2",
    "strokes": 23,
    "radical": "金",
    "radicalName": "かね",
    "radicalMeaning": "Metal / Gold",
    "components": [
      {
        "char": "金",
        "name": "かね",
        "meaningEn": "Metal / Gold"
      },
      {
        "char": "監",
        "name": "かん",
        "meaningEn": "Oversee"
      },
      {
        "char": "臣",
        "name": "しん",
        "meaningEn": "Minister"
      }
    ],
    "onyomi": [
      "カン"
    ],
    "kunyomi": [
      "かんが・みる",
      "かがみ"
    ],
    "meaningEn": "Specimen, Take Warning From, Learn From",
    "meaningMy": "စံနမူနာ / အကဲဖြတ်လေ့လာခြင်း",
    "examples": [
      {
        "word": "鑑賞",
        "reading": "かんしょう",
        "meaningEn": "Art appreciation",
        "meaningMy": "အနုပညာခံစားကြည်နူးခြင်း",
        "sentenceJa": "留学生を対象とした、日本文化を分かりやすく紹介する初心者向けガイドブックを作成した。",
        "sentenceEn": "Example context featuring 鑑賞 (Art appreciation)."
      },
      {
        "word": "印鑑証明",
        "reading": "いんかんしょうめい",
        "meaningEn": "Seal registration certificate",
        "meaningMy": "တရားဝင်တံဆိပ်တုံးမှတ်ပုံတင်လက်မှတ်",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 印鑑証明 (Seal registration certificate)."
      },
      {
        "word": "印鑑登録",
        "reading": "いんかんとうろく",
        "meaningEn": "Official seal stamp registration",
        "meaningMy": "တံဆိပ်တုံးတရားဝင်မှတ်ပုံတင်ခြင်း",
        "sentenceJa": "子供たちに夢や希望を与えるような素晴らしい本を贈りたい。",
        "sentenceEn": "Example context featuring 印鑑登録 (Official seal stamp registration)."
      }
    ]
  },
  "営": {
    "char": "営",
    "level": "N2",
    "strokes": 12,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "⺍",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "呂",
        "name": "せぼね",
        "meaningEn": "Spine"
      }
    ],
    "onyomi": [
      "エイ"
    ],
    "kunyomi": [
      "いとな・む",
      "いとな・み"
    ],
    "meaningEn": "Occupation, Camp, Perform",
    "meaningMy": "စီးပွားရေးလည်ပတ်ခြင်း / စခန်းချခြင်း",
    "examples": [
      {
        "word": "営業時間",
        "reading": "えいぎょうじかん",
        "meaningEn": "Business operating hours",
        "meaningMy": "ဆိုင်ဖွင့်ချိန်/အလုပ်ချိန်",
        "sentenceJa": "大学の受験に向けて、毎日たくさんの時間を使って勉強しています。",
        "sentenceEn": "Example context featuring 営業時間 (Business operating hours)."
      },
      {
        "word": "営む",
        "reading": "いとなむ",
        "meaningEn": "To run business / lead life",
        "meaningMy": "စီးပွားရေးလုပ်ငန်းလုပ်ကိုင်သည်",
        "sentenceJa": "遺産相続の権利関係をめぐって、親族間で長年にわたる激しい法廷闘争が続いている。",
        "sentenceEn": "Example context featuring 営む (To run business / lead life)."
      },
      {
        "word": "営業利益",
        "reading": "えいぎょうりえき",
        "meaningEn": "Operating operating profit",
        "meaningMy": "လုပ်ငန်းလည်ပတ်မှုမှအမြတ်ငွေ",
        "sentenceJa": "社長は海外営業部長を兼任し、出張を兼ねて各国の重要顧客を歴訪している。",
        "sentenceEn": "Example context featuring 営業利益 (Operating operating profit)."
      }
    ]
  },
  "深": {
    "char": "深",
    "level": "N3",
    "strokes": 11,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "㓁",
        "name": "㓁",
        "meaningEn": "A Net"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      }
    ],
    "onyomi": [
      "シン"
    ],
    "kunyomi": [
      "ふか・い",
      "ぶか・い",
      "ふか・まる",
      "ふか・める",
      "み"
    ],
    "meaningEn": "Deep, Heighten, Intensify",
    "meaningMy": "နက်ရှိုင်းသော / နက်နဲသော",
    "examples": [
      {
        "word": "深層学習",
        "reading": "しんそうがくしゅう",
        "meaningEn": "Deep learning",
        "meaningMy": "နက်ရှိုင်းသောစက်သင်ယူမှု",
        "sentenceJa": "公の場では個人的な感情を抑え、冷静に議論を進めることが求められる。",
        "sentenceEn": "Example context featuring 深層学習 (Deep learning)."
      },
      {
        "word": "深謝",
        "reading": "しんしゃ",
        "meaningEn": "Deep heartfelt gratitude",
        "meaningMy": "အထူးပင်ကျေးဇူးတင်ရှိခြင်း",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 深謝 (Deep heartfelt gratitude)."
      },
      {
        "word": "深刻化する",
        "reading": "しんこくかする",
        "meaningEn": "To become serious / aggravate",
        "meaningMy": "ပိုမိုဆိုးရွားလေးနက်လာသည်",
        "sentenceJa": "街で流れている真偽不明の噂によると、あの老舗デパートが年内に閉店するとか。",
        "sentenceEn": "Example context featuring 深刻化する (To become serious / aggravate)."
      }
    ]
  },
  "朝": {
    "char": "朝",
    "level": "N4",
    "strokes": 12,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "𠦝",
        "name": "𠦝",
        "meaningEn": "Component"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "早",
        "name": "はやい",
        "meaningEn": "Early"
      }
    ],
    "onyomi": [
      "チョウ"
    ],
    "kunyomi": [
      "あさ"
    ],
    "meaningEn": "Morning, Dynasty, Regime",
    "meaningMy": "မနက်ခင်း / နံနက်",
    "examples": [
      {
        "word": "朝",
        "reading": "あさ",
        "meaningEn": "Morning",
        "meaningMy": "မနက်",
        "sentenceJa": "試験は月曜日の朝十時からです。",
        "sentenceEn": "Example context featuring 朝 (Morning)."
      },
      {
        "word": "毎朝",
        "reading": "まいあさ",
        "meaningEn": "Every morning",
        "meaningMy": "မနက်တိုင်း",
        "sentenceJa": "りんごを三つとみかんを五つ買いました。",
        "sentenceEn": "Example context featuring 毎朝 (Every morning)."
      },
      {
        "word": "今朝",
        "reading": "けさ",
        "meaningEn": "This morning",
        "meaningMy": "ဒီမနက်",
        "sentenceJa": "りんごを三つとみかんを五つ買いました。",
        "sentenceEn": "Example context featuring 今朝 (This morning)."
      }
    ]
  },
  "杯": {
    "char": "杯",
    "level": "N3",
    "strokes": 8,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "不",
        "name": "ふ",
        "meaningEn": "Negative"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "ハイ"
    ],
    "kunyomi": [
      "さかずき"
    ],
    "meaningEn": "Counter For Cupfuls, Wine Glass, Glass",
    "meaningMy": "ခွက် / ဖန်ခွက်ရေတွက်ပုံ",
    "examples": [
      {
        "word": "一杯",
        "reading": "いっぱい",
        "meaningEn": "One glass/cupful",
        "meaningMy": "တစ်ခွက်",
        "sentenceJa": "毎朝パンを食べます。そしてコーヒーを飲みます。",
        "sentenceEn": "Example context featuring 一杯 (One glass/cupful)."
      },
      {
        "word": "二杯",
        "reading": "にはい",
        "meaningEn": "Two glasses/cups",
        "meaningMy": "နှစ်ခွက်",
        "sentenceJa": "毎朝パンを食べます。そしてコーヒーを飲みます。",
        "sentenceEn": "Example context featuring 二杯 (Two glasses/cups)."
      },
      {
        "word": "三杯",
        "reading": "さんばい",
        "meaningEn": "Three glasses/cups",
        "meaningMy": "သုံးခွက်",
        "sentenceJa": "毎朝パンを食べます。そしてコーヒーを飲みます。",
        "sentenceEn": "Example context featuring 三杯 (Three glasses/cups)."
      }
    ]
  },
  "夫": {
    "char": "夫",
    "level": "N3",
    "strokes": 4,
    "radical": "大",
    "radicalName": "だい",
    "radicalMeaning": "Big",
    "components": [
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "フ",
      "フウ",
      "ブ"
    ],
    "kunyomi": [
      "おっと",
      "それ"
    ],
    "meaningEn": "Husband, Man",
    "meaningMy": "ခင်ပွန်း / ယောက်ျား",
    "examples": [
      {
        "word": "夫",
        "reading": "おっと",
        "meaningEn": "Husband (humble)",
        "meaningMy": "ခင်ပွန်း",
        "sentenceJa": "新幹線は飛行機より安いです。",
        "sentenceEn": "Example context featuring 夫 (Husband (humble))."
      },
      {
        "word": "大丈夫",
        "reading": "だいじょうぶ",
        "meaningEn": "Safe / okay",
        "meaningMy": "အဆင်ပြေပါသည်",
        "sentenceJa": "午後は市役所へ行く用事があります。",
        "sentenceEn": "Example context featuring 大丈夫 (Safe / okay)."
      },
      {
        "word": "夫婦",
        "reading": "ふうふ",
        "meaningEn": "married couple; husband and wife",
        "meaningMy": "လင်မယား/ဇနီးမောင်နှံ",
        "sentenceJa": "隣の家に引っ越してきたご夫婦は、とても穏やかで親切な方らしい。",
        "sentenceEn": "Example context featuring 夫婦 (married couple; husband and wife)."
      }
    ]
  },
  "腹": {
    "char": "腹",
    "level": "N3",
    "strokes": 13,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "复",
        "name": "复",
        "meaningEn": "Return"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      }
    ],
    "onyomi": [
      "フク"
    ],
    "kunyomi": [
      "はら"
    ],
    "meaningEn": "Abdomen, Belly, Stomach",
    "meaningMy": "ဝမ်းဗိုက် / ဗိုက်",
    "examples": [
      {
        "word": "お腹がすきました",
        "reading": "おなかがすきました",
        "meaningEn": "I am hungry",
        "meaningMy": "ဗိုက်ဆာသည်",
        "sentenceJa": "お腹がすきましたから、何かおいしいものを食べたいです。",
        "sentenceEn": "Example context featuring お腹がすきました (I am hungry)."
      },
      {
        "word": "お腹",
        "reading": "おなか",
        "meaningEn": "Stomach / belly",
        "meaningMy": "ဗိုက်",
        "sentenceJa": "すみませんが、ちょっと手伝ってください。",
        "sentenceEn": "Example context featuring お腹 (Stomach / belly)."
      },
      {
        "word": "腹",
        "reading": "はら",
        "meaningEn": "Belly / stomach",
        "meaningMy": "ဗိုက် / ဝမ်းဗိုက်",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 腹 (Belly / stomach)."
      }
    ]
  },
  "野": {
    "char": "野",
    "level": "N4",
    "strokes": 11,
    "radical": "里",
    "radicalName": "さと",
    "radicalMeaning": "Village",
    "components": [
      {
        "char": "里",
        "name": "さと",
        "meaningEn": "Village"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "予",
        "name": "あらかじめ",
        "meaningEn": "Beforehand"
      }
    ],
    "onyomi": [
      "ヤ",
      "ショ"
    ],
    "kunyomi": [
      "の"
    ],
    "meaningEn": "Plains, Field, Rustic",
    "meaningMy": "ကွင်းပြင် / ကျေးလက်",
    "examples": [
      {
        "word": "野菜",
        "reading": "やさい",
        "meaningEn": "Vegetables",
        "meaningMy": "ဟင်းသီးဟင်းရွက်",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 野菜 (Vegetables)."
      },
      {
        "word": "視野",
        "reading": "しや",
        "meaningEn": "Field of vision / outlook",
        "meaningMy": "မြင်ကွင်း / အမြင်ကျယ်မှု",
        "sentenceJa": "日本の若者の働き方の変化について、アンケート調査を行いました。",
        "sentenceEn": "Example context featuring 視野 (Field of vision / outlook)."
      },
      {
        "word": "平野",
        "reading": "へいや",
        "meaningEn": "Plain / open field",
        "meaningMy": "လွင်ပြင်",
        "sentenceJa": "市民センターでは、高齢者向けに最新の健康情報を提供する講座を開講している。",
        "sentenceEn": "Example context featuring 平野 (Plain / open field)."
      }
    ]
  },
  "眠": {
    "char": "眠",
    "level": "N3",
    "strokes": 10,
    "radical": "目",
    "radicalName": "め",
    "radicalMeaning": "Eye",
    "components": [
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      },
      {
        "char": "民",
        "name": "たみ",
        "meaningEn": "People"
      },
      {
        "char": "氏",
        "name": "うじ",
        "meaningEn": "Clan"
      }
    ],
    "onyomi": [
      "ミン"
    ],
    "kunyomi": [
      "ねむ・る",
      "ねむ・い"
    ],
    "meaningEn": "Sleep, Die, Sleepy",
    "meaningMy": "အိပ်ငိုက်ခြင်း / အိပ်ပျော်ခြင်း",
    "examples": [
      {
        "word": "眠い",
        "reading": "ねむい",
        "meaningEn": "Sleepy",
        "meaningMy": "အိပ်ငိုက်သော",
        "sentenceJa": "昨夜あまり寝ていませんから、今とても眠いです。",
        "sentenceEn": "Example context featuring 眠い (Sleepy)."
      },
      {
        "word": "睡眠",
        "reading": "すいみん",
        "meaningEn": "Sleep",
        "meaningMy": "အိပ်စက်အနားယူခြင်း",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 睡眠 (Sleep)."
      },
      {
        "word": "居眠り",
        "reading": "いねむり",
        "meaningEn": "Doze off / nodding off asleep",
        "meaningMy": "ငိုက်မြည်းခြင်း",
        "sentenceJa": "N4の文法と漢字を総合的に復習して、確かな基礎力を身につけました。",
        "sentenceEn": "Example context featuring 居眠り (Doze off / nodding off asleep)."
      }
    ]
  },
  "鏡": {
    "char": "鏡",
    "level": "N2",
    "strokes": 19,
    "radical": "金",
    "radicalName": "かね",
    "radicalMeaning": "Metal / Gold",
    "components": [
      {
        "char": "金",
        "name": "かね",
        "meaningEn": "Metal / Gold"
      },
      {
        "char": "竟",
        "name": "おわる",
        "meaningEn": "End"
      },
      {
        "char": "音",
        "name": "おと",
        "meaningEn": "Sound"
      }
    ],
    "onyomi": [
      "キョウ",
      "ケイ"
    ],
    "kunyomi": [
      "かがみ"
    ],
    "meaningEn": "Mirror, Speculum, Barrel-head",
    "meaningMy": "မှန် / မျက်မှန်",
    "examples": [
      {
        "word": "鏡",
        "reading": "かがみ",
        "meaningEn": "Mirror",
        "meaningMy": "မှန်",
        "sentenceJa": "週末、みんなと日本語でたくさん話す。",
        "sentenceEn": "Example context featuring 鏡 (Mirror)."
      },
      {
        "word": "眼鏡",
        "reading": "めがね",
        "meaningEn": "Eyeglasses",
        "meaningMy": "မျက်မှန်",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 眼鏡 (Eyeglasses)."
      },
      {
        "word": "明鏡止水",
        "reading": "めいきょうしすい",
        "meaningEn": "Clear mirror and still water / pure mind",
        "meaningMy": "ကြည်လင်သောမှန်နှင့်ငြိမ်သက်သောရေပြင်လိုစိတ်",
        "sentenceJa": "大都市への人口集中が進む一方で、過疎に悩む地方の衰退が顕著になっている。",
        "sentenceEn": "Example context featuring 明鏡止水 (Clear mirror and still water / pure mind)."
      }
    ]
  },
  "靴": {
    "char": "靴",
    "level": "N3",
    "strokes": 13,
    "radical": "革",
    "radicalName": "かわ",
    "radicalMeaning": "Leather",
    "components": [
      {
        "char": "革",
        "name": "かわ",
        "meaningEn": "Leather"
      },
      {
        "char": "廿",
        "name": "にじゅう",
        "meaningEn": "Twenty"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "カ"
    ],
    "kunyomi": [
      "くつ"
    ],
    "meaningEn": "Shoes",
    "meaningMy": "ဖိနပ်",
    "examples": [
      {
        "word": "靴",
        "reading": "くつ",
        "meaningEn": "Shoes",
        "meaningMy": "ဖိနပ်",
        "sentenceJa": "日本語はとても面白い言語だと思う。",
        "sentenceEn": "Example context featuring 靴 (Shoes)."
      },
      {
        "word": "靴下",
        "reading": "くつした",
        "meaningEn": "Socks",
        "meaningMy": "ခြေအိတ်",
        "sentenceJa": "日本語はとても面白い言語だと思う。",
        "sentenceEn": "Example context featuring 靴下 (Socks)."
      },
      {
        "word": "長靴",
        "reading": "ながぐつ",
        "meaningEn": "Rain boots wellingtons",
        "meaningMy": "ဖိနပ်ရှည်",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 長靴 (Rain boots wellingtons)."
      }
    ]
  },
  "箱": {
    "char": "箱",
    "level": "N3",
    "strokes": 15,
    "radical": "竹",
    "radicalName": "たけ",
    "radicalMeaning": "Bamboo",
    "components": [
      {
        "char": "竹",
        "name": "たけ",
        "meaningEn": "Bamboo"
      },
      {
        "char": "相",
        "name": "あい",
        "meaningEn": "Inter-"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "ソウ"
    ],
    "kunyomi": [
      "はこ"
    ],
    "meaningEn": "Box, Chest, Case",
    "meaningMy": "သေတ္တာ / ပုံး",
    "examples": [
      {
        "word": "箱",
        "reading": "はこ",
        "meaningEn": "Box / crate",
        "meaningMy": "သေတ္တာ",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 箱 (Box / crate)."
      },
      {
        "word": "ごみ箱",
        "reading": "ごみばこ",
        "meaningEn": "Trash can",
        "meaningMy": "အမှိုက်ပုံး",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring ごみ箱 (Trash can)."
      },
      {
        "word": "ゴミ箱",
        "reading": "ごみばこ",
        "meaningEn": "trash can; wastebasket",
        "meaningMy": "အမှိုက်ပုံး",
        "sentenceJa": "部屋の隅に大きなゴミ箱が置いてありますから、ゴミはそこに捨ててください。",
        "sentenceEn": "Example context featuring ゴミ箱 (trash can; wastebasket)."
      }
    ]
  },
  "早": {
    "char": "早",
    "level": "N4",
    "strokes": 6,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "ソウ",
      "サッ"
    ],
    "kunyomi": [
      "はや・い",
      "はや",
      "はや・まる",
      "はや・める",
      "さ"
    ],
    "meaningEn": "Early, Fast",
    "meaningMy": "စောသော / မြန်ဆန်သော",
    "examples": [
      {
        "word": "早く",
        "reading": "はやく",
        "meaningEn": "Early / Quickly",
        "meaningMy": "စောစော / မြန်မြန်",
        "sentenceJa": "今夜は温かいお風呂に入って、早く寝たほうがいいですよ。",
        "sentenceEn": "Example context featuring 早く (Early / Quickly)."
      },
      {
        "word": "早い",
        "reading": "はやい",
        "meaningEn": "Early time",
        "meaningMy": "စောသော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 早い (Early time)."
      },
      {
        "word": "早退",
        "reading": "そうたい",
        "meaningEn": "Leaving school early",
        "meaningMy": "စောပြန်ခြင်း",
        "sentenceJa": "将来日本の大学に入学するために、毎日四時間日本語を勉強しています。",
        "sentenceEn": "Example context featuring 早退 (Leaving school early)."
      }
    ]
  },
  "辛": {
    "char": "辛",
    "level": "N2",
    "strokes": 7,
    "radical": "辛",
    "radicalName": "からい",
    "radicalMeaning": "Spicy / Bitter",
    "components": [
      {
        "char": "立",
        "name": "たつ",
        "meaningEn": "Stand"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "シン"
    ],
    "kunyomi": [
      "から・い",
      "つら・い",
      "づら・い",
      "かのと"
    ],
    "meaningEn": "Spicy, Bitter, Hot",
    "meaningMy": "စပ်သော / ခက်ခဲပင်ပန်းသော",
    "examples": [
      {
        "word": "辛い",
        "reading": "からい",
        "meaningEn": "Spicy hot",
        "meaningMy": "စပ်သော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 辛い (Spicy hot)."
      },
      {
        "word": "唐辛子",
        "reading": "とうがらし",
        "meaningEn": "Chili pepper",
        "meaningMy": "ငရုတ်သီး",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 唐辛子 (Chili pepper)."
      },
      {
        "word": "辛抱",
        "reading": "しんぼう",
        "meaningEn": "Endurance / patience",
        "meaningMy": "ကြိတ်မှိတ်သည်းခံခြင်း",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 辛抱 (Endurance / patience)."
      }
    ]
  },
  "短": {
    "char": "短",
    "level": "N2",
    "strokes": 12,
    "radical": "矢",
    "radicalName": "や",
    "radicalMeaning": "Arrow",
    "components": [
      {
        "char": "矢",
        "name": "や",
        "meaningEn": "Arrow"
      },
      {
        "char": "天",
        "name": "あまつ",
        "meaningEn": "Heavens"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "タン"
    ],
    "kunyomi": [
      "みじか・い"
    ],
    "meaningEn": "Short, Brevity, Fault",
    "meaningMy": "တိုတောင်းသော / အားနည်းချက်",
    "examples": [
      {
        "word": "短い",
        "reading": "みじかい",
        "meaningEn": "Short length",
        "meaningMy": "တိုတောင်းသော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 短い (Short length)."
      },
      {
        "word": "短気",
        "reading": "たんき",
        "meaningEn": "Short-tempered",
        "meaningMy": "စိတ်တိုတတ်သော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 短気 (Short-tempered)."
      },
      {
        "word": "短縮",
        "reading": "たんしゅく",
        "meaningEn": "shortening; reduction (time/distance)",
        "meaningMy": "အချိန်/အကွာအဝေး တိုတောင်းစေခြင်း",
        "sentenceJa": "新しい高速鉄道の開通により、都市間の所要時間が一時間以上短縮された。",
        "sentenceEn": "Example context featuring 短縮 (shortening; reduction (time/distance))."
      }
    ]
  },
  "初": {
    "char": "初",
    "level": "N3",
    "strokes": 7,
    "radical": "刀",
    "radicalName": "かたな",
    "radicalMeaning": "Knife / Sword",
    "components": [
      {
        "char": "衤",
        "name": "ころもへん",
        "meaningEn": "Clothes left"
      },
      {
        "char": "刀",
        "name": "かたな",
        "meaningEn": "Knife / Sword"
      }
    ],
    "onyomi": [
      "ショ"
    ],
    "kunyomi": [
      "はじ・め",
      "はじ・めて",
      "はつ",
      "うい",
      "そ・める"
    ],
    "meaningEn": "First Time, Beginning",
    "meaningMy": "ပထမဦးဆုံး / အစဦး",
    "examples": [
      {
        "word": "初めて",
        "reading": "はじめて",
        "meaningEn": "For the first time",
        "meaningMy": "ပထမဆုံးအကြိမ်",
        "sentenceJa": "N5の文法と漢字を全部復習しました。",
        "sentenceEn": "Example context featuring 初めて (For the first time)."
      },
      {
        "word": "初雪",
        "reading": "はつゆき",
        "meaningEn": "First snow of the year",
        "meaningMy": "ပထမဆုံးနှင်းကျခြင်း",
        "sentenceJa": "部屋の明かりが消えていて静かなので、家族はみんな出かけたようです。",
        "sentenceEn": "Example context featuring 初雪 (First snow of the year)."
      },
      {
        "word": "初診",
        "reading": "しょしん",
        "meaningEn": "First medical consultation",
        "meaningMy": "ပထမဆုံးအကြိမ်ဆရာဝန်နှင့်ပြသခြင်း",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 初診 (First medical consultation)."
      }
    ]
  },
  "捕": {
    "char": "捕",
    "level": "N3",
    "strokes": 10,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "甫",
        "name": "はじめて",
        "meaningEn": "For The First Time"
      },
      {
        "char": "用",
        "name": "もちいる",
        "meaningEn": "Use"
      }
    ],
    "onyomi": [
      "ホ"
    ],
    "kunyomi": [
      "と・らえる",
      "と・らわれる",
      "と・る",
      "とら・える",
      "とら・われる"
    ],
    "meaningEn": "Catch, Capture",
    "meaningMy": "ဖမ်းဆီးခြင်း",
    "examples": [
      {
        "word": "捕まえる",
        "reading": "つかまえる",
        "meaningEn": "To catch / arrest (transitive)",
        "meaningMy": "ဖမ်းဆီးသည်",
        "sentenceJa": "駅から近ければ近いほど、通勤や買い物が便利になります。",
        "sentenceEn": "Example context featuring 捕まえる (To catch / arrest (transitive))."
      },
      {
        "word": "捕まる",
        "reading": "つかまる",
        "meaningEn": "To be caught / arrested (intransitive)",
        "meaningMy": "အဖမ်းခံရသည်",
        "sentenceJa": "駅から近ければ近いほど、通勤や買い物が便利になります。",
        "sentenceEn": "Example context featuring 捕まる (To be caught / arrested (intransitive))."
      },
      {
        "word": "逮捕",
        "reading": "たいほ",
        "meaningEn": "Arrest / apprehension",
        "meaningMy": "ဖမ်းဆီးထိန်းသိမ်းခြင်း",
        "sentenceJa": "客観的な評価基準に基づいて、全社員の業績を公平に査定する。",
        "sentenceEn": "Example context featuring 逮捕 (Arrest / apprehension)."
      }
    ]
  },
  "覧": {
    "char": "覧",
    "level": "N2",
    "strokes": 17,
    "radical": "見",
    "radicalName": "みる",
    "radicalMeaning": "See",
    "components": [
      {
        "char": "臣",
        "name": "しん",
        "meaningEn": "Minister"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      },
      {
        "char": "見",
        "name": "みる",
        "meaningEn": "See"
      }
    ],
    "onyomi": [
      "ラン"
    ],
    "kunyomi": [
      "み・る"
    ],
    "meaningEn": "Perusal, See",
    "meaningMy": "ကြည့်ရှုစစ်ဆေးခြင်း",
    "examples": [
      {
        "word": "ご覧になる",
        "reading": "ごらんになる",
        "meaningEn": "To see / view (honorific)",
        "meaningMy": "ရှုမြင်ကြည့်ရှုသည် (ဂုဏ်ပြုစကား)",
        "sentenceJa": "オフィスの掲示板に、今月の避難訓練の案内が貼ってあります。",
        "sentenceEn": "Example context featuring ご覧になる (To see / view (honorific))."
      },
      {
        "word": "展覧会",
        "reading": "てんらんかい",
        "meaningEn": "exhibition; art show",
        "meaningMy": "ပြပွဲ",
        "sentenceJa": "週末、友達に美術展覧会へ誘われました。",
        "sentenceEn": "Example context featuring 展覧会 (exhibition; art show)."
      },
      {
        "word": "閲覧",
        "reading": "えつらん",
        "meaningEn": "inspection; reading; browsing (documents/web)",
        "meaningMy": "ကြည့်ရှုစစ်ဆေးခြင်း/ဖတ်ရှုလေ့လာခြင်း",
        "sentenceJa": "歴史資料室に保管されている貴重な古文書は、誰でも自由に閲覧することができる。",
        "sentenceEn": "Example context featuring 閲覧 (inspection; reading; browsing (documents/web))."
      }
    ]
  },
  "射": {
    "char": "射",
    "level": "N2",
    "strokes": 10,
    "radical": "寸",
    "radicalName": "すん",
    "radicalMeaning": "Inch / Measurement",
    "components": [
      {
        "char": "身",
        "name": "み",
        "meaningEn": "Somebody"
      },
      {
        "char": "寸",
        "name": "すん",
        "meaningEn": "Inch / Measurement"
      }
    ],
    "onyomi": [
      "シャ"
    ],
    "kunyomi": [
      "い・る",
      "さ・す",
      "う・つ"
    ],
    "meaningEn": "Shoot, Shine Into, Onto",
    "meaningMy": "ပစ်ခတ်ခြင်း / ထိုးသွင်းခြင်း",
    "examples": [
      {
        "word": "注射",
        "reading": "ちゅうしゃ",
        "meaningEn": "Injection / shot",
        "meaningMy": "ဆေးထိုးခြင်း",
        "sentenceJa": "出張の前に、新幹線の切符とホテルの予約を済ませておきます。",
        "sentenceEn": "Example context featuring 注射 (Injection / shot)."
      },
      {
        "word": "直射日光",
        "reading": "ちょくしゃにっこう",
        "meaningEn": "Direct sunlight exposure",
        "meaningMy": "နေရောင်ခြည်တိုက်ရိုက်ထိတွေ့မှု",
        "sentenceJa": "大学の受験に向けて、毎日たくさんの時間を使って勉強しています。",
        "sentenceEn": "Example context featuring 直射日光 (Direct sunlight exposure)."
      },
      {
        "word": "反射",
        "reading": "はんしゃ",
        "meaningEn": "Reflection of beam",
        "meaningMy": "အလင်းပြန်ခြင်း",
        "sentenceJa": "今月末日を限りに、創業から半世紀続いた老舗喫茶店が閉店することになった。",
        "sentenceEn": "Example context featuring 反射 (Reflection of beam)."
      }
    ]
  },
  "虫": {
    "char": "虫",
    "level": "N2",
    "strokes": 6,
    "radical": "虫",
    "radicalName": "むし",
    "radicalMeaning": "Insect",
    "components": [
      {
        "char": "中",
        "name": "なか",
        "meaningEn": "In"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      }
    ],
    "onyomi": [
      "チュウ",
      "キ"
    ],
    "kunyomi": [
      "むし"
    ],
    "meaningEn": "Insect, Bug, Temper",
    "meaningMy": "ပိုးကောင် / အင်းဆက်",
    "examples": [
      {
        "word": "虫歯",
        "reading": "むしば",
        "meaningEn": "Cavity / tooth decay",
        "meaningMy": "ပိုးစားသွား",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 虫歯 (Cavity / tooth decay)."
      },
      {
        "word": "爬虫類",
        "reading": "はちゅうるい",
        "meaningEn": "Reptiles",
        "meaningMy": "တွားသွားသတ္တဝါများ",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 爬虫類 (Reptiles)."
      },
      {
        "word": "昆虫",
        "reading": "こんちゅう",
        "meaningEn": "Insects / bugs",
        "meaningMy": "အင်းဆက်ပိုးမွှားများ",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 昆虫 (Insects / bugs)."
      }
    ]
  },
  "染": {
    "char": "染",
    "level": "N2",
    "strokes": 9,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "九",
        "name": "ここの",
        "meaningEn": "Nine"
      },
      {
        "char": "乙",
        "name": "おつ",
        "meaningEn": "Second / Hook"
      }
    ],
    "onyomi": [
      "セン"
    ],
    "kunyomi": [
      "そ・める",
      "ぞ・め",
      "ぞめ",
      "そ・まる",
      "し・みる"
    ],
    "meaningEn": "Dye, Color, Paint",
    "meaningMy": "ဆေးဆိုးခြင်း / ကူးစက်ခြင်း",
    "examples": [
      {
        "word": "感染",
        "reading": "かんせん",
        "meaningEn": "Infection",
        "meaningMy": "ရောဂါပိုးကူးစက်ခြင်း",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 感染 (Infection)."
      },
      {
        "word": "染み込む",
        "reading": "しみこむ",
        "meaningEn": "To soak into / permeate",
        "meaningMy": "စိမ့်ဝင်ပျံ့နှံ့သည်",
        "sentenceJa": "煙が充満する建物から、何とかして脱出しようとする人々が非常口へ殺到した。",
        "sentenceEn": "Example context featuring 染み込む (To soak into / permeate)."
      },
      {
        "word": "大気汚染",
        "reading": "たいきおせん",
        "meaningEn": "Air pollution",
        "meaningMy": "လေထုညစ်ညမ်းမှု",
        "sentenceJa": "事業の劇的な成功は、社員全員の不屈の献身の賜物にほかならない。",
        "sentenceEn": "Example context featuring 大気汚染 (Air pollution)."
      }
    ]
  },
  "横": {
    "char": "横",
    "level": "N3",
    "strokes": 15,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "黄",
        "name": "きいろ",
        "meaningEn": "Yellow"
      },
      {
        "char": "龷",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "オウ"
    ],
    "kunyomi": [
      "よこ"
    ],
    "meaningEn": "Sideways, Side, Horizontal",
    "meaningMy": "ဘေးတိုက် / အလျားလိုက်",
    "examples": [
      {
        "word": "横断歩道",
        "reading": "おうだんほどう",
        "meaningEn": "Pedestrian crossing",
        "meaningMy": "လူကူးမျဉ်းကြား",
        "sentenceJa": "約束の時間に友達が遅れてきて、寒い駅前で一時間も待たされました。",
        "sentenceEn": "Example context featuring 横断歩道 (Pedestrian crossing)."
      },
      {
        "word": "横切る",
        "reading": "よこぎる",
        "meaningEn": "To cross over / traverse",
        "meaningMy": "ဖြတ်သန်းသွားသည်",
        "sentenceJa": "先生、お忙しいところ恐縮ですが、この作文を添削していただけませんか。",
        "sentenceEn": "Example context featuring 横切る (To cross over / traverse)."
      },
      {
        "word": "業務上横領",
        "reading": "ぎょうむじょうおうりょう",
        "meaningEn": "Embezzlement in pursuit of business",
        "meaningMy": "လုပ်ငန်းတာဝန်အရအလွဲသုံးစားလုပ်မှု",
        "sentenceJa": "標高が高くなるにしたがって、気温と気圧が徐々に低下していく。",
        "sentenceEn": "Example context featuring 業務上横領 (Embezzlement in pursuit of business)."
      }
    ]
  },
  "居": {
    "char": "居",
    "level": "N3",
    "strokes": 8,
    "radical": "尸",
    "radicalName": "しかばね",
    "radicalMeaning": "Flag / Roof",
    "components": [
      {
        "char": "尸",
        "name": "しかばね",
        "meaningEn": "Flag / Roof"
      },
      {
        "char": "古",
        "name": "ふるい",
        "meaningEn": "Old"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "キョ",
      "コ"
    ],
    "kunyomi": [
      "い・る",
      "い",
      "お・る"
    ],
    "meaningEn": "Reside, To Be, Exist",
    "meaningMy": "နေထိုင်ခြင်း / ရှိနေခြင်း",
    "examples": [
      {
        "word": "居酒屋",
        "reading": "いざかや",
        "meaningEn": "Japanese pub",
        "meaningMy": "ဂျပန်အရက်ဆိုင်",
        "sentenceJa": "電源が入らないので、このパソコンは故障しているのかもしれません。",
        "sentenceEn": "Example context featuring 居酒屋 (Japanese pub)."
      },
      {
        "word": "居間",
        "reading": "いま",
        "meaningEn": "Living room / sitting room",
        "meaningMy": "ဧည့်ခန်း / မိသားစုနေထိုင်ရာအခန်း",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 居間 (Living room / sitting room)."
      },
      {
        "word": "居眠り",
        "reading": "いねむり",
        "meaningEn": "Doze off / nodding off asleep",
        "meaningMy": "ငိုက်မြည်းခြင်း",
        "sentenceJa": "N4の文法と漢字を総合的に復習して、確かな基礎力を身につけました。",
        "sentenceEn": "Example context featuring 居眠り (Doze off / nodding off asleep)."
      }
    ]
  },
  "揚": {
    "char": "揚",
    "level": "N2",
    "strokes": 12,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "昜",
        "name": "よう",
        "meaningEn": "Open"
      },
      {
        "char": "旦",
        "name": "あきらか",
        "meaningEn": "Daybreak"
      }
    ],
    "onyomi": [
      "ヨウ"
    ],
    "kunyomi": [
      "あ・げる",
      "あ・げ",
      "あ・がる"
    ],
    "meaningEn": "Raise, Elevate, Hoist",
    "meaningMy": "မြှင့်တင်ခြင်း / ဆီပူကြော်ခြင်း",
    "examples": [
      {
        "word": "揚げ物",
        "reading": "あげもの",
        "meaningEn": "Deep-fried food",
        "meaningMy": "ဆီကြော်မုန့်",
        "sentenceJa": "このスマートフォンの画面は丈夫で、落としても壊れにくいです。",
        "sentenceEn": "Example context featuring 揚げ物 (Deep-fried food)."
      },
      {
        "word": "揚げる",
        "reading": "あげる",
        "meaningEn": "To deep-fry",
        "meaningMy": "ဆီမြုပ်ကြော်သည်",
        "sentenceJa": "このスマートフォンの画面は丈夫で、落としても壊れにくいです。",
        "sentenceEn": "Example context featuring 揚げる (To deep-fry)."
      },
      {
        "word": "昂揚",
        "reading": "こうよう",
        "meaningEn": "Elevation of spirits / uplift",
        "meaningMy": "စိတ်ဓာတ်တက်ကြွမြှင့်မားခြင်း",
        "sentenceJa": "どんなに困難な状況であっても、決して諦めずに努力を続ける。",
        "sentenceEn": "Example context featuring 昂揚 (Elevation of spirits / uplift)."
      }
    ]
  },
  "接": {
    "char": "接",
    "level": "N2",
    "strokes": 11,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "妾",
        "name": "めかけ",
        "meaningEn": "Concubine"
      },
      {
        "char": "立",
        "name": "たつ",
        "meaningEn": "Stand"
      }
    ],
    "onyomi": [
      "セツ",
      "ショウ"
    ],
    "kunyomi": [
      "つ・ぐ"
    ],
    "meaningEn": "Touch, Contact, Adjoin",
    "meaningMy": "ထိတွေ့ခြင်း / ချိတ်ဆက်ခြင်း",
    "examples": [
      {
        "word": "接続詞",
        "reading": "せつぞくし",
        "meaningEn": "conjunction; connective word",
        "meaningMy": "စကားစပ်",
        "sentenceJa": "「そのため」や「したがって」という接続詞は、前が原因で後ろが結果であることを示します。",
        "sentenceEn": "Example context featuring 接続詞 (conjunction; connective word)."
      },
      {
        "word": "接続",
        "reading": "せつぞく",
        "meaningEn": "Network connection",
        "meaningMy": "အင်တာနက်ချိတ်ဆက်ခြင်း",
        "sentenceJa": "社会の一員として、私たちは国の法律をきちんと守らなければなりません。",
        "sentenceEn": "Example context featuring 接続 (Network connection)."
      },
      {
        "word": "予防接種",
        "reading": "よぼうせっしゅ",
        "meaningEn": "Vaccination injection",
        "meaningMy": "ကာကွယ်ဆေးထိုးခြင်း",
        "sentenceJa": "社会の公正さを維持するために、福祉制度の改革を進めるべきだ。",
        "sentenceEn": "Example context featuring 予防接種 (Vaccination injection)."
      }
    ]
  },
  "誠": {
    "char": "誠",
    "level": "N2",
    "strokes": 13,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "成",
        "name": "なる",
        "meaningEn": "Turn Into"
      }
    ],
    "onyomi": [
      "セイ"
    ],
    "kunyomi": [
      "まこと"
    ],
    "meaningEn": "Sincerity, Admonish, Warn",
    "meaningMy": "ရိုးသားဖြောင့်မတ်ခြင်း / စစ်မှန်ခြင်း",
    "examples": [
      {
        "word": "誠実",
        "reading": "せいじつ",
        "meaningEn": "Sincere / honest",
        "meaningMy": "ရိုးသားဖြောင့်မတ်သော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 誠実 (Sincere / honest)."
      },
      {
        "word": "誠実さ",
        "reading": "せいじつさ",
        "meaningEn": "Sincerity / faithfulness of character",
        "meaningMy": "ရိုးသားဖြောင့်မတ်မှု",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 誠実さ (Sincerity / faithfulness of character)."
      },
      {
        "word": "忠誠",
        "reading": "ちゅうせい",
        "meaningEn": "loyalty / allegiance",
        "meaningMy": "သစ္စာစောင့်သိမှု",
        "sentenceJa": "裁判官による有罪宣告が下されたことは、法的正義の貫徹にほかならない。",
        "sentenceEn": "Example context featuring 忠誠 (loyalty / allegiance)."
      }
    ]
  },
  "丁": {
    "char": "丁",
    "level": "N2",
    "strokes": 2,
    "radical": "一",
    "radicalName": "いち",
    "radicalMeaning": "One",
    "components": [
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "亅",
        "name": "かぎ",
        "meaningEn": "Feathered Stick"
      }
    ],
    "onyomi": [
      "チョウ",
      "テイ",
      "チン",
      "トウ"
    ],
    "kunyomi": [
      "ひのと"
    ],
    "meaningEn": "Street, Ward, Town",
    "meaningMy": "လမ်းကွက် / ယဉ်ကျေးသိမ်မွေ့မှု",
    "examples": [
      {
        "word": "丁寧",
        "reading": "ていねい",
        "meaningEn": "Polite / courteous",
        "meaningMy": "ယဉ်ကျေးသိမ်မွေ့သော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 丁寧 (Polite / courteous)."
      },
      {
        "word": "丁寧に",
        "reading": "ていねいに",
        "meaningEn": "politely; courteously; carefully",
        "meaningMy": "ယဉ်ကျေးသိုက်မြိုက်စွာ/သေချာဂရုတစိုက်",
        "sentenceJa": "市役所のスタッフは、外国人住民からの質問にとても丁寧に答えてくれました。",
        "sentenceEn": "Example context featuring 丁寧に (politely; courteously; carefully)."
      },
      {
        "word": "丁寧な",
        "reading": "ていねいな",
        "meaningEn": "polite; courteous; conscientious",
        "meaningMy": "ယဉ်ကျေးသိုက်မြိုက်သော/သေချာဂရုစိုက်သော",
        "sentenceJa": "年配の方々に対しては、より丁寧な言葉遣いでわかりやすく説明するよう心がけています。",
        "sentenceEn": "Example context featuring 丁寧な (polite; courteous; conscientious)."
      }
    ]
  },
  "乱": {
    "char": "乱",
    "level": "N2",
    "strokes": 7,
    "radical": "乙",
    "radicalName": "おつ",
    "radicalMeaning": "Second / Hook",
    "components": [
      {
        "char": "舌",
        "name": "した",
        "meaningEn": "Tongue"
      },
      {
        "char": "千",
        "name": "ち",
        "meaningEn": "Thousand"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "ラン",
      "ロン"
    ],
    "kunyomi": [
      "みだ・れる",
      "みだ・る",
      "みだ・す",
      "みだ",
      "おさ・める"
    ],
    "meaningEn": "Riot, War, Disorder",
    "meaningMy": "ဆူပူသောင်းကျန်းခြင်း / ရှုပ်ထွေးခြင်း",
    "examples": [
      {
        "word": "乱暴",
        "reading": "らんぼう",
        "meaningEn": "Violent / rough",
        "meaningMy": "ကြမ်းတမ်းသော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 乱暴 (Violent / rough)."
      },
      {
        "word": "乱れる",
        "reading": "みだれる",
        "meaningEn": "To become disordered / disarrayed",
        "meaningMy": "ရှုပ်ထွေးပျက်ပြားသည်",
        "sentenceJa": "煙が充満する建物から、何とかして脱出しようとする人々が非常口へ殺到した。",
        "sentenceEn": "Example context featuring 乱れる (To become disordered / disarrayed)."
      },
      {
        "word": "混乱",
        "reading": "こんらん",
        "meaningEn": "confusion, chaos",
        "meaningMy": "ရှုပ်ထွေးဗရုတ်သုတ်ခဖြစ်ခြင်း",
        "sentenceJa": "諸般の事情および正当な理由のため、本総会の開催日時を変更いたします。",
        "sentenceEn": "Example context featuring 混乱 (confusion, chaos)."
      }
    ]
  },
  "厚": {
    "char": "厚",
    "level": "N2",
    "strokes": 9,
    "radical": "厂",
    "radicalName": "あつ・い",
    "radicalMeaning": "Thick",
    "components": [
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "子",
        "name": "こ",
        "meaningEn": "Child"
      }
    ],
    "onyomi": [
      "コウ"
    ],
    "kunyomi": [
      "あつ・い",
      "あか"
    ],
    "meaningEn": "Thick, Heavy, Rich",
    "meaningMy": "ထူထဲသော / ကြင်နာမှုများသော",
    "examples": [
      {
        "word": "厚かましい",
        "reading": "あつかましい",
        "meaningEn": "Impudent / shameless",
        "meaningMy": "မျက်နှာပြောင်သော",
        "sentenceJa": "部屋の明かりが消えていて静かなので、家族はみんな出かけたようです。",
        "sentenceEn": "Example context featuring 厚かましい (Impudent / shameless)."
      },
      {
        "word": "厚生年金",
        "reading": "こうせいねんきん",
        "meaningEn": "Welfare pension scheme",
        "meaningMy": "လူမှုဖူလုံရေးပင်စင်ရန်ပုံငွေ",
        "sentenceJa": "子供たちに夢や希望を与えるような素晴らしい本を贈りたい。",
        "sentenceEn": "Example context featuring 厚生年金 (Welfare pension scheme)."
      },
      {
        "word": "温厚",
        "reading": "おんこう",
        "meaningEn": "Gentle / kindhearted and mild",
        "meaningMy": "ယဉ်ကျေးသိမ်မွေ့နူးညံ့သော",
        "sentenceJa": "当社の採用試験は、学歴や年齢を問わず、意欲と実力を持つ人材を広く求めている。",
        "sentenceEn": "Example context featuring 温厚 (Gentle / kindhearted and mild)."
      }
    ]
  },
  "虚": {
    "char": "虚",
    "level": "N2",
    "strokes": 11,
    "radical": "虍",
    "radicalName": "とらかんむり",
    "radicalMeaning": "Tiger",
    "components": [
      {
        "char": "虍",
        "name": "とらかんむり",
        "meaningEn": "Tiger"
      },
      {
        "char": "七",
        "name": "なな",
        "meaningEn": "Seven"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "キョ",
      "コ"
    ],
    "kunyomi": [
      "むな・しい",
      "うつ・ろ"
    ],
    "meaningEn": "Void, Emptiness, Unpreparedness",
    "meaningMy": "အချည်းနှီး / ဟာလာဟင်းလင်း",
    "examples": [
      {
        "word": "謙虚",
        "reading": "けんきょ",
        "meaningEn": "Humble / modest",
        "meaningMy": "နှိမ့်ချသော",
        "sentenceJa": "部屋の明かりが消えていて静かなので、家族はみんな出かけたようです。",
        "sentenceEn": "Example context featuring 謙虚 (Humble / modest)."
      },
      {
        "word": "虚無感",
        "reading": "きょむかん",
        "meaningEn": "Sense of emptiness / nihilism",
        "meaningMy": "အရာရာဟာလာဟင်းလင်းဖြစ်သည်ဟူသောအသိ",
        "sentenceJa": "提示された条件を受け入れれば、契約は無事に成立するだろう。",
        "sentenceEn": "Example context featuring 虚無感 (Sense of emptiness / nihilism)."
      },
      {
        "word": "虚栄心",
        "reading": "きょえいしん",
        "meaningEn": "Vanity / vainglory pride",
        "meaningMy": "အပေါ်ယံဂုဏ်မောက်မာလိုစိတ်",
        "sentenceJa": "大敗するかと思いきや、終了直前に劇的な逆転ゴールが決まって勝利した。",
        "sentenceEn": "Example context featuring 虚栄心 (Vanity / vainglory pride)."
      }
    ]
  },
  "領": {
    "char": "領",
    "level": "N2",
    "strokes": 14,
    "radical": "頁",
    "radicalName": "おおがい",
    "radicalMeaning": "Head / Page",
    "components": [
      {
        "char": "令",
        "name": "れい",
        "meaningEn": "Orders"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "リョウ"
    ],
    "kunyomi": [
      "えり"
    ],
    "meaningEn": "Jurisdiction, Dominion, Territory",
    "meaningMy": "အုပ်ချုပ်နယ်မြေ / လက်ခံရယူခြင်း",
    "examples": [
      {
        "word": "領収書",
        "reading": "りょうしゅうしょ",
        "meaningEn": "Formal receipt",
        "meaningMy": "ငွေရပြေစာ",
        "sentenceJa": "東京の観光案内なら、東京に十年住んでいる私に任せてください。",
        "sentenceEn": "Example context featuring 領収書 (Formal receipt)."
      },
      {
        "word": "領収証",
        "reading": "りょうしゅうしょう",
        "meaningEn": "Official receipt of payment",
        "meaningMy": "ငွေရပြေစာ",
        "sentenceJa": "大学の受験に向けて、毎日たくさんの時間を使って勉強しています。",
        "sentenceEn": "Example context featuring 領収証 (Official receipt of payment)."
      },
      {
        "word": "領域",
        "reading": "りょういき",
        "meaningEn": "Domain / Realm / Field",
        "meaningMy": "နယ်ပယ်ကဏ္ဍ",
        "sentenceJa": "自然保護区の境界線をめぐる意見の対立が、地域住民と開発業者を二分している。",
        "sentenceEn": "Example context featuring 領域 (Domain / Realm / Field)."
      }
    ]
  },
  "迷": {
    "char": "迷",
    "level": "N3",
    "strokes": 9,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "米",
        "name": "こめ",
        "meaningEn": "Rice"
      },
      {
        "char": "⻌",
        "name": "しんにょう",
        "meaningEn": "Road / Walk"
      }
    ],
    "onyomi": [
      "メイ"
    ],
    "kunyomi": [
      "まよ・う"
    ],
    "meaningEn": "Astray, Be Perplexed, In Doubt",
    "meaningMy": "လမ်းပျောက်ခြင်း / တွေဝေခြင်း",
    "examples": [
      {
        "word": "迷う",
        "reading": "まよう",
        "meaningEn": "To lose one’s way / hesitate",
        "meaningMy": "လမ်းပျောက်သည် / ဝေခွဲမရဖြစ်သည်",
        "sentenceJa": "私は紅葉の季節に、京都の有名な寺院を二度訪れたことがあります。",
        "sentenceEn": "Example context featuring 迷う (To lose one’s way / hesitate)."
      },
      {
        "word": "迷惑",
        "reading": "めいわく",
        "meaningEn": "trouble; bother; nuisance",
        "meaningMy": "အနှောင့်အယှက်/ဒုက္ခပေးမှု",
        "sentenceJa": "夜間に大音量で音楽を流すと、近所迷惑になってしまうのでやめましょう。",
        "sentenceEn": "Example context featuring 迷惑 (trouble; bother; nuisance)."
      },
      {
        "word": "景気低迷",
        "reading": "けいきていめい",
        "meaningEn": "Economic slump / stagnation",
        "meaningMy": "စီးပွားရေးကျဆင်းတုံ့ဆိုင်းမှု",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 景気低迷 (Economic slump / stagnation)."
      }
    ]
  },
  "抱": {
    "char": "抱",
    "level": "N3",
    "strokes": 8,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "包",
        "name": "つつむ",
        "meaningEn": "Wrap"
      },
      {
        "char": "勹",
        "name": "つつむ",
        "meaningEn": "Wrapping Enclosure"
      }
    ],
    "onyomi": [
      "ホウ"
    ],
    "kunyomi": [
      "だ・く",
      "いだ・く",
      "かか・える"
    ],
    "meaningEn": "Embrace, Hug, Hold In Arms",
    "meaningMy": "ပွေ့ဖက်ခြင်း / သည်းခံခြင်း",
    "examples": [
      {
        "word": "抱く",
        "reading": "だく",
        "meaningEn": "To embrace / hold in arms",
        "meaningMy": "ပွေ့ဖက်သည်",
        "sentenceJa": "先生、お忙しいところ恐縮ですが、この作文を添削していただけませんか。",
        "sentenceEn": "Example context featuring 抱く (To embrace / hold in arms)."
      },
      {
        "word": "辛抱",
        "reading": "しんぼう",
        "meaningEn": "Endurance / patience",
        "meaningMy": "ကြိတ်မှိတ်သည်းခံခြင်း",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 辛抱 (Endurance / patience)."
      },
      {
        "word": "抱え込む",
        "reading": "かかえこむ",
        "meaningEn": "To hold under arms / take on burden",
        "meaningMy": "ပိုက်ထွေးထားသည် / ပြဿနာကိုတစ်ယောက်တည်းခံသည်",
        "sentenceJa": "暗闇の中に潜む未知の危険に対して、誰もが強い恐怖を感じる。",
        "sentenceEn": "Example context featuring 抱え込む (To hold under arms / take on burden)."
      }
    ]
  },
  "世": {
    "char": "世",
    "level": "N4",
    "strokes": 5,
    "radical": "一",
    "radicalName": "いち",
    "radicalMeaning": "One",
    "components": [
      {
        "char": "廿",
        "name": "にじゅう",
        "meaningEn": "Twenty"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "セイ",
      "セ",
      "ソウ"
    ],
    "kunyomi": [
      "よ"
    ],
    "meaningEn": "Generation, World, Society",
    "meaningMy": "ကမ္ဘာလောက / လူမှုအသိုင်းအဝိုင်း",
    "examples": [
      {
        "word": "世話する",
        "reading": "せわする",
        "meaningEn": "To take care of",
        "meaningMy": "ပြုစုစောင့်ရှောက်သည်",
        "sentenceJa": "私の休日の趣味は、公園の美しい風景をスケッチブックに描くことです。",
        "sentenceEn": "Example context featuring 世話する (To take care of)."
      },
      {
        "word": "世論",
        "reading": "よろん",
        "meaningEn": "Public opinion",
        "meaningMy": "လူထုသဘောထားဆန္ဒ",
        "sentenceJa": "現地に到着し次第、すぐに担当者へ電話でご報告いたします。",
        "sentenceEn": "Example context featuring 世論 (Public opinion)."
      },
      {
        "word": "世代",
        "reading": "せだい",
        "meaningEn": "generation; age group",
        "meaningMy": "မျိုးဆက်/အသက်အရွယ်အပိုင်းအခြား",
        "sentenceJa": "少子高齢化の問題は若者世代に限らず、社会全体で真剣に向き合うべき重要課題だ。",
        "sentenceEn": "Example context featuring 世代 (generation; age group)."
      }
    ]
  },
  "功": {
    "char": "功",
    "level": "N2",
    "strokes": 5,
    "radical": "力",
    "radicalName": "ちから",
    "radicalMeaning": "Power / Strength",
    "components": [
      {
        "char": "工",
        "name": "こう",
        "meaningEn": "Craft"
      },
      {
        "char": "力",
        "name": "ちから",
        "meaningEn": "Power / Strength"
      }
    ],
    "onyomi": [
      "コウ",
      "ク"
    ],
    "kunyomi": [
      "いさお"
    ],
    "meaningEn": "Achievement, Merits, Success",
    "meaningMy": "အောင်မြင်မှု / ဂုဏ်ကျေးဇူး",
    "examples": [
      {
        "word": "成功する",
        "reading": "せいこうする",
        "meaningEn": "To succeed / be successful",
        "meaningMy": "အောင်မြင်သည်",
        "sentenceJa": "私の休日の趣味は、公園の美しい風景をスケッチブックに描くことです。",
        "sentenceEn": "Example context featuring 成功する (To succeed / be successful)."
      },
      {
        "word": "成功",
        "reading": "せいこう",
        "meaningEn": "success; hit",
        "meaningMy": "အောင်မြင်မှု",
        "sentenceJa": "幾多の困難を乗り越えて、プロジェクトを成功させようと全力を尽くした。",
        "sentenceEn": "Example context featuring 成功 (success; hit)."
      },
      {
        "word": "功利主義",
        "reading": "こうりしゅぎ",
        "meaningEn": "Utilitarianism doctrine",
        "meaningMy": "အကျိုးကျေးဇူးရှေ့တန်းတင်ဝါဒ",
        "sentenceJa": "大敗するかと思いきや、終了直前に劇的な逆転ゴールが決まって勝利した。",
        "sentenceEn": "Example context featuring 功利主義 (Utilitarianism doctrine)."
      }
    ]
  },
  "街": {
    "char": "街",
    "level": "N2",
    "strokes": 12,
    "radical": "行",
    "radicalName": "ぎょう",
    "radicalMeaning": "Go",
    "components": [
      {
        "char": "行",
        "name": "ぎょう",
        "meaningEn": "Go"
      },
      {
        "char": "彳",
        "name": "ぎょうにんべん",
        "meaningEn": "Step"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      }
    ],
    "onyomi": [
      "ガイ",
      "カイ"
    ],
    "kunyomi": [
      "まち"
    ],
    "meaningEn": "Boulevard, Street, Town",
    "meaningMy": "မြို့တွင်းလမ်းမ / စျေးတန်း",
    "examples": [
      {
        "word": "街灯",
        "reading": "がいとう",
        "meaningEn": "Street light lamp",
        "meaningMy": "လမ်းမီးတိုင်",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 街灯 (Street light lamp)."
      },
      {
        "word": "商店街",
        "reading": "しょうてんがい",
        "meaningEn": "Shopping district arcade",
        "meaningMy": "စျေးဆိုင်တန်းလမ်းမ",
        "sentenceJa": "どんなに困難な状況であっても、決して諦めずに努力を続ける。",
        "sentenceEn": "Example context featuring 商店街 (Shopping district arcade)."
      },
      {
        "word": "地下街",
        "reading": "ちかがい",
        "meaningEn": "Underground shopping mall",
        "meaningMy": "မြေအောက်စျေးတန်း",
        "sentenceJa": "どんなに困難な状況であっても、決して諦めずに努力を続ける。",
        "sentenceEn": "Example context featuring 地下街 (Underground shopping mall)."
      }
    ]
  },
  "系": {
    "char": "系",
    "level": "N2",
    "strokes": 7,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      }
    ],
    "onyomi": [
      "ケイ"
    ],
    "kunyomi": [],
    "meaningEn": "Lineage, System",
    "meaningMy": "မျိုးရိုးစဉ်ဆက် / စနစ်တကျဖွဲ့စည်းမှု",
    "examples": [
      {
        "word": "体系",
        "reading": "たいけい",
        "meaningEn": "System / organization",
        "meaningMy": "စနစ်ကျသောဖွဲ့စည်းမှု",
        "sentenceJa": "今回のアンケートは、日本語を学ぶ留学生を対象として実施されました。",
        "sentenceEn": "Example context featuring 体系 (System / organization)."
      },
      {
        "word": "体系的",
        "reading": "たいけいてき",
        "meaningEn": "Systematic",
        "meaningMy": "စနစ်ကျနသော",
        "sentenceJa": "二つの計画を並行して進めながら、同時に進行状況を確認する習慣をつけている。",
        "sentenceEn": "Example context featuring 体系的 (Systematic)."
      },
      {
        "word": "生態系",
        "reading": "せいたいけい",
        "meaningEn": "Ecological ecosystem",
        "meaningMy": "ဂေဟစနစ်",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 生態系 (Ecological ecosystem)."
      }
    ]
  },
  "矛": {
    "char": "矛",
    "level": "N2",
    "strokes": 5,
    "radical": "矛",
    "radicalName": "ほこ",
    "radicalMeaning": "Halberd",
    "components": [
      {
        "char": "予",
        "name": "あらかじめ",
        "meaningEn": "Beforehand"
      },
      {
        "char": "マ",
        "name": "ほこ",
        "meaningEn": "Halberd"
      },
      {
        "char": "了",
        "name": "りょう",
        "meaningEn": "Complete"
      }
    ],
    "onyomi": [
      "ム",
      "ボウ"
    ],
    "kunyomi": [
      "ほこ"
    ],
    "meaningEn": "Halberd, Arms, Festival Float",
    "meaningMy": "လှံ / ဆန့်ကျင်ဘက်",
    "examples": [
      {
        "word": "矛盾",
        "reading": "むじゅん",
        "meaningEn": "Contradiction / inconsistency",
        "meaningMy": "ဆန့်ကျင်ကွဲလွဲမှု",
        "sentenceJa": "毎日ジョギングを続けることで、確かな健康効果が期待できます。",
        "sentenceEn": "Example context featuring 矛盾 (Contradiction / inconsistency)."
      },
      {
        "word": "矛盾対立",
        "reading": "むじゅんたいりつ",
        "meaningEn": "Contradiction and opposing confrontation",
        "meaningMy": "ဆန့်ကျင်ဘက်ပဋိပက္ခဖြစ်မှု",
        "sentenceJa": "いくら景気が回復基調にあるとはいえ、中小企業の経営環境は依然として厳しい。",
        "sentenceEn": "Example context featuring 矛盾対立 (Contradiction and opposing confrontation)."
      },
      {
        "word": "矛先を向ける",
        "reading": "ほこさきをむける",
        "meaningEn": "To direct spear attack at target",
        "meaningMy": "လှံထိပ်ဝအားဆန့်ကျင်ဘက်သို့ဦးတည်သည်",
        "sentenceJa": "全５９課にわたる知識の蓄積は、総合的な日本語力の向上にほかならない。",
        "sentenceEn": "Example context featuring 矛先を向ける (To direct spear attack at target)."
      }
    ]
  },
  "緊": {
    "char": "緊",
    "level": "N2",
    "strokes": 15,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "臣",
        "name": "しん",
        "meaningEn": "Minister"
      },
      {
        "char": "又",
        "name": "また",
        "meaningEn": "Again / Right hand"
      },
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      }
    ],
    "onyomi": [
      "キン"
    ],
    "kunyomi": [
      "し・める",
      "し・まる"
    ],
    "meaningEn": "Tense, Solid, Hard",
    "meaningMy": "တင်းမာခြင်း / အရေးတကြီးဖြစ်ခြင်း",
    "examples": [
      {
        "word": "緊張",
        "reading": "きんちょう",
        "meaningEn": "Tension / nervousness",
        "meaningMy": "စိတ်လှုပ်ရှားရင်ခုန်ခြင်း",
        "sentenceJa": "日常会話が理解できる程度の日本語能力を身につけたいです。",
        "sentenceEn": "Example context featuring 緊張 (Tension / nervousness)."
      },
      {
        "word": "緊急",
        "reading": "きんきゅう",
        "meaningEn": "emergency; urgent; pressing",
        "meaningMy": "အရေးပေါ်",
        "sentenceJa": "緊急の事態が発生したため、休日にもかかわらず全社員が招集された。",
        "sentenceEn": "Example context featuring 緊急 (emergency; urgent; pressing)."
      },
      {
        "word": "緊迫",
        "reading": "きんぱく",
        "meaningEn": "tension / strain",
        "meaningMy": "တင်းမာသော အခြေအနေ",
        "sentenceJa": "国際情勢が緊迫しているうちに、在外邦人の安全確保に向けた避難計画を策定した。",
        "sentenceEn": "Example context featuring 緊迫 (tension / strain)."
      }
    ]
  },
  "齢": {
    "char": "齢",
    "level": "N2",
    "strokes": 17,
    "radical": "歯",
    "radicalName": "は",
    "radicalMeaning": "Tooth",
    "components": [
      {
        "char": "歯",
        "name": "は",
        "meaningEn": "Tooth"
      },
      {
        "char": "止",
        "name": "とめる",
        "meaningEn": "Stop"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      }
    ],
    "onyomi": [
      "レイ"
    ],
    "kunyomi": [
      "よわい",
      "とし"
    ],
    "meaningEn": "Age",
    "meaningMy": "အသက်အရွယ်",
    "examples": [
      {
        "word": "年齢",
        "reading": "ねんれい",
        "meaningEn": "age; years of age",
        "meaningMy": "အသက်အရွယ်",
        "sentenceJa": "祖父は80歳という高齢のわりに、足腰がしっかりしていて毎朝散歩を欠かさない。",
        "sentenceEn": "Example context featuring 年齢 (age; years of age)."
      },
      {
        "word": "高齢化",
        "reading": "こうれいか",
        "meaningEn": "Aging population",
        "meaningMy": "သက်ကြီးရွယ်အိုဦးရေတိုးပွားလာခြင်း",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 高齢化 (Aging population)."
      },
      {
        "word": "高齢社会",
        "reading": "こうれいしゃかい",
        "meaningEn": "Aging demographic society",
        "meaningMy": "သက်ကြီးရွယ်အိုများသောလူ့ဘောင်",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 高齢社会 (Aging demographic society)."
      }
    ]
  },
  "励": {
    "char": "励",
    "level": "N2",
    "strokes": 7,
    "radical": "力",
    "radicalName": "ちから",
    "radicalMeaning": "Power / Strength",
    "components": [
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "万",
        "name": "よろず",
        "meaningEn": "Ten Thousand"
      }
    ],
    "onyomi": [
      "レイ"
    ],
    "kunyomi": [
      "はげ・む",
      "はげ・ます"
    ],
    "meaningEn": "Encourage, Be Diligent, Inspire",
    "meaningMy": "အားပေးတိုက်တွန်းခြင်း / ကြိုးပမ်းခြင်း",
    "examples": [
      {
        "word": "激励",
        "reading": "げきれい",
        "meaningEn": "Encouragement / cheering on",
        "meaningMy": "စိတ်ဓာတ်ခွန်အားပေးခြင်း",
        "sentenceJa": "会社でフルタイムの仕事を続けつつ、夜間大学院に通って研究を進めている。",
        "sentenceEn": "Example context featuring 激励 (Encouragement / cheering on)."
      },
      {
        "word": "励む",
        "reading": "はげむ",
        "meaningEn": "To strive / apply oneself diligently",
        "meaningMy": "လုံ့လဝီရိယရှိစွာကြိုးစားသည်",
        "sentenceJa": "遺産相続の権利関係をめぐって、親族間で長年にわたる激しい法廷闘争が続いている。",
        "sentenceEn": "Example context featuring 励む (To strive / apply oneself diligently)."
      },
      {
        "word": "督励する",
        "reading": "とくれいする",
        "meaningEn": "To spur on / urge diligent performance",
        "meaningMy": "ကြိုးစားလုပ်ဆောင်ရန်တိုက်တွန်းသည်",
        "sentenceJa": "契約書に調印したものの、相手側の誠意には依然として疑念が残る。",
        "sentenceEn": "Example context featuring 督励する (To spur on / urge diligent performance)."
      }
    ]
  },
  "更": {
    "char": "更",
    "level": "N3",
    "strokes": 7,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "乂",
        "name": "おさめる",
        "meaningEn": "Mow"
      }
    ],
    "onyomi": [
      "コウ"
    ],
    "kunyomi": [
      "さら",
      "さら・に",
      "ふ・ける",
      "ふ・かす"
    ],
    "meaningEn": "Grow Late, Night Watch, Sit Up Late",
    "meaningMy": "ပြောင်းလဲပြင်ဆင်ခြင်း / ညဉ့်နက်ခြင်း",
    "examples": [
      {
        "word": "変更",
        "reading": "へんこう",
        "meaningEn": "change; modification; alteration",
        "meaningMy": "ပြောင်းလဲခြင်း/ပြင်ဆင်သတ်မှတ်ခြင်း",
        "sentenceJa": "天候の急変に伴い、屋外プログラムの実施場所を一部変更いたしました。",
        "sentenceEn": "Example context featuring 変更 (change; modification; alteration)."
      },
      {
        "word": "更生",
        "reading": "こうせい",
        "meaningEn": "Rehabilitation / corporate reorganization",
        "meaningMy": "ပြန်လည်ပြုပြင်ထူထောင်ခြင်း",
        "sentenceJa": "若くて体力が最高潮にあるうちに、世界中を旅して多様な文化に触れておくべきだ。",
        "sentenceEn": "Example context featuring 更生 (Rehabilitation / corporate reorganization)."
      },
      {
        "word": "更生する",
        "reading": "こうせいする",
        "meaningEn": "To turn over new leaf / reform",
        "meaningMy": "အကျင့်စာရိတ္တပြုပြင်သည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 更生する (To turn over new leaf / reform)."
      }
    ]
  },
  "紛": {
    "char": "紛",
    "level": "N2",
    "strokes": 10,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "分",
        "name": "わける",
        "meaningEn": "Part"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "フン"
    ],
    "kunyomi": [
      "まぎ・れる",
      "まぎ・れ",
      "まぎ・らす",
      "まぎ・らわす",
      "まぎ・らわしい"
    ],
    "meaningEn": "Distract, Be Mistaken For, Go Astray",
    "meaningMy": "ရှုပ်ထွေးစေခြင်း / အငြင်းပွားမှု",
    "examples": [
      {
        "word": "紛らわしい",
        "reading": "まぎらわしい",
        "meaningEn": "Confusing / misleading",
        "meaningMy": "အထင်မှားစေနိုင်သော",
        "sentenceJa": "急な悪天候のせいで、楽しみにしていたサッカーの試合が延期になってしまった。",
        "sentenceEn": "Example context featuring 紛らわしい (Confusing / misleading)."
      },
      {
        "word": "紛争",
        "reading": "ふんそう",
        "meaningEn": "Dispute / conflict",
        "meaningMy": "လက်နက်ကိုင်ပဋိပက္ခ",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 紛争 (Dispute / conflict)."
      },
      {
        "word": "紛糾",
        "reading": "ふんきゅう",
        "meaningEn": "Complication / confusion / tangle",
        "meaningMy": "ရှုပ်ထွေးပွေလီအငြင်းပွားခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 紛糾 (Complication / confusion / tangle)."
      }
    ]
  },
  "困": {
    "char": "困",
    "level": "N3",
    "strokes": 7,
    "radical": "囗",
    "radicalName": "くにがまえ",
    "radicalMeaning": "Enclosure",
    "components": [
      {
        "char": "囗",
        "name": "くにがまえ",
        "meaningEn": "Enclosure"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "コン"
    ],
    "kunyomi": [
      "こま・る"
    ],
    "meaningEn": "Quandary, Become Distressed, Annoyed",
    "meaningMy": "အခက်တွေ့ခြင်း / စိတ်ညစ်ခြင်း",
    "examples": [
      {
        "word": "困難",
        "reading": "こんなん",
        "meaningEn": "difficulty; hardship; trouble; distress",
        "meaningMy": "အခက်အခဲ/ကြပ်တည်းမှု",
        "sentenceJa": "予期せぬトラブルが重なり、計画を期日通りに完了することが極めて困難になった。",
        "sentenceEn": "Example context featuring 困難 (difficulty; hardship; trouble; distress)."
      },
      {
        "word": "困窮",
        "reading": "こんきゅう",
        "meaningEn": "Destitution / poverty distress",
        "meaningMy": "ငွေကြေးချို့တဲ့ဒုက္ခရောက်ခြင်း",
        "sentenceJa": "仮に大地震が発生したとしたら、この古いビルは倒壊を免れないだろう。",
        "sentenceEn": "Example context featuring 困窮 (Destitution / poverty distress)."
      },
      {
        "word": "困惑",
        "reading": "こんわく",
        "meaningEn": "Bewilderment / Perplexity",
        "meaningMy": "စိတ်ရှုပ်ထွေးအကျပ်ရိုက်ခြင်း",
        "sentenceJa": "相手の圧倒的な圧力にも屈服せず、最後まで正当な権利を主張し続けた。",
        "sentenceEn": "Example context featuring 困惑 (Bewilderment / Perplexity)."
      }
    ]
  },
  "臨": {
    "char": "臨",
    "level": "N2",
    "strokes": 18,
    "radical": "臣",
    "radicalName": "しん",
    "radicalMeaning": "Minister",
    "components": [
      {
        "char": "臣",
        "name": "しん",
        "meaningEn": "Minister"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      },
      {
        "char": "品",
        "name": "しな",
        "meaningEn": "Goods"
      }
    ],
    "onyomi": [
      "リン"
    ],
    "kunyomi": [
      "のぞ・む"
    ],
    "meaningEn": "Look To, Face, Meet",
    "meaningMy": "မျက်နှာချင်းဆိုင်ခြင်း / ယာယီ",
    "examples": [
      {
        "word": "臨時休業",
        "reading": "りんじきゅうぎょう",
        "meaningEn": "Temporary shop closure",
        "meaningMy": "ယာယီဆိုင်ပိတ်သိမ်းခြင်း",
        "sentenceJa": "大学の受験に向けて、毎日たくさんの時間を使って勉強しています。",
        "sentenceEn": "Example context featuring 臨時休業 (Temporary shop closure)."
      },
      {
        "word": "臨床試験",
        "reading": "りんしょうしけん",
        "meaningEn": "Clinical trial testing",
        "meaningMy": "လူနာလက်တွေ့စမ်းသပ်မှု",
        "sentenceJa": "公の場では個人的な感情を抑え、冷静に議論を進めることが求められる。",
        "sentenceEn": "Example context featuring 臨床試験 (Clinical trial testing)."
      },
      {
        "word": "臨機応変",
        "reading": "りんきおうへん",
        "meaningEn": "Adapting flexibly to shifting conditions",
        "meaningMy": "အခြေအနေအရအချိန်နှင့်တစ်ပြေးညီလိုက်လျောညီထွေဖြစ်မှု",
        "sentenceJa": "被災地で懸命に復興に取り組む人々の姿を見て、胸が痛んでならない。",
        "sentenceEn": "Example context featuring 臨機応変 (Adapting flexibly to shifting conditions)."
      }
    ]
  },
  "超": {
    "char": "超",
    "level": "N2",
    "strokes": 12,
    "radical": "走",
    "radicalName": "はしる",
    "radicalMeaning": "Run",
    "components": [
      {
        "char": "走",
        "name": "はしる",
        "meaningEn": "Run"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "龰",
        "name": "はしる",
        "meaningEn": "Run"
      }
    ],
    "onyomi": [
      "チョウ"
    ],
    "kunyomi": [
      "こ・える",
      "こ・す"
    ],
    "meaningEn": "Transcend, Super-, Ultra-",
    "meaningMy": "ကျော်လွန်ခြင်း / အလွန်အမင်း",
    "examples": [
      {
        "word": "超音波検査",
        "reading": "ちょうおんぱけんさ",
        "meaningEn": "Ultrasound scan examination",
        "meaningMy": "အာထရာဆောင်းစစ်ဆေးမှု",
        "sentenceJa": "最近の若い世代の会話では、多くの略語や言葉の省略が話題になっています。",
        "sentenceEn": "Example context featuring 超音波検査 (Ultrasound scan examination)."
      },
      {
        "word": "超伝導",
        "reading": "ちょうでんどう",
        "meaningEn": "Superconductivity",
        "meaningMy": "စူပါလျှပ်ကူးစွမ်းရည်",
        "sentenceJa": "公の場では個人的な感情を抑え、冷静に議論を進めることが求められる。",
        "sentenceEn": "Example context featuring 超伝導 (Superconductivity)."
      },
      {
        "word": "超音波",
        "reading": "ちょうおんぱ",
        "meaningEn": "Ultrasonic acoustic waves",
        "meaningMy": "အာထရာဆောင်းအသံလှိုင်း",
        "sentenceJa": "昨今の市場動向により利用者の増加が見られる上に、契約継続率も非常に高い。",
        "sentenceEn": "Example context featuring 超音波 (Ultrasonic acoustic waves)."
      }
    ]
  },
  "卓": {
    "char": "卓",
    "level": "N2",
    "strokes": 8,
    "radical": "十",
    "radicalName": "じゅう",
    "radicalMeaning": "Ten",
    "components": [
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      },
      {
        "char": "早",
        "name": "はやい",
        "meaningEn": "Early"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "タク"
    ],
    "kunyomi": [],
    "meaningEn": "Eminent, Table, Desk",
    "meaningMy": "စားပွဲခုံ / ထူးချွန်မြင့်မြတ်သော",
    "examples": [
      {
        "word": "卓見",
        "reading": "たっけん",
        "meaningEn": "Farsighted opinion / excellent discernment",
        "meaningMy": "ထူးချွန်ပြောင်မြောက်သောအမြင်",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 卓見 (Farsighted opinion / excellent discernment)."
      },
      {
        "word": "卓越",
        "reading": "たくえつ",
        "meaningEn": "Excellence / Eminence",
        "meaningMy": "ထူးချွန်ပြောင်မြောက်မှု",
        "sentenceJa": "伝統工芸の修復技術にかけては、彼の熟練した腕前は海外でも高く評価されている。",
        "sentenceEn": "Example context featuring 卓越 (Excellence / Eminence)."
      },
      {
        "word": "卓説",
        "reading": "たくせつ",
        "meaningEn": "Brilliant exposition / eminent view",
        "meaningMy": "ပြောင်မြောက်သောအယူအဆ",
        "sentenceJa": "台風の被害は家屋の損壊ばかりか、インフラの寸断にまで及んだ。",
        "sentenceEn": "Example context featuring 卓説 (Brilliant exposition / eminent view)."
      }
    ]
  },
  "篤": {
    "char": "篤",
    "level": "N2",
    "strokes": 16,
    "radical": "竹",
    "radicalName": "たけ",
    "radicalMeaning": "Bamboo",
    "components": [
      {
        "char": "竹",
        "name": "たけ",
        "meaningEn": "Bamboo"
      },
      {
        "char": "馬",
        "name": "うま",
        "meaningEn": "Horse"
      },
      {
        "char": "灬",
        "name": "れっか",
        "meaningEn": "Fire bottom"
      }
    ],
    "onyomi": [
      "トク"
    ],
    "kunyomi": [
      "あつ・い"
    ],
    "meaningEn": "Fervent, Kind, Cordial",
    "meaningMy": "စိတ်ရင်းကောင်းသော / လေးနက်သော",
    "examples": [
      {
        "word": "篤実",
        "reading": "とくじつ",
        "meaningEn": "Sincere / faithful / steadfast",
        "meaningMy": "ရိုးသားသစ္စာစောင့်သိသော",
        "sentenceJa": "当社の採用試験は、学歴や年齢を問わず、意欲と実力を持つ人材を広く求めている。",
        "sentenceEn": "Example context featuring 篤実 (Sincere / faithful / steadfast)."
      },
      {
        "word": "篤農家",
        "reading": "とくのうか",
        "meaningEn": "Exemplary devoted farmer",
        "meaningMy": "စံပြကြိုးစားသောတောင်သူကြီး",
        "sentenceJa": "台風の被害は家屋の損壊ばかりか、インフラの寸断にまで及んだ。",
        "sentenceEn": "Example context featuring 篤農家 (Exemplary devoted farmer)."
      },
      {
        "word": "篤志家",
        "reading": "とくしか",
        "meaningEn": "Benevolent person / philanthropist",
        "meaningMy": "စေတနာရှင်ပရဟိတသမား",
        "sentenceJa": "台風の被害は家屋の損壊ばかりか、インフラの寸断にまで及んだ。",
        "sentenceEn": "Example context featuring 篤志家 (Benevolent person / philanthropist)."
      }
    ]
  },
  "辞": {
    "char": "辞",
    "level": "N3",
    "strokes": 13,
    "radical": "辛",
    "radicalName": "からい",
    "radicalMeaning": "Spicy / Bitter",
    "components": [
      {
        "char": "舌",
        "name": "した",
        "meaningEn": "Tongue"
      },
      {
        "char": "千",
        "name": "ち",
        "meaningEn": "Thousand"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "ジ"
    ],
    "kunyomi": [
      "や・める",
      "いな・む"
    ],
    "meaningEn": "Resign, Word, Term",
    "meaningMy": "နုတ်ထွက်ခြင်း / စကားလုံး",
    "examples": [
      {
        "word": "辞書",
        "reading": "じしょ",
        "meaningEn": "Dictionary",
        "meaningMy": "အဘိဓာန်",
        "sentenceJa": "それは辞書ですか、ノートですか。",
        "sentenceEn": "Example context featuring 辞書 (Dictionary)."
      },
      {
        "word": "辞退",
        "reading": "じたい",
        "meaningEn": "declining; formal withdrawal; refusing an offer",
        "meaningMy": "ငြင်းပယ်ခြင်း/ဆုတ်ခွာခြင်း",
        "sentenceJa": "体調不良のため、せっかく推薦された役員への就任を辞退せざるを得ない。",
        "sentenceEn": "Example context featuring 辞退 (declining; formal withdrawal; refusing an offer)."
      }
    ]
  },
  "冊": {
    "char": "冊",
    "level": "N2",
    "strokes": 5,
    "radical": "冂",
    "radicalName": "けいがまえ",
    "radicalMeaning": "Upside down box",
    "components": [
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      },
      {
        "char": "廾",
        "name": "にじゅうあし",
        "meaningEn": "Two hands"
      }
    ],
    "onyomi": [
      "サツ",
      "サク"
    ],
    "kunyomi": [
      "ふみ"
    ],
    "meaningEn": "Tome, Counter For Books, Volume",
    "meaningMy": "စာအုပ်အုပ်ရေ",
    "examples": [
      {
        "word": "一冊",
        "reading": "いっさつ",
        "meaningEn": "One book volume",
        "meaningMy": "တစ်အုပ်",
        "sentenceJa": "毎朝パンを食べます。そしてコーヒーを飲みます。",
        "sentenceEn": "Example context featuring 一冊 (One book volume)."
      },
      {
        "word": "二冊",
        "reading": "にさつ",
        "meaningEn": "Two books",
        "meaningMy": "နှစ်အုပ်",
        "sentenceJa": "毎朝パンを食べます。そしてコーヒーを飲みます。",
        "sentenceEn": "Example context featuring 二冊 (Two books)."
      },
      {
        "word": "三冊",
        "reading": "さんさつ",
        "meaningEn": "Three books",
        "meaningMy": "သုံးအုပ်",
        "sentenceJa": "毎朝パンを食べます。そしてコーヒーを飲みます。",
        "sentenceEn": "Example context featuring 三冊 (Three books)."
      }
    ]
  },
  "匹": {
    "char": "匹",
    "level": "N2",
    "strokes": 4,
    "radical": "匸",
    "radicalName": "かくしがまえ",
    "radicalMeaning": "Hiding enclosure",
    "components": [
      {
        "char": "匸",
        "name": "かくしがまえ",
        "meaningEn": "Hiding enclosure"
      },
      {
        "char": "儿",
        "name": "ひとあし",
        "meaningEn": "Human legs"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "ヒツ"
    ],
    "kunyomi": [
      "ひき"
    ],
    "meaningEn": "Equal, Head, Counter For Small Animals",
    "meaningMy": "တိရစ္ဆာန်ငယ်ကောင်ရေ",
    "examples": [
      {
        "word": "一匹",
        "reading": "いっぴき",
        "meaningEn": "One small animal",
        "meaningMy": "တစ်ကောင်",
        "sentenceJa": "毎朝パンを食べます。そしてコーヒーを飲みます。",
        "sentenceEn": "Example context featuring 一匹 (One small animal)."
      },
      {
        "word": "二匹",
        "reading": "にひき",
        "meaningEn": "Two small animals",
        "meaningMy": "နှစ်ကောင်",
        "sentenceJa": "毎朝パンを食べます。そしてコーヒーを飲みます。",
        "sentenceEn": "Example context featuring 二匹 (Two small animals)."
      },
      {
        "word": "三匹",
        "reading": "さんびき",
        "meaningEn": "Three small animals",
        "meaningMy": "သုံးကောင်",
        "sentenceJa": "毎朝パンを食べます。そしてコーヒーを飲みます。",
        "sentenceEn": "Example context featuring 三匹 (Three small animals)."
      }
    ]
  },
  "歳": {
    "char": "歳",
    "level": "N3",
    "strokes": 13,
    "radical": "止",
    "radicalName": "とめる",
    "radicalMeaning": "Stop",
    "components": [
      {
        "char": "止",
        "name": "とめる",
        "meaningEn": "Stop"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      },
      {
        "char": "戌",
        "name": "いぬ",
        "meaningEn": "Sign Of The Dog"
      }
    ],
    "onyomi": [
      "サイ",
      "セイ"
    ],
    "kunyomi": [
      "とし",
      "とせ",
      "よわい"
    ],
    "meaningEn": "Year-end, Age, Occasion",
    "meaningMy": "အသက်နှစ် / နှစ်ကုန်ပိုင်း",
    "examples": [
      {
        "word": "一歳",
        "reading": "いっさい",
        "meaningEn": "One year of age",
        "meaningMy": "အသက်တစ်နှစ်",
        "sentenceJa": "箸でご飯を食べます。",
        "sentenceEn": "Example context featuring 一歳 (One year of age)."
      },
      {
        "word": "二十歳",
        "reading": "はたち",
        "meaningEn": "Twenty years old",
        "meaningMy": "အသက်နှစ်ဆယ်",
        "sentenceJa": "箸でご飯を食べます。",
        "sentenceEn": "Example context featuring 二十歳 (Twenty years old)."
      },
      {
        "word": "何歳",
        "reading": "なんさい",
        "meaningEn": "How old",
        "meaningMy": "အသက်ဘယ်လောက်လဲ",
        "sentenceJa": "箸でご飯を食べます。",
        "sentenceEn": "Example context featuring 何歳 (How old)."
      }
    ]
  },
  "静": {
    "char": "静",
    "level": "N3",
    "strokes": 14,
    "radical": "青",
    "radicalName": "しず",
    "radicalMeaning": "Quiet",
    "components": [
      {
        "char": "青",
        "name": "あお",
        "meaningEn": "Blue"
      },
      {
        "char": "龶",
        "name": "しず",
        "meaningEn": "Quiet"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "セイ",
      "ジョウ"
    ],
    "kunyomi": [
      "しず",
      "しず・か",
      "しず・まる",
      "しず・める"
    ],
    "meaningEn": "Quiet",
    "meaningMy": "တိတ်ဆိတ်ငြိမ်သက်သော",
    "examples": [
      {
        "word": "静か",
        "reading": "しずか",
        "meaningEn": "Quiet",
        "meaningMy": "တိတ်ဆိတ်သော",
        "sentenceJa": "私の町は静かですが、不便ではありません。",
        "sentenceEn": "Example context featuring 静か (Quiet)."
      },
      {
        "word": "冷静",
        "reading": "れいせい",
        "meaningEn": "Calm / composed / cool",
        "meaningMy": "တည်ငြိမ်အေးဆေးသော",
        "sentenceJa": "会社でフルタイムの仕事を続けつつ、夜間大学院に通って研究を進めている。",
        "sentenceEn": "Example context featuring 冷静 (Calm / composed / cool)."
      },
      {
        "word": "沈静化する",
        "reading": "ちんせいかする",
        "meaningEn": "To subside / quiet down calm",
        "meaningMy": "ငြိမ်သက်အေးဆေးသွားသည်",
        "sentenceJa": "街で流れている真偽不明の噂によると、あの老舗デパートが年内に閉店するとか。",
        "sentenceEn": "Example context featuring 沈静化する (To subside / quiet down calm)."
      }
    ]
  },
  "髪": {
    "char": "髪",
    "level": "N3",
    "strokes": 14,
    "radical": "髟",
    "radicalName": "かみかんむり",
    "radicalMeaning": "Hair",
    "components": [
      {
        "char": "髟",
        "name": "かみかんむり",
        "meaningEn": "Hair"
      },
      {
        "char": "長",
        "name": "ながい",
        "meaningEn": "Long"
      },
      {
        "char": "厶",
        "name": "む",
        "meaningEn": "Private"
      }
    ],
    "onyomi": [
      "ハツ"
    ],
    "kunyomi": [
      "かみ"
    ],
    "meaningEn": "Hair Of The Head",
    "meaningMy": "ဆံပင်",
    "examples": [
      {
        "word": "髪",
        "reading": "かみ",
        "meaningEn": "Hair",
        "meaningMy": "ဆံပင်",
        "sentenceJa": "私は新しいパソコンがほしいです。",
        "sentenceEn": "Example context featuring 髪 (Hair)."
      },
      {
        "word": "危機一髪",
        "reading": "ききいっぱつ",
        "meaningEn": "Hairbreadth escape / critical moment",
        "meaningMy": "ဆံခြည်တစ်မျှင်အရေးကြုံချိန်",
        "sentenceJa": "同僚が手伝ってくれたおかげで、難しいプロジェクトが大成功を収めた。",
        "sentenceEn": "Example context featuring 危機一髪 (Hairbreadth escape / critical moment)."
      },
      {
        "word": "危機一髪脱",
        "reading": "ききいっぱつだつ",
        "meaningEn": "Miraculous hairbreadth escape",
        "meaningMy": "ဆံခြည်တစ်မျှင်အရေးကြုံမှလွတ်မြောက်ခြင်း",
        "sentenceJa": "被災地で懸命に復興に取り組む人々の姿を見て、胸が痛んでならない。",
        "sentenceEn": "Example context featuring 危機一髪脱 (Miraculous hairbreadth escape)."
      }
    ]
  },
  "顔": {
    "char": "顔",
    "level": "N3",
    "strokes": 18,
    "radical": "頁",
    "radicalName": "おおがい",
    "radicalMeaning": "Head / Page",
    "components": [
      {
        "char": "彦",
        "name": "ひこ",
        "meaningEn": "Lad"
      },
      {
        "char": "立",
        "name": "たつ",
        "meaningEn": "Stand"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      }
    ],
    "onyomi": [
      "ガン"
    ],
    "kunyomi": [
      "かお"
    ],
    "meaningEn": "Face, Expression",
    "meaningMy": "မျက်နှာ / အမူအရာ",
    "examples": [
      {
        "word": "顔",
        "reading": "かお",
        "meaningEn": "Face",
        "meaningMy": "မျက်နှာ",
        "sentenceJa": "私は新しいパソコンがほしいです。",
        "sentenceEn": "Example context featuring 顔 (Face)."
      },
      {
        "word": "顔認証",
        "reading": "かおにんしょう",
        "meaningEn": "Facial recognition scan",
        "meaningMy": "မျက်နှာဖတ်စနစ်",
        "sentenceJa": "留学生を対象とした、日本文化を分かりやすく紹介する初心者向けガイドブックを作成した。",
        "sentenceEn": "Example context featuring 顔認証 (Facial recognition scan)."
      },
      {
        "word": "顔に泥を塗る",
        "reading": "かおにどろをぬる",
        "meaningEn": "To smear mud on face / bring disgrace",
        "meaningMy": "မျက်နှာအိုးမည်းသုတ်ဂုဏ်ဖျက်သည်",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 顔に泥を塗る (To smear mud on face / bring disgrace)."
      }
    ]
  },
  "鼻": {
    "char": "鼻",
    "level": "N2",
    "strokes": 14,
    "radical": "鼻",
    "radicalName": "はな",
    "radicalMeaning": "Nose",
    "components": [
      {
        "char": "自",
        "name": "みずから",
        "meaningEn": "Self"
      },
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      },
      {
        "char": "畀",
        "name": "あたえるもの",
        "meaningEn": "To Give"
      }
    ],
    "onyomi": [
      "ビ"
    ],
    "kunyomi": [
      "はな"
    ],
    "meaningEn": "Nose, Snout",
    "meaningMy": "နှာခေါင်း",
    "examples": [
      {
        "word": "鼻",
        "reading": "はな",
        "meaningEn": "Nose",
        "meaningMy": "နှာခေါင်း",
        "sentenceJa": "私は新しいパソコンがほしいです。",
        "sentenceEn": "Example context featuring 鼻 (Nose)."
      },
      {
        "word": "耳鼻咽喉科",
        "reading": "じびいんこうか",
        "meaningEn": "ENT Ear Nose Throat clinic",
        "meaningMy": "နားနှာခေါင်းလည်ချောင်းဆေးခန်း",
        "sentenceJa": "最近の若い世代の会話では、多くの略語や言葉の省略が話題になっています。",
        "sentenceEn": "Example context featuring 耳鼻咽喉科 (ENT Ear Nose Throat clinic)."
      },
      {
        "word": "鼻が高い",
        "reading": "はながたかい",
        "meaningEn": "To feel proud / be prideful",
        "meaningMy": "ဂုဏ်ယူဝင့်ကြွားသောနှာခေါင်းမြင့်သည်",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 鼻が高い (To feel proud / be prideful)."
      }
    ]
  },
  "首": {
    "char": "首",
    "level": "N3",
    "strokes": 9,
    "radical": "首",
    "radicalName": "くび",
    "radicalMeaning": "Neck",
    "components": [
      {
        "char": "自",
        "name": "みずから",
        "meaningEn": "Self"
      },
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      }
    ],
    "onyomi": [
      "シュ"
    ],
    "kunyomi": [
      "くび"
    ],
    "meaningEn": "Neck, Counter For Songs And Poems",
    "meaningMy": "လည်ပင်း / ခေါင်းဆောင်",
    "examples": [
      {
        "word": "首",
        "reading": "くび",
        "meaningEn": "Neck",
        "meaningMy": "လည်ပင်း",
        "sentenceJa": "私は新しいパソコンがほしいです。",
        "sentenceEn": "Example context featuring 首 (Neck)."
      },
      {
        "word": "首相",
        "reading": "しゅしょう",
        "meaningEn": "Prime Minister",
        "meaningMy": "ဝန်ကြီးချုပ်",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 首相 (Prime Minister)."
      },
      {
        "word": "首を傾げる",
        "reading": "くびをかしげる",
        "meaningEn": "To tilt head in doubt / question",
        "meaningMy": "ခေါင်းစောင်းစဉ်းစားသံသယဖြစ်သည်",
        "sentenceJa": "電車の延着があったものだから、弁解の余地なく遅刻してしまった。",
        "sentenceEn": "Example context featuring 首を傾げる (To tilt head in doubt / question)."
      }
    ]
  },
  "胸": {
    "char": "胸",
    "level": "N2",
    "strokes": 10,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "匈",
        "name": "きょう",
        "meaningEn": "Turmoil"
      },
      {
        "char": "勹",
        "name": "つつむ",
        "meaningEn": "Wrapping Enclosure"
      }
    ],
    "onyomi": [
      "キョウ"
    ],
    "kunyomi": [
      "むね",
      "むな"
    ],
    "meaningEn": "Bosom, Breast, Chest",
    "meaningMy": "ရင်ဘတ် / ရင်အုံ",
    "examples": [
      {
        "word": "胸",
        "reading": "むね",
        "meaningEn": "Chest",
        "meaningMy": "ရင်ဘတ်",
        "sentenceJa": "すみませんが、ちょっと手伝ってください。",
        "sentenceEn": "Example context featuring 胸 (Chest)."
      },
      {
        "word": "胸を張る",
        "reading": "むねをはる",
        "meaningEn": "To puff chest with proud confidence",
        "meaningMy": "ရင်ကော့ကာဂုဏ်ယူဝင့်ကြွားသည်",
        "sentenceJa": "電車の延着があったものだから、弁解の余地なく遅刻してしまった。",
        "sentenceEn": "Example context featuring 胸を張る (To puff chest with proud confidence)."
      },
      {
        "word": "胸を撫で下ろす",
        "reading": "むねをなでおろす",
        "meaningEn": "To breathe sigh of vast relief",
        "meaningMy": "သက်ပြင်းချရင်အေးသွားသည်",
        "sentenceJa": "電車の延着があったものだから、弁解の余地なく遅刻してしまった。",
        "sentenceEn": "Example context featuring 胸を撫で下ろす (To breathe sigh of vast relief)."
      }
    ]
  },
  "牛": {
    "char": "牛",
    "level": "N4",
    "strokes": 4,
    "radical": "牛",
    "radicalName": "うし",
    "radicalMeaning": "Cow",
    "components": [
      {
        "char": "牛",
        "name": "うし",
        "meaningEn": "Cow"
      }
    ],
    "onyomi": [
      "ギュウ"
    ],
    "kunyomi": [
      "うし"
    ],
    "meaningEn": "Cow",
    "meaningMy": "နွား",
    "examples": [
      {
        "word": "牛肉",
        "reading": "ぎゅうにく",
        "meaningEn": "Beef",
        "meaningMy": "အမဲသား",
        "sentenceJa": "この資料を見てもいいですか。ええ、どうぞ。",
        "sentenceEn": "Example context featuring 牛肉 (Beef)."
      },
      {
        "word": "牛乳",
        "reading": "ぎゅうにゅう",
        "meaningEn": "Milk",
        "meaningMy": "နွားနို့",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 牛乳 (Milk)."
      },
      {
        "word": "牛耳る",
        "reading": "ぎゅうじる",
        "meaningEn": "To control / pull strings / domineer",
        "meaningMy": "လက်ဝါးကြီးအုပ်ကြိုးကိုင်ခြယ်လှယ်သည်",
        "sentenceJa": "東京ドームでの公演を皮切りに、人気ロックバンドの全国十都市ツアーが幕を開けた。",
        "sentenceEn": "Example context featuring 牛耳る (To control / pull strings / domineer)."
      }
    ]
  },
  "園": {
    "char": "園",
    "level": "N3",
    "strokes": 13,
    "radical": "囗",
    "radicalName": "くにがまえ",
    "radicalMeaning": "Enclosure",
    "components": [
      {
        "char": "囗",
        "name": "くにがまえ",
        "meaningEn": "Enclosure"
      },
      {
        "char": "袁",
        "name": "えん",
        "meaningEn": "Long Kimono"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      }
    ],
    "onyomi": [
      "エン"
    ],
    "kunyomi": [
      "その"
    ],
    "meaningEn": "Park, Garden, Yard",
    "meaningMy": "ဥယျာဉ် / ပန်းခြံ",
    "examples": [
      {
        "word": "公園",
        "reading": "こうえん",
        "meaningEn": "Public park",
        "meaningMy": "ပန်းခြံ",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring 公園 (Public park)."
      },
      {
        "word": "園芸",
        "reading": "えんげい",
        "meaningEn": "Gardening / horticulture",
        "meaningMy": "ဥယျာဉ်ခြံစိုက်ပျိုးရေး",
        "sentenceJa": "天然資源の枯渇を防ぐため、再生可能エネルギーの技術開発が急速に進められている。",
        "sentenceEn": "Example context featuring 園芸 (Gardening / horticulture)."
      },
      {
        "word": "保育園",
        "reading": "ほいくえん",
        "meaningEn": "Daycare nursery school",
        "meaningMy": "ကလေးထိန်းကျောင်း",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 保育園 (Daycare nursery school)."
      }
    ]
  },
  "橋": {
    "char": "橋",
    "level": "N2",
    "strokes": 16,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "喬",
        "name": "たかい",
        "meaningEn": "High"
      },
      {
        "char": "呑",
        "name": "のむ",
        "meaningEn": "Drink"
      }
    ],
    "onyomi": [
      "キョウ"
    ],
    "kunyomi": [
      "はし"
    ],
    "meaningEn": "Bridge",
    "meaningMy": "တံတား",
    "examples": [
      {
        "word": "橋",
        "reading": "はし",
        "meaningEn": "Bridge",
        "meaningMy": "တံတား",
        "sentenceJa": "週末は公園でテニスをしたり、散歩をしたりします。",
        "sentenceEn": "Example context featuring 橋 (Bridge)."
      },
      {
        "word": "歩道橋",
        "reading": "ほどうきょう",
        "meaningEn": "Pedestrian overpass",
        "meaningMy": "လူကူးခုံးကျော်တံတား",
        "sentenceJa": "約束の時間に友達が遅れてきて、寒い駅前で一時間も待たされました。",
        "sentenceEn": "Example context featuring 歩道橋 (Pedestrian overpass)."
      },
      {
        "word": "架け橋",
        "reading": "かけはし",
        "meaningEn": "kakehashi",
        "meaningMy": "တံတား/ချိတ်ဆက်ပေးသောအရာ",
        "sentenceJa": "このN3学習の完成は、より高度なN2合格への確かな架け橋となります。",
        "sentenceEn": "Example context featuring 架け橋 (kakehashi)."
      }
    ]
  },
  "蔵": {
    "char": "蔵",
    "level": "N2",
    "strokes": 15,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      },
      {
        "char": "戈",
        "name": "ほこ",
        "meaningEn": "Halberd"
      }
    ],
    "onyomi": [
      "ゾウ",
      "ソウ"
    ],
    "kunyomi": [
      "くら",
      "おさ・める",
      "かく・れる"
    ],
    "meaningEn": "Storehouse, Hide, Own",
    "meaningMy": "သိုလှောင်ရုံ / သိမ်းဆည်းခြင်း",
    "examples": [
      {
        "word": "冷蔵庫",
        "reading": "れいぞうこ",
        "meaningEn": "Refrigerator",
        "meaningMy": "ရေခဲသေတ္တာ",
        "sentenceJa": "週末、みんなと日本語でたくさん話す。",
        "sentenceEn": "Example context featuring 冷蔵庫 (Refrigerator)."
      },
      {
        "word": "要冷蔵",
        "reading": "ようれいぞう",
        "meaningEn": "Keep refrigerated",
        "meaningMy": "ရေခဲသေတ္တာထဲတွင်ထားရန်လိုအပ်သည်",
        "sentenceJa": "子供たちに夢や希望を与えるような素晴らしい本を贈りたい。",
        "sentenceEn": "Example context featuring 要冷蔵 (Keep refrigerated)."
      },
      {
        "word": "無尽蔵",
        "reading": "むじんぞう",
        "meaningEn": "Inexhaustible / limitless fountain",
        "meaningMy": "မကုန်ခန်းနိုင်အောင်ပေါများသော",
        "sentenceJa": "客観的な調査結果に基づいて、経営方針の大幅な見直しを行った。",
        "sentenceEn": "Example context featuring 無尽蔵 (Inexhaustible / limitless fountain)."
      }
    ]
  },
  "封": {
    "char": "封",
    "level": "N2",
    "strokes": 9,
    "radical": "寸",
    "radicalName": "すん",
    "radicalMeaning": "Inch / Measurement",
    "components": [
      {
        "char": "圭",
        "name": "けい",
        "meaningEn": "Square Jewel"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "寸",
        "name": "すん",
        "meaningEn": "Inch / Measurement"
      }
    ],
    "onyomi": [
      "フウ",
      "ホウ"
    ],
    "kunyomi": [],
    "meaningEn": "Seal, Closing",
    "meaningMy": "ချိပ်ပိတ်ခြင်း / စာအိတ်",
    "examples": [
      {
        "word": "封筒",
        "reading": "ふうとう",
        "meaningEn": "Envelope",
        "meaningMy": "စာအိတ်",
        "sentenceJa": "日本語はとても面白い言語だと思う。",
        "sentenceEn": "Example context featuring 封筒 (Envelope)."
      },
      {
        "word": "開封後",
        "reading": "かいふうご",
        "meaningEn": "After opening seal",
        "meaningMy": "ဖောက်ဖွင့်ပြီးနောက်",
        "sentenceJa": "大学の受験に向けて、毎日たくさんの時間を使って勉強しています。",
        "sentenceEn": "Example context featuring 開封後 (After opening seal)."
      },
      {
        "word": "封じ込める",
        "reading": "ふうじこめる",
        "meaningEn": "To contain / hem in / suppress",
        "meaningMy": "ပိတ်ဆို့ထိန်းချုပ်ထားသည်",
        "sentenceJa": "地球温暖化の影響は、生態系の破壊のみならず、農業や経済活動全体にも及んでいる。",
        "sentenceEn": "Example context featuring 封じ込める (To contain / hem in / suppress)."
      }
    ]
  },
  "飛": {
    "char": "飛",
    "level": "N3",
    "strokes": 9,
    "radical": "飛",
    "radicalName": "とぶ",
    "radicalMeaning": "Fly",
    "components": [
      {
        "char": "升",
        "name": "ます",
        "meaningEn": "Measuring Box"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "廾",
        "name": "にじゅうあし",
        "meaningEn": "Two hands"
      }
    ],
    "onyomi": [
      "ヒ"
    ],
    "kunyomi": [
      "と・ぶ",
      "と・ばす"
    ],
    "meaningEn": "Fly, Skip (pages), Scatter",
    "meaningMy": "ပျံသန်းခြင်း / ခုန်ထွက်ခြင်း",
    "examples": [
      {
        "word": "飛行機",
        "reading": "ひこうき",
        "meaningEn": "Airplane",
        "meaningMy": "လေယာဉ်ပျံ",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 飛行機 (Airplane)."
      },
      {
        "word": "飛び出す",
        "reading": "とびだす",
        "meaningEn": "To jump out / rush out",
        "meaningMy": "ခုန်ထွက်သည်",
        "sentenceJa": "風が強くて窓が開いたので、立ち上がって窓を閉めました。",
        "sentenceEn": "Example context featuring 飛び出す (To jump out / rush out)."
      },
      {
        "word": "飛び込む",
        "reading": "とびこむ",
        "meaningEn": "To dive in / plunge into",
        "meaningMy": "ခုန်ဆင်းထိုးဆင်းသည်",
        "sentenceJa": "煙が充満する建物から、何とかして脱出しようとする人々が非常口へ殺到した。",
        "sentenceEn": "Example context featuring 飛び込む (To dive in / plunge into)."
      }
    ]
  },
  "簡": {
    "char": "簡",
    "level": "N2",
    "strokes": 18,
    "radical": "竹",
    "radicalName": "たけ",
    "radicalMeaning": "Bamboo",
    "components": [
      {
        "char": "竹",
        "name": "たけ",
        "meaningEn": "Bamboo"
      },
      {
        "char": "間",
        "name": "あいだ",
        "meaningEn": "Interval"
      },
      {
        "char": "門",
        "name": "もん",
        "meaningEn": "Gate"
      }
    ],
    "onyomi": [
      "カン",
      "ケン"
    ],
    "kunyomi": [
      "えら・ぶ",
      "ふだ"
    ],
    "meaningEn": "Simplicity, Brevity",
    "meaningMy": "ရိုးရှင်းလွယ်ကူသော / အတိုချုံး",
    "examples": [
      {
        "word": "簡単",
        "reading": "かんたん",
        "meaningEn": "Simple / Easy",
        "meaningMy": "ရိုးရှင်းသော / လွယ်ကူသော",
        "sentenceJa": "操作が簡単でも、使いにくい機械は買いません。",
        "sentenceEn": "Example context featuring 簡単 (Simple / Easy)."
      },
      {
        "word": "簡易トイレ",
        "reading": "かんいトイレ",
        "meaningEn": "Portable makeshift emergency toilet",
        "meaningMy": "အရေးပေါ်အိမ်သာ",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 簡易トイレ (Portable makeshift emergency toilet)."
      },
      {
        "word": "簡素",
        "reading": "かんそ",
        "meaningEn": "Simple / plain / frugal austerity",
        "meaningMy": "ရိုးရှင်းအကျဉ်းချုံးသော",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 簡素 (Simple / plain / frugal austerity)."
      }
    ]
  },
  "磨": {
    "char": "磨",
    "level": "N2",
    "strokes": 16,
    "radical": "石",
    "radicalName": "いし",
    "radicalMeaning": "Stone",
    "components": [
      {
        "char": "麻",
        "name": "あさ",
        "meaningEn": "Hemp"
      },
      {
        "char": "广",
        "name": "まだれ",
        "meaningEn": "Dotted cliff"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      }
    ],
    "onyomi": [
      "マ"
    ],
    "kunyomi": [
      "みが・く",
      "す・る"
    ],
    "meaningEn": "Grind, Polish, Scour",
    "meaningMy": "တိုက်ချွတ်ခြင်း / အရောင်တင်ခြင်း",
    "examples": [
      {
        "word": "磨く",
        "reading": "みがく",
        "meaningEn": "To brush / polish",
        "meaningMy": "သွားတိုက်သည် / ပွတ်တိုက်သည်",
        "sentenceJa": "明日もし曇りで雨が降ったら、山登りに行きません。",
        "sentenceEn": "Example context featuring 磨く (To brush / polish)."
      },
      {
        "word": "研磨",
        "reading": "けんま",
        "meaningEn": "Grinding / polishing",
        "meaningMy": "ပွတ်တိုက်ချောမွတ်စေခြင်း",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 研磨 (Grinding / polishing)."
      },
      {
        "word": "切磋琢磨",
        "reading": "せっさたくま",
        "meaningEn": "Mutual friendly cultivation polishing",
        "meaningMy": "အချင်းချင်းလေ့ကျင့်ပွတ်တိုက်ကြိုးပမ်းမှု",
        "sentenceJa": "被災地で懸命に復興に取り組む人々の姿を見て、胸が痛んでならない。",
        "sentenceEn": "Example context featuring 切磋琢磨 (Mutual friendly cultivation polishing)."
      }
    ]
  },
  "太": {
    "char": "太",
    "level": "N3",
    "strokes": 4,
    "radical": "大",
    "radicalName": "だい",
    "radicalMeaning": "Big",
    "components": [
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      },
      {
        "char": "丶",
        "name": "てん",
        "meaningEn": "Dot"
      }
    ],
    "onyomi": [
      "タイ",
      "タ"
    ],
    "kunyomi": [
      "ふと・い",
      "ふと・る"
    ],
    "meaningEn": "Plump, Thick, Big Around",
    "meaningMy": "ဝသော / ထူသော",
    "examples": [
      {
        "word": "太い",
        "reading": "ふとい",
        "meaningEn": "Thick / fat",
        "meaningMy": "တုတ်ခိုင်သော / ဝသော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 太い (Thick / fat)."
      },
      {
        "word": "太陽光",
        "reading": "たいようこう",
        "meaningEn": "Solar sunlight",
        "meaningMy": "နေရောင်ခြည်စွမ်းအင်",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 太陽光 (Solar sunlight)."
      },
      {
        "word": "太陽光パネル",
        "reading": "たいようこうパネル",
        "meaningEn": "Solar photovoltaic panel",
        "meaningMy": "နေရောင်ခြည်စွမ်းအင်သုံးပြား",
        "sentenceJa": "分かりやすく説明するために、身近な実例をいくつか挙げてください。",
        "sentenceEn": "Example context featuring 太陽光パネル (Solar photovoltaic panel)."
      }
    ]
  },
  "建": {
    "char": "建",
    "level": "N4",
    "strokes": 9,
    "radical": "廴",
    "radicalName": "えんにょう",
    "radicalMeaning": "Long stride",
    "components": [
      {
        "char": "聿",
        "name": "ふで",
        "meaningEn": "Brush"
      },
      {
        "char": "⺕",
        "name": "えんにょう",
        "meaningEn": "Long stride"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      }
    ],
    "onyomi": [
      "ケン",
      "コン"
    ],
    "kunyomi": [
      "た・てる",
      "た・て",
      "だ・て",
      "た・つ"
    ],
    "meaningEn": "Build",
    "meaningMy": "တည်ဆောက်ခြင်း",
    "examples": [
      {
        "word": "建つ",
        "reading": "たつ",
        "meaningEn": "to be built; to be erected",
        "meaningMy": "တည်ဆောက်ပြီးစီးသည်",
        "sentenceJa": "駅の前に大きな新しいショッピングセンターが建ちました。",
        "sentenceEn": "Example context featuring 建つ (to be built; to be erected)."
      },
      {
        "word": "建てる",
        "reading": "たてる",
        "meaningEn": "To build / erect building",
        "meaningMy": "ဆောက်လုပ်သည်",
        "sentenceJa": "私の休日の趣味は、公園の美しい風景をスケッチブックに描くことです。",
        "sentenceEn": "Example context featuring 建てる (To build / erect building)."
      },
      {
        "word": "建築",
        "reading": "けんちく",
        "meaningEn": "Architecture / building",
        "meaningMy": "ဗိသုကာလက်ရာ",
        "sentenceJa": "客観的な評価基準に基づいて、全社員の業績を公平に査定する。",
        "sentenceEn": "Example context featuring 建築 (Architecture / building)."
      }
    ]
  },
  "汚": {
    "char": "汚",
    "level": "N2",
    "strokes": 6,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "二",
        "name": "ふた",
        "meaningEn": "Two"
      }
    ],
    "onyomi": [
      "オ"
    ],
    "kunyomi": [
      "けが・す",
      "けが・れる",
      "けが・らわしい",
      "よご・す",
      "よご・れる"
    ],
    "meaningEn": "Dirty, Pollute, Disgrace",
    "meaningMy": "ညစ်ပတ်ခြင်း / ညစ်ညမ်းစေခြင်း",
    "examples": [
      {
        "word": "汚す",
        "reading": "よごす",
        "meaningEn": "To make dirty (transitive)",
        "meaningMy": "ပေရေညစ်ပတ်စေသည်",
        "sentenceJa": "適切な道具があれば、自分で自転車を直すことができます。",
        "sentenceEn": "Example context featuring 汚す (To make dirty (transitive))."
      },
      {
        "word": "汚れる",
        "reading": "よごれる",
        "meaningEn": "To get dirty (intransitive)",
        "meaningMy": "ပေရေညစ်ပတ်သွားသည်",
        "sentenceJa": "適切な道具があれば、自分で自転車を直すことができます。",
        "sentenceEn": "Example context featuring 汚れる (To get dirty (intransitive))."
      },
      {
        "word": "大気汚染",
        "reading": "たいきおせん",
        "meaningEn": "Air pollution",
        "meaningMy": "လေထုညစ်ညမ်းမှု",
        "sentenceJa": "事業の劇的な成功は、社員全員の不屈の献身の賜物にほかならない。",
        "sentenceEn": "Example context featuring 大気汚染 (Air pollution)."
      }
    ]
  },
  "値": {
    "char": "値",
    "level": "N3",
    "strokes": 10,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "直",
        "name": "ただちに",
        "meaningEn": "Straightaway"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "チ"
    ],
    "kunyomi": [
      "ね",
      "あたい"
    ],
    "meaningEn": "Price, Cost, Value",
    "meaningMy": "တန်ဖိုး / စျေးနှုန်း",
    "examples": [
      {
        "word": "値段",
        "reading": "ねだん",
        "meaningEn": "price; cost",
        "meaningMy": "စျေးနှုန်း",
        "sentenceJa": "品物の品質が良くて値段が安ければ、大勢の客が買いに来ます。",
        "sentenceEn": "Example context featuring 値段 (price; cost)."
      },
      {
        "word": "値引き",
        "reading": "ねびき",
        "meaningEn": "Price reduction",
        "meaningMy": "စျေးလျှော့ပေးခြင်း",
        "sentenceJa": "東京の観光案内なら、東京に十年住んでいる私に任せてください。",
        "sentenceEn": "Example context featuring 値引き (Price reduction)."
      },
      {
        "word": "価値",
        "reading": "かち",
        "meaningEn": "Value / worth",
        "meaningMy": "တန်ဖိုး",
        "sentenceJa": "日本の若者の働き方の変化について、アンケート調査を行いました。",
        "sentenceEn": "Example context featuring 価値 (Value / worth)."
      }
    ]
  },
  "血": {
    "char": "血",
    "level": "N2",
    "strokes": 6,
    "radical": "血",
    "radicalName": "ち",
    "radicalMeaning": "Blood",
    "components": [
      {
        "char": "皿",
        "name": "さら",
        "meaningEn": "Dish / Plate"
      }
    ],
    "onyomi": [
      "ケツ"
    ],
    "kunyomi": [
      "ち"
    ],
    "meaningEn": "Blood",
    "meaningMy": "သွေး",
    "examples": [
      {
        "word": "血液",
        "reading": "けつえき",
        "meaningEn": "Blood",
        "meaningMy": "သွေး",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 血液 (Blood)."
      },
      {
        "word": "血圧",
        "reading": "けつあつ",
        "meaningEn": "Blood pressure",
        "meaningMy": "သွေးပေါင်ချိန်",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 血圧 (Blood pressure)."
      },
      {
        "word": "血液循環",
        "reading": "けつえきじゅんかん",
        "meaningEn": "Blood vascular circulation",
        "meaningMy": "သွေးလှည့်ပတ်မှု",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 血液循環 (Blood vascular circulation)."
      }
    ]
  },
  "液": {
    "char": "液",
    "level": "N2",
    "strokes": 11,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "夜",
        "name": "よ",
        "meaningEn": "Night"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "エキ"
    ],
    "kunyomi": [],
    "meaningEn": "Fluid, Liquid, Juice",
    "meaningMy": "အရည် / သွေးရည်",
    "examples": [
      {
        "word": "血液",
        "reading": "けつえき",
        "meaningEn": "Blood",
        "meaningMy": "သွေး",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 血液 (Blood)."
      },
      {
        "word": "血液循環",
        "reading": "けつえきじゅんかん",
        "meaningEn": "Blood vascular circulation",
        "meaningMy": "သွေးလှည့်ပတ်မှု",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 血液循環 (Blood vascular circulation)."
      },
      {
        "word": "血液検査",
        "reading": "けつえきけんさ",
        "meaningEn": "Blood test analysis check",
        "meaningMy": "သွေးစစ်ဆေးခြင်း",
        "sentenceJa": "最近の若い世代の会話では、多くの略語や言葉の省略が話題になっています。",
        "sentenceEn": "Example context featuring 血液検査 (Blood test analysis check)."
      }
    ]
  },
  "粉": {
    "char": "粉",
    "level": "N2",
    "strokes": 10,
    "radical": "米",
    "radicalName": "こめ",
    "radicalMeaning": "Rice",
    "components": [
      {
        "char": "米",
        "name": "こめ",
        "meaningEn": "Rice"
      },
      {
        "char": "分",
        "name": "わける",
        "meaningEn": "Part"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "フン"
    ],
    "kunyomi": [
      "でしめーとる",
      "こ",
      "こな"
    ],
    "meaningEn": "Flour, Powder, Dust",
    "meaningMy": "အမှုန့် / ဂျုံမှုန့်",
    "examples": [
      {
        "word": "花粉症",
        "reading": "かふんしょう",
        "meaningEn": "Hay fever / pollen allergy",
        "meaningMy": "ဝတ်မှုန်မတည့်သောရောဂါ",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 花粉症 (Hay fever / pollen allergy)."
      },
      {
        "word": "小麦粉",
        "reading": "こむぎこ",
        "meaningEn": "Wheat flour",
        "meaningMy": "ဂျုံမှုန့်",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 小麦粉 (Wheat flour)."
      },
      {
        "word": "粉飾決算",
        "reading": "ふんしょくけっさん",
        "meaningEn": "Window dressing fraudulent accounting",
        "meaningMy": "စာရင်းလိမ်လည်ဖောင်းပွပြခြင်း",
        "sentenceJa": "社長は海外営業部長を兼任し、出張を兼ねて各国の重要顧客を歴訪している。",
        "sentenceEn": "Example context featuring 粉飾決算 (Window dressing fraudulent accounting)."
      }
    ]
  },
  "各": {
    "char": "各",
    "level": "N2",
    "strokes": 6,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "夂",
        "name": "しゅう",
        "meaningEn": "Late"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "カク"
    ],
    "kunyomi": [
      "おのおの"
    ],
    "meaningEn": "Each, Every, Either",
    "meaningMy": "အသီးသီး / တစ်ဦးချင်း",
    "examples": [
      {
        "word": "各駅停車",
        "reading": "かくえきていしゃ",
        "meaningEn": "Local train (stops each station)",
        "meaningMy": "ဘူတာတိုင်းရပ်ရထား",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 各駅停車 (Local train (stops each station))."
      },
      {
        "word": "各位",
        "reading": "かくい",
        "meaningEn": "To all concerned / Ladies and gentlemen",
        "meaningMy": "သက်ဆိုင်သူလူကြီးမင်းများခင်ဗျာ",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 各位 (To all concerned / Ladies and gentlemen)."
      },
      {
        "word": "各界",
        "reading": "かっかい",
        "meaningEn": "Various circles / fields of life",
        "meaningMy": "နယ်ပယ်ပေါင်းစုံမှပုဂ္ဂိုလ်များ",
        "sentenceJa": "絶対的な自信があっても、事前の準備なしに1日で高度なプログラミング言語をマスターできっこない。",
        "sentenceEn": "Example context featuring 各界 (Various circles / fields of life)."
      }
    ]
  },
  "煙": {
    "char": "煙",
    "level": "N3",
    "strokes": 13,
    "radical": "火",
    "radicalName": "ひ",
    "radicalMeaning": "Fire",
    "components": [
      {
        "char": "火",
        "name": "ひ",
        "meaningEn": "Fire"
      },
      {
        "char": "垔",
        "name": "ふさぐ",
        "meaningEn": "To Restrain"
      },
      {
        "char": "覀",
        "name": "にし",
        "meaningEn": "Cover / West"
      }
    ],
    "onyomi": [
      "エン"
    ],
    "kunyomi": [
      "けむ・る",
      "けむり",
      "けむ・い"
    ],
    "meaningEn": "Smoke",
    "meaningMy": "မီးခိုး / ဆေးလိပ်ငွေ့",
    "examples": [
      {
        "word": "禁煙席",
        "reading": "きんえんせき",
        "meaningEn": "Non-smoking seat",
        "meaningMy": "ဆေးလိပ်မသောက်ရထိုင်ခုံ",
        "sentenceJa": "先生は日本語の授業で、学生たちに作文を書かせました。",
        "sentenceEn": "Example context featuring 禁煙席 (Non-smoking seat)."
      },
      {
        "word": "禁煙",
        "reading": "きんえん",
        "meaningEn": "no smoking; quitting smoking",
        "meaningMy": "ဆေးလိပ်မသောက်ရ/ဆေးလိပ်ဖြတ်ခြင်း",
        "sentenceJa": "医者から注意されたので、今日からきっぱり禁煙することにしました。",
        "sentenceEn": "Example context featuring 禁煙 (no smoking; quitting smoking)."
      },
      {
        "word": "禁煙ルーム",
        "reading": "きんえんルーム",
        "meaningEn": "Non-smoking hotel room",
        "meaningMy": "ဆေးလိပ်မသောက်ရအခန်း",
        "sentenceJa": "N3の全課を総合的に復習することで、確固たる基礎力が完成します。",
        "sentenceEn": "Example context featuring 禁煙ルーム (Non-smoking hotel room)."
      }
    ]
  },
  "市": {
    "char": "市",
    "level": "N3",
    "strokes": 5,
    "radical": "巾",
    "radicalName": "はば",
    "radicalMeaning": "Cloth / Towel",
    "components": [
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "巾",
        "name": "はば",
        "meaningEn": "Cloth / Towel"
      }
    ],
    "onyomi": [
      "シ"
    ],
    "kunyomi": [
      "いち"
    ],
    "meaningEn": "Market, City, Town",
    "meaningMy": "မြို့ / စျေး",
    "examples": [
      {
        "word": "市役所",
        "reading": "しやくしょ",
        "meaningEn": "City hall",
        "meaningMy": "မြို့တော်ခန်းမ",
        "sentenceJa": "先生は日本語の授業で、学生たちに作文を書かせました。",
        "sentenceEn": "Example context featuring 市役所 (City hall)."
      },
      {
        "word": "都市ガス",
        "reading": "としガス",
        "meaningEn": "City utility pipe gas",
        "meaningMy": "မြို့ပြသဘာဝဓာတ်ငွေ့လိုင်း",
        "sentenceJa": "ビジネスの現場では、適切な敬語を使いこなすことが信頼関係の基礎となります。",
        "sentenceEn": "Example context featuring 都市ガス (City utility pipe gas)."
      },
      {
        "word": "市場競争",
        "reading": "しじょうきょうそう",
        "meaningEn": "Market competition",
        "meaningMy": "ဈေးကွက်ပြိုင်ဆိုင်မှု",
        "sentenceJa": "重大な欠陥が判明した製品を除いて、すべての出荷準備が完了した。",
        "sentenceEn": "Example context featuring 市場競争 (Market competition)."
      }
    ]
  },
  "路": {
    "char": "路",
    "level": "N3",
    "strokes": 13,
    "radical": "足",
    "radicalName": "あし",
    "radicalMeaning": "Foot",
    "components": [
      {
        "char": "足",
        "name": "あし",
        "meaningEn": "Foot"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "各",
        "name": "おのおの",
        "meaningEn": "Each"
      }
    ],
    "onyomi": [
      "ロ",
      "ル"
    ],
    "kunyomi": [
      "じ",
      "みち"
    ],
    "meaningEn": "Path, Route, Road",
    "meaningMy": "လမ်းကြောင်း / ခရီးလမ်း",
    "examples": [
      {
        "word": "高速道路",
        "reading": "こうそくどうろ",
        "meaningEn": "Highway / expressway",
        "meaningMy": "အမြန်လမ်းမကြီး",
        "sentenceJa": "約束の時間に友達が遅れてきて、寒い駅前で一時間も待たされました。",
        "sentenceEn": "Example context featuring 高速道路 (Highway / expressway)."
      },
      {
        "word": "経路",
        "reading": "けいろ",
        "meaningEn": "channel / route",
        "meaningMy": "ဆက်သွယ်မှုလမ်းကြောင်း",
        "sentenceJa": "外部勢力の不当な介入を排除し、独自の対話経路を通じて平和的合意を目指す。",
        "sentenceEn": "Example context featuring 経路 (channel / route)."
      },
      {
        "word": "活路を見出す",
        "reading": "かつろをみいだす",
        "meaningEn": "To find a way out of crisis",
        "meaningMy": "အကျပ်အတည်းကြားမှထွက်ပေါက်လမ်းရှာတွေ့သည်",
        "sentenceJa": "現場で働く労働者の立場からすれば、労働環境の改善こそが最優先の課題である。",
        "sentenceEn": "Example context featuring 活路を見出す (To find a way out of crisis)."
      }
    ]
  },
  "敷": {
    "char": "敷",
    "level": "N2",
    "strokes": 15,
    "radical": "攵",
    "radicalName": "のぶん",
    "radicalMeaning": "Strike / Action",
    "components": [
      {
        "char": "旉",
        "name": "しく",
        "meaningEn": "To State To"
      },
      {
        "char": "甫",
        "name": "はじめて",
        "meaningEn": "For The First Time"
      },
      {
        "char": "用",
        "name": "もちいる",
        "meaningEn": "Use"
      }
    ],
    "onyomi": [
      "フ"
    ],
    "kunyomi": [
      "し・く",
      "し・き"
    ],
    "meaningEn": "Spread, Pave, Sit",
    "meaningMy": "ခင်းကျင်းခြင်း / အာမခံငွေ",
    "examples": [
      {
        "word": "敷金",
        "reading": "しききん",
        "meaningEn": "Security deposit (rent)",
        "meaningMy": "စပေါ်ငွေ",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring 敷金 (Security deposit (rent))."
      },
      {
        "word": "下敷き",
        "reading": "したじき",
        "meaningEn": "Desk mat / plastic sheet",
        "meaningMy": "စာရေးခံပြား",
        "sentenceJa": "電車のドアが閉まって、ちょうど出発するところです。",
        "sentenceEn": "Example context featuring 下敷き (Desk mat / plastic sheet)."
      },
      {
        "word": "敷地",
        "reading": "しきち",
        "meaningEn": "Site / plot of land",
        "meaningMy": "မြေကွက်ဝင်း",
        "sentenceJa": "どんなに困難な状況であっても、決して諦めずに努力を続ける。",
        "sentenceEn": "Example context featuring 敷地 (Site / plot of land)."
      }
    ]
  },
  "清": {
    "char": "清",
    "level": "N2",
    "strokes": 11,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "青",
        "name": "あお",
        "meaningEn": "Blue"
      },
      {
        "char": "龶",
        "name": "さんずい",
        "meaningEn": "Water left"
      }
    ],
    "onyomi": [
      "セイ",
      "ショウ",
      "シン"
    ],
    "kunyomi": [
      "きよ・い",
      "きよ・まる",
      "きよ・める"
    ],
    "meaningEn": "Pure, Purify, Cleanse",
    "meaningMy": "သန့်စင်သော / ကြည်လင်သော",
    "examples": [
      {
        "word": "清潔",
        "reading": "せいけつ",
        "meaningEn": "Clean / sanitary",
        "meaningMy": "သန့်ရှင်းစင်ကြယ်သော",
        "sentenceJa": "東京本社から参りました、営業部の田中と申します。",
        "sentenceEn": "Example context featuring 清潔 (Clean / sanitary)."
      },
      {
        "word": "清算",
        "reading": "せいさん",
        "meaningEn": "Liquidation / settling accounts",
        "meaningMy": "စာရင်းရှင်းလင်းဖျက်သိမ်းခြင်း",
        "sentenceJa": "若くて体力が最高潮にあるうちに、世界中を旅して多様な文化に触れておくべきだ。",
        "sentenceEn": "Example context featuring 清算 (Liquidation / settling accounts)."
      },
      {
        "word": "清祥",
        "reading": "せいしょう",
        "meaningEn": "Health and prosperity (greeting)",
        "meaningMy": "ကျန်းမာရွှင်လန်းခြင်းရှိပါစေ",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 清祥 (Health and prosperity (greeting))."
      }
    ]
  },
  "渋": {
    "char": "渋",
    "level": "N2",
    "strokes": 11,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "止",
        "name": "とめる",
        "meaningEn": "Stop"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      }
    ],
    "onyomi": [
      "ジュウ",
      "シュウ"
    ],
    "kunyomi": [
      "しぶ",
      "しぶ・い",
      "しぶ・る"
    ],
    "meaningEn": "Astringent, Hesitate, Reluctant",
    "meaningMy": "ပိတ်ဆို့ခြင်း / ဖန်တီးခက်ခဲခြင်း",
    "examples": [
      {
        "word": "渋滞",
        "reading": "じゅうたい",
        "meaningEn": "traffic congestion; traffic jam",
        "meaningMy": "ယာဉ်ကြောပိတ်ဆို့ခြင်း",
        "sentenceJa": "事故による激しい渋滞が発生しているので、到着が遅れるかもしれません。",
        "sentenceEn": "Example context featuring 渋滞 (traffic congestion; traffic jam)."
      },
      {
        "word": "苦渋",
        "reading": "くじゅう",
        "meaningEn": "bitterness; hard struggle; painful reluctance",
        "meaningMy": "ခါးသီးသောအခက်အခဲ/စိတ်ဆင်းရဲစွာရွေးချယ်ရမှု",
        "sentenceJa": "経営陣は苦渋の末に、不採算部門の閉鎖という結論を下した。",
        "sentenceEn": "Example context featuring 苦渋 (bitterness; hard struggle; painful reluctance)."
      }
    ]
  },
  "盛": {
    "char": "盛",
    "level": "N2",
    "strokes": 11,
    "radical": "皿",
    "radicalName": "さら",
    "radicalMeaning": "Dish / Plate",
    "components": [
      {
        "char": "成",
        "name": "なる",
        "meaningEn": "Turn Into"
      },
      {
        "char": "𠂊",
        "name": "さら",
        "meaningEn": "Dish / Plate"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "セイ",
      "ジョウ"
    ],
    "kunyomi": [
      "も・る",
      "さか・る",
      "さか・ん"
    ],
    "meaningEn": "Boom, Prosper, Copulate",
    "meaningMy": "စည်ကားတိုးတက်ခြင်း / အပုံကြီးထည့်ခြင်း",
    "examples": [
      {
        "word": "大盛り",
        "reading": "おおもり",
        "meaningEn": "Large portion",
        "meaningMy": "အပိုဆောင်းပမာဏ",
        "sentenceJa": "電源が入らないので、このパソコンは故障しているのかもしれません。",
        "sentenceEn": "Example context featuring 大盛り (Large portion)."
      },
      {
        "word": "盛り付ける",
        "reading": "もりつける",
        "meaningEn": "To dish up / arrange food nicely",
        "meaningMy": "ပန်းကန်ထဲအလှပြင်ဆင်ထည့်သည်",
        "sentenceJa": "十分な事前準備を終えたあとで、本番のプレゼンテーションに臨んだ。",
        "sentenceEn": "Example context featuring 盛り付ける (To dish up / arrange food nicely)."
      },
      {
        "word": "隆盛",
        "reading": "りゅうせい",
        "meaningEn": "Prosperity / flourishing vigor",
        "meaningMy": "အရှိန်အဟုန်ဖြင့်ကြီးပွားတိုးတက်ခြင်း",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 隆盛 (Prosperity / flourishing vigor)."
      }
    ]
  },
  "純": {
    "char": "純",
    "level": "N2",
    "strokes": 10,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "屯",
        "name": "たむろ",
        "meaningEn": "Barracks"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ジュン"
    ],
    "kunyomi": [],
    "meaningEn": "Genuine, Purity, Innocence",
    "meaningMy": "စစ်မှန်သန့်စင်သော / ရိုးစင်းသော",
    "examples": [
      {
        "word": "単純",
        "reading": "たんじゅん",
        "meaningEn": "simple; straightforward",
        "meaningMy": "ရိုးရှင်းသော",
        "sentenceJa": "単純な構造の機械のほうが、故障したときに直しやすい。",
        "sentenceEn": "Example context featuring 単純 (simple; straightforward)."
      },
      {
        "word": "純資産",
        "reading": "じゅんしさん",
        "meaningEn": "Net assets net worth",
        "meaningMy": "အသားတင်ပိုင်ဆိုင်မှု",
        "sentenceJa": "いくら親しい友人であっても、会社の機密情報を漏らすわけにはいかない。",
        "sentenceEn": "Example context featuring 純資産 (Net assets net worth)."
      },
      {
        "word": "純益",
        "reading": "じゅんえき",
        "meaningEn": "Net profit earnings",
        "meaningMy": "အသားတင်အမြတ်ငွေ",
        "sentenceJa": "何ヶ月にも及ぶ熟考の末に、彼は長年勤めた会社を退職して起業するという結論を下した。",
        "sentenceEn": "Example context featuring 純益 (Net profit earnings)."
      }
    ]
  },
  "星": {
    "char": "星",
    "level": "N2",
    "strokes": 9,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "生",
        "name": "いきる",
        "meaningEn": "Life"
      }
    ],
    "onyomi": [
      "セイ",
      "ショウ"
    ],
    "kunyomi": [
      "ほし",
      "ぼし"
    ],
    "meaningEn": "Star, Spot, Dot",
    "meaningMy": "ကြယ် / ဂြိုဟ်",
    "examples": [
      {
        "word": "星空",
        "reading": "ほしぞら",
        "meaningEn": "Starry sky",
        "meaningMy": "ကြယ်စုံသောညကောင်းကင်",
        "sentenceJa": "憧れの選手に直接サインをもらえて、本当に夢みたいです！",
        "sentenceEn": "Example context featuring 星空 (Starry sky)."
      },
      {
        "word": "惑星",
        "reading": "わくせい",
        "meaningEn": "Planet",
        "meaningMy": "ဂြိုဟ်",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 惑星 (Planet)."
      },
      {
        "word": "衛星",
        "reading": "えいせい",
        "meaningEn": "Satellite",
        "meaningMy": "ဂြိုဟ်တု",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 衛星 (Satellite)."
      }
    ]
  },
  "振": {
    "char": "振",
    "level": "N2",
    "strokes": 10,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "辰",
        "name": "しん",
        "meaningEn": "Morning / Sign"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      }
    ],
    "onyomi": [
      "シン"
    ],
    "kunyomi": [
      "ふ・る",
      "ぶ・る",
      "ふ・り",
      "ぶ・り",
      "ふ・るう"
    ],
    "meaningEn": "Shake, Wave, Wag",
    "meaningMy": "လှုပ်ခါခြင်း / ငွေလွှဲခြင်း",
    "examples": [
      {
        "word": "振込",
        "reading": "ふりこみ",
        "meaningEn": "Bank transfer",
        "meaningMy": "ဘဏ်ငွေလွှဲခြင်း",
        "sentenceJa": "東京の観光案内なら、東京に十年住んでいる私に任せてください。",
        "sentenceEn": "Example context featuring 振込 (Bank transfer)."
      },
      {
        "word": "振り返る",
        "reading": "ふりかえる",
        "meaningEn": "To turn around / reflect on past",
        "meaningMy": "လှည့်ကြည့်သည် / အတိတ်ကိုပြန်လည်တွေးတောသည်",
        "sentenceJa": "同僚が手伝ってくれたおかげで、難しいプロジェクトが大成功を収めた。",
        "sentenceEn": "Example context featuring 振り返る (To turn around / reflect on past)."
      },
      {
        "word": "振込手数料",
        "reading": "ふりこみてすうりょう",
        "meaningEn": "Bank transfer transaction fee",
        "meaningMy": "ဘဏ်ငွေလွှဲဝန်ဆောင်ခ",
        "sentenceJa": "大学の受験に向けて、毎日たくさんの時間を使って勉強しています。",
        "sentenceEn": "Example context featuring 振込手数料 (Bank transfer transaction fee)."
      }
    ]
  },
  "索": {
    "char": "索",
    "level": "N2",
    "strokes": 10,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      }
    ],
    "onyomi": [
      "サク"
    ],
    "kunyomi": [],
    "meaningEn": "Cord, Rope, Searching",
    "meaningMy": "ရှာဖွေစုံစမ်းခြင်း / ကြိုး",
    "examples": [
      {
        "word": "検索",
        "reading": "けんさく",
        "meaningEn": "Web search",
        "meaningMy": "ရှာဖွေခြင်း",
        "sentenceJa": "社会の一員として、私たちは国の法律をきちんと守らなければなりません。",
        "sentenceEn": "Example context featuring 検索 (Web search)."
      },
      {
        "word": "家宅捜索",
        "reading": "かたくそうさく",
        "meaningEn": "Domiciliary house search raid",
        "meaningMy": "နေအိမ်ရှာဖွေစီးနင်းမှု",
        "sentenceJa": "受講生の習熟度に応じて、初級から上級まで柔軟な指導クラスを編成した。",
        "sentenceEn": "Example context featuring 家宅捜索 (Domiciliary house search raid)."
      },
      {
        "word": "模索",
        "reading": "もさく",
        "meaningEn": "Groping / Exploring / Searching for",
        "meaningMy": "စမ်းတဝါးဝါးရှာဖွေစူးစမ်းခြင်း",
        "sentenceJa": "病気の痛みを代わってやれるものなら、子供のために何でもしてやりたい。",
        "sentenceEn": "Example context featuring 模索 (Groping / Exploring / Searching for)."
      }
    ]
  },
  "喜": {
    "char": "喜",
    "level": "N3",
    "strokes": 12,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "吉",
        "name": "よし",
        "meaningEn": "Good Luck"
      },
      {
        "char": "士",
        "name": "さむらい",
        "meaningEn": "Gentleman"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "キ"
    ],
    "kunyomi": [
      "よろこ・ぶ",
      "よろこ・ばす"
    ],
    "meaningEn": "Rejoice, Take Pleasure In",
    "meaningMy": "ဝမ်းမြောက်ခြင်း / နှစ်သက်ခြင်း",
    "examples": [
      {
        "word": "喜ぶ",
        "reading": "よろこぶ",
        "meaningEn": "to rejoice; to be glad; to be pleased",
        "meaningMy": "ဝမ်းသာသည်/ပျော်ရွှင်သည်",
        "sentenceJa": "母の誕生日に花束をプレゼントしてあげたら、涙を浮かべて喜んでくれました。",
        "sentenceEn": "Example context featuring 喜ぶ (to rejoice; to be glad; to be pleased)."
      },
      {
        "word": "歓喜",
        "reading": "かんき",
        "meaningEn": "Great joy / delight",
        "meaningMy": "အလွန်ဝမ်းမြောက်ပျော်ရွှင်ခြင်း",
        "sentenceJa": "会社でフルタイムの仕事を続けつつ、夜間大学院に通って研究を進めている。",
        "sentenceEn": "Example context featuring 歓喜 (Great joy / delight)."
      },
      {
        "word": "喜ばしい",
        "reading": "よろこばしい",
        "meaningEn": "Joyful / delightful",
        "meaningMy": "ဝမ်းမြောက်ဖွယ်ကောင်းသော",
        "sentenceJa": "急な悪天候のせいで、楽しみにしていたサッカーの試合が延期になってしまった。",
        "sentenceEn": "Example context featuring 喜ばしい (Joyful / delightful)."
      }
    ]
  },
  "維": {
    "char": "維",
    "level": "N2",
    "strokes": 14,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "隹",
        "name": "とり",
        "meaningEn": "Bird"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      }
    ],
    "onyomi": [
      "イ"
    ],
    "kunyomi": [],
    "meaningEn": "Fiber, Tie, Rope",
    "meaningMy": "ထိန်းသိမ်းခြင်း / အမျှင်တန်း",
    "examples": [
      {
        "word": "維持する",
        "reading": "いじする",
        "meaningEn": "to maintain; to preserve; to keep up",
        "meaningMy": "ထိန်းသိမ်းထားသည်",
        "sentenceJa": "高い集中力を維持できるように、適度な休憩を挟みながら作業を進めています。",
        "sentenceEn": "Example context featuring 維持する (to maintain; to preserve; to keep up)."
      },
      {
        "word": "繊維",
        "reading": "せんい",
        "meaningEn": "Fiber / textile filament",
        "meaningMy": "အမျှင်ဓာတ် / အထည်အလိပ်မျှင်",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 繊維 (Fiber / textile filament)."
      },
      {
        "word": "合成繊維",
        "reading": "ごうせいせんい",
        "meaningEn": "Synthetic synthetic fibers",
        "meaningMy": "ဓာတုချည်မျှင်တု",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 合成繊維 (Synthetic synthetic fibers)."
      }
    ]
  },
  "殊": {
    "char": "殊",
    "level": "N2",
    "strokes": 10,
    "radical": "歹",
    "radicalName": "がつへん",
    "radicalMeaning": "Death / Decay",
    "components": [
      {
        "char": "歹",
        "name": "がつへん",
        "meaningEn": "Death / Decay"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "夕",
        "name": "ゆう",
        "meaningEn": "Evening"
      }
    ],
    "onyomi": [
      "シュ"
    ],
    "kunyomi": [
      "こと"
    ],
    "meaningEn": "Particularly, Especially, Exceptionally",
    "meaningMy": "အထူးသဖြင့် / ထူးခြားသော",
    "examples": [
      {
        "word": "特殊",
        "reading": "とくしゅ",
        "meaningEn": "Special / peculiar",
        "meaningMy": "ထူးခြားထူးဆန်းသော",
        "sentenceJa": "毎日ジョギングを続けることで、確かな健康効果が期待できます。",
        "sentenceEn": "Example context featuring 特殊 (Special / peculiar)."
      },
      {
        "word": "殊に",
        "reading": "ことに",
        "meaningEn": "Particularly / especially",
        "meaningMy": "အထူးသဖြင့်",
        "sentenceJa": "退屈な週末を家でただ寝て過ごすくらいなら、一人で遠くへ旅に出たほうがずっといい。",
        "sentenceEn": "Example context featuring 殊に (Particularly / especially)."
      },
      {
        "word": "殊更",
        "reading": "ことさら",
        "meaningEn": "Specially / deliberately intentionally",
        "meaningMy": "တမင်သက်သက်ရည်ရွယ်ချက်ရှိရှိ",
        "sentenceJa": "今回のシステム障害により多大なご迷惑をおかけしましたこと、深くお詫び申し上げます。",
        "sentenceEn": "Example context featuring 殊更 (Specially / deliberately intentionally)."
      }
    ]
  },
  "摩": {
    "char": "摩",
    "level": "N2",
    "strokes": 15,
    "radical": "手",
    "radicalName": "て",
    "radicalMeaning": "Hand",
    "components": [
      {
        "char": "麻",
        "name": "あさ",
        "meaningEn": "Hemp"
      },
      {
        "char": "广",
        "name": "まだれ",
        "meaningEn": "Dotted cliff"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      }
    ],
    "onyomi": [
      "マ"
    ],
    "kunyomi": [
      "ま・する",
      "さす・る",
      "す・る"
    ],
    "meaningEn": "Chafe, Rub, Polish",
    "meaningMy": "ပွတ်တိုက်မှု / ချောမွေ့စေခြင်း",
    "examples": [
      {
        "word": "摩擦",
        "reading": "まさつ",
        "meaningEn": "Friction / strife",
        "meaningMy": "ပွတ်တိုက်မှု / သဘောထားကွဲလွဲမှု",
        "sentenceJa": "夏の暑い日には、冷たいスイカを食べるに限ります。",
        "sentenceEn": "Example context featuring 摩擦 (Friction / strife)."
      },
      {
        "word": "摩擦力",
        "reading": "まさつりょく",
        "meaningEn": "Frictional force",
        "meaningMy": "ပွတ်တိုက်အား",
        "sentenceJa": "今月末日を限りに、創業から半世紀続いた老舗喫茶店が閉店することになった。",
        "sentenceEn": "Example context featuring 摩擦力 (Frictional force)."
      },
      {
        "word": "摩擦生じる",
        "reading": "まさつがしょうじる",
        "meaningEn": "Friction discord arising",
        "meaningMy": "သဘောထားကွဲလွဲပွတ်တိုက်မှုဖြစ်ပွားခြင်း",
        "sentenceJa": "現場に残された動かぬ証拠から見て、彼が主犯であることは相違ない。",
        "sentenceEn": "Example context featuring 摩擦生じる (Friction discord arising)."
      }
    ]
  },
  "疎": {
    "char": "疎",
    "level": "N2",
    "strokes": 12,
    "radical": "疋",
    "radicalName": "ひき",
    "radicalMeaning": "Bolt of cloth",
    "components": [
      {
        "char": "疋",
        "name": "ひき",
        "meaningEn": "Bolt of cloth"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "ソ",
      "ショ"
    ],
    "kunyomi": [
      "うと・い",
      "うと・む",
      "まば・ら"
    ],
    "meaningEn": "Alienate, Rough, Neglect",
    "meaningMy": "ကင်းကွာခြင်း / လူဦးရေကျဲပါးခြင်း",
    "examples": [
      {
        "word": "疎遠",
        "reading": "そえん",
        "meaningEn": "Distant / estranged",
        "meaningMy": "စိမ်းကားဝေးကွာသော",
        "sentenceJa": "夏の暑い日には、冷たいスイカを食べるに限ります。",
        "sentenceEn": "Example context featuring 疎遠 (Distant / estranged)."
      },
      {
        "word": "過疎化",
        "reading": "かそか",
        "meaningEn": "depopulation; rural flight",
        "meaningMy": "လူဦးရေလျော့နည်းခြောက်ကပ်လာခြင်း",
        "sentenceJa": "首都圏に若者や企業が集中する一方で、地方の農村部では急速な過疎化と高齢化が進んでいる。",
        "sentenceEn": "Example context featuring 過疎化 (depopulation; rural flight)."
      },
      {
        "word": "疎外感",
        "reading": "そがいかん",
        "meaningEn": "Feeling of alienation / exclusion",
        "meaningMy": "အပယ်ခံရသည်ဟူသောခံစားချက်",
        "sentenceJa": "当社の採用試験は、学歴や年齢を問わず、意欲と実力を持つ人材を広く求めている。",
        "sentenceEn": "Example context featuring 疎外感 (Feeling of alienation / exclusion)."
      }
    ]
  },
  "耐": {
    "char": "耐",
    "level": "N2",
    "strokes": 9,
    "radical": "而",
    "radicalName": "しかして",
    "radicalMeaning": "Rake",
    "components": [
      {
        "char": "而",
        "name": "しかして",
        "meaningEn": "Rake"
      },
      {
        "char": "寸",
        "name": "すん",
        "meaningEn": "Inch / Measurement"
      }
    ],
    "onyomi": [
      "タイ"
    ],
    "kunyomi": [
      "た・える"
    ],
    "meaningEn": "-proof, Enduring",
    "meaningMy": "ခံနိုင်ရည်ရှိခြင်း / သည်းခံခြင်း",
    "examples": [
      {
        "word": "忍耐",
        "reading": "にんたい",
        "meaningEn": "Patience / perseverance",
        "meaningMy": "သည်းခံဇွဲရှိမှု",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 忍耐 (Patience / perseverance)."
      },
      {
        "word": "耐震",
        "reading": "たいしん",
        "meaningEn": "Earthquake-resistant structure",
        "meaningMy": "ငလျင်ဒဏ်ခံနိုင်သောတည်ဆောက်ပုံ",
        "sentenceJa": "どんなに困難な状況であっても、決して諦めずに努力を続ける。",
        "sentenceEn": "Example context featuring 耐震 (Earthquake-resistant structure)."
      },
      {
        "word": "耐え抜く",
        "reading": "たえぬく",
        "meaningEn": "To endure to the very end",
        "meaningMy": "အဆုံးထိကြံ့ကြံ့ခံသည်",
        "sentenceJa": "地球温暖化の影響は、生態系の破壊のみならず、農業や経済活動全体にも及んでいる。",
        "sentenceEn": "Example context featuring 耐え抜く (To endure to the very end)."
      }
    ]
  },
  "歓": {
    "char": "歓",
    "level": "N2",
    "strokes": 15,
    "radical": "欠",
    "radicalName": "あくび",
    "radicalMeaning": "Lack / Yawn",
    "components": [
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      },
      {
        "char": "隹",
        "name": "とり",
        "meaningEn": "Bird"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      }
    ],
    "onyomi": [
      "カン"
    ],
    "kunyomi": [
      "よろこ・ぶ"
    ],
    "meaningEn": "Delight, Joy",
    "meaningMy": "ဝမ်းသာအားရဖြစ်ခြင်း",
    "examples": [
      {
        "word": "歓喜",
        "reading": "かんき",
        "meaningEn": "Great joy / delight",
        "meaningMy": "အလွန်ဝမ်းမြောက်ပျော်ရွှင်ခြင်း",
        "sentenceJa": "会社でフルタイムの仕事を続けつつ、夜間大学院に通って研究を進めている。",
        "sentenceEn": "Example context featuring 歓喜 (Great joy / delight)."
      },
      {
        "word": "歓声",
        "reading": "かんせい",
        "meaningEn": "Cheer / shout of joy",
        "meaningMy": "ဝမ်းသာအားရအော်ဟစ်သံ",
        "sentenceJa": "提示された条件を受け入れれば、契約は無事に成立するだろう。",
        "sentenceEn": "Example context featuring 歓声 (Cheer / shout of joy)."
      },
      {
        "word": "歓迎会",
        "reading": "かんげいかい",
        "meaningEn": "Welcome party",
        "meaningMy": "ကြိုဆိုပွဲ",
        "sentenceJa": "二つの計画を並行して進めながら、同時に進行状況を確認する習慣をつけている。",
        "sentenceEn": "Example context featuring 歓迎会 (Welcome party)."
      }
    ]
  },
  "請": {
    "char": "請",
    "level": "N2",
    "strokes": 15,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "青",
        "name": "あお",
        "meaningEn": "Blue"
      }
    ],
    "onyomi": [
      "セイ",
      "シン",
      "ショウ"
    ],
    "kunyomi": [
      "こ・う",
      "う・ける"
    ],
    "meaningEn": "Solicit, Invite, Ask",
    "meaningMy": "တောင်းခံခြင်း / ကန်ထရိုက်ယူခြင်း",
    "examples": [
      {
        "word": "請負",
        "reading": "うけおい",
        "meaningEn": "Contracting / undertaking work",
        "meaningMy": "ကန်ထရိုက်တာဝန်ယူခြင်း",
        "sentenceJa": "最近の若者は、スマートフォンの画面ばかり見て内向的になりがちな傾向がある。",
        "sentenceEn": "Example context featuring 請負 (Contracting / undertaking work)."
      },
      {
        "word": "請求書",
        "reading": "せいきゅうしょ",
        "meaningEn": "Invoice / bill of claim",
        "meaningMy": "တောင်းခံလွှာ",
        "sentenceJa": "最近の若者は、スマートフォンの画面ばかり見て内向的になりがちな傾向がある。",
        "sentenceEn": "Example context featuring 請求書 (Invoice / bill of claim)."
      },
      {
        "word": "開示請求",
        "reading": "かいじせいきゅう",
        "meaningEn": "Information disclosure request",
        "meaningMy": "အချက်အလက်ထုတ်ဖော်ခွင့်တောင်းဆိုခြင်း",
        "sentenceJa": "受講生の習熟度に応じて、初級から上級まで柔軟な指導クラスを編成した。",
        "sentenceEn": "Example context featuring 開示請求 (Information disclosure request)."
      }
    ]
  },
  "求": {
    "char": "求",
    "level": "N3",
    "strokes": 7,
    "radical": "氺",
    "radicalName": "したみず",
    "radicalMeaning": "Water bottom",
    "components": [
      {
        "char": "氺",
        "name": "したみず",
        "meaningEn": "Water bottom"
      },
      {
        "char": "丶",
        "name": "てん",
        "meaningEn": "Dot"
      }
    ],
    "onyomi": [
      "キュウ",
      "グ"
    ],
    "kunyomi": [
      "もと・める"
    ],
    "meaningEn": "Request, Want, Wish For",
    "meaningMy": "တောင်းဆိုခြင်း / ရှာဖွေခြင်း",
    "examples": [
      {
        "word": "請求書",
        "reading": "せいきゅうしょ",
        "meaningEn": "Invoice / bill of claim",
        "meaningMy": "တောင်းခံလွှာ",
        "sentenceJa": "最近の若者は、スマートフォンの画面ばかり見て内向的になりがちな傾向がある。",
        "sentenceEn": "Example context featuring 請求書 (Invoice / bill of claim)."
      },
      {
        "word": "追求",
        "reading": "ついきゅう",
        "meaningEn": "Pursuit / Seeking after",
        "meaningMy": "လိုက်လံရှာဖွေ လိုက်စားခြင်း",
        "sentenceJa": "理想の品質を徹底的に追求し続けた結果、年間目標の早期達成を実現した。",
        "sentenceEn": "Example context featuring 追求 (Pursuit / Seeking after)."
      },
      {
        "word": "開示請求",
        "reading": "かいじせいきゅう",
        "meaningEn": "Information disclosure request",
        "meaningMy": "အချက်အလက်ထုတ်ဖော်ခွင့်တောင်းဆိုခြင်း",
        "sentenceJa": "受講生の習熟度に応じて、初級から上級まで柔軟な指導クラスを編成した。",
        "sentenceEn": "Example context featuring 開示請求 (Information disclosure request)."
      }
    ]
  },
  "阻": {
    "char": "阻",
    "level": "N2",
    "strokes": 8,
    "radical": "⻖",
    "radicalName": "こざとへん",
    "radicalMeaning": "Mound left",
    "components": [
      {
        "char": "⻖",
        "name": "こざとへん",
        "meaningEn": "Mound left"
      },
      {
        "char": "且",
        "name": "かつ",
        "meaningEn": "Moreover"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "ソ"
    ],
    "kunyomi": [
      "はば・む"
    ],
    "meaningEn": "Thwart, Separate From, Prevent",
    "meaningMy": "ဟန့်တားပိတ်ပင်ခြင်း",
    "examples": [
      {
        "word": "阻む",
        "reading": "はばむ",
        "meaningEn": "To block / prevent / hinder",
        "meaningMy": "တားဆီးပိတ်ပင်သည်",
        "sentenceJa": "新しい都市再開発の計画をめぐって、住民と行政の間で激しい議論が続いている。",
        "sentenceEn": "Example context featuring 阻む (To block / prevent / hinder)."
      },
      {
        "word": "阻止",
        "reading": "そし",
        "meaningEn": "prevention / obstruction",
        "meaningMy": "တားဆီးဟန့်တားခြင်း",
        "sentenceJa": "不正アクセスの侵入を阻止しようと防壁を設定している最中に、基幹データベースが破壊された。",
        "sentenceEn": "Example context featuring 阻止 (prevention / obstruction)."
      },
      {
        "word": "阻害",
        "reading": "そがい",
        "meaningEn": "Obstruction / Impediment / Inhibition",
        "meaningMy": "အဟန့်အတားဖြစ်စေခြင်း",
        "sentenceJa": "景気が回復基調にあるといっても、中小企業の現場にはその恩恵が届いていない。",
        "sentenceEn": "Example context featuring 阻害 (Obstruction / Impediment / Inhibition)."
      }
    ]
  },
  "撤": {
    "char": "撤",
    "level": "N2",
    "strokes": 15,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "育",
        "name": "そだつ",
        "meaningEn": "Bring Up"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "テツ"
    ],
    "kunyomi": [],
    "meaningEn": "Remove, Withdraw, Disarm",
    "meaningMy": "ဖယ်ရှားခြင်း / ဆုတ်ခွာခြင်း",
    "examples": [
      {
        "word": "撤退する",
        "reading": "てったいする",
        "meaningEn": "To withdraw / retreat",
        "meaningMy": "တပ်ဆုတ်ခွာသည်",
        "sentenceJa": "煙が充満する建物から、何とかして脱出しようとする人々が非常口へ殺到した。",
        "sentenceEn": "Example context featuring 撤退する (To withdraw / retreat)."
      },
      {
        "word": "撤去",
        "reading": "てっきょ",
        "meaningEn": "Removal / dismantling",
        "meaningMy": "ဖယ်ရှားဖျက်သိမ်းခြင်း",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 撤去 (Removal / dismantling)."
      },
      {
        "word": "撤退",
        "reading": "てったい",
        "meaningEn": "Withdrawal / Evacuation",
        "meaningMy": "တပ်ခေါက်ဆုတ်ခွာခြင်း",
        "sentenceJa": "安全基準を満たしていない以上、工場の稼働停止を命じざるを得ない。",
        "sentenceEn": "Example context featuring 撤退 (Withdrawal / Evacuation)."
      }
    ]
  },
  "煩": {
    "char": "煩",
    "level": "N2",
    "strokes": 13,
    "radical": "火",
    "radicalName": "ひ",
    "radicalMeaning": "Fire",
    "components": [
      {
        "char": "火",
        "name": "ひ",
        "meaningEn": "Fire"
      },
      {
        "char": "頁",
        "name": "おおがい",
        "meaningEn": "Head / Page"
      },
      {
        "char": "貝",
        "name": "かい",
        "meaningEn": "Shell / Money"
      }
    ],
    "onyomi": [
      "ハン",
      "ボン"
    ],
    "kunyomi": [
      "わずら・う",
      "わずら・わす",
      "うるさ・がる",
      "うるさ・い"
    ],
    "meaningEn": "Anxiety, Trouble, Worry",
    "meaningMy": "စိတ်ရှုပ်ထွေးခြင်း / ပူပန်ခြင်း",
    "examples": [
      {
        "word": "煩わしい",
        "reading": "わずらわしい",
        "meaningEn": "Troublesome / annoying",
        "meaningMy": "စိတ်ရှုပ်စရာရှုပ်ထွေးသော",
        "sentenceJa": "急な悪天候のせいで、楽しみにしていたサッカーの試合が延期になってしまった。",
        "sentenceEn": "Example context featuring 煩わしい (Troublesome / annoying)."
      },
      {
        "word": "煩悶",
        "reading": "はんもん",
        "meaningEn": "Anguish / mental vexation / brooding",
        "meaningMy": "စိတ်သောကရောက်၍ညည်းတွားခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 煩悶 (Anguish / mental vexation / brooding)."
      },
      {
        "word": "煩悩",
        "reading": "ぼんのう",
        "meaningEn": "Worldly desires / passions of flesh",
        "meaningMy": "ကိလေသာအပူမီးများ",
        "sentenceJa": "台風の被害は家屋の損壊ばかりか、インフラの寸断にまで及んだ。",
        "sentenceEn": "Example context featuring 煩悩 (Worldly desires / passions of flesh)."
      }
    ]
  },
  "露": {
    "char": "露",
    "level": "N2",
    "strokes": 21,
    "radical": "雨",
    "radicalName": "つゆ",
    "radicalMeaning": "Dew",
    "components": [
      {
        "char": "雨",
        "name": "あめ",
        "meaningEn": "Rain"
      },
      {
        "char": "路",
        "name": "じ",
        "meaningEn": "Path"
      },
      {
        "char": "足",
        "name": "あし",
        "meaningEn": "Foot"
      }
    ],
    "onyomi": [
      "ロ",
      "ロウ"
    ],
    "kunyomi": [
      "つゆ"
    ],
    "meaningEn": "Dew, Tears, Expose",
    "meaningMy": "နှင်းရည် / ဖွင့်ဟပေါ်လွင်ခြင်း",
    "examples": [
      {
        "word": "披露宴",
        "reading": "ひろうえん",
        "meaningEn": "Wedding banquet reception",
        "meaningMy": "မင်္ဂလာဧည့်ခံပွဲ",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 披露宴 (Wedding banquet reception)."
      },
      {
        "word": "露呈",
        "reading": "ろてい",
        "meaningEn": "Exposure / disclosure of defect",
        "meaningMy": "ပေါ်လွင်ထင်ရှားလာခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 露呈 (Exposure / disclosure of defect)."
      },
      {
        "word": "露呈する",
        "reading": "ろていする",
        "meaningEn": "To come to light / reveal defect",
        "meaningMy": "အားနည်းချက်ပေါ်လွင်လာသည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 露呈する (To come to light / reveal defect)."
      }
    ]
  },
  "精": {
    "char": "精",
    "level": "N3",
    "strokes": 14,
    "radical": "米",
    "radicalName": "こめ",
    "radicalMeaning": "Rice",
    "components": [
      {
        "char": "米",
        "name": "こめ",
        "meaningEn": "Rice"
      },
      {
        "char": "青",
        "name": "あお",
        "meaningEn": "Blue"
      },
      {
        "char": "龶",
        "name": "こめ",
        "meaningEn": "Rice"
      }
    ],
    "onyomi": [
      "セイ",
      "ショウ"
    ],
    "kunyomi": [
      "しら・げる",
      "くわ・しい"
    ],
    "meaningEn": "Refined, Ghost, Fairy",
    "meaningMy": "စိတ်ဓာတ် / သန့်စင်ချောမွေ့သော",
    "examples": [
      {
        "word": "精神",
        "reading": "せいしん",
        "meaningEn": "Mind / spirit / psyche",
        "meaningMy": "စိတ်ပိုင်းဆိုင်ရာစွမ်းရည်",
        "sentenceJa": "社会の公正さを維持するために、福祉制度の改革を進めるべきだ。",
        "sentenceEn": "Example context featuring 精神 (Mind / spirit / psyche)."
      },
      {
        "word": "精進料理",
        "reading": "しょうじんりょうり",
        "meaningEn": "Buddhist vegetarian cuisine",
        "meaningMy": "ဗုဒ္ဓဘာသာသတ်သတ်လွတ်ဟင်းလျာ",
        "sentenceJa": "天然資源の枯渇を防ぐため、再生可能エネルギーの技術開発が急速に進められている。",
        "sentenceEn": "Example context featuring 精進料理 (Buddhist vegetarian cuisine)."
      },
      {
        "word": "強靭な精神",
        "reading": "きょうじんなせいしん",
        "meaningEn": "Indomitable resilient mental spirit",
        "meaningMy": "မဆုတ်မနစ်ကြံ့ခိုင်သောစိတ်ဓာတ်",
        "sentenceJa": "被災地で懸命に復興に取り組む人々の姿を見て、胸が痛んでならない。",
        "sentenceEn": "Example context featuring 強靭な精神 (Indomitable resilient mental spirit)."
      }
    ]
  },
  "療": {
    "char": "療",
    "level": "N2",
    "strokes": 17,
    "radical": "疒",
    "radicalName": "やまいだれ",
    "radicalMeaning": "Sickness",
    "components": [
      {
        "char": "疒",
        "name": "やまいだれ",
        "meaningEn": "Sickness"
      },
      {
        "char": "尞",
        "name": "かがりび",
        "meaningEn": "Fuel Used For Sacrifices"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "リョウ"
    ],
    "kunyomi": [],
    "meaningEn": "Heal, Cure",
    "meaningMy": "ဆေးဝါးကုသခြင်း",
    "examples": [
      {
        "word": "治療",
        "reading": "ちりょう",
        "meaningEn": "Medical treatment",
        "meaningMy": "ဆေးကုသမှု",
        "sentenceJa": "社会の公正さを維持するために、福祉制度の改革を進めるべきだ。",
        "sentenceEn": "Example context featuring 治療 (Medical treatment)."
      },
      {
        "word": "再生医療",
        "reading": "さいせいいりょう",
        "meaningEn": "Regenerative medicine",
        "meaningMy": "ဆဲလ်ပြန်လည်ရှင်သန်ကုသဆေးပညာ",
        "sentenceJa": "公の場では個人的な感情を抑え、冷静に議論を進めることが求められる。",
        "sentenceEn": "Example context featuring 再生医療 (Regenerative medicine)."
      },
      {
        "word": "遠隔医療",
        "reading": "えんかくいりょう",
        "meaningEn": "Telemedicine remote care",
        "meaningMy": "အဝေးရောက်ဆေးကုသမှု",
        "sentenceJa": "公の場では個人的な感情を抑え、冷静に議論を進めることが求められる。",
        "sentenceEn": "Example context featuring 遠隔医療 (Telemedicine remote care)."
      }
    ]
  },
  "錯": {
    "char": "錯",
    "level": "N2",
    "strokes": 16,
    "radical": "金",
    "radicalName": "かね",
    "radicalMeaning": "Metal / Gold",
    "components": [
      {
        "char": "金",
        "name": "かね",
        "meaningEn": "Metal / Gold"
      },
      {
        "char": "昔",
        "name": "むかし",
        "meaningEn": "Once Upon A Time"
      },
      {
        "char": "廾",
        "name": "にじゅうあし",
        "meaningEn": "Two hands"
      }
    ],
    "onyomi": [
      "サク",
      "シャク"
    ],
    "kunyomi": [],
    "meaningEn": "Confused, Mix, Be In Disorder",
    "meaningMy": "ရှုပ်ထွေးမှားယွင်းခြင်း / ထင်ယောင်ထင်မှား",
    "examples": [
      {
        "word": "試行錯誤",
        "reading": "しこうさくご",
        "meaningEn": "Trial and error",
        "meaningMy": "မှားမှားမှန်မှန်စမ်းသပ်လုပ်ဆောင်ခြင်း",
        "sentenceJa": "同僚が手伝ってくれたおかげで、難しいプロジェクトが大成功を収めた。",
        "sentenceEn": "Example context featuring 試行錯誤 (Trial and error)."
      },
      {
        "word": "錯覚",
        "reading": "さっかく",
        "meaningEn": "illusion / hallucination",
        "meaningMy": "အမြင်မှားခြင်း / စိတ်ထင်မှားခြင်း",
        "sentenceJa": "遠くの景色が揺れて見えたのは単なる錯覚だったのか、地面が揺れたとたんに大地震だと気づいた。",
        "sentenceEn": "Example context featuring 錯覚 (illusion / hallucination)."
      },
      {
        "word": "試行錯誤重",
        "reading": "しこうさくごがさね",
        "meaningEn": "Repeating arduous trial and error",
        "meaningMy": "အမှားအမှန်အကြိမ်ကြိမ်စမ်းသပ်မှု",
        "sentenceJa": "被災地で懸命に復興に取り組む人々の姿を見て、胸が痛んでならない。",
        "sentenceEn": "Example context featuring 試行錯誤重 (Repeating arduous trial and error)."
      }
    ]
  },
  "緩": {
    "char": "緩",
    "level": "N2",
    "strokes": 15,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "爰",
        "name": "ここに",
        "meaningEn": "Lead On To"
      },
      {
        "char": "⺤",
        "name": "いと",
        "meaningEn": "Thread"
      }
    ],
    "onyomi": [
      "カン"
    ],
    "kunyomi": [
      "ゆる・い",
      "ゆる・やか",
      "ゆる・む",
      "ゆる・める"
    ],
    "meaningEn": "Slacken, Loosen, Relax",
    "meaningMy": "လျှော့ပေါ့ခြင်း / ဖြည်းညင်းသော",
    "examples": [
      {
        "word": "緩衝材",
        "reading": "かんしょうざい",
        "meaningEn": "Cushioning packing material",
        "meaningMy": "အဖုအပိမ့်ပါပလတ်စတစ်ကာကွယ်ပစ္စည်း",
        "sentenceJa": "二つの計画を並行して進めながら、同時に進行状況を確認する習慣をつけている。",
        "sentenceEn": "Example context featuring 緩衝材 (Cushioning packing material)."
      },
      {
        "word": "緩慢",
        "reading": "かんまん",
        "meaningEn": "Sluggish / Slow",
        "meaningMy": "နှေးကွေးလေးလံသော",
        "sentenceJa": "海底火山の活発な噴火活動により、沿岸部に津波が到達するおそれがある。",
        "sentenceEn": "Example context featuring 緩慢 (Sluggish / Slow)."
      },
      {
        "word": "量的緩和",
        "reading": "りょうてきかんわ",
        "meaningEn": "Quantitative easing",
        "meaningMy": "ငွေကြေးပမာဏဖြေလျှော့ပေးခြင်း",
        "sentenceJa": "重大な欠陥が判明した製品を除いて、すべての出荷準備が完了した。",
        "sentenceEn": "Example context featuring 量的緩和 (Quantitative easing)."
      }
    ]
  },
  "児": {
    "char": "児",
    "level": "N2",
    "strokes": 7,
    "radical": "儿",
    "radicalName": "ひとあし",
    "radicalMeaning": "Human legs",
    "components": [
      {
        "char": "旧",
        "name": "ふるい",
        "meaningEn": "Old Times"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "ジ",
      "ニ",
      "ゲイ"
    ],
    "kunyomi": [
      "こ",
      "っこ"
    ],
    "meaningEn": "Newborn Babe, Child, Young Of Animals",
    "meaningMy": "ကလေးငယ် / မွေးကင်းစကလေး",
    "examples": [
      {
        "word": "乳幼児",
        "reading": "にゅうようじ",
        "meaningEn": "Infants and toddlers",
        "meaningMy": "နို့စို့အရွယ်နှင့်ကလေးငယ်များ",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 乳幼児 (Infants and toddlers)."
      },
      {
        "word": "待機児童",
        "reading": "たいきじどう",
        "meaningEn": "Children on nursery waitlist",
        "meaningMy": "မူကြိုကျောင်းနေရာစောင့်ဆိုင်းနေရသောကလေးများ",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 待機児童 (Children on nursery waitlist)."
      },
      {
        "word": "育児休業",
        "reading": "いくじきゅうぎょう",
        "meaningEn": "Childcare parental leave",
        "meaningMy": "ကလေးပြုစုစောင့်ရှောက်ရေးခွင့်",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 育児休業 (Childcare parental leave)."
      }
    ]
  },
  "殺": {
    "char": "殺",
    "level": "N3",
    "strokes": 10,
    "radical": "殳",
    "radicalName": "るまた",
    "radicalMeaning": "Weapon",
    "components": [
      {
        "char": "乂",
        "name": "おさめる",
        "meaningEn": "Mow"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "サツ",
      "サイ",
      "セツ"
    ],
    "kunyomi": [
      "ころ・す",
      "ごろ・し",
      "そ・ぐ"
    ],
    "meaningEn": "Kill, Murder, Butcher",
    "meaningMy": "သတ်ဖြတ်ခြင်း / ချေဖျက်ခြင်း",
    "examples": [
      {
        "word": "相殺",
        "reading": "そうさい",
        "meaningEn": "Offset / cancel each other out",
        "meaningMy": "အပြန်အလှန်ချေဖျက်ခြင်း",
        "sentenceJa": "玄関のドアを開けたとたんに、冷たい冬の風が吹き込んできて一瞬で体が震えた。",
        "sentenceEn": "Example context featuring 相殺 (Offset / cancel each other out)."
      },
      {
        "word": "殺到",
        "reading": "さっとう",
        "meaningEn": "Rush / Inundation / Flooding in",
        "meaningMy": "အလုံးအရင်းနှင့်ပြုံတိုးရောက်လာခြင်း",
        "sentenceJa": "コンサートのチケット発売開始の瞬間、アクセスがサーバーに殺到した。",
        "sentenceEn": "Example context featuring 殺到 (Rush / Inundation / Flooding in)."
      },
      {
        "word": "相殺する",
        "reading": "そうさいする",
        "meaningEn": "To offset gains and losses",
        "meaningMy": "အပြန်အလှန်ချေဖျက်သည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 相殺する (To offset gains and losses)."
      }
    ]
  },
  "併": {
    "char": "併",
    "level": "N2",
    "strokes": 8,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "并",
        "name": "あわせる",
        "meaningEn": "Put Together"
      },
      {
        "char": "干",
        "name": "ほす",
        "meaningEn": "Dry"
      }
    ],
    "onyomi": [
      "ヘイ"
    ],
    "kunyomi": [
      "あわ・せる"
    ],
    "meaningEn": "Join, Get Together, Unite",
    "meaningMy": "ပူးပေါင်းခြင်း / ပေါင်းစည်းခြင်း",
    "examples": [
      {
        "word": "合併",
        "reading": "がっぺい",
        "meaningEn": "Merger / consolidation",
        "meaningMy": "ကုမ္ပဏီပူးပေါင်းပေါင်းစည်းခြင်း",
        "sentenceJa": "若くて体力が最高潮にあるうちに、世界中を旅して多様な文化に触れておくべきだ。",
        "sentenceEn": "Example context featuring 合併 (Merger / consolidation)."
      },
      {
        "word": "吸収合併",
        "reading": "きゅうしゅうがっぺい",
        "meaningEn": "Merger by absorption",
        "meaningMy": "ဝါးမျိုပေါင်းစည်းခြင်း",
        "sentenceJa": "いくら親しい友人であっても、会社の機密情報を漏らすわけにはいかない。",
        "sentenceEn": "Example context featuring 吸収合併 (Merger by absorption)."
      },
      {
        "word": "新設合併",
        "reading": "しんせつがっぺい",
        "meaningEn": "Consolidation merger",
        "meaningMy": "အသစ်ဖွဲ့စည်းပေါင်းစည်းခြင်း",
        "sentenceJa": "いくら親しい友人であっても、会社の機密情報を漏らすわけにはいかない。",
        "sentenceEn": "Example context featuring 新設合併 (Consolidation merger)."
      }
    ]
  },
  "憲": {
    "char": "憲",
    "level": "N2",
    "strokes": 16,
    "radical": "心",
    "radicalName": "こころ",
    "radicalMeaning": "Heart",
    "components": [
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "罒",
        "name": "あみがしら",
        "meaningEn": "Net"
      }
    ],
    "onyomi": [
      "ケン"
    ],
    "kunyomi": [],
    "meaningEn": "Constitution, Law",
    "meaningMy": "ဖွဲ့စည်းပုံအခြေခံဥပဒေ",
    "examples": [
      {
        "word": "違憲",
        "reading": "いけん",
        "meaningEn": "Unconstitutional",
        "meaningMy": "ဖွဲ့စည်းပုံအခြေခံဥပဒေနှင့်ဆန့်ကျင်မှု",
        "sentenceJa": "消費者の視点から見ると、客観的なデータに基づかない宣伝は信頼に値しない。",
        "sentenceEn": "Example context featuring 違憲 (Unconstitutional)."
      },
      {
        "word": "合憲",
        "reading": "ごうけん",
        "meaningEn": "Constitutional / lawful",
        "meaningMy": "ဖွဲ့စည်းပုံအခြေခံဥပဒေနှင့်ကိုက်ညီမှု",
        "sentenceJa": "消費者の視点から見ると、客観的なデータに基づかない宣伝は信頼に値しない。",
        "sentenceEn": "Example context featuring 合憲 (Constitutional / lawful)."
      },
      {
        "word": "憲法",
        "reading": "けんぽう",
        "meaningEn": "Constitution supreme law",
        "meaningMy": "ဖွဲ့စည်းပုံအခြေခံဥပဒေ",
        "sentenceJa": "電車のドアが開くか開かないかのうちに、乗客は我先にとホームへ飛び出した。",
        "sentenceEn": "Example context featuring 憲法 (Constitution supreme law)."
      }
    ]
  },
  "核": {
    "char": "核",
    "level": "N2",
    "strokes": 10,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "亥",
        "name": "い",
        "meaningEn": "Sign Of The Hog"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "カク"
    ],
    "kunyomi": [],
    "meaningEn": "Nucleus, Core, Kernel",
    "meaningMy": "အနုမြူဗဟိုချက် / အနှစ်သာရ",
    "examples": [
      {
        "word": "核融合",
        "reading": "かくゆうごう",
        "meaningEn": "Nuclear fusion reaction",
        "meaningMy": "နျူကလီးယားပေါင်းစပ်ခြင်း",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 核融合 (Nuclear fusion reaction)."
      },
      {
        "word": "核融合炉",
        "reading": "かくゆうごうろ",
        "meaningEn": "Nuclear fusion reactor vessel",
        "meaningMy": "နျူကလီးယားပေါင်းစပ်ဓာတ်ပေါင်းဖို",
        "sentenceJa": "情熱と健康さえあれば、どんな困難な試練も乗り越えることができる。",
        "sentenceEn": "Example context featuring 核融合炉 (Nuclear fusion reactor vessel)."
      },
      {
        "word": "核心",
        "reading": "かくしん",
        "meaningEn": "Core / kernel / heart of issue",
        "meaningMy": "ဗဟိုချက်မအနှစ်သာရ",
        "sentenceJa": "東京ドームでの公演を皮切りに、人気ロックバンドの全国十都市ツアーが幕を開けた。",
        "sentenceEn": "Example context featuring 核心 (Core / kernel / heart of issue)."
      }
    ]
  },
  "弄": {
    "char": "弄",
    "level": "N2",
    "strokes": 7,
    "radical": "廾",
    "radicalName": "にじゅうあし",
    "radicalMeaning": "Two hands",
    "components": [
      {
        "char": "王",
        "name": "おう",
        "meaningEn": "King"
      },
      {
        "char": "廾",
        "name": "にじゅうあし",
        "meaningEn": "Two hands"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "ロウ",
      "ル"
    ],
    "kunyomi": [
      "いじく・る",
      "ろう・する",
      "いじ・る",
      "ひねく・る",
      "たわむ・れる"
    ],
    "meaningEn": "Play With, Tamper, Trifle With",
    "meaningMy": "ကစားစရာပြုခြင်း / လှည့်စားခြင်း",
    "examples": [
      {
        "word": "翻弄",
        "reading": "ほんろう",
        "meaningEn": "Trifling with / toying with / plaything of fate",
        "meaningMy": "ကံကြမ္မာ၏လှည့်စားကစားခံရခြင်း",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 翻弄 (Trifling with / toying with / plaything of fate)."
      },
      {
        "word": "弄ぶ",
        "reading": "もてあそぶ",
        "meaningEn": "To play with / toy with emotion",
        "meaningMy": "ကစားစရာအဖြစ်လှည့်စားသည်",
        "sentenceJa": "客観的な調査結果に基づいて、経営方針の大幅な見直しを行った。",
        "sentenceEn": "Example context featuring 弄ぶ (To play with / toy with emotion)."
      },
      {
        "word": "弄する",
        "reading": "ろうする",
        "meaningEn": "To play with / manipulate tactics",
        "meaningMy": "ပရိယာယ်သုံးကစားသည်",
        "sentenceJa": "新入社員は自信ありげな態度でプレゼンテーションに臨んだ。",
        "sentenceEn": "Example context featuring 弄する (To play with / manipulate tactics)."
      }
    ]
  },
  "顕": {
    "char": "顕",
    "level": "N2",
    "strokes": 18,
    "radical": "頁",
    "radicalName": "おおがい",
    "radicalMeaning": "Head / Page",
    "components": [
      {
        "char": "显",
        "name": "おおがい",
        "meaningEn": "Head / Page"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "业",
        "name": "おおがい",
        "meaningEn": "Head / Page"
      }
    ],
    "onyomi": [
      "ケン"
    ],
    "kunyomi": [
      "あきらか",
      "あらわ・れる"
    ],
    "meaningEn": "Appear, Existing",
    "meaningMy": "ထင်ရှားပေါ်လွင်သော / သိသာသော",
    "examples": [
      {
        "word": "顕著",
        "reading": "けんちょ",
        "meaningEn": "Remarkable / Striking / Conspicuous / Obvious",
        "meaningMy": "ထင်ရှားသိသာသော / သိသာထင်ရှားသည့်",
        "sentenceJa": "感染症の流行を契機に、リモートワークやオンライン診療への移行が顕著になった。",
        "sentenceEn": "Example context featuring 顕著 (Remarkable / Striking / Conspicuous / Obvious)."
      },
      {
        "word": "顕在",
        "reading": "けんざい",
        "meaningEn": "Manifest / Tangible",
        "meaningMy": "မျက်မှောက်ထင်ရှားဖြစ်လာခြင်း",
        "sentenceJa": "市場が急速に成熟するにつれ、消費者の需要はかつてない多様な様相を呈している。",
        "sentenceEn": "Example context featuring 顕在 (Manifest / Tangible)."
      },
      {
        "word": "顕在化する",
        "reading": "けんざいかする",
        "meaningEn": "To become manifest / apparent",
        "meaningMy": "ထင်ထင်ရှားရှားပေါ်လွင်လာသည်",
        "sentenceJa": "標高が高くなるにしたがって、気温と気圧が徐々に低下していく。",
        "sentenceEn": "Example context featuring 顕在化する (To become manifest / apparent)."
      }
    ]
  },
  "泥": {
    "char": "泥",
    "level": "N2",
    "strokes": 8,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "尼",
        "name": "あま",
        "meaningEn": "Nun"
      },
      {
        "char": "尸",
        "name": "しかばね",
        "meaningEn": "Flag / Roof"
      }
    ],
    "onyomi": [
      "デイ",
      "ナイ",
      "デ",
      "ニ"
    ],
    "kunyomi": [
      "どろ",
      "なず・む"
    ],
    "meaningEn": "Mud, Mire, Adhere To",
    "meaningMy": "ရွှံ့နွံ / ရွှံ့ညွန်",
    "examples": [
      {
        "word": "泥沼化",
        "reading": "どろぬまか",
        "meaningEn": "Bogging down / stalemate mire",
        "meaningMy": "ရွှံ့နွံနစ်သလိုအဆုံးမရှိရှုပ်ထွေးလာခြင်း",
        "sentenceJa": "世論の厳しい批判に反して、政府はその法案の審議を強引に進めた。",
        "sentenceEn": "Example context featuring 泥沼化 (Bogging down / stalemate mire)."
      },
      {
        "word": "顔に泥を塗る",
        "reading": "かおにどろをぬる",
        "meaningEn": "To smear mud on face / bring disgrace",
        "meaningMy": "မျက်နှာအိုးမည်းသုတ်ဂုဏ်ဖျက်သည်",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 顔に泥を塗る (To smear mud on face / bring disgrace)."
      },
      {
        "word": "雲泥の差",
        "reading": "うんでいのさ",
        "meaningEn": "Worlds apart / vast gap difference",
        "meaningMy": "မိုးနှင့်မြေကဲ့သို့ကွာခြားမှု",
        "sentenceJa": "現場で働く労働者の立場からすれば、労働環境の改善こそが最優先の課題である。",
        "sentenceEn": "Example context featuring 雲泥の差 (Worlds apart / vast gap difference)."
      }
    ]
  },
  "謀": {
    "char": "謀",
    "level": "N2",
    "strokes": 16,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "某",
        "name": "それがし",
        "meaningEn": "So-and-so"
      }
    ],
    "onyomi": [
      "ボウ",
      "ム"
    ],
    "kunyomi": [
      "はか・る",
      "たばか・る",
      "はかりごと"
    ],
    "meaningEn": "Conspire, Cheat, Impose On",
    "meaningMy": "ကြံစည်ခြင်း / ပူးပေါင်းကြံစည်မှု",
    "examples": [
      {
        "word": "謀る",
        "reading": "はかる",
        "meaningEn": "To plot / conspire / scheme",
        "meaningMy": "မကောင်းသောအကြံကြံစည်သည်",
        "sentenceJa": "客観的な調査結果に基づいて、経営方針の大幅な見直しを行った。",
        "sentenceEn": "Example context featuring 謀る (To plot / conspire / scheme)."
      },
      {
        "word": "権謀",
        "reading": "けんぼう",
        "meaningEn": "Political scheming / intrigue",
        "meaningMy": "နိုင်ငံရေးပရိယာယ်အကွက်",
        "sentenceJa": "考えれば考えるほど、事態の深刻さと解決の難しさを痛感する。",
        "sentenceEn": "Example context featuring 権謀 (Political scheming / intrigue)."
      },
      {
        "word": "深謀",
        "reading": "しんぼう",
        "meaningEn": "Deep far-reaching design",
        "meaningMy": "နက်ရှိုင်းသောအကြံအစည်",
        "sentenceJa": "考えれば考えるほど、事態の深刻さと解決の難しさを痛感する。",
        "sentenceEn": "Example context featuring 深謀 (Deep far-reaching design)."
      }
    ]
  },
  "削": {
    "char": "削",
    "level": "N2",
    "strokes": 9,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "肖",
        "name": "あやかる",
        "meaningEn": "Resemblance"
      },
      {
        "char": "⺌",
        "name": "しょうかんむり",
        "meaningEn": "Small top"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "サク"
    ],
    "kunyomi": [
      "けず・る",
      "はつ・る",
      "そ・ぐ"
    ],
    "meaningEn": "Plane, Sharpen, Whittle",
    "meaningMy": "ချွန်ခြင်း / ဖျက်ထုတ်လျှော့ချခြင်း",
    "examples": [
      {
        "word": "添削",
        "reading": "てんさく",
        "meaningEn": "correction / editing / proofreading",
        "meaningMy": "အမှားပြင်ဆင်တည်းဖြတ်ခြင်း",
        "sentenceJa": "講師は論文の表現を添削してくれた上に、論理構造の改善点についても親身に助言してくれた。",
        "sentenceEn": "Example context featuring 添削 (correction / editing / proofreading)."
      },
      {
        "word": "削除",
        "reading": "さくじょ",
        "meaningEn": "deletion / elimination",
        "meaningMy": "ပယ်ဖျက်ခြင်း",
        "sentenceJa": "不適切な表現を削除した版を除けば、この論文の論理展開は極めて明快である。",
        "sentenceEn": "Example context featuring 削除 (deletion / elimination)."
      },
      {
        "word": "人員削減",
        "reading": "じんいんさくげん",
        "meaningEn": "Headcount reduction workforce downsizing",
        "meaningMy": "ဝန်ထမ်းဦးရေလျှော့ချခြင်း",
        "sentenceJa": "指導者の熱心な教えを抜きにしては、全６０課の学習完成はあり得なかった。",
        "sentenceEn": "Example context featuring 人員削減 (Headcount reduction workforce downsizing)."
      }
    ]
  },
  "他": {
    "char": "他",
    "level": "N3",
    "strokes": 5,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "也",
        "name": "なり",
        "meaningEn": "To Be (classical)"
      },
      {
        "char": "乙",
        "name": "おつ",
        "meaningEn": "Second / Hook"
      }
    ],
    "onyomi": [
      "タ"
    ],
    "kunyomi": [
      "ほか"
    ],
    "meaningEn": "Other, Another, The Others",
    "meaningMy": "အခြားသူ / တစ်ပါး",
    "examples": [
      {
        "word": "利他主義",
        "reading": "りたしゅぎ",
        "meaningEn": "Altruism selflessness",
        "meaningMy": "အများအကျိုးကိုရှေ့တန်းတင်သောဝါဒ",
        "sentenceJa": "大敗するかと思いきや、終了直前に劇的な逆転ゴールが決まって勝利した。",
        "sentenceEn": "Example context featuring 利他主義 (Altruism selflessness)."
      },
      {
        "word": "他人資本",
        "reading": "たにんしほん",
        "meaningEn": "Borrowed debt capital",
        "meaningMy": "အခြားသူများထံမှချေးယူထားသောငွေ",
        "sentenceJa": "絶対的な自信があっても、事前の準備なしに1日で高度なプログラミング言語をマスターできっこない。",
        "sentenceEn": "Example context featuring 他人資本 (Borrowed debt capital)."
      },
      {
        "word": "排他",
        "reading": "はいた",
        "meaningEn": "exclusiveness",
        "meaningMy": "သီးသန့်ဖယ်ကျဉ်မှု",
        "sentenceJa": "長年の輝かしい功績を讃えるにふさわしい日は、創立記念日の今日をおいてない。",
        "sentenceEn": "Example context featuring 排他 (exclusiveness)."
      }
    ]
  },
  "傘": {
    "char": "傘",
    "level": "N2",
    "strokes": 12,
    "radical": "人",
    "radicalName": "ひと",
    "radicalMeaning": "Person",
    "components": [
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      },
      {
        "char": "从",
        "name": "したがう",
        "meaningEn": "Two People"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "サン"
    ],
    "kunyomi": [
      "かさ"
    ],
    "meaningEn": "Umbrella",
    "meaningMy": "ထီး",
    "examples": [
      {
        "word": "傘",
        "reading": "かさ",
        "meaningEn": "Umbrella",
        "meaningMy": "ထီး",
        "sentenceJa": "あれは誰の傘ですか。",
        "sentenceEn": "Example context featuring 傘 (Umbrella)."
      },
      {
        "word": "雨傘",
        "reading": "あまがさ",
        "meaningEn": "Rain umbrella",
        "meaningMy": "မိုးကာထီး",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 雨傘 (Rain umbrella)."
      },
      {
        "word": "日傘",
        "reading": "ひがさ",
        "meaningEn": "Parasol sun umbrella",
        "meaningMy": "နေကာထီး",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 日傘 (Parasol sun umbrella)."
      }
    ]
  },
  "昼": {
    "char": "昼",
    "level": "N4",
    "strokes": 9,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "尺",
        "name": "しゃく",
        "meaningEn": "Shaku"
      },
      {
        "char": "尸",
        "name": "しかばね",
        "meaningEn": "Flag / Roof"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "チュウ"
    ],
    "kunyomi": [
      "ひる"
    ],
    "meaningEn": "Daytime, Noon",
    "meaningMy": "နေ့လယ် / နေ့ခင်း",
    "examples": [
      {
        "word": "昼",
        "reading": "ひる",
        "meaningEn": "Noon / Daytime",
        "meaningMy": "နေ့လယ်",
        "sentenceJa": "これは昼です。",
        "sentenceEn": "Example context featuring 昼 (Noon / Daytime)."
      },
      {
        "word": "昼休み",
        "reading": "ひるやすみ",
        "meaningEn": "Lunch break",
        "meaningMy": "နေ့လယ်စာစားချိန်",
        "sentenceJa": "りんごを三つとみかんを五つ買いました。",
        "sentenceEn": "Example context featuring 昼休み (Lunch break)."
      },
      {
        "word": "昼間",
        "reading": "ひるま",
        "meaningEn": "Daytime",
        "meaningMy": "နေ့ခင်းကြောင်တောင်",
        "sentenceJa": "N5の文法と漢字を全部復習しました。",
        "sentenceEn": "Example context featuring 昼間 (Daytime)."
      }
    ]
  },
  "晩": {
    "char": "晩",
    "level": "N3",
    "strokes": 12,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "免",
        "name": "まぬかれる",
        "meaningEn": "Excuse"
      },
      {
        "char": "𠂊",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "バン"
    ],
    "kunyomi": [],
    "meaningEn": "Nightfall, Night",
    "meaningMy": "ညနေ / ညအချိန်",
    "examples": [
      {
        "word": "晩",
        "reading": "ばん",
        "meaningEn": "Evening / Night",
        "meaningMy": "ညနေ / ည",
        "sentenceJa": "毎晩、八時から十一時まで日本語を勉強します。",
        "sentenceEn": "Example context featuring 晩 (Evening / Night)."
      },
      {
        "word": "毎晩",
        "reading": "まいばん",
        "meaningEn": "Every night",
        "meaningMy": "ညတိုင်း",
        "sentenceJa": "りんごを三つとみかんを五つ買いました。",
        "sentenceEn": "Example context featuring 毎晩 (Every night)."
      },
      {
        "word": "今晩",
        "reading": "こんばん",
        "meaningEn": "Tonight",
        "meaningMy": "ဒီည",
        "sentenceJa": "りんごを三つとみかんを五つ買いました。",
        "sentenceEn": "Example context featuring 今晩 (Tonight)."
      }
    ]
  },
  "箸": {
    "char": "箸",
    "level": "N5",
    "strokes": 15,
    "radical": "竹",
    "radicalName": "たけ",
    "radicalMeaning": "Bamboo",
    "components": [
      {
        "char": "竹",
        "name": "たけ",
        "meaningEn": "Bamboo"
      },
      {
        "char": "者",
        "name": "もの",
        "meaningEn": "Someone"
      },
      {
        "char": "耂",
        "name": "おいかんむり",
        "meaningEn": "Old top"
      }
    ],
    "onyomi": [
      "チョ",
      "チャク"
    ],
    "kunyomi": [
      "はし"
    ],
    "meaningEn": "Chopsticks",
    "meaningMy": "တူ",
    "examples": [
      {
        "word": "箸",
        "reading": "はし",
        "meaningEn": "Chopsticks",
        "meaningMy": "တူ (ထမင်းစားတူ)",
        "sentenceJa": "箸でご飯を食べます。",
        "sentenceEn": "Example context featuring 箸 (Chopsticks)."
      },
      {
        "word": "箸置き",
        "reading": "はしおき",
        "meaningEn": "Chopstick rest",
        "meaningMy": "တူတင်ခုံ",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 箸置き (Chopstick rest)."
      }
    ]
  },
  "映": {
    "char": "映",
    "level": "N4",
    "strokes": 9,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "央",
        "name": "おう",
        "meaningEn": "Center"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "エイ"
    ],
    "kunyomi": [
      "うつ・る",
      "うつ・す",
      "は・える",
      "ば・え"
    ],
    "meaningEn": "Reflect, Reflection, Projection",
    "meaningMy": "ရောင်ပြန်ဟပ်ခြင်း / ရုပ်ရှင်ပြခြင်း",
    "examples": [
      {
        "word": "映画",
        "reading": "えいが",
        "meaningEn": "Movie / Film",
        "meaningMy": "ရုပ်ရှင်",
        "sentenceJa": "どうして昨日学校を休みましたか。熱がありましたから。",
        "sentenceEn": "Example context featuring 映画 (Movie / Film)."
      },
      {
        "word": "映画館",
        "reading": "えいがかん",
        "meaningEn": "Movie theater",
        "meaningMy": "ရုပ်ရှင်ရုံ",
        "sentenceJa": "日本で富士山に登ったことがあります。",
        "sentenceEn": "Example context featuring 映画館 (Movie theater)."
      },
      {
        "word": "反映",
        "reading": "はんえい",
        "meaningEn": "Reflection / Influence",
        "meaningMy": "ထင်ဟပ်စေခြင်း / သက်ရောက်မှုရှိခြင်း",
        "sentenceJa": "世論の厳しい批判に反して、政府はその法案の審議を強引に進めた。",
        "sentenceEn": "Example context featuring 反映 (Reflection / Influence)."
      }
    ]
  },
  "去": {
    "char": "去",
    "level": "N4",
    "strokes": 5,
    "radical": "厶",
    "radicalName": "む",
    "radicalMeaning": "Private",
    "components": [
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "厶",
        "name": "む",
        "meaningEn": "Private"
      }
    ],
    "onyomi": [
      "キョ",
      "コ"
    ],
    "kunyomi": [
      "さ・る"
    ],
    "meaningEn": "Gone, Past, Quit",
    "meaningMy": "ကုန်လွန်ခြင်း / ထွက်ခွာခြင်း",
    "examples": [
      {
        "word": "去年",
        "reading": "きょねん",
        "meaningEn": "Last year",
        "meaningMy": "မနှစ်က",
        "sentenceJa": "りんごを三つとみかんを五つ買いました。",
        "sentenceEn": "Example context featuring 去年 (Last year)."
      },
      {
        "word": "立ち去る",
        "reading": "たちさる",
        "meaningEn": "To leave / depart",
        "meaningMy": "ထွက်ခွာသွားသည်",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 立ち去る (To leave / depart)."
      },
      {
        "word": "撤去",
        "reading": "てっきょ",
        "meaningEn": "Removal / dismantling",
        "meaningMy": "ဖယ်ရှားဖျက်သိမ်းခြင်း",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 撤去 (Removal / dismantling)."
      }
    ]
  },
  "暑": {
    "char": "暑",
    "level": "N2",
    "strokes": 12,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "者",
        "name": "もの",
        "meaningEn": "Someone"
      },
      {
        "char": "耂",
        "name": "おいかんむり",
        "meaningEn": "Old top"
      }
    ],
    "onyomi": [
      "ショ"
    ],
    "kunyomi": [
      "あつ・い"
    ],
    "meaningEn": "Sultry, Hot, Summer Heat",
    "meaningMy": "ပူအိုက်သော (ရာသီဥတု)",
    "examples": [
      {
        "word": "暑い",
        "reading": "あつい",
        "meaningEn": "Hot (weather)",
        "meaningMy": "ပူသော",
        "sentenceJa": "昨日の午後は雨でした。暇ではありませんでした。",
        "sentenceEn": "Example context featuring 暑い (Hot (weather))."
      },
      {
        "word": "猛暑",
        "reading": "もうしょ",
        "meaningEn": "Heat wave / intense heat",
        "meaningMy": "အပူလှိုင်းပြင်းထန်မှု",
        "sentenceJa": "部屋の明かりが消えていて静かなので、家族はみんな出かけたようです。",
        "sentenceEn": "Example context featuring 猛暑 (Heat wave / intense heat)."
      },
      {
        "word": "暑中見舞い",
        "reading": "しょちゅうみまい",
        "meaningEn": "Summer greeting inquiry",
        "meaningMy": "နွေရာသီမေးမြန်းနှုတ်ဆက်စာ",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring 暑中見舞い (Summer greeting inquiry)."
      }
    ]
  },
  "渇": {
    "char": "渇",
    "level": "N2",
    "strokes": 11,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "曷",
        "name": "なんぞ",
        "meaningEn": "Why"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "カツ"
    ],
    "kunyomi": [
      "かわ・く"
    ],
    "meaningEn": "Thirst, Dry Up, Parch",
    "meaningMy": "ရေငတ်ခြင်း / တောင့်တခြင်း",
    "examples": [
      {
        "word": "のどが渇きました",
        "reading": "のどがかわきました",
        "meaningEn": "I am thirsty",
        "meaningMy": "ရေဆာသည်",
        "sentenceJa": "のどが渇きましたから、冷たいジュースを飲みたいです。",
        "sentenceEn": "Example context featuring のどが渇きました (I am thirsty)."
      },
      {
        "word": "渇望",
        "reading": "かつぼう",
        "meaningEn": "Craving / Longing / Yearning",
        "meaningMy": "အလွန်ဆာလောင်တောင့်တခြင်း",
        "sentenceJa": "砂漠で猛烈な暑さに晒され、冷たい水が飲みたくてたまらなかった。",
        "sentenceEn": "Example context featuring 渇望 (Craving / Longing / Yearning)."
      },
      {
        "word": "渇望する",
        "reading": "かつぼうする",
        "meaningEn": "To thirst earnestly for freedom",
        "meaningMy": "လွတ်လပ်မှုကိုအလွန်ဆာလောင်တောင့်တသည်",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 渇望する (To thirst earnestly for freedom)."
      }
    ]
  },
  "喉": {
    "char": "喉",
    "level": "N5",
    "strokes": 12,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "侯",
        "name": "こう",
        "meaningEn": "Marquis"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      }
    ],
    "onyomi": [
      "コウ"
    ],
    "kunyomi": [
      "のど"
    ],
    "meaningEn": "Throat, Voice",
    "meaningMy": "လည်ချောင်း / အသံ",
    "examples": [
      {
        "word": "喉",
        "reading": "のど",
        "meaningEn": "Throat",
        "meaningMy": "လည်ချောင်း",
        "sentenceJa": "私は新しいパソコンがほしいです。",
        "sentenceEn": "Example context featuring 喉 (Throat)."
      },
      {
        "word": "耳鼻咽喉科",
        "reading": "じびいんこうか",
        "meaningEn": "ENT Ear Nose Throat clinic",
        "meaningMy": "နားနှာခေါင်းလည်ချောင်းဆေးခန်း",
        "sentenceJa": "最近の若い世代の会話では、多くの略語や言葉の省略が話題になっています。",
        "sentenceEn": "Example context featuring 耳鼻咽喉科 (ENT Ear Nose Throat clinic)."
      }
    ]
  },
  "爪": {
    "char": "爪",
    "level": "N5",
    "strokes": 4,
    "radical": "爪",
    "radicalName": "つめ",
    "radicalMeaning": "Claw",
    "components": [
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ソウ"
    ],
    "kunyomi": [
      "つめ",
      "つま"
    ],
    "meaningEn": "Claw, Nail, Talon",
    "meaningMy": "လက်သည်း / ခြေသည်း",
    "examples": [
      {
        "word": "爪",
        "reading": "つめ",
        "meaningEn": "Nail",
        "meaningMy": "လက်သည်း",
        "sentenceJa": "すみませんが、ちょっと手伝ってください。",
        "sentenceEn": "Example context featuring 爪 (Nail)."
      },
      {
        "word": "爪楊枝",
        "reading": "つまようじ",
        "meaningEn": "Toothpick",
        "meaningMy": "သွားကြားထိုးတံ",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 爪楊枝 (Toothpick)."
      }
    ]
  },
  "緑": {
    "char": "緑",
    "level": "N2",
    "strokes": 14,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "彔",
        "name": "きざむ",
        "meaningEn": "To Carve Wood"
      },
      {
        "char": "⺕",
        "name": "いと",
        "meaningEn": "Thread"
      }
    ],
    "onyomi": [
      "リョク",
      "ロク"
    ],
    "kunyomi": [
      "みどり"
    ],
    "meaningEn": "Green",
    "meaningMy": "အစိမ်းရောင်",
    "examples": [
      {
        "word": "緑",
        "reading": "みどり",
        "meaningEn": "Green color",
        "meaningMy": "အစိမ်းရောင်",
        "sentenceJa": "この資料を見てもいいですか。ええ、どうぞ。",
        "sentenceEn": "Example context featuring 緑 (Green color)."
      },
      {
        "word": "新緑",
        "reading": "しんりょく",
        "meaningEn": "Fresh green leaves",
        "meaningMy": "နွေဦးသစ်ရွက်နုများ",
        "sentenceJa": "部屋の明かりが消えていて静かなので、家族はみんな出かけたようです。",
        "sentenceEn": "Example context featuring 新緑 (Fresh green leaves)."
      },
      {
        "word": "常緑樹",
        "reading": "じょうりょくじゅ",
        "meaningEn": "Evergreen tree",
        "meaningMy": "အမြဲစိမ်းပင်",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 常緑樹 (Evergreen tree)."
      }
    ]
  },
  "紫": {
    "char": "紫",
    "level": "N2",
    "strokes": 12,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "此",
        "name": "これ",
        "meaningEn": "This"
      },
      {
        "char": "止",
        "name": "とめる",
        "meaningEn": "Stop"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      }
    ],
    "onyomi": [
      "シ"
    ],
    "kunyomi": [
      "むらさき"
    ],
    "meaningEn": "Purple, Violet",
    "meaningMy": "ခရမ်းရောင်",
    "examples": [
      {
        "word": "紫",
        "reading": "むらさき",
        "meaningEn": "Purple color",
        "meaningMy": "ခရမ်းရောင်",
        "sentenceJa": "この資料を見てもいいですか。ええ、どうぞ。",
        "sentenceEn": "Example context featuring 紫 (Purple color)."
      },
      {
        "word": "紫外線",
        "reading": "しがいせん",
        "meaningEn": "Ultraviolet UV rays",
        "meaningMy": "ခရမ်းလွန်ရောင်ခြည်",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring 紫外線 (Ultraviolet UV rays)."
      }
    ]
  },
  "浴": {
    "char": "浴",
    "level": "N2",
    "strokes": 10,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "谷",
        "name": "たに",
        "meaningEn": "Valley"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "ヨク"
    ],
    "kunyomi": [
      "あ・びる",
      "あ・びせる"
    ],
    "meaningEn": "Bathe, Be Favored With, Bask In",
    "meaningMy": "ရေချိုးခြင်း / ခံစားခြင်း",
    "examples": [
      {
        "word": "浴びます",
        "reading": "あびます",
        "meaningEn": "To take (a shower)",
        "meaningMy": "ရေချိုးသည် (ရှာဝါ)",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 浴びます (To take (a shower))."
      },
      {
        "word": "浴びる",
        "reading": "あびる",
        "meaningEn": "To shower / bathe",
        "meaningMy": "ရေချိုးသည်",
        "sentenceJa": "明日もし曇りで雨が降ったら、山登りに行きません。",
        "sentenceEn": "Example context featuring 浴びる (To shower / bathe)."
      },
      {
        "word": "浴衣",
        "reading": "ゆかた",
        "meaningEn": "Light cotton summer kimono",
        "meaningMy": "နွေရာသီဝတ်ရုံ",
        "sentenceJa": "体力の限界を感じたときは、無理をせずに休息を取るほかない。",
        "sentenceEn": "Example context featuring 浴衣 (Light cotton summer kimono)."
      }
    ]
  },
  "乳": {
    "char": "乳",
    "level": "N2",
    "strokes": 8,
    "radical": "乙",
    "radicalName": "おつ",
    "radicalMeaning": "Second / Hook",
    "components": [
      {
        "char": "孚",
        "name": "たまご",
        "meaningEn": "Sincere"
      },
      {
        "char": "⺤",
        "name": "おつ",
        "meaningEn": "Second / Hook"
      },
      {
        "char": "子",
        "name": "こ",
        "meaningEn": "Child"
      }
    ],
    "onyomi": [
      "ニュウ"
    ],
    "kunyomi": [
      "ちち",
      "ち"
    ],
    "meaningEn": "Milk, Breasts",
    "meaningMy": "နို့ရည် / နို့တိုက်သတ္တဝါ",
    "examples": [
      {
        "word": "牛乳",
        "reading": "ぎゅうにゅう",
        "meaningEn": "Milk",
        "meaningMy": "နွားနို့",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 牛乳 (Milk)."
      },
      {
        "word": "哺乳類",
        "reading": "ほにゅうるい",
        "meaningEn": "Mammals",
        "meaningMy": "နို့တိုက်သတ္တဝါများ",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 哺乳類 (Mammals)."
      },
      {
        "word": "乳幼児",
        "reading": "にゅうようじ",
        "meaningEn": "Infants and toddlers",
        "meaningMy": "နို့စို့အရွယ်နှင့်ကလေးငယ်များ",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 乳幼児 (Infants and toddlers)."
      }
    ]
  },
  "酒": {
    "char": "酒",
    "level": "N3",
    "strokes": 10,
    "radical": "酉",
    "radicalName": "とり",
    "radicalMeaning": "Wine / Alcohol",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "酉",
        "name": "とり",
        "meaningEn": "Wine / Alcohol"
      },
      {
        "char": "西",
        "name": "にし",
        "meaningEn": "West"
      }
    ],
    "onyomi": [
      "シュ"
    ],
    "kunyomi": [
      "さけ",
      "さか"
    ],
    "meaningEn": "Sake, Alcohol",
    "meaningMy": "အရက် / ဂျပန်ဆာကေး",
    "examples": [
      {
        "word": "お酒",
        "reading": "おさけ",
        "meaningEn": "Sake / alcohol",
        "meaningMy": "အရက်",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring お酒 (Sake / alcohol)."
      },
      {
        "word": "居酒屋",
        "reading": "いざかや",
        "meaningEn": "Japanese pub",
        "meaningMy": "ဂျပန်အရက်ဆိုင်",
        "sentenceJa": "電源が入らないので、このパソコンは故障しているのかもしれません。",
        "sentenceEn": "Example context featuring 居酒屋 (Japanese pub)."
      }
    ]
  },
  "呂": {
    "char": "呂",
    "level": "N2",
    "strokes": 7,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ロ",
      "リョ"
    ],
    "kunyomi": [
      "せぼね"
    ],
    "meaningEn": "Spine, Backbone",
    "meaningMy": "ရေချိုးကန် / ကျောရိုး",
    "examples": [
      {
        "word": "お風呂",
        "reading": "おふろ",
        "meaningEn": "Bath / bath tub",
        "meaningMy": "ရေချိုးကန်",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring お風呂 (Bath / bath tub)."
      },
      {
        "word": "風呂場",
        "reading": "ふろば",
        "meaningEn": "Bathroom bathing area",
        "meaningMy": "ရေချိုးခန်း",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 風呂場 (Bathroom bathing area)."
      }
    ]
  },
  "玄": {
    "char": "玄",
    "level": "N2",
    "strokes": 5,
    "radical": "玄",
    "radicalName": "げん",
    "radicalMeaning": "Profound / Dark",
    "components": [
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "幺",
        "name": "ちいさい",
        "meaningEn": "Short Thread Radical (no. 52)"
      }
    ],
    "onyomi": [
      "ゲン"
    ],
    "kunyomi": [
      "くろ",
      "くろ・い"
    ],
    "meaningEn": "Mysterious, Occultness, Black",
    "meaningMy": "ဝင်ပေါက် / နက်နဲဆန်းကြယ်မှု",
    "examples": [
      {
        "word": "玄関",
        "reading": "げんかん",
        "meaningEn": "Entrance hall",
        "meaningMy": "အိမ်အဝင်ဝ",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring 玄関 (Entrance hall)."
      },
      {
        "word": "幽玄",
        "reading": "ゆうげん",
        "meaningEn": "Subtle grace and profound mystery",
        "meaningMy": "နက်နဲဆန်းကြယ်သောအလှရသ",
        "sentenceJa": "電車の延着があったものだから、弁解の余地なく遅刻してしまった。",
        "sentenceEn": "Example context featuring 幽玄 (Subtle grace and profound mystery)."
      }
    ]
  },
  "庭": {
    "char": "庭",
    "level": "N3",
    "strokes": 10,
    "radical": "广",
    "radicalName": "まだれ",
    "radicalMeaning": "Dotted cliff",
    "components": [
      {
        "char": "广",
        "name": "まだれ",
        "meaningEn": "Dotted cliff"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      },
      {
        "char": "廷",
        "name": "てい",
        "meaningEn": "Courts"
      }
    ],
    "onyomi": [
      "テイ"
    ],
    "kunyomi": [
      "にわ"
    ],
    "meaningEn": "Courtyard, Garden, Yard",
    "meaningMy": "ဥယျာဉ်ခြံဝင်း / မိသားစု",
    "examples": [
      {
        "word": "庭",
        "reading": "にわ",
        "meaningEn": "Garden / yard",
        "meaningMy": "ခြံဝင်း",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring 庭 (Garden / yard)."
      },
      {
        "word": "家庭訪問",
        "reading": "かていほうもん",
        "meaningEn": "Home visit by teacher",
        "meaningMy": "ဆရာကအိမ်သို့လာရောက်တွေ့ဆုံခြင်း",
        "sentenceJa": "N4の文法と漢字を総合的に復習して、確かな基礎力を身につけました。",
        "sentenceEn": "Example context featuring 家庭訪問 (Home visit by teacher)."
      }
    ]
  },
  "郵": {
    "char": "郵",
    "level": "N2",
    "strokes": 11,
    "radical": "⻏",
    "radicalName": "おおざと",
    "radicalMeaning": "Village right",
    "components": [
      {
        "char": "垂",
        "name": "たれる",
        "meaningEn": "Droop"
      },
      {
        "char": "千",
        "name": "ち",
        "meaningEn": "Thousand"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ユウ"
    ],
    "kunyomi": [],
    "meaningEn": "Mail, Stagecoach Stop",
    "meaningMy": "စာတိုက် / စာပို့ခြင်း",
    "examples": [
      {
        "word": "郵便局",
        "reading": "ゆうびんきょく",
        "meaningEn": "Post office",
        "meaningMy": "စာတိုက်",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring 郵便局 (Post office)."
      },
      {
        "word": "郵便ポスト",
        "reading": "ゆうびんポスト",
        "meaningEn": "Postal letterbox",
        "meaningMy": "စာတိုက်သေတ္တာ",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 郵便ポスト (Postal letterbox)."
      }
    ]
  },
  "署": {
    "char": "署",
    "level": "N2",
    "strokes": 13,
    "radical": "罒",
    "radicalName": "あみがしら",
    "radicalMeaning": "Net",
    "components": [
      {
        "char": "罒",
        "name": "あみがしら",
        "meaningEn": "Net"
      },
      {
        "char": "者",
        "name": "もの",
        "meaningEn": "Someone"
      },
      {
        "char": "耂",
        "name": "おいかんむり",
        "meaningEn": "Old top"
      }
    ],
    "onyomi": [
      "ショ"
    ],
    "kunyomi": [],
    "meaningEn": "Signature, Govt Office, Police Station",
    "meaningMy": "ရဲစခန်း / လက်မှတ်ရေးထိုးခြင်း",
    "examples": [
      {
        "word": "警察署",
        "reading": "けいさつしょ",
        "meaningEn": "Police station",
        "meaningMy": "ရဲစခန်း",
        "sentenceJa": "スミスさんはピアノを弾くことができます。",
        "sentenceEn": "Example context featuring 警察署 (Police station)."
      },
      {
        "word": "消防署",
        "reading": "しょうぼうしょ",
        "meaningEn": "Fire station",
        "meaningMy": "မီးသတ်စခန်း",
        "sentenceJa": "約束の時間に友達が遅れてきて、寒い駅前で一時間も待たされました。",
        "sentenceEn": "Example context featuring 消防署 (Fire station)."
      }
    ]
  },
  "喫": {
    "char": "喫",
    "level": "N2",
    "strokes": 12,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "契",
        "name": "ちぎる",
        "meaningEn": "Pledge"
      },
      {
        "char": "龶",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "キツ"
    ],
    "kunyomi": [
      "の・む"
    ],
    "meaningEn": "Consume, Eat, Drink",
    "meaningMy": "သောက်သုံးခြင်း / စားသုံးခြင်း",
    "examples": [
      {
        "word": "喫茶店",
        "reading": "きっさてん",
        "meaningEn": "Coffee shop",
        "meaningMy": "ကော်ဖီဆိုင်",
        "sentenceJa": "日本で富士山に登ったことがあります。",
        "sentenceEn": "Example context featuring 喫茶店 (Coffee shop)."
      },
      {
        "word": "喫煙所",
        "reading": "きつえんじょ",
        "meaningEn": "Designated smoking area place",
        "meaningMy": "ဆေးလိပ်သောက်ရာနေရာ",
        "sentenceJa": "N3の全課を総合的に復習することで、確固たる基礎力が完成します。",
        "sentenceEn": "Example context featuring 喫煙所 (Designated smoking area place)."
      },
      {
        "word": "喫緊の課題",
        "reading": "きっきんのかだい",
        "meaningEn": "Urgent pressing issue priority",
        "meaningMy": "ချက်ချင်းဖြေရှင်းရမည့်အရေးပေါ်ပြဿနာ",
        "sentenceJa": "いくら景気が回復基調にあるとはいえ、中小企業の経営環境は依然として厳しい。",
        "sentenceEn": "Example context featuring 喫緊の課題 (Urgent pressing issue priority)."
      }
    ]
  },
  "美": {
    "char": "美",
    "level": "N3",
    "strokes": 9,
    "radical": "⺷",
    "radicalName": "ひつじ",
    "radicalMeaning": "Sheep",
    "components": [
      {
        "char": "⺷",
        "name": "ひつじ",
        "meaningEn": "Sheep"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "ビ",
      "ミ"
    ],
    "kunyomi": [
      "うつく・しい"
    ],
    "meaningEn": "Beauty, Beautiful",
    "meaningMy": "လှပတင့်တယ်သော / အရသာကောင်းသော",
    "examples": [
      {
        "word": "美術館",
        "reading": "びじゅつかん",
        "meaningEn": "Art museum",
        "meaningMy": "အနုပညာပြတိုက်",
        "sentenceJa": "日本で富士山に登ったことがあります。",
        "sentenceEn": "Example context featuring 美術館 (Art museum)."
      },
      {
        "word": "美味しい",
        "reading": "おいしい",
        "meaningEn": "Delicious",
        "meaningMy": "အရသာရှိသော",
        "sentenceJa": "明日もし曇りで雨が降ったら、山登りに行きません。",
        "sentenceEn": "Example context featuring 美味しい (Delicious)."
      }
    ]
  },
  "博": {
    "char": "博",
    "level": "N2",
    "strokes": 12,
    "radical": "十",
    "radicalName": "じゅう",
    "radicalMeaning": "Ten",
    "components": [
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "尃",
        "name": "しく",
        "meaningEn": "To State To"
      },
      {
        "char": "甫",
        "name": "はじめて",
        "meaningEn": "For The First Time"
      }
    ],
    "onyomi": [
      "ハク",
      "バク"
    ],
    "kunyomi": [],
    "meaningEn": "Dr., Command, Esteem",
    "meaningMy": "ကျယ်ပြန့်သော / ပါရဂူဘွဲ့",
    "examples": [
      {
        "word": "博物館",
        "reading": "はくぶつかん",
        "meaningEn": "Museum",
        "meaningMy": "ပြတိုက်",
        "sentenceJa": "日本で富士山に登ったことがあります。",
        "sentenceEn": "Example context featuring 博物館 (Museum)."
      },
      {
        "word": "博士号",
        "reading": "はかせごう",
        "meaningEn": "Doctoral degree / PhD",
        "meaningMy": "ပါရဂူဘွဲ့",
        "sentenceJa": "これほど明確な証拠がある以上、会社側の判断を受け入れざるを得ない。",
        "sentenceEn": "Example context featuring 博士号 (Doctoral degree / PhD)."
      }
    ]
  },
  "広": {
    "char": "広",
    "level": "N4",
    "strokes": 5,
    "radical": "广",
    "radicalName": "まだれ",
    "radicalMeaning": "Dotted cliff",
    "components": [
      {
        "char": "广",
        "name": "まだれ",
        "meaningEn": "Dotted cliff"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      },
      {
        "char": "厶",
        "name": "む",
        "meaningEn": "Private"
      }
    ],
    "onyomi": [
      "コウ"
    ],
    "kunyomi": [
      "ひろ・い",
      "ひろ・まる",
      "ひろ・める",
      "ひろ・がる",
      "ひろ・げる"
    ],
    "meaningEn": "Wide, Broad, Spacious",
    "meaningMy": "ကျယ်ဝန်းသော / ကျယ်ပြန့်သော",
    "examples": [
      {
        "word": "広い",
        "reading": "ひろい",
        "meaningEn": "Spacious / Wide",
        "meaningMy": "ကျယ်ဝန်းသော",
        "sentenceJa": "広い部屋のほうが、狭い部屋より住みやすいと思う。",
        "sentenceEn": "Example context featuring 広い (Spacious / Wide)."
      },
      {
        "word": "広告",
        "reading": "こうこく",
        "meaningEn": "Advertisement / commercial",
        "meaningMy": "ကြော်ငြာ",
        "sentenceJa": "現地に到着し次第、すぐに担当者へ電話でご報告いたします。",
        "sentenceEn": "Example context featuring 広告 (Advertisement / commercial)."
      },
      {
        "word": "広報",
        "reading": "こうほう",
        "meaningEn": "Public relations / PR",
        "meaningMy": "ပြန်ကြားရေးဌာန",
        "sentenceJa": "現地に到着し次第、すぐに担当者へ電話でご報告いたします。",
        "sentenceEn": "Example context featuring 広報 (Public relations / PR)."
      }
    ]
  },
  "筒": {
    "char": "筒",
    "level": "N2",
    "strokes": 12,
    "radical": "竹",
    "radicalName": "たけ",
    "radicalMeaning": "Bamboo",
    "components": [
      {
        "char": "竹",
        "name": "たけ",
        "meaningEn": "Bamboo"
      },
      {
        "char": "同",
        "name": "おなじ",
        "meaningEn": "Same"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      }
    ],
    "onyomi": [
      "トウ"
    ],
    "kunyomi": [
      "つつ"
    ],
    "meaningEn": "Cylinder, Pipe, Tube",
    "meaningMy": "ပြွန်ချောင်း / စာအိတ်ရှည်",
    "examples": [
      {
        "word": "封筒",
        "reading": "ふうとう",
        "meaningEn": "Envelope",
        "meaningMy": "စာအိတ်",
        "sentenceJa": "日本語はとても面白い言語だと思う。",
        "sentenceEn": "Example context featuring 封筒 (Envelope)."
      },
      {
        "word": "水筒",
        "reading": "すいとう",
        "meaningEn": "Water bottle / canteen flask",
        "meaningMy": "ရေဗူး",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 水筒 (Water bottle / canteen flask)."
      }
    ]
  },
  "輪": {
    "char": "輪",
    "level": "N2",
    "strokes": 15,
    "radical": "車",
    "radicalName": "くるま",
    "radicalMeaning": "Vehicle",
    "components": [
      {
        "char": "車",
        "name": "くるま",
        "meaningEn": "Vehicle"
      },
      {
        "char": "侖",
        "name": "おもう",
        "meaningEn": "Think"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "リン"
    ],
    "kunyomi": [
      "わ"
    ],
    "meaningEn": "Wheel, Ring, Circle",
    "meaningMy": "ဘီး / လက်စွပ် / စက်ဝိုင်း",
    "examples": [
      {
        "word": "指輪",
        "reading": "ゆびわ",
        "meaningEn": "Ring jewelry",
        "meaningMy": "လက်စွပ်",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 指輪 (Ring jewelry)."
      },
      {
        "word": "輪ゴム",
        "reading": "わゴム",
        "meaningEn": "Rubber elastic band",
        "meaningMy": "သားရေကွင်း",
        "sentenceJa": "十分な事前準備を終えたあとで、本番のプレゼンテーションに臨んだ。",
        "sentenceEn": "Example context featuring 輪ゴム (Rubber elastic band)."
      }
    ]
  },
  "吸": {
    "char": "吸",
    "level": "N3",
    "strokes": 6,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "及",
        "name": "およぶ",
        "meaningEn": "Reach Out"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "キュウ"
    ],
    "kunyomi": [
      "す・う"
    ],
    "meaningEn": "Suck, Imbibe, Inhale",
    "meaningMy": "ရှူသွင်းခြင်း / စုပ်ယူခြင်း",
    "examples": [
      {
        "word": "吸う",
        "reading": "すう",
        "meaningEn": "To breathe / inhale",
        "meaningMy": "ရှူသည် / သောက်သည်",
        "sentenceJa": "駅を出てこの道をまっすぐ行くと、郵便局があります。",
        "sentenceEn": "Example context featuring 吸う (To breathe / inhale)."
      },
      {
        "word": "呼吸器",
        "reading": "こきゅうき",
        "meaningEn": "Respiratory organs",
        "meaningMy": "အသက်ရှူအင်္ဂါအဖွဲ့အစည်း",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 呼吸器 (Respiratory organs)."
      },
      {
        "word": "吸収合併",
        "reading": "きゅうしゅうがっぺい",
        "meaningEn": "Merger by absorption",
        "meaningMy": "ဝါးမျိုပေါင်းစည်းခြင်း",
        "sentenceJa": "いくら親しい友人であっても、会社の機密情報を漏らすわけにはいかない。",
        "sentenceEn": "Example context featuring 吸収合併 (Merger by absorption)."
      }
    ]
  },
  "低": {
    "char": "低",
    "level": "N2",
    "strokes": 7,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "氏",
        "name": "うじ",
        "meaningEn": "Clan"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "テイ"
    ],
    "kunyomi": [
      "ひく・い",
      "ひく・める",
      "ひく・まる"
    ],
    "meaningEn": "Lower, Short, Humble",
    "meaningMy": "နိမ့်ကျသော / အနည်းဆုံး",
    "examples": [
      {
        "word": "低い",
        "reading": "ひくい",
        "meaningEn": "Low / short",
        "meaningMy": "နိမ့်သော",
        "sentenceJa": "明日もし曇りで雨が降ったら、山登りに行きません。",
        "sentenceEn": "Example context featuring 低い (Low / short)."
      },
      {
        "word": "最低賃金",
        "reading": "さいていちんぎん",
        "meaningEn": "Statutory minimum wage",
        "meaningMy": "အနိမ့်ဆုံးလုပ်ခလစာ",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 最低賃金 (Statutory minimum wage)."
      },
      {
        "word": "景気低迷",
        "reading": "けいきていめい",
        "meaningEn": "Economic slump / stagnation",
        "meaningMy": "စီးပွားရေးကျဆင်းတုံ့ဆိုင်းမှု",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 景気低迷 (Economic slump / stagnation)."
      }
    ]
  },
  "邪": {
    "char": "邪",
    "level": "N2",
    "strokes": 8,
    "radical": "⻏",
    "radicalName": "おおざと",
    "radicalMeaning": "Village right",
    "components": [
      {
        "char": "牙",
        "name": "きば",
        "meaningEn": "Tusk"
      },
      {
        "char": "亅",
        "name": "かぎ",
        "meaningEn": "Feathered Stick"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ジャ"
    ],
    "kunyomi": [
      "よこし・ま"
    ],
    "meaningEn": "Wicked, Injustice, Wrong",
    "meaningMy": "အအေးမိခြင်း / မကောင်းဆိုးဝါး",
    "examples": [
      {
        "word": "風邪",
        "reading": "かぜ",
        "meaningEn": "Cold / Influenza",
        "meaningMy": "အအေးမိခြင်း / နှာစေးချောင်းဆိုး",
        "sentenceJa": "風邪の病気で熱が三十八度ありますから、病院へ行ったほうがいいです。",
        "sentenceEn": "Example context featuring 風邪 (Cold / Influenza)."
      },
      {
        "word": "風邪薬",
        "reading": "かぜぐすり",
        "meaningEn": "Cold medicine",
        "meaningMy": "အအေးမိနှာစေးပျောက်ဆေး",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 風邪薬 (Cold medicine)."
      }
    ]
  },
  "細": {
    "char": "細",
    "level": "N2",
    "strokes": 11,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "田",
        "name": "た",
        "meaningEn": "Rice field"
      }
    ],
    "onyomi": [
      "サイ"
    ],
    "kunyomi": [
      "ほそ・い",
      "ほそ・る",
      "こま・か",
      "こま・かい"
    ],
    "meaningEn": "Dainty, Get Thin, Taper",
    "meaningMy": "သေးသွယ်သော / အသေးစိတ်",
    "examples": [
      {
        "word": "細い",
        "reading": "ほそい",
        "meaningEn": "Thin / slender",
        "meaningMy": "သွယ်လျသော",
        "sentenceJa": "午後は市役所へ行く用事があります。",
        "sentenceEn": "Example context featuring 細い (Thin / slender)."
      },
      {
        "word": "給与明細",
        "reading": "きゅうよめいさい",
        "meaningEn": "Payslip wage breakdown",
        "meaningMy": "လစာဖြတ်ပိုင်းရှင်းတမ်း",
        "sentenceJa": "子供たちに夢や希望を与えるような素晴らしい本を贈りたい。",
        "sentenceEn": "Example context featuring 給与明細 (Payslip wage breakdown)."
      },
      {
        "word": "微細化",
        "reading": "びさいか",
        "meaningEn": "Miniaturization process",
        "meaningMy": "အလွန်သေးငယ်အောင်ပြုလုပ်ခြင်း",
        "sentenceJa": "公の場では個人的な感情を抑え、冷静に議論を進めることが求められる。",
        "sentenceEn": "Example context featuring 微細化 (Miniaturization process)."
      }
    ]
  },
  "夕": {
    "char": "夕",
    "level": "N4",
    "strokes": 3,
    "radical": "夕",
    "radicalName": "ゆう",
    "radicalMeaning": "Evening",
    "components": [
      {
        "char": "夕",
        "name": "ゆう",
        "meaningEn": "Evening"
      }
    ],
    "onyomi": [
      "セキ"
    ],
    "kunyomi": [
      "ゆう"
    ],
    "meaningEn": "Evening",
    "meaningMy": "ညနေခင်း / နေဝင်ချိန်",
    "examples": [
      {
        "word": "夕方",
        "reading": "ゆうがた",
        "meaningEn": "Evening twilight",
        "meaningMy": "ညနေစောင်း",
        "sentenceJa": "N5の文法と漢字を全部復習しました。",
        "sentenceEn": "Example context featuring 夕方 (Evening twilight)."
      },
      {
        "word": "夕立",
        "reading": "ゆうだち",
        "meaningEn": "Sudden evening rain shower",
        "meaningMy": "ညနေခင်းမိုးရွာသွန်းမှု",
        "sentenceJa": "部屋の明かりが消えていて静かなので、家族はみんな出かけたようです。",
        "sentenceEn": "Example context featuring 夕立 (Sudden evening rain shower)."
      },
      {
        "word": "夕暮れ",
        "reading": "ゆうぐれ",
        "meaningEn": "Dusk / twilight",
        "meaningMy": "ဆည်းဆာရီတရော",
        "sentenceJa": "憧れの選手に直接サインをもらえて、本当に夢みたいです！",
        "sentenceEn": "Example context featuring 夕暮れ (Dusk / twilight)."
      }
    ]
  },
  "沸": {
    "char": "沸",
    "level": "N2",
    "strokes": 8,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "弗",
        "name": "どる",
        "meaningEn": "Dollar"
      },
      {
        "char": "弓",
        "name": "ゆみ",
        "meaningEn": "Bow"
      }
    ],
    "onyomi": [
      "フツ"
    ],
    "kunyomi": [
      "わ・く",
      "わ・かす"
    ],
    "meaningEn": "Seethe, Boil, Ferment",
    "meaningMy": "ဆူပွက်ခြင်း / ရေနွေးတည်ခြင်း",
    "examples": [
      {
        "word": "沸かす",
        "reading": "わかす",
        "meaningEn": "To boil water (transitive)",
        "meaningMy": "ရေနွေးဆူစေသည်",
        "sentenceJa": "適切な道具があれば、自分で自転車を直すことができます。",
        "sentenceEn": "Example context featuring 沸かす (To boil water (transitive))."
      },
      {
        "word": "沸く",
        "reading": "わく",
        "meaningEn": "To boil (intransitive)",
        "meaningMy": "ရေဆူသည်",
        "sentenceJa": "適切な道具があれば、自分で自転車を直すことができます。",
        "sentenceEn": "Example context featuring 沸く (To boil (intransitive))."
      },
      {
        "word": "沸騰",
        "reading": "ふっとう",
        "meaningEn": "Boiling / effervescence",
        "meaningMy": "ဆူပွက်ခြင်း",
        "sentenceJa": "このスマートフォンの画面は丈夫で、落としても壊れにくいです。",
        "sentenceEn": "Example context featuring 沸騰 (Boiling / effervescence)."
      }
    ]
  },
  "片": {
    "char": "片",
    "level": "N2",
    "strokes": 4,
    "radical": "片",
    "radicalName": "かた",
    "radicalMeaning": "Slice / Half",
    "components": [
      {
        "char": "片",
        "name": "かた",
        "meaningEn": "Slice / Half"
      }
    ],
    "onyomi": [
      "ヘン"
    ],
    "kunyomi": [
      "かた"
    ],
    "meaningEn": "One-sided, Leaf, Sheet",
    "meaningMy": "တစ်ဖက်တည်း / အပိုင်းအစ",
    "examples": [
      {
        "word": "片づける",
        "reading": "かたづける",
        "meaningEn": "to tidy up; to put in order",
        "meaningMy": "သိမ်းဆည်းသပ်ရပ်အောင်လုပ်သည်",
        "sentenceJa": "散らかっていた本や書類は、本棚にきちんと片づけてあります。",
        "sentenceEn": "Example context featuring 片づける (to tidy up; to put in order)."
      },
      {
        "word": "片道",
        "reading": "かたみち",
        "meaningEn": "One-way trip",
        "meaningMy": "တစ်ကြောင်းသွား",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 片道 (One-way trip)."
      },
      {
        "word": "片付ける",
        "reading": "かたづける",
        "meaningEn": "to tidy up; to clean up",
        "meaningMy": "သိမ်းဆည်းသန့်ရှင်းသည်",
        "sentenceJa": "母親は遊び終わった子供に散らかったおもちゃを片付けさせました。",
        "sentenceEn": "Example context featuring 片付ける (to tidy up; to clean up)."
      }
    ]
  },
  "伺": {
    "char": "伺",
    "level": "N2",
    "strokes": 7,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "司",
        "name": "つかさどる",
        "meaningEn": "Director"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "シ"
    ],
    "kunyomi": [
      "うかが・う"
    ],
    "meaningEn": "Pay Respects, Visit, Ask",
    "meaningMy": "မေးမြန်းလျှောက်ထားခြင်း (နှိမ့်ချ)",
    "examples": [
      {
        "word": "伺う",
        "reading": "うかがう",
        "meaningEn": "To visit / ask (humble)",
        "meaningMy": "လာရောက်မေးမြန်းပါသည် (နှိမ့်ချစကား)",
        "sentenceJa": "オフィスの掲示板に、今月の避難訓練の案内が貼ってあります。",
        "sentenceEn": "Example context featuring 伺う (To visit / ask (humble))."
      },
      {
        "word": "旗色を伺う",
        "reading": "はたいろうかがう",
        "meaningEn": "To watch which way wind blows",
        "meaningMy": "မည်သူနိုင်မည်ကိုစောင့်ကြည့်အကဲခတ်သည်",
        "sentenceJa": "全５９課にわたる知識の蓄積は、総合的な日本語力の向上にほかならない。",
        "sentenceEn": "Example context featuring 旗色を伺う (To watch which way wind blows)."
      }
    ]
  },
  "箋": {
    "char": "箋",
    "level": "N4",
    "strokes": 14,
    "radical": "竹",
    "radicalName": "たけ",
    "radicalMeaning": "Bamboo",
    "components": [
      {
        "char": "竹",
        "name": "たけ",
        "meaningEn": "Bamboo"
      },
      {
        "char": "戔",
        "name": "せん",
        "meaningEn": "Damage"
      },
      {
        "char": "戈",
        "name": "ほこ",
        "meaningEn": "Halberd"
      }
    ],
    "onyomi": [
      "セン"
    ],
    "kunyomi": [
      "ふだ"
    ],
    "meaningEn": "Paper, Label, Letter",
    "meaningMy": "ဆေးညွှန်းစာ / စာရေးစက္ကူ",
    "examples": [
      {
        "word": "処方箋",
        "reading": "しょほうせん",
        "meaningEn": "Prescription",
        "meaningMy": "ဆေးညွှန်းစာ",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 処方箋 (Prescription)."
      },
      {
        "word": "便箋",
        "reading": "びんせん",
        "meaningEn": "Writing letter paper",
        "meaningMy": "စာရေးစက္ကူ",
        "sentenceJa": "十分な事前準備を終えたあとで、本番のプレゼンテーションに臨んだ。",
        "sentenceEn": "Example context featuring 便箋 (Writing letter paper)."
      }
    ]
  },
  "剤": {
    "char": "剤",
    "level": "N2",
    "strokes": 10,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "斉",
        "name": "そろう",
        "meaningEn": "Adjusted"
      },
      {
        "char": "文",
        "name": "ぶん",
        "meaningEn": "Literature / Script"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "ザイ",
      "スイ",
      "セイ"
    ],
    "kunyomi": [
      "かる",
      "けず・る"
    ],
    "meaningEn": "Dose, Medicine, Drug",
    "meaningMy": "ဆေးပြား / ဆေးဝါးဖော်စပ်မှု",
    "examples": [
      {
        "word": "錠剤",
        "reading": "じょうざい",
        "meaningEn": "Pill / tablet",
        "meaningMy": "ဆေးပြား",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 錠剤 (Pill / tablet)."
      },
      {
        "word": "接着剤",
        "reading": "せっちゃくざい",
        "meaningEn": "Adhesive glue",
        "meaningMy": "ကော်ရည် / ကော်စေး",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 接着剤 (Adhesive glue)."
      },
      {
        "word": "調剤薬局",
        "reading": "ちょうざいやっきょく",
        "meaningEn": "Dispensing pharmacy store",
        "meaningMy": "ဆေးညွှန်းအရဖော်စပ်ပေးသောဆေးဆိုင်",
        "sentenceJa": "最近の若い世代の会話では、多くの略語や言葉の省略が話題になっています。",
        "sentenceEn": "Example context featuring 調剤薬局 (Dispensing pharmacy store)."
      }
    ]
  },
  "我": {
    "char": "我",
    "level": "N2",
    "strokes": 7,
    "radical": "戈",
    "radicalName": "ほこ",
    "radicalMeaning": "Halberd",
    "components": [
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "戈",
        "name": "ほこ",
        "meaningEn": "Halberd"
      },
      {
        "char": "弋",
        "name": "いぐるみ",
        "meaningEn": "Piling"
      }
    ],
    "onyomi": [
      "ガ"
    ],
    "kunyomi": [
      "われ",
      "わ",
      "わ・が",
      "わが"
    ],
    "meaningEn": "Ego, I, Selfish",
    "meaningMy": "ကျွန်ုပ် / အတ္တ / ထိခိုက်ဒဏ်ရာ",
    "examples": [
      {
        "word": "怪我",
        "reading": "けが",
        "meaningEn": "Injury / wound",
        "meaningMy": "ထိခိုက်ဒဏ်ရာ",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 怪我 (Injury / wound)."
      },
      {
        "word": "我慢する",
        "reading": "がまんする",
        "meaningEn": "to endure; to be patient; to tolerate",
        "meaningMy": "သည်းခံသည်/အောင့်အည်းသည်",
        "sentenceJa": "約束の時間に友達が遅れてきて、寒い駅前で一時間も待たされました。",
        "sentenceEn": "Example context featuring 我慢する (to endure; to be patient; to tolerate)."
      },
      {
        "word": "我慢",
        "reading": "がまん",
        "meaningEn": "patience; endurance; self-control",
        "meaningMy": "သည်းခံခြင်း/အောင့်အည်းခြင်း",
        "sentenceJa": "風邪の引き始めには、無理をせずに暖かくして寝るに限る。",
        "sentenceEn": "Example context featuring 我慢 (patience; endurance; self-control)."
      }
    ]
  },
  "叱": {
    "char": "叱",
    "level": "N4",
    "strokes": 5,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "七",
        "name": "なな",
        "meaningEn": "Seven"
      },
      {
        "char": "匕",
        "name": "さじ",
        "meaningEn": "Spoon"
      }
    ],
    "onyomi": [
      "シツ",
      "シチ"
    ],
    "kunyomi": [
      "しか・る"
    ],
    "meaningEn": "Scold, Reprove",
    "meaningMy": "ဆူပူကြိမ်းမောင်းခြင်း",
    "examples": [
      {
        "word": "叱る",
        "reading": "しかる",
        "meaningEn": "to scold; to reprimand",
        "meaningMy": "ဆူပူကြိမ်းမောင်းသည်",
        "sentenceJa": "田中君は部屋を片付けなかったので、お母さんに叱られました。",
        "sentenceEn": "Example context featuring 叱る (to scold; to reprimand)."
      },
      {
        "word": "叱責",
        "reading": "しっせき",
        "meaningEn": "Reprimand / scolding",
        "meaningMy": "ပြင်းထန်စွာဆူပူကြိမ်းမောင်းခြင်း",
        "sentenceJa": "会社でフルタイムの仕事を続けつつ、夜間大学院に通って研究を進めている。",
        "sentenceEn": "Example context featuring 叱責 (Reprimand / scolding)."
      }
    ]
  },
  "創": {
    "char": "創",
    "level": "N2",
    "strokes": 12,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "倉",
        "name": "くら",
        "meaningEn": "Godown"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "ソウ",
      "ショウ"
    ],
    "kunyomi": [
      "つく・る",
      "はじ・める",
      "きず",
      "けず・しける"
    ],
    "meaningEn": "Genesis, Wound, Injury",
    "meaningMy": "တီထွင်ဖန်တီးခြင်း / ဒဏ်ရာ",
    "examples": [
      {
        "word": "絆創膏",
        "reading": "ばんそうこう",
        "meaningEn": "Band-Aid / adhesive plaster",
        "meaningMy": "ပလာစတာ",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 絆創膏 (Band-Aid / adhesive plaster)."
      },
      {
        "word": "満身創痍",
        "reading": "まんしんそうい",
        "meaningEn": "Wounded all over body / battered",
        "meaningMy": "တစ်ကိုယ်လုံးဒဏ်ရာဗရပွဖြစ်နေမှု",
        "sentenceJa": "大都市への人口集中が進む一方で、過疎に悩む地方の衰退が顕著になっている。",
        "sentenceEn": "Example context featuring 満身創痍 (Wounded all over body / battered)."
      },
      {
        "word": "地方創生",
        "reading": "ちほうそうせい",
        "meaningEn": "Regional revitalization revitalization",
        "meaningMy": "ဒေသန္တရဖွံ့ဖြိုးတိုးတက်အောင်ပြန်လည်ရှင်သန်စေခြင်း",
        "sentenceJa": "企業の持続的成長のために、全社員が強固な意志を持って新企画の推進に努めている。",
        "sentenceEn": "Example context featuring 地方創生 (Regional revitalization revitalization)."
      }
    ]
  },
  "掌": {
    "char": "掌",
    "level": "N2",
    "strokes": 12,
    "radical": "手",
    "radicalName": "て",
    "radicalMeaning": "Hand",
    "components": [
      {
        "char": "尚",
        "name": "なお",
        "meaningEn": "Esteem"
      },
      {
        "char": "⺌",
        "name": "しょうかんむり",
        "meaningEn": "Small top"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "てのひら",
      "たなごころ"
    ],
    "meaningEn": "Manipulate, Rule, Administer",
    "meaningMy": "လက်ဖဝါး / ကြီးကြပ်ကွပ်ကဲခြင်း",
    "examples": [
      {
        "word": "車掌",
        "reading": "しゃしょう",
        "meaningEn": "Train conductor",
        "meaningMy": "ရထားတွဲတာဝန်ခံ",
        "sentenceJa": "先生は日本語の授業で、学生たちに作文を書かせました。",
        "sentenceEn": "Example context featuring 車掌 (Train conductor)."
      },
      {
        "word": "掌握",
        "reading": "しょうあく",
        "meaningEn": "Grasping / holding control / mastery",
        "meaningMy": "လက်ဆုပ်လက်ကိုင်ချုပ်ကိုင်မှု",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 掌握 (Grasping / holding control / mastery)."
      },
      {
        "word": "掌握する",
        "reading": "しょうあくする",
        "meaningEn": "To seize control / master power",
        "meaningMy": "လက်ဆုပ်လက်ကိုင်ထိန်းချုပ်သည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 掌握する (To seize control / master power)."
      }
    ]
  },
  "列": {
    "char": "列",
    "level": "N3",
    "strokes": 6,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "歹",
        "name": "がつへん",
        "meaningEn": "Death / Decay"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "夕",
        "name": "ゆう",
        "meaningEn": "Evening"
      }
    ],
    "onyomi": [
      "レツ",
      "レ"
    ],
    "kunyomi": [],
    "meaningEn": "File, Row, Rank",
    "meaningMy": "အတန်း / စီတန်းခြင်း",
    "examples": [
      {
        "word": "行列",
        "reading": "ぎょうれつ",
        "meaningEn": "line; queue",
        "meaningMy": "တန်းစီခြင်း/တန်းစီဇယား",
        "sentenceJa": "人気ラーメン店の前で、雨の中で長い行列に一時間以上並ばされました。",
        "sentenceEn": "Example context featuring 行列 (line; queue)."
      },
      {
        "word": "並列",
        "reading": "へいれつ",
        "meaningEn": "Parallel / Alignment",
        "meaningMy": "ဘေးချင်းယှဉ်တန်းစီခြင်း",
        "sentenceJa": "試験の期日が近づくにつれて、受験生たちの緊張感が高まっていった。",
        "sentenceEn": "Example context featuring 並列 (Parallel / Alignment)."
      },
      {
        "word": "年功序列",
        "reading": "ねんこうじょれつ",
        "meaningEn": "Seniority-based wage system",
        "meaningMy": "လုပ်သက်အရာထူးလစာတိုးစနစ်",
        "sentenceJa": "全５９課にわたる知識の蓄積は、総合的な日本語力の向上にほかならない。",
        "sentenceEn": "Example context featuring 年功序列 (Seniority-based wage system)."
      }
    ]
  },
  "粗": {
    "char": "粗",
    "level": "N2",
    "strokes": 11,
    "radical": "米",
    "radicalName": "こめ",
    "radicalMeaning": "Rice",
    "components": [
      {
        "char": "米",
        "name": "こめ",
        "meaningEn": "Rice"
      },
      {
        "char": "且",
        "name": "かつ",
        "meaningEn": "Moreover"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "ソ"
    ],
    "kunyomi": [
      "あら・い",
      "あら"
    ],
    "meaningEn": "Coarse, Rough, Rugged",
    "meaningMy": "ကြမ်းတမ်းသော / အရွယ်အစားကြီး",
    "examples": [
      {
        "word": "粗大ゴミ",
        "reading": "そだいゴミ",
        "meaningEn": "Bulky refuse",
        "meaningMy": "အရွယ်အစားကြီးသောအမှိုက်",
        "sentenceJa": "社長はただいま会議室にいらっしゃいます。",
        "sentenceEn": "Example context featuring 粗大ゴミ (Bulky refuse)."
      },
      {
        "word": "粗品",
        "reading": "そしな",
        "meaningEn": "Small humble token gift",
        "meaningMy": "အမှတ်တရပစ္စည်းအသေးစား",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring 粗品 (Small humble token gift)."
      }
    ]
  },
  "勘": {
    "char": "勘",
    "level": "N2",
    "strokes": 11,
    "radical": "力",
    "radicalName": "ちから",
    "radicalMeaning": "Power / Strength",
    "components": [
      {
        "char": "甚",
        "name": "はなはだ",
        "meaningEn": "Tremendously"
      },
      {
        "char": "甘",
        "name": "あまい",
        "meaningEn": "Sweet"
      },
      {
        "char": "廿",
        "name": "にじゅう",
        "meaningEn": "Twenty"
      }
    ],
    "onyomi": [
      "カン"
    ],
    "kunyomi": [],
    "meaningEn": "Intuition, Perception, Check",
    "meaningMy": "ထိုးထွင်းသိမြင်မှု / ခန့်မှန်းချက်",
    "examples": [
      {
        "word": "割り勘",
        "reading": "わりかん",
        "meaningEn": "Splitting the bill",
        "meaningMy": "ကျသင့်ငွေမျှဝေရှင်းခြင်း",
        "sentenceJa": "電源が入らないので、このパソコンは故障しているのかもしれません。",
        "sentenceEn": "Example context featuring 割り勘 (Splitting the bill)."
      },
      {
        "word": "勘違い",
        "reading": "かんちがい",
        "meaningEn": "Misunderstanding assumption",
        "meaningMy": "အထင်အမြင်လွဲမှားခြင်း",
        "sentenceJa": "分かりやすく説明するために、身近な実例をいくつか挙げてください。",
        "sentenceEn": "Example context featuring 勘違い (Misunderstanding assumption)."
      }
    ]
  },
  "操": {
    "char": "操",
    "level": "N2",
    "strokes": 16,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "喿",
        "name": "さわぐ",
        "meaningEn": "Chirping Of Birds"
      },
      {
        "char": "品",
        "name": "しな",
        "meaningEn": "Goods"
      }
    ],
    "onyomi": [
      "ソウ",
      "サン"
    ],
    "kunyomi": [
      "みさお",
      "あやつ・る"
    ],
    "meaningEn": "Maneuver, Manipulate, Operate",
    "meaningMy": "ကိုင်တွယ်မောင်းနှင်ခြင်း / ထိန်းချုပ်ခြင်း",
    "examples": [
      {
        "word": "操作",
        "reading": "そうさ",
        "meaningEn": "operation; handling (devices)",
        "meaningMy": "အသုံးပြုကိုင်တွယ်မောင်းနှင်ခြင်း",
        "sentenceJa": "ボタンが少なくて操作しやすいリモコンをお年寄りにプレゼントしました。",
        "sentenceEn": "Example context featuring 操作 (operation; handling (devices))."
      },
      {
        "word": "遠隔操作",
        "reading": "えんかくそうさ",
        "meaningEn": "Remote operation control",
        "meaningMy": "အဝေးထိန်းစနစ်ဖြင့်ခုတ်မောင်းခြင်း",
        "sentenceJa": "留学生を対象とした、日本文化を分かりやすく紹介する初心者向けガイドブックを作成した。",
        "sentenceEn": "Example context featuring 遠隔操作 (Remote operation control)."
      },
      {
        "word": "操縦",
        "reading": "そうじゅう",
        "meaningEn": "Control / steering / piloting / manipulation",
        "meaningMy": "ထိန်းချုပ်မောင်းနှင်ခြင်း / ကြိုးကိုင်ခြင်း",
        "sentenceJa": "消費者の視点から見ると、客観的なデータに基づかない宣伝は信頼に値しない。",
        "sentenceEn": "Example context featuring 操縦 (Control / steering / piloting / manipulation)."
      }
    ]
  },
  "混": {
    "char": "混",
    "level": "N2",
    "strokes": 11,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "昆",
        "name": "こん",
        "meaningEn": "Descendants"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "コン"
    ],
    "kunyomi": [
      "ま・じる",
      "ま・じり",
      "ま・ざる",
      "ま・ぜる",
      "こ・む"
    ],
    "meaningEn": "Mix, Blend, Confuse",
    "meaningMy": "ရောနှောခြင်း / ရှုပ်ထွေးပွေလီခြင်း",
    "examples": [
      {
        "word": "混ぜる",
        "reading": "まぜる",
        "meaningEn": "To mix / blend",
        "meaningMy": "ရောမွှေသည်",
        "sentenceJa": "このスマートフォンの画面は丈夫で、落としても壊れにくいです。",
        "sentenceEn": "Example context featuring 混ぜる (To mix / blend)."
      },
      {
        "word": "混乱",
        "reading": "こんらん",
        "meaningEn": "confusion, chaos",
        "meaningMy": "ရှုပ်ထွေးဗရုတ်သုတ်ခဖြစ်ခြင်း",
        "sentenceJa": "諸般の事情および正当な理由のため、本総会の開催日時を変更いたします。",
        "sentenceEn": "Example context featuring 混乱 (confusion, chaos)."
      },
      {
        "word": "混沌",
        "reading": "こんとん",
        "meaningEn": "Chaos / utter confusion",
        "meaningMy": "ရှုပ်ထွေးပွေလီအမှောင်ကျခြင်း",
        "sentenceJa": "仮に大地震が発生したとしたら、この古いビルは倒壊を免れないだろう。",
        "sentenceEn": "Example context featuring 混沌 (Chaos / utter confusion)."
      }
    ]
  },
  "籍": {
    "char": "籍",
    "level": "N2",
    "strokes": 20,
    "radical": "竹",
    "radicalName": "たけ",
    "radicalMeaning": "Bamboo",
    "components": [
      {
        "char": "竹",
        "name": "たけ",
        "meaningEn": "Bamboo"
      },
      {
        "char": "耒",
        "name": "き",
        "meaningEn": "Come"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "セキ"
    ],
    "kunyomi": [],
    "meaningEn": "Enroll, Domiciliary Register, Membership",
    "meaningMy": "စာရင်းသွင်းခြင်း / နိုင်ငံသားဖြစ်မှု",
    "examples": [
      {
        "word": "電子書籍",
        "reading": "でんししょせき",
        "meaningEn": "e-book; electronic book",
        "meaningMy": "အီလက်ထရွန်းနစ်စာအုပ်",
        "sentenceJa": "電子書籍は軽くて持ち運びに便利ですが、紙の本の手触りや読みやすさを好む人も多い。",
        "sentenceEn": "Example context featuring 電子書籍 (e-book; electronic book)."
      },
      {
        "word": "国籍",
        "reading": "こくせき",
        "meaningEn": "nationality; citizenship",
        "meaningMy": "နိုင်ငံသားဖြစ်မှု/နိုင်ငံသားမှတ်ပုံတင်",
        "sentenceJa": "このボランティア団体は日本人に限らず、多様な国籍の人々が共に協力して活動している。",
        "sentenceEn": "Example context featuring 国籍 (nationality; citizenship)."
      },
      {
        "word": "戸籍謄本",
        "reading": "こせきとうほん",
        "meaningEn": "Official family registry transcript",
        "meaningMy": "မိသားစုမှတ်ပုံတင်မိတ္တူမှန်",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 戸籍謄本 (Official family registry transcript)."
      }
    ]
  },
  "懐": {
    "char": "懐",
    "level": "N2",
    "strokes": 16,
    "radical": "忄",
    "radicalName": "りっしんべん",
    "radicalMeaning": "Heart left",
    "components": [
      {
        "char": "忄",
        "name": "りっしんべん",
        "meaningEn": "Heart left"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "罒",
        "name": "あみがしら",
        "meaningEn": "Net"
      }
    ],
    "onyomi": [
      "カイ",
      "エ"
    ],
    "kunyomi": [
      "ふところ",
      "なつ・かしい",
      "なつ・かしむ",
      "なつ・く",
      "なつ・ける"
    ],
    "meaningEn": "Pocket, Feelings, Heart",
    "meaningMy": "လွမ်းဆွတ်ခြင်း / ရင်ခွင်အိတ်",
    "examples": [
      {
        "word": "懐かしい",
        "reading": "なつかしい",
        "meaningEn": "Nostalgic / fond memory",
        "meaningMy": "လွမ်းမောသတိရသော",
        "sentenceJa": "筆者の最も伝えたい意見は、最後の段落に明確に述べられています。",
        "sentenceEn": "Example context featuring 懐かしい (Nostalgic / fond memory)."
      },
      {
        "word": "懐中電灯",
        "reading": "かいちゅうでんとう",
        "meaningEn": "Flashlight torch light",
        "meaningMy": "လက်နှိပ်ဓာတ်မီး",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 懐中電灯 (Flashlight torch light)."
      },
      {
        "word": "虚心坦懐",
        "reading": "きょしんたんかい",
        "meaningEn": "With open mind without prejudice",
        "meaningMy": "ပွင့်လင်းရိုးသားသောစိတ်ထားဖြင့်",
        "sentenceJa": "大都市への人口集中が進む一方で、過疎に悩む地方の衰退が顕著になっている。",
        "sentenceEn": "Example context featuring 虚心坦懐 (With open mind without prejudice)."
      }
    ]
  },
  "羨": {
    "char": "羨",
    "level": "N4",
    "strokes": 13,
    "radical": "羊",
    "radicalName": "ひつじ",
    "radicalMeaning": "Sheep",
    "components": [
      {
        "char": "羊",
        "name": "ひつじ",
        "meaningEn": "Sheep"
      },
      {
        "char": "䒑",
        "name": "䒑",
        "meaningEn": "Grass"
      },
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      }
    ],
    "onyomi": [
      "セン",
      "エン"
    ],
    "kunyomi": [
      "うらや・む",
      "あまり"
    ],
    "meaningEn": "Envious, Be Jealous, Covet",
    "meaningMy": "မနာလိုဖြစ်ခြင်း / အားကျခြင်း",
    "examples": [
      {
        "word": "羨ましい",
        "reading": "うらやましい",
        "meaningEn": "Envious / jealous",
        "meaningMy": "အားကျဖွယ်ကောင်းသော",
        "sentenceJa": "筆者の最も伝えたい意見は、最後の段落に明確に述べられています。",
        "sentenceEn": "Example context featuring 羨ましい (Envious / jealous)."
      },
      {
        "word": "羨望",
        "reading": "せんぼう",
        "meaningEn": "Envy / admiration",
        "meaningMy": "အားကျငေးမောခြင်း",
        "sentenceJa": "夏の暑い日には、冷たいスイカを食べるに限ります。",
        "sentenceEn": "Example context featuring 羨望 (Envy / admiration)."
      },
      {
        "word": "羨望眼差し",
        "reading": "せんぼうのまなざし",
        "meaningEn": "Gaze of envious longing admiration",
        "meaningMy": "အားကျငေးမောသောအကြည့်",
        "sentenceJa": "現場に残された動かぬ証拠から見て、彼が主犯であることは相違ない。",
        "sentenceEn": "Example context featuring 羨望眼差し (Gaze of envious longing admiration)."
      }
    ]
  },
  "勇": {
    "char": "勇",
    "level": "N2",
    "strokes": 9,
    "radical": "力",
    "radicalName": "ちから",
    "radicalMeaning": "Power / Strength",
    "components": [
      {
        "char": "マ",
        "name": "ちから",
        "meaningEn": "Power / Strength"
      },
      {
        "char": "男",
        "name": "おとこ",
        "meaningEn": "Male"
      },
      {
        "char": "田",
        "name": "た",
        "meaningEn": "Rice field"
      }
    ],
    "onyomi": [
      "ユウ"
    ],
    "kunyomi": [
      "いさ・む"
    ],
    "meaningEn": "Courage, Cheer Up, Be In High Spirits",
    "meaningMy": "ရဲစွမ်းသတ္တိ / ရဲရင့်ခြင်း",
    "examples": [
      {
        "word": "勇敢",
        "reading": "ゆうかん",
        "meaningEn": "Brave / courageous",
        "meaningMy": "ရဲရင့်သော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 勇敢 (Brave / courageous)."
      },
      {
        "word": "勇ましい",
        "reading": "いさましい",
        "meaningEn": "Brave / valiant",
        "meaningMy": "ရဲရင့်တက်ကြွသော",
        "sentenceJa": "急な悪天候のせいで、楽しみにしていたサッカーの試合が延期になってしまった。",
        "sentenceEn": "Example context featuring 勇ましい (Brave / valiant)."
      },
      {
        "word": "勇猛果敢",
        "reading": "ゆうもうかかん",
        "meaningEn": "Dauntless valor and intrepid bravery",
        "meaningMy": "ရဲရင့်ပြတ်သားစွာစွန့်စားမှု",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 勇猛果敢 (Dauntless valor and intrepid bravery)."
      }
    ]
  },
  "敢": {
    "char": "敢",
    "level": "N2",
    "strokes": 12,
    "radical": "攵",
    "radicalName": "のぶん",
    "radicalMeaning": "Strike / Action",
    "components": [
      {
        "char": "耳",
        "name": "みみ",
        "meaningEn": "Ear"
      },
      {
        "char": "攵",
        "name": "のぶん",
        "meaningEn": "Strike / Action"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      }
    ],
    "onyomi": [
      "カン"
    ],
    "kunyomi": [
      "あ・えて",
      "あ・えない",
      "あ・えず"
    ],
    "meaningEn": "Daring, Brave, Bold",
    "meaningMy": "ရဲဝံ့စွန့်စားသော",
    "examples": [
      {
        "word": "勇敢",
        "reading": "ゆうかん",
        "meaningEn": "Brave / courageous",
        "meaningMy": "ရဲရင့်သော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 勇敢 (Brave / courageous)."
      },
      {
        "word": "勇猛果敢",
        "reading": "ゆうもうかかん",
        "meaningEn": "Dauntless valor and intrepid bravery",
        "meaningMy": "ရဲရင့်ပြတ်သားစွာစွန့်စားမှု",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 勇猛果敢 (Dauntless valor and intrepid bravery)."
      },
      {
        "word": "敢えて",
        "reading": "あえて",
        "meaningEn": "Daringly / boldly venturing to",
        "meaningMy": "ရဲရဲဝံ့ဝံ့စွန့်စား၍",
        "sentenceJa": "今回のシステム障害により多大なご迷惑をおかけしましたこと、深くお詫び申し上げます。",
        "sentenceEn": "Example context featuring 敢えて (Daringly / boldly venturing to)."
      }
    ]
  },
  "陽": {
    "char": "陽",
    "level": "N3",
    "strokes": 12,
    "radical": "⻖",
    "radicalName": "こざとへん",
    "radicalMeaning": "Mound left",
    "components": [
      {
        "char": "⻖",
        "name": "こざとへん",
        "meaningEn": "Mound left"
      },
      {
        "char": "昜",
        "name": "よう",
        "meaningEn": "Open"
      },
      {
        "char": "旦",
        "name": "あきらか",
        "meaningEn": "Daybreak"
      }
    ],
    "onyomi": [
      "ヨウ"
    ],
    "kunyomi": [
      "ひ"
    ],
    "meaningEn": "Sunshine, Yang Principle, Positive",
    "meaningMy": "နေရောင်ခြည် / တက်ကြွရွှင်လန်းမှု",
    "examples": [
      {
        "word": "陽気",
        "reading": "ようき",
        "meaningEn": "Cheerful / jovial",
        "meaningMy": "ရွှင်လန်းတက်ကြွသော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 陽気 (Cheerful / jovial)."
      },
      {
        "word": "太陽光",
        "reading": "たいようこう",
        "meaningEn": "Solar sunlight",
        "meaningMy": "နေရောင်ခြည်စွမ်းအင်",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 太陽光 (Solar sunlight)."
      },
      {
        "word": "太陽光パネル",
        "reading": "たいようこうパネル",
        "meaningEn": "Solar photovoltaic panel",
        "meaningMy": "နေရောင်ခြည်စွမ်းအင်သုံးပြား",
        "sentenceJa": "分かりやすく説明するために、身近な実例をいくつか挙げてください。",
        "sentenceEn": "Example context featuring 太陽光パネル (Solar photovoltaic panel)."
      }
    ]
  },
  "猛": {
    "char": "猛",
    "level": "N2",
    "strokes": 11,
    "radical": "⺨",
    "radicalName": "けものへん",
    "radicalMeaning": "Animal left",
    "components": [
      {
        "char": "⺨",
        "name": "けものへん",
        "meaningEn": "Animal left"
      },
      {
        "char": "孟",
        "name": "かしら",
        "meaningEn": "Chief"
      },
      {
        "char": "子",
        "name": "こ",
        "meaningEn": "Child"
      }
    ],
    "onyomi": [
      "モウ"
    ],
    "kunyomi": [],
    "meaningEn": "Fierce, Rave, Rush",
    "meaningMy": "ပြင်းထန်ကြမ်းကြုတ်သော",
    "examples": [
      {
        "word": "猛暑",
        "reading": "もうしょ",
        "meaningEn": "Heat wave / intense heat",
        "meaningMy": "အပူလှိုင်းပြင်းထန်မှု",
        "sentenceJa": "部屋の明かりが消えていて静かなので、家族はみんな出かけたようです。",
        "sentenceEn": "Example context featuring 猛暑 (Heat wave / intense heat)."
      },
      {
        "word": "猛省",
        "reading": "もうせい",
        "meaningEn": "deep reflection / serious soul-searching",
        "meaningMy": "အကြီးအကျယ် နောင်တရဆင်ခြင်ခြင်း",
        "sentenceJa": "過去の過ちを悔恨の思いで振り返るばかりでなく、明日の行動へと昇華させるものだ。",
        "sentenceEn": "Example context featuring 猛省 (deep reflection / serious soul-searching)."
      },
      {
        "word": "勇猛果敢",
        "reading": "ゆうもうかかん",
        "meaningEn": "Dauntless valor and intrepid bravery",
        "meaningMy": "ရဲရင့်ပြတ်သားစွာစွန့်စားမှု",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 勇猛果敢 (Dauntless valor and intrepid bravery)."
      }
    ]
  },
  "俳": {
    "char": "俳",
    "level": "N2",
    "strokes": 10,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "非",
        "name": "あらず",
        "meaningEn": "Wrong / Negative"
      }
    ],
    "onyomi": [
      "ハイ"
    ],
    "kunyomi": [],
    "meaningEn": "Haiku, Actor",
    "meaningMy": "သရုပ်ဆောင် / ဟိုက်ကုကဗျာ",
    "examples": [
      {
        "word": "俳優",
        "reading": "はいゆう",
        "meaningEn": "actor; actress",
        "meaningMy": "သရုပ်ဆောင်/ရုပ်ရှင်မင်းသား/မင်းသမီး",
        "sentenceJa": "佐藤君は背が高くてスタイルが良いから、有名な俳優みたいだね。",
        "sentenceEn": "Example context featuring 俳優 (actor; actress)."
      },
      {
        "word": "俳句",
        "reading": "はいく",
        "meaningEn": "Haiku seventeen-mora poem",
        "meaningMy": "ဟိုက္ကူကဗျာတို",
        "sentenceJa": "客観的な評価基準に基づいて、全社員の業績を公平に査定する。",
        "sentenceEn": "Example context featuring 俳句 (Haiku seventeen-mora poem)."
      }
    ]
  },
  "暮": {
    "char": "暮",
    "level": "N3",
    "strokes": 14,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "莫",
        "name": "くれ",
        "meaningEn": "Must Not"
      },
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "ボ"
    ],
    "kunyomi": [
      "く・れる",
      "く・らす"
    ],
    "meaningEn": "Evening, Twilight, Season's End",
    "meaningMy": "နေဝင်ဆည်းဆာ / နေထိုင်အသက်မွေးခြင်း",
    "examples": [
      {
        "word": "夕暮れ",
        "reading": "ゆうぐれ",
        "meaningEn": "Dusk / twilight",
        "meaningMy": "ဆည်းဆာရီတရော",
        "sentenceJa": "憧れの選手に直接サインをもらえて、本当に夢みたいです！",
        "sentenceEn": "Example context featuring 夕暮れ (Dusk / twilight)."
      },
      {
        "word": "お歳暮",
        "reading": "おせいぼ",
        "meaningEn": "Year-end winter gift",
        "meaningMy": "နှစ်ကုန်လက်ဆောင်မွန်",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring お歳暮 (Year-end winter gift)."
      },
      {
        "word": "朝令暮改",
        "reading": "ちょうれいぼかい",
        "meaningEn": "Issuing orders in morning and revising in evening",
        "meaningMy": "မနက်ထုတ်သောအမိန့်ကိုညနေတွင်ပြင်ဆင်ခြင်း",
        "sentenceJa": "仮に大地震が発生したとしたら、この古いビルは倒壊を免れないだろう。",
        "sentenceEn": "Example context featuring 朝令暮改 (Issuing orders in morning and revising in evening)."
      }
    ]
  },
  "盆": {
    "char": "盆",
    "level": "N2",
    "strokes": 9,
    "radical": "皿",
    "radicalName": "さら",
    "radicalMeaning": "Dish / Plate",
    "components": [
      {
        "char": "分",
        "name": "わける",
        "meaningEn": "Part"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      },
      {
        "char": "刀",
        "name": "かたな",
        "meaningEn": "Knife / Sword"
      }
    ],
    "onyomi": [
      "ボン"
    ],
    "kunyomi": [],
    "meaningEn": "Basin, Lantern Festival, Tray",
    "meaningMy": "ဗန်း / ဩဘွန်းပွဲတော်",
    "examples": [
      {
        "word": "盆休み",
        "reading": "ぼんやすみ",
        "meaningEn": "Obon holiday break",
        "meaningMy": "အိုဘွန်းပိတ်ရက်",
        "sentenceJa": "憧れの選手に直接サインをもらえて、本当に夢みたいです！",
        "sentenceEn": "Example context featuring 盆休み (Obon holiday break)."
      },
      {
        "word": "盆踊り",
        "reading": "ぼんおどり",
        "meaningEn": "Bon festival dance",
        "meaningMy": "အိုဘွန်းရိုးရာအက",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 盆踊り (Bon festival dance)."
      },
      {
        "word": "盆地",
        "reading": "ぼんち",
        "meaningEn": "Basin (geographical)",
        "meaningMy": "ချိုင့်ဝှမ်းမြေ",
        "sentenceJa": "市民センターでは、高齢者向けに最新の健康情報を提供する講座を開講している。",
        "sentenceEn": "Example context featuring 盆地 (Basin (geographical))."
      }
    ]
  },
  "績": {
    "char": "績",
    "level": "N2",
    "strokes": 17,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "責",
        "name": "せめる",
        "meaningEn": "Blame"
      },
      {
        "char": "龶",
        "name": "いと",
        "meaningEn": "Thread"
      }
    ],
    "onyomi": [
      "セキ"
    ],
    "kunyomi": [],
    "meaningEn": "Exploits, Achievements, Unreeling Cocoons",
    "meaningMy": "အောင်မြင်မှုရလဒ် / ဂုဏ်ထူး",
    "examples": [
      {
        "word": "成績",
        "reading": "せいせき",
        "meaningEn": "Grades / academic record",
        "meaningMy": "အမှတ်စာရင်း",
        "sentenceJa": "憧れの選手に直接サインをもらえて、本当に夢みたいです！",
        "sentenceEn": "Example context featuring 成績 (Grades / academic record)."
      },
      {
        "word": "功績",
        "reading": "こうせき",
        "meaningEn": "achievement / merit",
        "meaningMy": "ထူးချွန်သောစွမ်းဆောင်ချက်",
        "sentenceJa": "経済的な理由による授業料の免除者を除いて、納入期日は全学生一律である。",
        "sentenceEn": "Example context featuring 功績 (achievement / merit)."
      }
    ]
  },
  "諦": {
    "char": "諦",
    "level": "N4",
    "strokes": 16,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "帝",
        "name": "みかど",
        "meaningEn": "Sovereign"
      }
    ],
    "onyomi": [
      "テイ",
      "タイ"
    ],
    "kunyomi": [
      "あきら・める",
      "つまびらか",
      "まこと"
    ],
    "meaningEn": "Truth, Clarity, Abandon",
    "meaningMy": "လက်လျှော့ခြင်း / အမှန်တရားမြင်ခြင်း",
    "examples": [
      {
        "word": "諦める",
        "reading": "あきらめる",
        "meaningEn": "To give up / abandon",
        "meaningMy": "လက်လျှော့အရှုံးပေးသည်",
        "sentenceJa": "先生、お忙しいところ恐縮ですが、この作文を添削していただけませんか。",
        "sentenceEn": "Example context featuring 諦める (To give up / abandon)."
      },
      {
        "word": "諦観",
        "reading": "ていかん",
        "meaningEn": "Resigned clear view / philosophical contemplation",
        "meaningMy": "ဘဝအမှန်ကိုသိမြင်လက်ခံခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 諦観 (Resigned clear view / philosophical contemplation)."
      },
      {
        "word": "人生を諦観",
        "reading": "じんせいをていかん",
        "meaningEn": "Looking at life with calm resignation",
        "meaningMy": "ဘဝအမှန်ကိုသိမြင်လက်ခံကျော်လွန်ခြင်း",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 人生を諦観 (Looking at life with calm resignation)."
      }
    ]
  },
  "拭": {
    "char": "拭",
    "level": "N4",
    "strokes": 9,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "式",
        "name": "しき",
        "meaningEn": "Style"
      },
      {
        "char": "弋",
        "name": "いぐるみ",
        "meaningEn": "Piling"
      }
    ],
    "onyomi": [
      "ショク",
      "シキ"
    ],
    "kunyomi": [
      "ぬぐ・う",
      "ふ・く"
    ],
    "meaningEn": "Wipe, Mop, Swab",
    "meaningMy": "သုတ်ခြင်း / ဖယ်ရှားသန့်စင်ခြင်း",
    "examples": [
      {
        "word": "拭く",
        "reading": "ふく",
        "meaningEn": "To wipe clean",
        "meaningMy": "သုတ်သင်သည်",
        "sentenceJa": "私の休日の趣味は、公園の美しい風景をスケッチブックに描くことです。",
        "sentenceEn": "Example context featuring 拭く (To wipe clean)."
      },
      {
        "word": "払拭",
        "reading": "ふっしょく",
        "meaningEn": "Sweeping away / wiping out doubt",
        "meaningMy": "ရှင်းလင်းဖယ်ရှားပစ်ခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 払拭 (Sweeping away / wiping out doubt)."
      },
      {
        "word": "払拭する",
        "reading": "ふっしょくする",
        "meaningEn": "To wipe out suspicion / erase",
        "meaningMy": "သံသယကိုရှင်းလင်းပစ်သည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 払拭する (To wipe out suspicion / erase)."
      }
    ]
  },
  "衡": {
    "char": "衡",
    "level": "N2",
    "strokes": 16,
    "radical": "行",
    "radicalName": "ぎょう",
    "radicalMeaning": "Go",
    "components": [
      {
        "char": "行",
        "name": "ぎょう",
        "meaningEn": "Go"
      },
      {
        "char": "彳",
        "name": "ぎょうにんべん",
        "meaningEn": "Step"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      }
    ],
    "onyomi": [
      "コウ"
    ],
    "kunyomi": [],
    "meaningEn": "Equilibrium, Measuring Rod, Scale",
    "meaningMy": "ချိန်ခွင်လျှာညီမျှခြင်း",
    "examples": [
      {
        "word": "均衡",
        "reading": "きんこう",
        "meaningEn": "Equilibrium / balance",
        "meaningMy": "ဟန်ချက်ညီမျှမှု",
        "sentenceJa": "毎日ジョギングを続けることで、確かな健康効果が期待できます。",
        "sentenceEn": "Example context featuring 均衡 (Equilibrium / balance)."
      },
      {
        "word": "均衡価格",
        "reading": "きんこうかかく",
        "meaningEn": "Equilibrium market price",
        "meaningMy": "ဟန်ချက်ညီစျေးနှုန်း",
        "sentenceJa": "短期間での過剰な成果を求めるあまり、深夜までの過酷な労働で心身の疲労が蓄積した。",
        "sentenceEn": "Example context featuring 均衡価格 (Equilibrium market price)."
      }
    ]
  },
  "遍": {
    "char": "遍",
    "level": "N2",
    "strokes": 12,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "扁",
        "name": "ひらたい",
        "meaningEn": "Level"
      },
      {
        "char": "戸",
        "name": "と",
        "meaningEn": "Door"
      },
      {
        "char": "冊",
        "name": "ふみ",
        "meaningEn": "Tome"
      }
    ],
    "onyomi": [
      "ヘン"
    ],
    "kunyomi": [
      "あまね・く"
    ],
    "meaningEn": "Everywhere, Times, Widely",
    "meaningMy": "နေရာအနှံ့ / ယေဘုယျ",
    "examples": [
      {
        "word": "普遍",
        "reading": "ふへん",
        "meaningEn": "Universal / omnipresent",
        "meaningMy": "တစ်လောကလုံးနှင့်ဆိုင်သော",
        "sentenceJa": "毎日ジョギングを続けることで、確かな健康効果が期待できます。",
        "sentenceEn": "Example context featuring 普遍 (Universal / omnipresent)."
      },
      {
        "word": "普遍性",
        "reading": "ふへんせい",
        "meaningEn": "Universality / widespread applicability",
        "meaningMy": "နေရာတကာသက်ရောက်မှု / အများဆိုင်သဘော",
        "sentenceJa": "今回のシステム障害により多大なご迷惑をおかけしましたこと、深くお詫び申し上げます。",
        "sentenceEn": "Example context featuring 普遍性 (Universality / widespread applicability)."
      }
    ]
  },
  "欲": {
    "char": "欲",
    "level": "N3",
    "strokes": 11,
    "radical": "欠",
    "radicalName": "あくび",
    "radicalMeaning": "Lack / Yawn",
    "components": [
      {
        "char": "谷",
        "name": "たに",
        "meaningEn": "Valley"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "欠",
        "name": "あくび",
        "meaningEn": "Lack / Yawn"
      }
    ],
    "onyomi": [
      "ヨク"
    ],
    "kunyomi": [
      "ほっ・する",
      "ほ・しい"
    ],
    "meaningEn": "Longing, Covetousness, Greed",
    "meaningMy": "လိုချင်တပ်မက်မှု / ဆန္ဒပြင်းပြခြင်း",
    "examples": [
      {
        "word": "意欲",
        "reading": "いよく",
        "meaningEn": "Will / ambition / desire",
        "meaningMy": "ထက်သန်သောစိတ်ဆန္ဒ",
        "sentenceJa": "日常会話が理解できる程度の日本語能力を身につけたいです。",
        "sentenceEn": "Example context featuring 意欲 (Will / ambition / desire)."
      },
      {
        "word": "意欲燃やす",
        "reading": "いよくをもやす",
        "meaningEn": "Burning with strong enthusiastic ambition",
        "meaningMy": "ထက်သန်သောဆန္ဒဖြင့်ကြိုးပမ်းခြင်း",
        "sentenceJa": "息子の将来を心配するあまり、母親は過干渉な態度をとって反発を招いた。",
        "sentenceEn": "Example context featuring 意欲燃やす (Burning with strong enthusiastic ambition)."
      }
    ]
  },
  "句": {
    "char": "句",
    "level": "N2",
    "strokes": 5,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "勹",
        "name": "つつむ",
        "meaningEn": "Wrapping Enclosure"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "ク"
    ],
    "kunyomi": [],
    "meaningEn": "Phrase, Clause, Sentence",
    "meaningMy": "ဝါကျအပိုင်း / ကဗျာစာပိုဒ်",
    "examples": [
      {
        "word": "文句",
        "reading": "もんく",
        "meaningEn": "complaint; grumble; objection",
        "meaningMy": "မကျေနပ်ချက်/အပြစ်တင်စကား",
        "sentenceJa": "彼は自分で何も行動を起こさないで、不満や文句ばかり言っている。",
        "sentenceEn": "Example context featuring 文句 (complaint; grumble; objection)."
      },
      {
        "word": "俳句",
        "reading": "はいく",
        "meaningEn": "Haiku seventeen-mora poem",
        "meaningMy": "ဟိုက္ကူကဗျာတို",
        "sentenceJa": "客観的な評価基準に基づいて、全社員の業績を公平に査定する。",
        "sentenceEn": "Example context featuring 俳句 (Haiku seventeen-mora poem)."
      },
      {
        "word": "二の句が継げない",
        "reading": "にのくがつげない",
        "meaningEn": "At a loss for next words / stunned",
        "meaningMy": "အံ့အားသင့်လွန်း၍နောက်စကားမပြောနိုင်ဖြစ်သည်",
        "sentenceJa": "自分の体力が続く限り、力の限り全力で走り抜く覚悟だ。",
        "sentenceEn": "Example context featuring 二の句が継げない (At a loss for next words / stunned)."
      }
    ]
  },
  "葛": {
    "char": "葛",
    "level": "N3",
    "strokes": 12,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "曷",
        "name": "なんぞ",
        "meaningEn": "Why"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "カツ",
      "カチ"
    ],
    "kunyomi": [
      "つづら",
      "くず"
    ],
    "meaningEn": "Arrowroot, Kudzu",
    "meaningMy": "နွယ်ပင် / စိတ်ပဋိပက္ခ",
    "examples": [
      {
        "word": "葛藤",
        "reading": "かっとう",
        "meaningEn": "Conflict / discord / dilemma",
        "meaningMy": "စိတ်တွင်းပဋိပက္ခ",
        "sentenceJa": "夏の暑い日には、冷たいスイカを食べるに限ります。",
        "sentenceEn": "Example context featuring 葛藤 (Conflict / discord / dilemma)."
      },
      {
        "word": "葛藤苦しむ",
        "reading": "かっとうにくるしむ",
        "meaningEn": "Suffering from inner mental dilemma",
        "meaningMy": "စိတ်တွင်းပဋိပက္ခကြားတွင်ဆင်းရဲဒုက္ခရောက်ခြင်း",
        "sentenceJa": "現場に残された動かぬ証拠から見て、彼が主犯であることは相違ない。",
        "sentenceEn": "Example context featuring 葛藤苦しむ (Suffering from inner mental dilemma)."
      }
    ]
  },
  "藤": {
    "char": "藤",
    "level": "N2",
    "strokes": 18,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "滕",
        "name": "わく",
        "meaningEn": "Rising Water"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "トウ",
      "ドウ"
    ],
    "kunyomi": [
      "ふじ"
    ],
    "meaningEn": "Wisteria",
    "meaningMy": "ဝစ်စတီးရီးယားပန်းနွယ်",
    "examples": [
      {
        "word": "葛藤",
        "reading": "かっとう",
        "meaningEn": "Conflict / discord / dilemma",
        "meaningMy": "စိတ်တွင်းပဋိပက္ခ",
        "sentenceJa": "夏の暑い日には、冷たいスイカを食べるに限ります。",
        "sentenceEn": "Example context featuring 葛藤 (Conflict / discord / dilemma)."
      },
      {
        "word": "葛藤苦しむ",
        "reading": "かっとうにくるしむ",
        "meaningEn": "Suffering from inner mental dilemma",
        "meaningMy": "စိတ်တွင်းပဋိပက္ခကြားတွင်ဆင်းရဲဒုက္ခရောက်ခြင်း",
        "sentenceJa": "現場に残された動かぬ証拠から見て、彼が主犯であることは相違ない。",
        "sentenceEn": "Example context featuring 葛藤苦しむ (Suffering from inner mental dilemma)."
      }
    ]
  },
  "愛": {
    "char": "愛",
    "level": "N3",
    "strokes": 13,
    "radical": "心",
    "radicalName": "こころ",
    "radicalMeaning": "Heart",
    "components": [
      {
        "char": "⺤",
        "name": "こころ",
        "meaningEn": "Heart"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "心",
        "name": "こころ",
        "meaningEn": "Heart"
      }
    ],
    "onyomi": [
      "アイ"
    ],
    "kunyomi": [
      "いと・しい",
      "かな・しい",
      "め・でる",
      "お・しむ",
      "まな"
    ],
    "meaningEn": "Love, Affection, Favourite",
    "meaningMy": "ချစ်ခြင်းမေတ္တာ / မြတ်နိုးတွယ်တာမှု",
    "examples": [
      {
        "word": "愛着",
        "reading": "あいちゃく",
        "meaningEn": "Attachment / affectionate feeling",
        "meaningMy": "ချစ်ခင်တွယ်တာမှု",
        "sentenceJa": "夏の暑い日には、冷たいスイカを食べるに限ります。",
        "sentenceEn": "Example context featuring 愛着 (Attachment / affectionate feeling)."
      },
      {
        "word": "自愛",
        "reading": "じあい",
        "meaningEn": "Taking care of one’s health",
        "meaningMy": "မိမိကိုယ်ကိုဂရုစိုက်ပါရန်",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 自愛 (Taking care of one’s health)."
      },
      {
        "word": "愛着湧く",
        "reading": "あいちゃくがわく",
        "meaningEn": "Affectionate attachment welling up",
        "meaningMy": "ချစ်ခင်တွယ်တာစိတ်ဖြစ်ပေါ်လာခြင်း",
        "sentenceJa": "現場に残された動かぬ証拠から見て、彼が主犯であることは相違ない。",
        "sentenceEn": "Example context featuring 愛着湧く (Affectionate attachment welling up)."
      }
    ]
  },
  "等": {
    "char": "等",
    "level": "N3",
    "strokes": 12,
    "radical": "竹",
    "radicalName": "たけ",
    "radicalMeaning": "Bamboo",
    "components": [
      {
        "char": "竹",
        "name": "たけ",
        "meaningEn": "Bamboo"
      },
      {
        "char": "寺",
        "name": "てら",
        "meaningEn": "Buddhist Temple"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      }
    ],
    "onyomi": [
      "トウ"
    ],
    "kunyomi": [
      "ひと・しい",
      "など",
      "ら"
    ],
    "meaningEn": "Etc., And So Forth, Class (first)",
    "meaningMy": "တန်းတူညီမျှမှု / စသည်ဖြင့်",
    "examples": [
      {
        "word": "劣等感",
        "reading": "れっとうかん",
        "meaningEn": "Inferiority complex",
        "meaningMy": "နိမ့်ကျသည်ဟူသောစိတ်",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 劣等感 (Inferiority complex)."
      },
      {
        "word": "平等",
        "reading": "びょうどう",
        "meaningEn": "Equality / impartiality",
        "meaningMy": "တန်းတူညီမျှမှု",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 平等 (Equality / impartiality)."
      }
    ]
  },
  "誇": {
    "char": "誇",
    "level": "N2",
    "strokes": 13,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "夸",
        "name": "ほごる",
        "meaningEn": "Boast"
      }
    ],
    "onyomi": [
      "コ"
    ],
    "kunyomi": [
      "ほこ・る"
    ],
    "meaningEn": "Boast, Be Proud, Pride",
    "meaningMy": "ဂုဏ်ယူဝင့်ကြွားခြင်း",
    "examples": [
      {
        "word": "誇り",
        "reading": "ほこり",
        "meaningEn": "Pride / boast",
        "meaningMy": "ဂုဏ်ယူဝင့်ကြွားမှု",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 誇り (Pride / boast)."
      },
      {
        "word": "誇り取り戻",
        "reading": "ほこりをとりもどす",
        "meaningEn": "Regaining dignity and self-pride",
        "meaningMy": "ဂုဏ်သိက္ခာကိုပြန်လည်ရယူခြင်း",
        "sentenceJa": "現場に残された動かぬ証拠から見て、彼が主犯であることは相違ない。",
        "sentenceEn": "Example context featuring 誇り取り戻 (Regaining dignity and self-pride)."
      }
    ]
  },
  "挫": {
    "char": "挫",
    "level": "N3",
    "strokes": 10,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "坐",
        "name": "すわる",
        "meaningEn": "Sit"
      },
      {
        "char": "从",
        "name": "したがう",
        "meaningEn": "Two People"
      }
    ],
    "onyomi": [
      "ザ",
      "サ"
    ],
    "kunyomi": [
      "くじ・く",
      "くじ・ける"
    ],
    "meaningEn": "Crush, Break, Sprain",
    "meaningMy": "စိတ်ဓာတ်ကျရှုံးခြင်း / အဆစ်လွဲခြင်း",
    "examples": [
      {
        "word": "挫折",
        "reading": "ざせつ",
        "meaningEn": "Setback / breakdown",
        "meaningMy": "အရှုံးပေးလက်လျှော့ရခြင်း",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 挫折 (Setback / breakdown)."
      },
      {
        "word": "頓挫する",
        "reading": "とんざする",
        "meaningEn": "To be frustrated / stumble midway",
        "meaningMy": "လမ်းခုလတ်တွင်ပျက်ပြားရပ်တန့်သည်",
        "sentenceJa": "標高が高くなるにしたがって、気温と気圧が徐々に低下していく。",
        "sentenceEn": "Example context featuring 頓挫する (To be frustrated / stumble midway)."
      }
    ]
  },
  "賞": {
    "char": "賞",
    "level": "N2",
    "strokes": 15,
    "radical": "貝",
    "radicalName": "かい",
    "radicalMeaning": "Shell / Money",
    "components": [
      {
        "char": "尚",
        "name": "なお",
        "meaningEn": "Esteem"
      },
      {
        "char": "⺌",
        "name": "しょうかんむり",
        "meaningEn": "Small top"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "ほ・める"
    ],
    "meaningEn": "Prize, Reward, Praise",
    "meaningMy": "ဆုလာဘ် / ချီးမြှင့်ခြင်း",
    "examples": [
      {
        "word": "賞与",
        "reading": "しょうよ",
        "meaningEn": "Bonus payment",
        "meaningMy": "အပိုဆုကြေး / ဘောနပ်စ်",
        "sentenceJa": "最近の若者は、スマートフォンの画面ばかり見て内向的になりがちな傾向がある。",
        "sentenceEn": "Example context featuring 賞与 (Bonus payment)."
      },
      {
        "word": "鑑賞",
        "reading": "かんしょう",
        "meaningEn": "Art appreciation",
        "meaningMy": "အနုပညာခံစားကြည်နူးခြင်း",
        "sentenceJa": "留学生を対象とした、日本文化を分かりやすく紹介する初心者向けガイドブックを作成した。",
        "sentenceEn": "Example context featuring 鑑賞 (Art appreciation)."
      },
      {
        "word": "賞味期限",
        "reading": "しょうみきげん",
        "meaningEn": "Best-before date for optimum taste",
        "meaningMy": "အရသာအကောင်းဆုံးခံနိုင်သည့်ရက်စွဲ",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 賞味期限 (Best-before date for optimum taste)."
      }
    ]
  },
  "顧": {
    "char": "顧",
    "level": "N2",
    "strokes": 21,
    "radical": "頁",
    "radicalName": "おおがい",
    "radicalMeaning": "Head / Page",
    "components": [
      {
        "char": "雇",
        "name": "やとう",
        "meaningEn": "Employ"
      },
      {
        "char": "戸",
        "name": "と",
        "meaningEn": "Door"
      },
      {
        "char": "隹",
        "name": "とり",
        "meaningEn": "Bird"
      }
    ],
    "onyomi": [
      "コ"
    ],
    "kunyomi": [
      "かえり・みる"
    ],
    "meaningEn": "Look Back, Review, Examine Oneself",
    "meaningMy": "ပြန်လည်သုံးသပ်ခြင်း / အကြံပေး",
    "examples": [
      {
        "word": "顧問",
        "reading": "こもん",
        "meaningEn": "Advisor / consultant",
        "meaningMy": "အကြံပေးပုဂ္ဂိုလ်",
        "sentenceJa": "綿密な調査と分析を重ねた結果、全員が納得できる最終的な結論に至った。",
        "sentenceEn": "Example context featuring 顧問 (Advisor / consultant)."
      },
      {
        "word": "顧客",
        "reading": "こきゃく",
        "meaningEn": "Customer / patron",
        "meaningMy": "ဖောက်သည်ဧည့်သည်",
        "sentenceJa": "深夜勤務の工場では、安全確保のため8時間ごとに作業員が交替する。",
        "sentenceEn": "Example context featuring 顧客 (Customer / patron)."
      },
      {
        "word": "顧みる",
        "reading": "かえりみる",
        "meaningEn": "To look back upon / reflect on history",
        "meaningMy": "အတိတ်သမိုင်းကိုပြန်လည်သုံးသပ်သည်",
        "sentenceJa": "客観的な調査結果に基づいて、経営方針の大幅な見直しを行った。",
        "sentenceEn": "Example context featuring 顧みる (To look back upon / reflect on history)."
      }
    ]
  },
  "献": {
    "char": "献",
    "level": "N2",
    "strokes": 13,
    "radical": "犬",
    "radicalName": "いぬ",
    "radicalMeaning": "Dog",
    "components": [
      {
        "char": "南",
        "name": "みなみ",
        "meaningEn": "South"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      }
    ],
    "onyomi": [
      "ケン",
      "コン"
    ],
    "kunyomi": [
      "たてまつ・る"
    ],
    "meaningEn": "Offering, Counter For Drinks, Present",
    "meaningMy": "ဆက်ကပ်ပေးလှူခြင်း / ကိုးကားစာတမ်း",
    "examples": [
      {
        "word": "参考文献",
        "reading": "さんこうぶんけん",
        "meaningEn": "Reference literature",
        "meaningMy": "ကိုးကားကျမ်းစာရင်း",
        "sentenceJa": "綿密な調査と分析を重ねた結果、全員が納得できる最終的な結論に至った。",
        "sentenceEn": "Example context featuring 参考文献 (Reference literature)."
      },
      {
        "word": "献身支援",
        "reading": "けんしんてきしえん",
        "meaningEn": "Devoted self-sacrificing support",
        "meaningMy": "ကိုယ်ကျိုးစွန့်အနစ်နာခံကူညီမှု",
        "sentenceJa": "現場に残された動かぬ証拠から見て、彼が主犯であることは相違ない。",
        "sentenceEn": "Example context featuring 献身支援 (Devoted self-sacrificing support)."
      },
      {
        "word": "貢献",
        "reading": "こうけん",
        "meaningEn": "contribution",
        "meaningMy": "အကျိုးပြုထောက်ပံ့မှု",
        "sentenceJa": "徹底した品質検査を抜きにしては、欠陥品を市場から完全に排除することは不可能だ。",
        "sentenceEn": "Example context featuring 貢献 (contribution)."
      }
    ]
  },
  "位": {
    "char": "位",
    "level": "N3",
    "strokes": 7,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "立",
        "name": "たつ",
        "meaningEn": "Stand"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "イ"
    ],
    "kunyomi": [
      "くらい",
      "ぐらい"
    ],
    "meaningEn": "Rank, Grade, Throne",
    "meaningMy": "ရာထူးအဆင့် / နေရာ",
    "examples": [
      {
        "word": "単位認定",
        "reading": "たんいにんてい",
        "meaningEn": "Credit recognition",
        "meaningMy": "ယူနစ်အသိအမှတ်ပြုခြင်း",
        "sentenceJa": "これほど明確な証拠がある以上、会社側の判断を受け入れざるを得ない。",
        "sentenceEn": "Example context featuring 単位認定 (Credit recognition)."
      },
      {
        "word": "各位",
        "reading": "かくい",
        "meaningEn": "To all concerned / Ladies and gentlemen",
        "meaningMy": "သက်ဆိုင်သူလူကြီးမင်းများခင်ဗျာ",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 各位 (To all concerned / Ladies and gentlemen)."
      },
      {
        "word": "同位体",
        "reading": "どういたい",
        "meaningEn": "Isotope element variant",
        "meaningMy": "အိုင်ဆိုတုပ်ဒြပ်စင်",
        "sentenceJa": "今月末日を限りに、創業から半世紀続いた老舗喫茶店が閉店することになった。",
        "sentenceEn": "Example context featuring 同位体 (Isotope element variant)."
      }
    ]
  },
  "准": {
    "char": "准",
    "level": "N2",
    "strokes": 10,
    "radical": "冫",
    "radicalName": "にすい",
    "radicalMeaning": "Ice",
    "components": [
      {
        "char": "冫",
        "name": "にすい",
        "meaningEn": "Ice"
      },
      {
        "char": "隹",
        "name": "とり",
        "meaningEn": "Bird"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      }
    ],
    "onyomi": [
      "ジュン"
    ],
    "kunyomi": [],
    "meaningEn": "Quasi-, Semi-, Associate",
    "meaningMy": "တွဲဖက် / အတည်ပြုခြင်း",
    "examples": [
      {
        "word": "准教授",
        "reading": "じゅんきょうじゅ",
        "meaningEn": "Associate professor",
        "meaningMy": "တွဲဖက်ပါမောက္ခ",
        "sentenceJa": "これほど明確な証拠がある以上、会社側の判断を受け入れざるを得ない。",
        "sentenceEn": "Example context featuring 准教授 (Associate professor)."
      },
      {
        "word": "批准",
        "reading": "ひじゅん",
        "meaningEn": "Ratification of treaty",
        "meaningMy": "သဘောတူစာချုပ်အတည်ပြုခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 批准 (Ratification of treaty)."
      },
      {
        "word": "批准する",
        "reading": "ひじゅんする",
        "meaningEn": "To ratify treaty document",
        "meaningMy": "သဘောတူစာချုပ်ကိုအတည်ပြုသည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 批准する (To ratify treaty document)."
      }
    ]
  },
  "聴": {
    "char": "聴",
    "level": "N2",
    "strokes": 17,
    "radical": "耳",
    "radicalName": "みみ",
    "radicalMeaning": "Ear",
    "components": [
      {
        "char": "耳",
        "name": "みみ",
        "meaningEn": "Ear"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "罒",
        "name": "あみがしら",
        "meaningEn": "Net"
      }
    ],
    "onyomi": [
      "チョウ",
      "テイ"
    ],
    "kunyomi": [
      "き・く",
      "ゆる・す"
    ],
    "meaningEn": "Listen, Headstrong, Naughty",
    "meaningMy": "အာရုံစိုက်နားထောင်ခြင်း",
    "examples": [
      {
        "word": "視聴率",
        "reading": "しちょうりつ",
        "meaningEn": "Viewership audience rating",
        "meaningMy": "ကြည့်ရှုသူပရိသတ်နှုန်း",
        "sentenceJa": "国際フォーラムの開催に際して、世界各国から著名な専門家が集まった。",
        "sentenceEn": "Example context featuring 視聴率 (Viewership audience rating)."
      },
      {
        "word": "聴力",
        "reading": "ちょうりょく",
        "meaningEn": "Hearing ability",
        "meaningMy": "အကြားအာရုံစွမ်းရည်",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 聴力 (Hearing ability)."
      },
      {
        "word": "傍聴",
        "reading": "ぼうちょう",
        "meaningEn": "Attending court trial as auditor",
        "meaningMy": "တရားခွင်နားထောင်ခွင့်",
        "sentenceJa": "時代の急速な変化とともに、従来の生活様式は大きな変遷を遂げてきた。",
        "sentenceEn": "Example context featuring 傍聴 (Attending court trial as auditor)."
      }
    ]
  },
  "溶": {
    "char": "溶",
    "level": "N2",
    "strokes": 13,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "容",
        "name": "いれる",
        "meaningEn": "Contain"
      },
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      }
    ],
    "onyomi": [
      "ヨウ"
    ],
    "kunyomi": [
      "と・ける",
      "と・かす",
      "と・く"
    ],
    "meaningEn": "Melt, Dissolve, Thaw",
    "meaningMy": "အရည်ပျော်ခြင်း / ပေါင်းစပ်ခြင်း",
    "examples": [
      {
        "word": "溶け込む",
        "reading": "とけこむ",
        "meaningEn": "To melt into / blend in community",
        "meaningMy": "လိုက်လျောညီထွေပေါင်းစပ်သည်",
        "sentenceJa": "煙が充満する建物から、何とかして脱出しようとする人々が非常口へ殺到した。",
        "sentenceEn": "Example context featuring 溶け込む (To melt into / blend in community)."
      },
      {
        "word": "溶解",
        "reading": "ようかい",
        "meaningEn": "Dissolution / melting",
        "meaningMy": "ပျော်ဝင်ခြင်း",
        "sentenceJa": "社会の公正さを維持するために、福祉制度の改革を進めるべきだ。",
        "sentenceEn": "Example context featuring 溶解 (Dissolution / melting)."
      },
      {
        "word": "溶岩",
        "reading": "ようがん",
        "meaningEn": "Lava",
        "meaningMy": "ချော်ရည်",
        "sentenceJa": "現代社会において、地球環境の保護と経済活動の両立は最重要の課題である。",
        "sentenceEn": "Example context featuring 溶岩 (Lava)."
      }
    ]
  },
  "嘆": {
    "char": "嘆",
    "level": "N2",
    "strokes": 13,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "夫",
        "name": "おっと",
        "meaningEn": "Husband"
      }
    ],
    "onyomi": [
      "タン"
    ],
    "kunyomi": [
      "なげ・く",
      "なげ・かわしい"
    ],
    "meaningEn": "Sigh, Lament, Moan",
    "meaningMy": "သက်ပြင်းချညည်းညူခြင်း",
    "examples": [
      {
        "word": "嘆かわしい",
        "reading": "なげかわしい",
        "meaningEn": "Lamentable / deplorable",
        "meaningMy": "စိတ်မကောင်းညည်းတွားဖွယ်သော",
        "sentenceJa": "急な悪天候のせいで、楽しみにしていたサッカーの試合が延期になってしまった。",
        "sentenceEn": "Example context featuring 嘆かわしい (Lamentable / deplorable)."
      },
      {
        "word": "驚嘆",
        "reading": "きょうたん",
        "meaningEn": "wonder / admiration",
        "meaningMy": "အံ့ဩချီးကျူးခြင်း",
        "sentenceJa": "静まり返った夜の森から奇妙な物音が聞こえてきたかと思ったら、野鳥が飛び立った。",
        "sentenceEn": "Example context featuring 驚嘆 (wonder / admiration)."
      },
      {
        "word": "嘆願",
        "reading": "たんがん",
        "meaningEn": "Petition / appeal for mercy",
        "meaningMy": "အသနားခံစာတင်သွင်းခြင်း",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 嘆願 (Petition / appeal for mercy)."
      }
    ]
  },
  "甚": {
    "char": "甚",
    "level": "N2",
    "strokes": 9,
    "radical": "甘",
    "radicalName": "あまい",
    "radicalMeaning": "Sweet",
    "components": [
      {
        "char": "甘",
        "name": "あまい",
        "meaningEn": "Sweet"
      },
      {
        "char": "廿",
        "name": "にじゅう",
        "meaningEn": "Twenty"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "ジン"
    ],
    "kunyomi": [
      "はなは・だ",
      "はなは・だしい"
    ],
    "meaningEn": "Tremendously, Very, Great",
    "meaningMy": "အလွန်အကျွံ / ကြီးမားပြင်းထန်သော",
    "examples": [
      {
        "word": "甚だしい",
        "reading": "はなはだしい",
        "meaningEn": "Extreme / severe",
        "meaningMy": "အလွန်အကျွံဆိုးရွားသော",
        "sentenceJa": "急な悪天候のせいで、楽しみにしていたサッカーの試合が延期になってしまった。",
        "sentenceEn": "Example context featuring 甚だしい (Extreme / severe)."
      },
      {
        "word": "甚大",
        "reading": "じんだい",
        "meaningEn": "Immense / Enormous (damage)",
        "meaningMy": "ကြီးမားပြင်းထန်သော (ပျက်စီးမှု)",
        "sentenceJa": "新事業の立ち上げ直後で、チーム全体がやや緊張気味である。",
        "sentenceEn": "Example context featuring 甚大 (Immense / Enormous (damage))."
      },
      {
        "word": "激甚",
        "reading": "げきじん",
        "meaningEn": "Severe / Intense / Catastrophic",
        "meaningMy": "အလွန်ပြင်းထန်ဆိုးရွားသော",
        "sentenceJa": "為替レートの変動に伴って、輸入原材料の調達コストが依然として不安定だ。",
        "sentenceEn": "Example context featuring 激甚 (Severe / Intense / Catastrophic)."
      }
    ]
  },
  "芸": {
    "char": "芸",
    "level": "N2",
    "strokes": 7,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "云",
        "name": "いう",
        "meaningEn": "Say"
      },
      {
        "char": "二",
        "name": "ふた",
        "meaningEn": "Two"
      }
    ],
    "onyomi": [
      "ゲイ",
      "ウン"
    ],
    "kunyomi": [
      "う・える",
      "のり",
      "わざ"
    ],
    "meaningEn": "Technique, Art, Craft",
    "meaningMy": "အနုပညာစွမ်းရည် / ဖျော်ဖြေရေး",
    "examples": [
      {
        "word": "芸能",
        "reading": "げいのう",
        "meaningEn": "Public entertainment / performing arts",
        "meaningMy": "ဖျော်ဖြေရေးအနုပညာ",
        "sentenceJa": "体力の限界を感じたときは、無理をせずに休息を取るほかない。",
        "sentenceEn": "Example context featuring 芸能 (Public entertainment / performing arts)."
      },
      {
        "word": "陶芸",
        "reading": "とうげい",
        "meaningEn": "Ceramic art / pottery",
        "meaningMy": "မြေထည်အိုးလုပ်ငန်း",
        "sentenceJa": "体力の限界を感じたときは、無理をせずに休息を取るほかない。",
        "sentenceEn": "Example context featuring 陶芸 (Ceramic art / pottery)."
      },
      {
        "word": "園芸",
        "reading": "えんげい",
        "meaningEn": "Gardening / horticulture",
        "meaningMy": "ဥယျာဉ်ခြံစိုက်ပျိုးရေး",
        "sentenceJa": "天然資源の枯渇を防ぐため、再生可能エネルギーの技術開発が急速に進められている。",
        "sentenceEn": "Example context featuring 園芸 (Gardening / horticulture)."
      }
    ]
  },
  "竜": {
    "char": "竜",
    "level": "N2",
    "strokes": 10,
    "radical": "竜",
    "radicalName": "りゅう",
    "radicalMeaning": "Dragon",
    "components": [
      {
        "char": "立",
        "name": "たつ",
        "meaningEn": "Stand"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "リュウ",
      "リョウ",
      "ロウ"
    ],
    "kunyomi": [
      "たつ",
      "いせ"
    ],
    "meaningEn": "Dragon, Imperial",
    "meaningMy": "နဂါး / လေဆင်နှာမောင်း",
    "examples": [
      {
        "word": "竜巻",
        "reading": "たつまき",
        "meaningEn": "Tornado / waterspout",
        "meaningMy": "လေဆင်နှာမောင်း",
        "sentenceJa": "契約書の内容を細部まで確認した上で、正式に署名を行った。",
        "sentenceEn": "Example context featuring 竜巻 (Tornado / waterspout)."
      },
      {
        "word": "竜頭蛇尾",
        "reading": "りゅうとうだび",
        "meaningEn": "Starting with bang ending with whimper",
        "meaningMy": "အစကောင်းပြီးအဆုံးမလှသောအရာ",
        "sentenceJa": "大都市への人口集中が進む一方で、過疎に悩む地方の衰退が顕著になっている。",
        "sentenceEn": "Example context featuring 竜頭蛇尾 (Starting with bang ending with whimper)."
      },
      {
        "word": "画竜点睛",
        "reading": "がりょうてんせい",
        "meaningEn": "Adding the final finishing crowning touch",
        "meaningMy": "နဂါးပုံဆွဲ၍နောက်ဆုံးမျက်လုံးထည့်သွင်းခြင်း",
        "sentenceJa": "大都市への人口集中が進む一方で、過疎に悩む地方の衰退が顕著になっている。",
        "sentenceEn": "Example context featuring 画竜点睛 (Adding the final finishing crowning touch)."
      }
    ]
  },
  "抗": {
    "char": "抗",
    "level": "N2",
    "strokes": 7,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "亢",
        "name": "たかぶる",
        "meaningEn": "High Spirits"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "コウ"
    ],
    "kunyomi": [
      "あらが・う"
    ],
    "meaningEn": "Confront, Resist, Defy",
    "meaningMy": "ခုခံတွန်းလှန်ခြင်း",
    "examples": [
      {
        "word": "抗体",
        "reading": "こうたい",
        "meaningEn": "Antibody",
        "meaningMy": "ပဋိပစ္စည်း",
        "sentenceJa": "社会の公正さを維持するために、福祉制度の改革を進めるべきだ。",
        "sentenceEn": "Example context featuring 抗体 (Antibody)."
      },
      {
        "word": "抗体医薬",
        "reading": "こうたいいやく",
        "meaningEn": "Antibody therapeutic drug",
        "meaningMy": "ပဋိပစ္စည်းအခြေခံဆေးဝါး",
        "sentenceJa": "情熱と健康さえあれば、どんな困難な試練も乗り越えることができる。",
        "sentenceEn": "Example context featuring 抗体医薬 (Antibody therapeutic drug)."
      },
      {
        "word": "磁気抵抗",
        "reading": "じきていこう",
        "meaningEn": "Magnetoresistance magnetic effect",
        "meaningMy": "သံလိုက်ဓာတ်ခုခံမှု",
        "sentenceJa": "情熱と健康さえあれば、どんな困難な試練も乗り越えることができる。",
        "sentenceEn": "Example context featuring 磁気抵抗 (Magnetoresistance magnetic effect)."
      }
    ]
  },
  "種": {
    "char": "種",
    "level": "N3",
    "strokes": 14,
    "radical": "禾",
    "radicalName": "のぎへん",
    "radicalMeaning": "Grain",
    "components": [
      {
        "char": "禾",
        "name": "のぎへん",
        "meaningEn": "Grain"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "シュ"
    ],
    "kunyomi": [
      "たね",
      "ぐさ"
    ],
    "meaningEn": "Species, Kind, Class",
    "meaningMy": "မျိုးစိတ် / အမျိုးအစား / ကာကွယ်ဆေး",
    "examples": [
      {
        "word": "予防接種",
        "reading": "よぼうせっしゅ",
        "meaningEn": "Vaccination injection",
        "meaningMy": "ကာကွယ်ဆေးထိုးခြင်း",
        "sentenceJa": "社会の公正さを維持するために、福祉制度の改革を進めるべきだ。",
        "sentenceEn": "Example context featuring 予防接種 (Vaccination injection)."
      },
      {
        "word": "種類",
        "reading": "しゅるい",
        "meaningEn": "shurui",
        "meaningMy": "အမျိုးအစား",
        "sentenceJa": "具体的な計画を立てることで、作業の進み具合が格段に良くなります。",
        "sentenceEn": "Example context featuring 種類 (shurui)."
      },
      {
        "word": "外来種",
        "reading": "がいらいしゅ",
        "meaningEn": "Invasive alien species",
        "meaningMy": "ပြင်ပမှရောက်လာသောအဖျက်မျိုးစိတ်",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 外来種 (Invasive alien species)."
      }
    ]
  },
  "製": {
    "char": "製",
    "level": "N2",
    "strokes": 14,
    "radical": "衣",
    "radicalName": "ころも",
    "radicalMeaning": "Clothes",
    "components": [
      {
        "char": "制",
        "name": "せい",
        "meaningEn": "System"
      },
      {
        "char": "牛",
        "name": "うし",
        "meaningEn": "Cow"
      },
      {
        "char": "巾",
        "name": "はば",
        "meaningEn": "Cloth / Towel"
      }
    ],
    "onyomi": [
      "セイ"
    ],
    "kunyomi": [],
    "meaningEn": "Made In..., Manufacture",
    "meaningMy": "ထုတ်လုပ်ခြင်း / ပြုလုပ်ခြင်း",
    "examples": [
      {
        "word": "製造",
        "reading": "せいぞう",
        "meaningEn": "manufacturing; production; fabrication",
        "meaningMy": "ထုတ်လုပ်မှု/ကုန်ထုတ်လုပ်ခြင်း",
        "sentenceJa": "新工場の建設により、精密電子部品の製造能力が大幅に向上した。",
        "sentenceEn": "Example context featuring 製造 (manufacturing; production; fabrication)."
      },
      {
        "word": "燻製",
        "reading": "くんせい",
        "meaningEn": "Smoked food / smoking",
        "meaningMy": "မီးခိုးကြပ်တိုက်အစားအစာ",
        "sentenceJa": "天然資源の枯渇を防ぐため、再生可能エネルギーの技術開発が急速に進められている。",
        "sentenceEn": "Example context featuring 燻製 (Smoked food / smoking)."
      },
      {
        "word": "半導体製造",
        "reading": "はんどうたいせいぞう",
        "meaningEn": "Semiconductor manufacturing",
        "meaningMy": "ဆီမီးကွန်ဒပ်တာထုတ်လုပ်မှု",
        "sentenceJa": "台風の被害は家屋の損壊ばかりか、インフラの寸断にまで及んだ。",
        "sentenceEn": "Example context featuring 半導体製造 (Semiconductor manufacturing)."
      }
    ]
  },
  "捜": {
    "char": "捜",
    "level": "N2",
    "strokes": 10,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "叟",
        "name": "おきな",
        "meaningEn": "Old Person"
      },
      {
        "char": "申",
        "name": "もうす",
        "meaningEn": "Have The Honor To"
      }
    ],
    "onyomi": [
      "ソウ",
      "シュ",
      "シュウ"
    ],
    "kunyomi": [
      "さが・す"
    ],
    "meaningEn": "Search, Look For, Locate",
    "meaningMy": "ရှာဖွေစစ်ဆေးခြင်း",
    "examples": [
      {
        "word": "捜査",
        "reading": "そうさ",
        "meaningEn": "Criminal investigation",
        "meaningMy": "ရာဇဝတ်စုံစမ်းစစ်ဆေးမှု",
        "sentenceJa": "客観的な評価基準に基づいて、全社員の業績を公平に査定する。",
        "sentenceEn": "Example context featuring 捜査 (Criminal investigation)."
      },
      {
        "word": "家宅捜索",
        "reading": "かたくそうさく",
        "meaningEn": "Domiciliary house search raid",
        "meaningMy": "နေအိမ်ရှာဖွေစီးနင်းမှု",
        "sentenceJa": "受講生の習熟度に応じて、初級から上級まで柔軟な指導クラスを編成した。",
        "sentenceEn": "Example context featuring 家宅捜索 (Domiciliary house search raid)."
      },
      {
        "word": "捜索差押",
        "reading": "そうさくさしおさえ",
        "meaningEn": "Search and seizure",
        "meaningMy": "ရှာဖွေသိမ်းဆည်းခြင်း",
        "sentenceJa": "最近は慢性的な睡眠不足で疲労気味のため、仕事の能率が落ちている。",
        "sentenceEn": "Example context featuring 捜索差押 (Search and seizure)."
      }
    ]
  },
  "逮": {
    "char": "逮",
    "level": "N2",
    "strokes": 11,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "隶",
        "name": "たい",
        "meaningEn": "Extend"
      },
      {
        "char": "⺕",
        "name": "しんにょう",
        "meaningEn": "Road / Walk"
      },
      {
        "char": "氺",
        "name": "したみず",
        "meaningEn": "Water bottom"
      }
    ],
    "onyomi": [
      "タイ"
    ],
    "kunyomi": [],
    "meaningEn": "Apprehend, Chase",
    "meaningMy": "ဖမ်းဆီးထိန်းသိမ်းခြင်း",
    "examples": [
      {
        "word": "逮捕",
        "reading": "たいほ",
        "meaningEn": "Arrest / apprehension",
        "meaningMy": "ဖမ်းဆီးထိန်းသိမ်းခြင်း",
        "sentenceJa": "客観的な評価基準に基づいて、全社員の業績を公平に査定する。",
        "sentenceEn": "Example context featuring 逮捕 (Arrest / apprehension)."
      },
      {
        "word": "逮捕状",
        "reading": "たいほじょう",
        "meaningEn": "Arrest warrant",
        "meaningMy": "ဖမ်းဝရမ်းစာ",
        "sentenceJa": "短期間での過剰な成果を求めるあまり、深夜までの過酷な労働で心身の疲労が蓄積した。",
        "sentenceEn": "Example context featuring 逮捕状 (Arrest warrant)."
      }
    ]
  },
  "築": {
    "char": "築",
    "level": "N2",
    "strokes": 16,
    "radical": "竹",
    "radicalName": "たけ",
    "radicalMeaning": "Bamboo",
    "components": [
      {
        "char": "筑",
        "name": "ちく",
        "meaningEn": "An Ancient Musical Instrument"
      },
      {
        "char": "竹",
        "name": "たけ",
        "meaningEn": "Bamboo"
      },
      {
        "char": "工",
        "name": "こう",
        "meaningEn": "Craft"
      }
    ],
    "onyomi": [
      "チク"
    ],
    "kunyomi": [
      "きず・く"
    ],
    "meaningEn": "Fabricate, Build, Construct",
    "meaningMy": "ဆောက်လုပ်တည်ဆောက်ခြင်း",
    "examples": [
      {
        "word": "建築",
        "reading": "けんちく",
        "meaningEn": "Architecture / building",
        "meaningMy": "ဗိသုကာလက်ရာ",
        "sentenceJa": "客観的な評価基準に基づいて、全社員の業績を公平に査定する。",
        "sentenceEn": "Example context featuring 建築 (Architecture / building)."
      },
      {
        "word": "築年数",
        "reading": "ちくねんすう",
        "meaningEn": "Age of building since built",
        "meaningMy": "တိုက်တည်ဆောက်ထားသည့်သက်တမ်းနှစ်",
        "sentenceJa": "最近の若い世代の会話では、多くの略語や言葉の省略が話題になっています。",
        "sentenceEn": "Example context featuring 築年数 (Age of building since built)."
      },
      {
        "word": "構築",
        "reading": "こうちく",
        "meaningEn": "Construction / Building up",
        "meaningMy": "စနစ်တကျတည်ဆောက်ခြင်း",
        "sentenceJa": "実証実験の成果に基づいて開発された新薬が、臨床試験の最終段階に入った。",
        "sentenceEn": "Example context featuring 構築 (Construction / Building up)."
      }
    ]
  },
  "培": {
    "char": "培",
    "level": "N2",
    "strokes": 11,
    "radical": "土",
    "radicalName": "つち",
    "radicalMeaning": "Earth",
    "components": [
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "咅",
        "name": "つばをはいていなむ",
        "meaningEn": "To Spit Out"
      },
      {
        "char": "立",
        "name": "たつ",
        "meaningEn": "Stand"
      }
    ],
    "onyomi": [
      "バイ"
    ],
    "kunyomi": [
      "つちか・う"
    ],
    "meaningEn": "Cultivate, Foster",
    "meaningMy": "စိုက်ပျိုးပြုစုပျိုးထောင်ခြင်း",
    "examples": [
      {
        "word": "有機栽培",
        "reading": "ゆうきさいばい",
        "meaningEn": "Organic farming cultivation",
        "meaningMy": "သဘာဝမြေဩဇာသုံးစိုက်ပျိုးမှု",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 有機栽培 (Organic farming cultivation)."
      },
      {
        "word": "培う",
        "reading": "つちかう",
        "meaningEn": "To cultivate / nurture talent",
        "meaningMy": "ပျိုးထောင်မွေးမြူသည်",
        "sentenceJa": "客観的な調査結果に基づいて、経営方針の大幅な見直しを行った。",
        "sentenceEn": "Example context featuring 培う (To cultivate / nurture talent)."
      },
      {
        "word": "組織培養",
        "reading": "そしきばいよう",
        "meaningEn": "Tissue culture propagation",
        "meaningMy": "တစ်ရှူးမျိုးပွားမွေးမြူခြင်း",
        "sentenceJa": "契約書に調印したものの、相手側の誠意には依然として疑念が残る。",
        "sentenceEn": "Example context featuring 組織培養 (Tissue culture propagation)."
      }
    ]
  },
  "繊": {
    "char": "繊",
    "level": "N2",
    "strokes": 17,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "戈",
        "name": "ほこ",
        "meaningEn": "Halberd"
      }
    ],
    "onyomi": [
      "セン"
    ],
    "kunyomi": [],
    "meaningEn": "Slender, Fine, Thin Kimono",
    "meaningMy": "သိမ်မွေ့နူးညံ့သော / အမျှင်",
    "examples": [
      {
        "word": "繊維",
        "reading": "せんい",
        "meaningEn": "Fiber / textile filament",
        "meaningMy": "အမျှင်ဓာတ် / အထည်အလိပ်မျှင်",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 繊維 (Fiber / textile filament)."
      },
      {
        "word": "合成繊維",
        "reading": "ごうせいせんい",
        "meaningEn": "Synthetic synthetic fibers",
        "meaningMy": "ဓာတုချည်မျှင်တု",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 合成繊維 (Synthetic synthetic fibers)."
      },
      {
        "word": "食物繊維",
        "reading": "しょくもつせんい",
        "meaningEn": "Dietary roughage fiber",
        "meaningMy": "အစာချေဖျက်လွယ်သောအမျှင်ဓာတ်",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 食物繊維 (Dietary roughage fiber)."
      }
    ]
  },
  "皮": {
    "char": "皮",
    "level": "N2",
    "strokes": 5,
    "radical": "皮",
    "radicalName": "けがわ",
    "radicalMeaning": "Skin",
    "components": [
      {
        "char": "皮",
        "name": "けがわ",
        "meaningEn": "Skin"
      }
    ],
    "onyomi": [
      "ヒ"
    ],
    "kunyomi": [
      "かわ"
    ],
    "meaningEn": "Pelt, Skin, Hide",
    "meaningMy": "အရေပြား / သားမွေး",
    "examples": [
      {
        "word": "毛皮",
        "reading": "けがわ",
        "meaningEn": "Fur / pelt",
        "meaningMy": "သားမွေးထည်",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 毛皮 (Fur / pelt)."
      },
      {
        "word": "脱皮",
        "reading": "だっぴ",
        "meaningEn": "Ecdysis / shedding skin / molting",
        "meaningMy": "အရေခွံလဲခြင်း",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 脱皮 (Ecdysis / shedding skin / molting)."
      },
      {
        "word": "皮膚科",
        "reading": "ひふか",
        "meaningEn": "Dermatology skin clinic",
        "meaningMy": "အရေပြားရောဂါကုဆေးခန်း",
        "sentenceJa": "最近の若い世代の会話では、多くの略語や言葉の省略が話題になっています。",
        "sentenceEn": "Example context featuring 皮膚科 (Dermatology skin clinic)."
      }
    ]
  },
  "嘲": {
    "char": "嘲",
    "level": "N3",
    "strokes": 15,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "朝",
        "name": "あさ",
        "meaningEn": "Morning"
      },
      {
        "char": "𠦝",
        "name": "𠦝",
        "meaningEn": "Component"
      }
    ],
    "onyomi": [
      "チョウ",
      "トウ"
    ],
    "kunyomi": [
      "あざけ・る"
    ],
    "meaningEn": "Ridicule, Insult",
    "meaningMy": "လှောင်ပြောင်သရော်ခြင်း",
    "examples": [
      {
        "word": "嘲笑",
        "reading": "ちょうしょう",
        "meaningEn": "Scornful laugh / sneer",
        "meaningMy": "လှောင်ပြောင်ရယ်မောခြင်း",
        "sentenceJa": "どんなに困難な状況であっても、決して諦めずに努力を続ける。",
        "sentenceEn": "Example context featuring 嘲笑 (Scornful laugh / sneer)."
      },
      {
        "word": "嘲る",
        "reading": "あざける",
        "meaningEn": "To sneer at / scoff / ridicule",
        "meaningMy": "လှောင်ပြောင်ကဲ့ရဲ့သည်",
        "sentenceJa": "客観的な調査結果に基づいて、経営方針の大幅な見直しを行った。",
        "sentenceEn": "Example context featuring 嘲る (To sneer at / scoff / ridicule)."
      },
      {
        "word": "嘲笑う",
        "reading": "あざわらう",
        "meaningEn": "To sneer at / mock cynically",
        "meaningMy": "လှောင်ပြုံးပြုံးကာကဲ့ရဲ့သည်",
        "sentenceJa": "自分の体力が続く限り、力の限り全力で走り抜く覚悟だ。",
        "sentenceEn": "Example context featuring 嘲笑う (To sneer at / mock cynically)."
      }
    ]
  },
  "商": {
    "char": "商",
    "level": "N3",
    "strokes": 11,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "立",
        "name": "たつ",
        "meaningEn": "Stand"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "冏",
        "name": "あきらか",
        "meaningEn": "Light"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "あきな・う"
    ],
    "meaningEn": "Make A Deal, Selling, Dealing In",
    "meaningMy": "ကုန်သွယ်ရောင်းဝယ်ခြင်း",
    "examples": [
      {
        "word": "商店街",
        "reading": "しょうてんがい",
        "meaningEn": "Shopping district arcade",
        "meaningMy": "စျေးဆိုင်တန်းလမ်းမ",
        "sentenceJa": "どんなに困難な状況であっても、決して諦めずに努力を続ける。",
        "sentenceEn": "Example context featuring 商店街 (Shopping district arcade)."
      },
      {
        "word": "商標権",
        "reading": "しょうひょうけん",
        "meaningEn": "Trademark brand rights",
        "meaningMy": "ကုန်အမှတ်တံဆိပ်မူပိုင်ခွင့်",
        "sentenceJa": "昨年度の業績に比べて、今年度は輸出事業が著しい伸びを見せている。",
        "sentenceEn": "Example context featuring 商標権 (Trademark brand rights)."
      },
      {
        "word": "商標登録",
        "reading": "しょうひょうとうろく",
        "meaningEn": "Trademark brand registration",
        "meaningMy": "ကုန်အမှတ်တံဆိပ်မှတ်ပုံတင်ခြင်း",
        "sentenceJa": "現場で働く労働者の立場からすれば、労働環境の改善こそが最優先の課題である。",
        "sentenceEn": "Example context featuring 商標登録 (Trademark brand registration)."
      }
    ]
  },
  "周": {
    "char": "周",
    "level": "N2",
    "strokes": 8,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      },
      {
        "char": "吉",
        "name": "よし",
        "meaningEn": "Good Luck"
      },
      {
        "char": "士",
        "name": "さむらい",
        "meaningEn": "Gentleman"
      }
    ],
    "onyomi": [
      "シュウ"
    ],
    "kunyomi": [
      "まわ・り"
    ],
    "meaningEn": "Circumference, Circuit, Lap",
    "meaningMy": "ပတ်လည် / ပတ်ဝန်းကျင်",
    "examples": [
      {
        "word": "歯周病",
        "reading": "ししゅうびょう",
        "meaningEn": "Periodontal gum disease",
        "meaningMy": "သွားဖုံးရောဂါ",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 歯周病 (Periodontal gum disease)."
      },
      {
        "word": "周波数",
        "reading": "しゅうはすう",
        "meaningEn": "Frequency of vibrations",
        "meaningMy": "ကြိမ်နှုန်း",
        "sentenceJa": "今月末日を限りに、創業から半世紀続いた老舗喫茶店が閉店することになった。",
        "sentenceEn": "Example context featuring 周波数 (Frequency of vibrations)."
      },
      {
        "word": "周到な",
        "reading": "しゅうとうな",
        "meaningEn": "Careful / thorough in preparation",
        "meaningMy": "ကြိုတင်ပြင်ဆင်မှုပြည့်စုံစေ့စပ်သော",
        "sentenceJa": "新事業計画の詳細につきまして、ぜひ一度ご説明させていただきたく存じます。",
        "sentenceEn": "Example context featuring 周到な (Careful / thorough in preparation)."
      }
    ]
  },
  "賀": {
    "char": "賀",
    "level": "N2",
    "strokes": 12,
    "radical": "貝",
    "radicalName": "かい",
    "radicalMeaning": "Shell / Money",
    "components": [
      {
        "char": "加",
        "name": "くわえる",
        "meaningEn": "Add"
      },
      {
        "char": "力",
        "name": "ちから",
        "meaningEn": "Power / Strength"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "ガ"
    ],
    "kunyomi": [],
    "meaningEn": "Congratulations, Joy",
    "meaningMy": "ဂုဏ်ပြုနှုတ်ခွန်းဆက်ခြင်း",
    "examples": [
      {
        "word": "年賀状",
        "reading": "ねんがじょう",
        "meaningEn": "New Year greeting postcard",
        "meaningMy": "နှစ်သစ်မင်္ဂလာနှုတ်ခွန်းဆက်ကတ်",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring 年賀状 (New Year greeting postcard)."
      },
      {
        "word": "祝賀",
        "reading": "しゅくが",
        "meaningEn": "celebration / congratulation",
        "meaningMy": "ဂုဏ်ပြုဆုမွန်ကောင်းတောင်းခြင်း",
        "sentenceJa": "祝賀会の開催に際して、各界の著名人から多数の祝電や祝花が届けられた。",
        "sentenceEn": "Example context featuring 祝賀 (celebration / congratulation)."
      },
      {
        "word": "慶賀",
        "reading": "けいが",
        "meaningEn": "Congratulation / felicitation",
        "meaningMy": "ဝမ်းမြောက်ဂုဏ်ယူခြင်း",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 慶賀 (Congratulation / felicitation)."
      }
    ]
  },
  "衝": {
    "char": "衝",
    "level": "N2",
    "strokes": 15,
    "radical": "行",
    "radicalName": "ぎょう",
    "radicalMeaning": "Go",
    "components": [
      {
        "char": "行",
        "name": "ぎょう",
        "meaningEn": "Go"
      },
      {
        "char": "彳",
        "name": "ぎょうにんべん",
        "meaningEn": "Step"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "つ・く"
    ],
    "meaningEn": "Collide, Brunt, Highway",
    "meaningMy": "တိုက်မိခြင်း / တွန်းအား",
    "examples": [
      {
        "word": "緩衝材",
        "reading": "かんしょうざい",
        "meaningEn": "Cushioning packing material",
        "meaningMy": "အဖုအပိမ့်ပါပလတ်စတစ်ကာကွယ်ပစ္စည်း",
        "sentenceJa": "二つの計画を並行して進めながら、同時に進行状況を確認する習慣をつけている。",
        "sentenceEn": "Example context featuring 緩衝材 (Cushioning packing material)."
      },
      {
        "word": "衝突",
        "reading": "しょうとつ",
        "meaningEn": "collision / conflict",
        "meaningMy": "ထိပ်တိုက်တိုက်မိခြင်း / ပဋိပက္ခ",
        "sentenceJa": "交差点で二台の車が激しく衝突したとたんに、周囲に大きな轟音が響き渡った。",
        "sentenceEn": "Example context featuring 衝突 (collision / conflict)."
      },
      {
        "word": "衝動",
        "reading": "しょうどう",
        "meaningEn": "Impulse / Urge / Compulsion",
        "meaningMy": "ရုတ်တရက်စိတ်ဆန္ဒ / တဒင်္ဂတွန်းအား",
        "sentenceJa": "あまりにも魅力的な最新ガジェットを目にして、購入したい衝動に駆られてたまらない。",
        "sentenceEn": "Example context featuring 衝動 (Impulse / Urge / Compulsion)."
      }
    ]
  },
  "仲": {
    "char": "仲",
    "level": "N2",
    "strokes": 6,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "中",
        "name": "なか",
        "meaningEn": "In"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "チュウ"
    ],
    "kunyomi": [
      "なか"
    ],
    "meaningEn": "Go-between, Relationship",
    "meaningMy": "ကြားခံ / ဆက်ဆံရေး",
    "examples": [
      {
        "word": "仲介手数料",
        "reading": "ちゅうかいてすうりょう",
        "meaningEn": "Brokerage agent commission",
        "meaningMy": "အကျိုးဆောင်ခကော်မရှင်",
        "sentenceJa": "ビジネスの現場では、適切な敬語を使いこなすことが信頼関係の基礎となります。",
        "sentenceEn": "Example context featuring 仲介手数料 (Brokerage agent commission)."
      },
      {
        "word": "仲介",
        "reading": "ちゅうかい",
        "meaningEn": "Intermediation / Agency",
        "meaningMy": "ကြားဝင်စေ့စပ်ပေးခြင်း",
        "sentenceJa": "最新の医学辞典は、専門分野の重要概念を余すところなく網羅している。",
        "sentenceEn": "Example context featuring 仲介 (Intermediation / Agency)."
      },
      {
        "word": "仲裁判断",
        "reading": "ちゅうさいはんだん",
        "meaningEn": "Arbitration award tribunal ruling",
        "meaningMy": "ခုံသမာဓိအဖွဲ့၏အဆုံးအဖြတ်",
        "sentenceJa": "現場で働く労働者の立場からすれば、労働環境の改善こそが最優先の課題である。",
        "sentenceEn": "Example context featuring 仲裁判断 (Arbitration award tribunal ruling)."
      }
    ]
  },
  "脆": {
    "char": "脆",
    "level": "N2",
    "strokes": 10,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "危",
        "name": "あぶない",
        "meaningEn": "Dangerous"
      },
      {
        "char": "𠂊",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "ゼイ",
      "セイ",
      "セツ"
    ],
    "kunyomi": [
      "もろ・い",
      "よわい"
    ],
    "meaningEn": "Brittle, Fragile, Easy To Beat",
    "meaningMy": "ကြွပ်ဆတ်ပျော့ညံ့သော",
    "examples": [
      {
        "word": "脆弱",
        "reading": "ぜいじゃく",
        "meaningEn": "Fragile / vulnerable / brittle",
        "meaningMy": "အားနည်းထိခိုက်လွယ်သော",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 脆弱 (Fragile / vulnerable / brittle)."
      },
      {
        "word": "脆弱性",
        "reading": "ぜいじゃくせい",
        "meaningEn": "System software vulnerability",
        "meaningMy": "လုံခြုံရေးအားနည်းချက်",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 脆弱性 (System software vulnerability)."
      },
      {
        "word": "脆弱な",
        "reading": "ぜいじゃくな",
        "meaningEn": "Fragile / vulnerable in system",
        "meaningMy": "အားနည်းထိခိုက်လွယ်သော",
        "sentenceJa": "新事業計画の詳細につきまして、ぜひ一度ご説明させていただきたく存じます。",
        "sentenceEn": "Example context featuring 脆弱な (Fragile / vulnerable in system)."
      }
    ]
  },
  "嘱": {
    "char": "嘱",
    "level": "N2",
    "strokes": 15,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "属",
        "name": "さかん",
        "meaningEn": "Belong"
      },
      {
        "char": "尸",
        "name": "しかばね",
        "meaningEn": "Flag / Roof"
      }
    ],
    "onyomi": [
      "ショク"
    ],
    "kunyomi": [
      "しょく・する",
      "たの・む"
    ],
    "meaningEn": "Entrust, Request, Send A Message",
    "meaningMy": "တာဝန်အပ်နှင်းခြင်း / မှာကြားခြင်း",
    "examples": [
      {
        "word": "委嘱",
        "reading": "いしょく",
        "meaningEn": "Entrusting / commissioning task",
        "meaningMy": "တာဝန်လွှဲအပ်အပ်နှင်းခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 委嘱 (Entrusting / commissioning task)."
      },
      {
        "word": "嘱託",
        "reading": "しょくたく",
        "meaningEn": "Part-time appointment / Consignment",
        "meaningMy": "တာဝန်အပ်နှံခြင်း",
        "sentenceJa": "交渉が妥結するかどうかは、相手側の提示する譲歩案の内容次第である。",
        "sentenceEn": "Example context featuring 嘱託 (Part-time appointment / Consignment)."
      },
      {
        "word": "委嘱する",
        "reading": "いしょくする",
        "meaningEn": "To delegate authority / appoint",
        "meaningMy": "တာဝန်အပ်နှင်းသည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 委嘱する (To delegate authority / appoint)."
      }
    ]
  },
  "監": {
    "char": "監",
    "level": "N2",
    "strokes": 15,
    "radical": "皿",
    "radicalName": "さら",
    "radicalMeaning": "Dish / Plate",
    "components": [
      {
        "char": "臣",
        "name": "しん",
        "meaningEn": "Minister"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      },
      {
        "char": "皿",
        "name": "さら",
        "meaningEn": "Dish / Plate"
      }
    ],
    "onyomi": [
      "カン"
    ],
    "kunyomi": [],
    "meaningEn": "Oversee, Official, Govt Office",
    "meaningMy": "ကြီးကြပ်စစ်ဆေးခြင်း",
    "examples": [
      {
        "word": "収監",
        "reading": "しゅうかん",
        "meaningEn": "Imprisonment / incarceration",
        "meaningMy": "ထောင်သွင်းအကျဉ်းချခြင်း",
        "sentenceJa": "玄関のドアを開けたとたんに、冷たい冬の風が吹き込んできて一瞬で体が震えた。",
        "sentenceEn": "Example context featuring 収監 (Imprisonment / incarceration)."
      },
      {
        "word": "監査役",
        "reading": "かんさやく",
        "meaningEn": "Corporate auditor / inspector",
        "meaningMy": "ကုမ္ပဏီစာရင်းစစ်အရာရှိ",
        "sentenceJa": "遺産相続の権利関係をめぐって、親族間で長年にわたる激しい法廷闘争が続いている。",
        "sentenceEn": "Example context featuring 監査役 (Corporate auditor / inspector)."
      },
      {
        "word": "監修する",
        "reading": "かんしゅうする",
        "meaningEn": "To supervise editorial work",
        "meaningMy": "စာပေတည်းဖြတ်ကြီးကြပ်သည်",
        "sentenceJa": "街で流れている真偽不明の噂によると、あの老舗デパートが年内に閉店するとか。",
        "sentenceEn": "Example context featuring 監修する (To supervise editorial work)."
      }
    ]
  },
  "哀": {
    "char": "哀",
    "level": "N2",
    "strokes": 9,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "衣",
        "name": "ころも",
        "meaningEn": "Clothes"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "アイ"
    ],
    "kunyomi": [
      "あわ・れ",
      "あわ・れむ",
      "かな・しい"
    ],
    "meaningEn": "Pathetic, Grief, Sorrow",
    "meaningMy": "ဝမ်းနည်းကြေကွဲဖွယ်ရာ",
    "examples": [
      {
        "word": "悲哀",
        "reading": "ひあい",
        "meaningEn": "Sorrow / Grief / Sadness",
        "meaningMy": "ဝမ်းနည်းကြေကွဲမှု / ပူဆွေးမှု",
        "sentenceJa": "長年連れ添った親友との突然の別れに、深い悲哀を感じてならない。",
        "sentenceEn": "Example context featuring 悲哀 (Sorrow / Grief / Sadness)."
      },
      {
        "word": "哀悼",
        "reading": "あいとう",
        "meaningEn": "Condolence / mourning sorrow",
        "meaningMy": "ဝမ်းနည်းကြေကွဲခြင်း",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 哀悼 (Condolence / mourning sorrow)."
      },
      {
        "word": "哀愁",
        "reading": "あいしゅう",
        "meaningEn": "Sorrow / Melancholy / Pathos",
        "meaningMy": "ဝမ်းနည်းကြေကွဲမှုသံဝေဂ",
        "sentenceJa": "卒業生諸君の今後の輝かしい前途と健康を、心より祈ってやまない。",
        "sentenceEn": "Example context featuring 哀愁 (Sorrow / Melancholy / Pathos)."
      }
    ]
  },
  "禍": {
    "char": "禍",
    "level": "N2",
    "strokes": 13,
    "radical": "礻",
    "radicalName": "しめすへん",
    "radicalMeaning": "Spirit left",
    "components": [
      {
        "char": "礻",
        "name": "しめすへん",
        "meaningEn": "Spirit left"
      },
      {
        "char": "咼",
        "name": "よこしま",
        "meaningEn": "Crooked Mouth"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      }
    ],
    "onyomi": [
      "カ"
    ],
    "kunyomi": [
      "わざわい"
    ],
    "meaningEn": "Calamity, Misfortune, Evil",
    "meaningMy": "ဘေးအန္တရာယ် / ကပ်ဆိုး",
    "examples": [
      {
        "word": "禍根",
        "reading": "かこん",
        "meaningEn": "Root of evil / source of future trouble",
        "meaningMy": "နောင်ဖြစ်မည့်ဒုက္ခ၏အမြစ်တွယ်ရာ",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 禍根 (Root of evil / source of future trouble)."
      },
      {
        "word": "禍根を残す",
        "reading": "かこんをのこす",
        "meaningEn": "To leave seeds of future calamity",
        "meaningMy": "နောင်ဒုက္ခဖြစ်ရန်အမြစ်တွယ်ကျန်ရစ်သည်",
        "sentenceJa": "情熱と健康さえあれば、どんな困難な試練も乗り越えることができる。",
        "sentenceEn": "Example context featuring 禍根を残す (To leave seeds of future calamity)."
      },
      {
        "word": "惨禍",
        "reading": "さんか",
        "meaningEn": "Calamity / catastrophic disaster",
        "meaningMy": "ဆိုးရွားသောဘေးဒုက္ခ",
        "sentenceJa": "考えれば考えるほど、事態の深刻さと解決の難しさを痛感する。",
        "sentenceEn": "Example context featuring 惨禍 (Calamity / catastrophic disaster)."
      }
    ]
  },
  "刹": {
    "char": "刹",
    "level": "N2",
    "strokes": 8,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "乂",
        "name": "おさめる",
        "meaningEn": "Mow"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "セチ",
      "セツ",
      "サツ"
    ],
    "kunyomi": [],
    "meaningEn": "Temple",
    "meaningMy": "ခဏတာအချိန် / ဘုရားကျောင်း",
    "examples": [
      {
        "word": "刹那",
        "reading": "せつな",
        "meaningEn": "Moment / instant / fleeting split-second",
        "meaningMy": "ခဏတာမျက်စိတစ်မှိတ်အတွင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 刹那 (Moment / instant / fleeting split-second)."
      },
      {
        "word": "刹那的",
        "reading": "せつなてき",
        "meaningEn": "Living merely for the moment",
        "meaningMy": "ခဏတာမျက်မှောက်ကာလသာကြည့်သော",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 刹那的 (Living merely for the moment)."
      },
      {
        "word": "刹那主義",
        "reading": "せつなしゅぎ",
        "meaningEn": "Epicureanism living for the present",
        "meaningMy": "ယခုပစ္စုပ္ပန်သာပျော်စံလိုဝါဒ",
        "sentenceJa": "電車の延着があったものだから、弁解の余地なく遅刻してしまった。",
        "sentenceEn": "Example context featuring 刹那主義 (Epicureanism living for the present)."
      }
    ]
  },
  "那": {
    "char": "那",
    "level": "N2",
    "strokes": 7,
    "radical": "⻏",
    "radicalName": "おおざと",
    "radicalMeaning": "Village right",
    "components": [
      {
        "char": "二",
        "name": "ふた",
        "meaningEn": "Two"
      },
      {
        "char": "⻏",
        "name": "おおざと",
        "meaningEn": "Village right"
      }
    ],
    "onyomi": [
      "ナ",
      "ダ"
    ],
    "kunyomi": [
      "なに",
      "なんぞ",
      "いかん"
    ],
    "meaningEn": "What?",
    "meaningMy": "မည်သည့် / တိုတောင်းသော",
    "examples": [
      {
        "word": "刹那",
        "reading": "せつな",
        "meaningEn": "Moment / instant / fleeting split-second",
        "meaningMy": "ခဏတာမျက်စိတစ်မှိတ်အတွင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 刹那 (Moment / instant / fleeting split-second)."
      },
      {
        "word": "刹那的",
        "reading": "せつなてき",
        "meaningEn": "Living merely for the moment",
        "meaningMy": "ခဏတာမျက်မှောက်ကာလသာကြည့်သော",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 刹那的 (Living merely for the moment)."
      },
      {
        "word": "刹那主義",
        "reading": "せつなしゅぎ",
        "meaningEn": "Epicureanism living for the present",
        "meaningMy": "ယခုပစ္စုပ္ပန်သာပျော်စံလိုဝါဒ",
        "sentenceJa": "電車の延着があったものだから、弁解の余地なく遅刻してしまった。",
        "sentenceEn": "Example context featuring 刹那主義 (Epicureanism living for the present)."
      }
    ]
  },
  "怨": {
    "char": "怨",
    "level": "N2",
    "strokes": 9,
    "radical": "心",
    "radicalName": "こころ",
    "radicalMeaning": "Heart",
    "components": [
      {
        "char": "夗",
        "name": "こころ",
        "meaningEn": "Heart"
      },
      {
        "char": "夕",
        "name": "ゆう",
        "meaningEn": "Evening"
      },
      {
        "char": "卩",
        "name": "わりふ",
        "meaningEn": "Seal Radical (no. 26)"
      }
    ],
    "onyomi": [
      "エン",
      "オン",
      "ウン"
    ],
    "kunyomi": [
      "うら・む",
      "うらみ",
      "うら・めしい"
    ],
    "meaningEn": "Grudge, Show Resentment, Be Jealous",
    "meaningMy": "အငြိုးထားမုန်းတီးခြင်း",
    "examples": [
      {
        "word": "怨嗟",
        "reading": "えんさ",
        "meaningEn": "Resentment / bitter grievance",
        "meaningMy": "နာကျည်းမုန်းတီးစွာညည်းတွားခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 怨嗟 (Resentment / bitter grievance)."
      },
      {
        "word": "怨念",
        "reading": "おんねん",
        "meaningEn": "Grudge / deep malice",
        "meaningMy": "စွဲလမ်းနာကျည်းသောမုန်းတီးမှု",
        "sentenceJa": "台風の被害は家屋の損壊ばかりか、インフラの寸断にまで及んだ。",
        "sentenceEn": "Example context featuring 怨念 (Grudge / deep malice)."
      },
      {
        "word": "怨嗟の声",
        "reading": "えんさのこえ",
        "meaningEn": "Voices of bitter public resentment",
        "meaningMy": "နာကျည်းမုန်းတီးစွာညည်းတွားသံများ",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 怨嗟の声 (Voices of bitter public resentment)."
      }
    ]
  },
  "愧": {
    "char": "愧",
    "level": "N2",
    "strokes": 13,
    "radical": "忄",
    "radicalName": "りっしんべん",
    "radicalMeaning": "Heart left",
    "components": [
      {
        "char": "忄",
        "name": "りっしんべん",
        "meaningEn": "Heart left"
      },
      {
        "char": "鬼",
        "name": "おに",
        "meaningEn": "Demon"
      },
      {
        "char": "甶",
        "name": "ふつ",
        "meaningEn": "Component"
      }
    ],
    "onyomi": [
      "キ"
    ],
    "kunyomi": [
      "はじ・る",
      "はじ・らう",
      "はずかし・める",
      "とが・める"
    ],
    "meaningEn": "Feel Ashamed, Shy",
    "meaningMy": "ရှက်ရွံ့နောင်တရခြင်း",
    "examples": [
      {
        "word": "慚愧",
        "reading": "ざんき",
        "meaningEn": "Shame / remorse / humiliation",
        "meaningMy": "ရှက်ကြောက်နောင်တရခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 慚愧 (Shame / remorse / humiliation)."
      },
      {
        "word": "慙愧",
        "reading": "ざんき",
        "meaningEn": "Shame / poignant regret",
        "meaningMy": "ရှက်ရွံ့နောင်တရသောစိတ်",
        "sentenceJa": "台風の被害は家屋の損壊ばかりか、インフラの寸断にまで及んだ。",
        "sentenceEn": "Example context featuring 慙愧 (Shame / poignant regret)."
      },
      {
        "word": "慚愧の念",
        "reading": "ざんきのねん",
        "meaningEn": "Poignant feeling of bitter remorse",
        "meaningMy": "နောင်တနှင့်အရှက်ရသောစိတ်ခံစားချက်",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 慚愧の念 (Poignant feeling of bitter remorse)."
      }
    ]
  },
  "祥": {
    "char": "祥",
    "level": "N2",
    "strokes": 10,
    "radical": "礻",
    "radicalName": "しめすへん",
    "radicalMeaning": "Spirit left",
    "components": [
      {
        "char": "礻",
        "name": "しめすへん",
        "meaningEn": "Spirit left"
      },
      {
        "char": "羊",
        "name": "ひつじ",
        "meaningEn": "Sheep"
      },
      {
        "char": "䒑",
        "name": "䒑",
        "meaningEn": "Grass"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "さいわ・い",
      "きざ・し",
      "よ・い",
      "つまび・らか"
    ],
    "meaningEn": "Auspicious, Happiness, Blessedness",
    "meaningMy": "မင်္ဂလာရှိသော / ကောင်းခြင်းနိမိတ်",
    "examples": [
      {
        "word": "不祥事",
        "reading": "ふしょうじ",
        "meaningEn": "Scandal / disgraceful affair",
        "meaningMy": "ဂုဏ်သိက္ခာညှိုးနွမ်းစေသောအရှုပ်တော်ပုံ",
        "sentenceJa": "客観的な調査結果に基づいて、経営方針の大幅な見直しを行った。",
        "sentenceEn": "Example context featuring 不祥事 (Scandal / disgraceful affair)."
      },
      {
        "word": "清祥",
        "reading": "せいしょう",
        "meaningEn": "Health and prosperity (greeting)",
        "meaningMy": "ကျန်းမာရွှင်လန်းခြင်းရှိပါစေ",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 清祥 (Health and prosperity (greeting))."
      },
      {
        "word": "発祥",
        "reading": "はっしょう",
        "meaningEn": "origin / birthplace",
        "meaningMy": "မူလစတင်ရာအရပ်",
        "sentenceJa": "病気で倒れたことを契機に、健康管理への意識が劇的に変化した。",
        "sentenceEn": "Example context featuring 発祥 (origin / birthplace)."
      }
    ]
  },
  "啓": {
    "char": "啓",
    "level": "N2",
    "strokes": 11,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "戸",
        "name": "と",
        "meaningEn": "Door"
      },
      {
        "char": "攵",
        "name": "のぶん",
        "meaningEn": "Strike / Action"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      }
    ],
    "onyomi": [
      "ケイ"
    ],
    "kunyomi": [
      "ひら・く",
      "さと・す"
    ],
    "meaningEn": "Disclose, Open, Say",
    "meaningMy": "ဖွင့်ဟအသိပေးခြင်း / နှုတ်ခွန်းဆက်",
    "examples": [
      {
        "word": "拝啓",
        "reading": "はいけい",
        "meaningEn": "Dear Sir or Madam (letter opening)",
        "meaningMy": "လေးစားစွာဖြင့် (စာအဖွင့်နှုတ်ခွန်းဆက်)",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 拝啓 (Dear Sir or Madam (letter opening))."
      },
      {
        "word": "謹啓",
        "reading": "きんけい",
        "meaningEn": "Respectfully opening formal letter",
        "meaningMy": "အလွန်ရိုသေလေးစားစွာဖြင့်",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 謹啓 (Respectfully opening formal letter)."
      },
      {
        "word": "啓発する",
        "reading": "けいはつする",
        "meaningEn": "To enlighten / illuminate mind",
        "meaningMy": "အသိဉာဏ်အလင်းဖွင့်ပေးသည်",
        "sentenceJa": "契約書に調印したものの、相手側の誠意には依然として疑念が残る。",
        "sentenceEn": "Example context featuring 啓発する (To enlighten / illuminate mind)."
      }
    ]
  },
  "傍": {
    "char": "傍",
    "level": "N2",
    "strokes": 12,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "旁",
        "name": "つくり",
        "meaningEn": "Rhs Of Character"
      },
      {
        "char": "立",
        "name": "たつ",
        "meaningEn": "Stand"
      }
    ],
    "onyomi": [
      "ボウ"
    ],
    "kunyomi": [
      "かたわ・ら",
      "わき",
      "おか",
      "はた",
      "そば"
    ],
    "meaningEn": "Bystander, Side, Besides",
    "meaningMy": "ဘေးနား / ကြားဖြတ်နားထောင်ခြင်း",
    "examples": [
      {
        "word": "傍論",
        "reading": "ぼうろん",
        "meaningEn": "Obiter dictum judicial comment",
        "meaningMy": "တရားသူကြီး၏ဘေးထွက်မှတ်ချက်",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 傍論 (Obiter dictum judicial comment)."
      },
      {
        "word": "通信傍受",
        "reading": "つうしんぼうじゅ",
        "meaningEn": "Wiretapping interception",
        "meaningMy": "တယ်လီဖုန်းလိုင်းခိုးယူနားထောင်ခြင်း",
        "sentenceJa": "受講生の習熟度に応じて、初級から上級まで柔軟な指導クラスを編成した。",
        "sentenceEn": "Example context featuring 通信傍受 (Wiretapping interception)."
      },
      {
        "word": "傍聴",
        "reading": "ぼうちょう",
        "meaningEn": "Attending court trial as auditor",
        "meaningMy": "တရားခွင်နားထောင်ခွင့်",
        "sentenceJa": "時代の急速な変化とともに、従来の生活様式は大きな変遷を遂げてきた。",
        "sentenceEn": "Example context featuring 傍聴 (Attending court trial as auditor)."
      }
    ]
  },
  "磁": {
    "char": "磁",
    "level": "N2",
    "strokes": 14,
    "radical": "石",
    "radicalName": "いし",
    "radicalMeaning": "Stone",
    "components": [
      {
        "char": "石",
        "name": "いし",
        "meaningEn": "Stone"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "兹",
        "name": "いし",
        "meaningEn": "Stone"
      }
    ],
    "onyomi": [
      "ジ"
    ],
    "kunyomi": [],
    "meaningEn": "Magnet, Porcelain",
    "meaningMy": "သံလိုက် / ကြွေထည်",
    "examples": [
      {
        "word": "電磁波",
        "reading": "でんじは",
        "meaningEn": "Electromagnetic radiant waves",
        "meaningMy": "လျှပ်စစ်သံလိုက်လှိုင်း",
        "sentenceJa": "今月末日を限りに、創業から半世紀続いた老舗喫茶店が閉店することになった。",
        "sentenceEn": "Example context featuring 電磁波 (Electromagnetic radiant waves)."
      },
      {
        "word": "磁気抵抗",
        "reading": "じきていこう",
        "meaningEn": "Magnetoresistance magnetic effect",
        "meaningMy": "သံလိုက်ဓာတ်ခုခံမှု",
        "sentenceJa": "情熱と健康さえあれば、どんな困難な試練も乗り越えることができる。",
        "sentenceEn": "Example context featuring 磁気抵抗 (Magnetoresistance magnetic effect)."
      },
      {
        "word": "強磁性体",
        "reading": "きょうじせいたい",
        "meaningEn": "Ferromagnetic material substance",
        "meaningMy": "သံလိုက်စွဲအားကောင်းသောပစ္စည်း",
        "sentenceJa": "情熱と健康さえあれば、どんな困難な試練も乗り越えることができる。",
        "sentenceEn": "Example context featuring 強磁性体 (Ferromagnetic material substance)."
      }
    ]
  },
  "抽": {
    "char": "抽",
    "level": "N2",
    "strokes": 8,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "由",
        "name": "よし",
        "meaningEn": "Wherefore"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "チュウ"
    ],
    "kunyomi": [
      "ひき"
    ],
    "meaningEn": "Pluck, Pull, Extract",
    "meaningMy": "ဆွဲထုတ်ခြင်း / နမူနာရွေးထုတ်ခြင်း",
    "examples": [
      {
        "word": "無作為抽出",
        "reading": "むさくいちゅうしゅつ",
        "meaningEn": "Random statistical sampling",
        "meaningMy": "ကံစမ်းမဲနှိုက်သလိုရမ်းသန်းရွေးချယ်ထုတ်ယူခြင်း",
        "sentenceJa": "被災地で懸命に復興に取り組む人々の姿を見て、胸が痛んでならない。",
        "sentenceEn": "Example context featuring 無作為抽出 (Random statistical sampling)."
      },
      {
        "word": "抽象概念",
        "reading": "ちゅうしょうがいねん",
        "meaningEn": "Abstract concept notion",
        "meaningMy": "စိတ္တဇသဘောတရားအယူအဆ",
        "sentenceJa": "今回のシステム障害により多大なご迷惑をおかけしましたこと、深くお詫び申し上げます。",
        "sentenceEn": "Example context featuring 抽象概念 (Abstract concept notion)."
      },
      {
        "word": "標本抽出",
        "reading": "ひょうほんちゅうしゅつ",
        "meaningEn": "Sampling from population group",
        "meaningMy": "နမူနာကောက်ယူခြင်း",
        "sentenceJa": "いくら景気が回復基調にあるとはいえ、中小企業の経営環境は依然として厳しい。",
        "sentenceEn": "Example context featuring 標本抽出 (Sampling from population group)."
      }
    ]
  },
  "肝": {
    "char": "肝",
    "level": "N2",
    "strokes": 7,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "干",
        "name": "ほす",
        "meaningEn": "Dry"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "カン"
    ],
    "kunyomi": [
      "きも"
    ],
    "meaningEn": "Liver, Pluck, Nerve",
    "meaningMy": "အသည်း / အရေးကြီးအဓိက",
    "examples": [
      {
        "word": "肝要",
        "reading": "かんよう",
        "meaningEn": "Essential / vital / momentous",
        "meaningMy": "မရှိမဖြစ်အရေးကြီးသော",
        "sentenceJa": "考えれば考えるほど、事態の深刻さと解決の難しさを痛感する。",
        "sentenceEn": "Example context featuring 肝要 (Essential / vital / momentous)."
      },
      {
        "word": "肝に銘じる",
        "reading": "きもにめいじる",
        "meaningEn": "To engrave on heart / bear firmly in mind",
        "meaningMy": "ရင်ထဲစွဲစွဲမြဲမြဲမှတ်သားသည်",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 肝に銘じる (To engrave on heart / bear firmly in mind)."
      },
      {
        "word": "肝を冷やす",
        "reading": "きもをひやす",
        "meaningEn": "To be chilled to marrow in fright",
        "meaningMy": "အသည်းအေးလောက်အောင်ထိတ်လန့်သွားသည်",
        "sentenceJa": "新事業計画の詳細につきまして、ぜひ一度ご説明させていただきたく存じます。",
        "sentenceEn": "Example context featuring 肝を冷やす (To be chilled to marrow in fright)."
      }
    ]
  },
  "午": {
    "char": "午",
    "level": "N5",
    "strokes": 4,
    "radical": "十",
    "radicalName": "じゅう",
    "radicalMeaning": "Ten",
    "components": [
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "干",
        "name": "ほす",
        "meaningEn": "Dry"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "ゴ"
    ],
    "kunyomi": [
      "うま"
    ],
    "meaningEn": "Noon, Sign Of The Horse, 11am-1pm",
    "meaningMy": "မွန်းတည့်ချိန်",
    "examples": [
      {
        "word": "午前",
        "reading": "ごぜん",
        "meaningEn": "A.M. / Morning",
        "meaningMy": "နံနက်ပိုင်း",
        "sentenceJa": "今、午前九時半です。",
        "sentenceEn": "Example context featuring 午前 (A.M. / Morning)."
      },
      {
        "word": "午後",
        "reading": "ごご",
        "meaningEn": "P.M. / Afternoon",
        "meaningMy": "မွန်းလွဲပိုင်း",
        "sentenceJa": "授業は午前九時から午後三時までです。",
        "sentenceEn": "Example context featuring 午後 (P.M. / Afternoon)."
      }
    ]
  },
  "皆": {
    "char": "皆",
    "level": "N3",
    "strokes": 9,
    "radical": "白",
    "radicalName": "しろ",
    "radicalMeaning": "White",
    "components": [
      {
        "char": "比",
        "name": "くらべる",
        "meaningEn": "Compare"
      },
      {
        "char": "匕",
        "name": "さじ",
        "meaningEn": "Spoon"
      },
      {
        "char": "白",
        "name": "しろ",
        "meaningEn": "White"
      }
    ],
    "onyomi": [
      "カイ"
    ],
    "kunyomi": [
      "みな",
      "みんな"
    ],
    "meaningEn": "All, Everything",
    "meaningMy": "အားလုံး / လူတိုင်း",
    "examples": [
      {
        "word": "皆さん",
        "reading": "みなさん",
        "meaningEn": "Everyone / all people",
        "meaningMy": "အားလုံးသောလူကြီးမင်းများ",
        "sentenceJa": "毎朝、電車で学校へ行きます。",
        "sentenceEn": "Example context featuring 皆さん (Everyone / all people)."
      },
      {
        "word": "皆様",
        "reading": "みなさま",
        "meaningEn": "Everyone (formal)",
        "meaningMy": "လူကြီးမင်းများခင်ဗျာ",
        "sentenceJa": "毎朝、電車で学校へ行きます。",
        "sentenceEn": "Example context featuring 皆様 (Everyone (formal))."
      }
    ]
  },
  "絵": {
    "char": "絵",
    "level": "N3",
    "strokes": 12,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "会",
        "name": "あう",
        "meaningEn": "Meeting"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "カイ",
      "エ"
    ],
    "kunyomi": [],
    "meaningEn": "Picture, Drawing, Painting",
    "meaningMy": "ပန်းချီကား / ရုပ်ပုံ",
    "examples": [
      {
        "word": "絵",
        "reading": "え",
        "meaningEn": "Picture / Painting",
        "meaningMy": "ပန်းချီ / ပုံ",
        "sentenceJa": "私は絵を描くことがあまり上手ではありません。",
        "sentenceEn": "Example context featuring 絵 (Picture / Painting)."
      },
      {
        "word": "絵画",
        "reading": "かいが",
        "meaningEn": "Painting / picture",
        "meaningMy": "ပန်းချီကား",
        "sentenceJa": "客観的な評価基準に基づいて、全社員の業績を公平に査定する。",
        "sentenceEn": "Example context featuring 絵画 (Painting / picture)."
      }
    ]
  },
  "族": {
    "char": "族",
    "level": "N4",
    "strokes": 11,
    "radical": "方",
    "radicalName": "ほう",
    "radicalMeaning": "Direction",
    "components": [
      {
        "char": "方",
        "name": "ほう",
        "meaningEn": "Direction"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      }
    ],
    "onyomi": [
      "ゾク"
    ],
    "kunyomi": [],
    "meaningEn": "Tribe, Family",
    "meaningMy": "မိသားစု / မျိုးနွယ်စု",
    "examples": [
      {
        "word": "家族",
        "reading": "かぞく",
        "meaningEn": "Family",
        "meaningMy": "မိသားစု",
        "sentenceJa": "りんごを三つとみかんを五つ買いました。",
        "sentenceEn": "Example context featuring 家族 (Family)."
      },
      {
        "word": "ご家族",
        "reading": "ごかぞく",
        "meaningEn": "Your family (honorific)",
        "meaningMy": "လူကြီးမင်း၏မိသားစု",
        "sentenceJa": "出張の前に、新幹線の切符とホテルの予約を済ませておきます。",
        "sentenceEn": "Example context featuring ご家族 (Your family (honorific))."
      }
    ]
  },
  "暇": {
    "char": "暇",
    "level": "N2",
    "strokes": 13,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "叚",
        "name": "かりる",
        "meaningEn": "False"
      },
      {
        "char": "又",
        "name": "また",
        "meaningEn": "Again / Right hand"
      }
    ],
    "onyomi": [
      "カ"
    ],
    "kunyomi": [
      "ひま",
      "いとま"
    ],
    "meaningEn": "Spare Time, Rest, Leisure",
    "meaningMy": "အားလပ်ချိန် / ခွင့်ရက်",
    "examples": [
      {
        "word": "暇",
        "reading": "ひま",
        "meaningEn": "Free time / Idle",
        "meaningMy": "အားလပ်သော",
        "sentenceJa": "昨日の午後は雨でした。暇ではありませんでした。",
        "sentenceEn": "Example context featuring 暇 (Free time / Idle)."
      },
      {
        "word": "有給休暇",
        "reading": "ゆうきゅうきゅうか",
        "meaningEn": "Paid annual leave",
        "meaningMy": "လစာပြည့်နှစ်စဉ်ခွင့်",
        "sentenceJa": "綿密な調査と分析を重ねた結果、全員が納得できる最終的な結論に至った。",
        "sentenceEn": "Example context featuring 有給休暇 (Paid annual leave)."
      }
    ]
  },
  "祖": {
    "char": "祖",
    "level": "N3",
    "strokes": 9,
    "radical": "礻",
    "radicalName": "しめすへん",
    "radicalMeaning": "Spirit left",
    "components": [
      {
        "char": "礻",
        "name": "しめすへん",
        "meaningEn": "Spirit left"
      },
      {
        "char": "且",
        "name": "かつ",
        "meaningEn": "Moreover"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "ソ"
    ],
    "kunyomi": [],
    "meaningEn": "Ancestor, Pioneer, Founder",
    "meaningMy": "ဘိုးဘေး / အစဦး",
    "examples": [
      {
        "word": "祖父",
        "reading": "そふ",
        "meaningEn": "Grandfather (humble)",
        "meaningMy": "အဘိုး",
        "sentenceJa": "昨日は天気がとてもよかったです。",
        "sentenceEn": "Example context featuring 祖父 (Grandfather (humble))."
      },
      {
        "word": "祖母",
        "reading": "そぼ",
        "meaningEn": "Grandmother (humble)",
        "meaningMy": "အဘွား",
        "sentenceJa": "昨日は天気がとてもよかったです。",
        "sentenceEn": "Example context featuring 祖母 (Grandmother (humble))."
      }
    ]
  },
  "彼": {
    "char": "彼",
    "level": "N3",
    "strokes": 8,
    "radical": "彳",
    "radicalName": "ぎょうにんべん",
    "radicalMeaning": "Step",
    "components": [
      {
        "char": "彳",
        "name": "ぎょうにんべん",
        "meaningEn": "Step"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "皮",
        "name": "けがわ",
        "meaningEn": "Skin"
      }
    ],
    "onyomi": [
      "ヒ"
    ],
    "kunyomi": [
      "かれ",
      "かの",
      "か・の"
    ],
    "meaningEn": "He, That, The",
    "meaningMy": "သူ (အမျိုးသား) / ထိုသူ",
    "examples": [
      {
        "word": "彼氏",
        "reading": "かれし",
        "meaningEn": "Boyfriend",
        "meaningMy": "ရည်းစားကောင်လေး",
        "sentenceJa": "新幹線は飛行機より安いです。",
        "sentenceEn": "Example context featuring 彼氏 (Boyfriend)."
      },
      {
        "word": "彼女",
        "reading": "かのじょ",
        "meaningEn": "Girlfriend / she",
        "meaningMy": "ရည်းစားကောင်မလေး / သူမ",
        "sentenceJa": "新幹線は飛行機より安いです。",
        "sentenceEn": "Example context featuring 彼女 (Girlfriend / she)."
      }
    ]
  },
  "遊": {
    "char": "遊",
    "level": "N3",
    "strokes": 12,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "斿",
        "name": "はたあし",
        "meaningEn": "To Swim"
      },
      {
        "char": "方",
        "name": "ほう",
        "meaningEn": "Direction"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "ユウ",
      "ユ"
    ],
    "kunyomi": [
      "あそ・ぶ",
      "あそ・ばす"
    ],
    "meaningEn": "Play",
    "meaningMy": "ကစားခြင်း / အပန်းဖြေခြင်း",
    "examples": [
      {
        "word": "遊びます",
        "reading": "あそびます",
        "meaningEn": "To play / enjoy leisure",
        "meaningMy": "ကစားသည် / အလည်သွားသည်",
        "sentenceJa": "明日は友達の家に遊びに行きます。",
        "sentenceEn": "Example context featuring 遊びます (To play / enjoy leisure)."
      },
      {
        "word": "遊ぶ",
        "reading": "あそぶ",
        "meaningEn": "To play",
        "meaningMy": "ကစားသည်",
        "sentenceJa": "昨日デパートで買った本はとても面白かった。",
        "sentenceEn": "Example context featuring 遊ぶ (To play)."
      }
    ]
  },
  "僚": {
    "char": "僚",
    "level": "N2",
    "strokes": 14,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "尞",
        "name": "かがりび",
        "meaningEn": "Fuel Used For Sacrifices"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "リョウ"
    ],
    "kunyomi": [],
    "meaningEn": "Colleague, Official, Companion",
    "meaningMy": "လုပ်ဖော်ကိုင်ဖက်",
    "examples": [
      {
        "word": "同僚",
        "reading": "どうりょう",
        "meaningEn": "Colleague / coworker",
        "meaningMy": "လုပ်ဖော်ကိုင်ဖက်",
        "sentenceJa": "私は新しいパソコンがほしいです。",
        "sentenceEn": "Example context featuring 同僚 (Colleague / coworker)."
      },
      {
        "word": "官僚",
        "reading": "かんりょう",
        "meaningEn": "Bureaucrat / government official",
        "meaningMy": "အစိုးရအရာရှိကြီး",
        "sentenceJa": "官僚として国の政策立案に携わっています。",
        "sentenceEn": "As a bureaucrat, I am involved in drafting national policy."
      }
    ]
  },
  "輩": {
    "char": "輩",
    "level": "N2",
    "strokes": 15,
    "radical": "車",
    "radicalName": "くるま",
    "radicalMeaning": "Vehicle",
    "components": [
      {
        "char": "非",
        "name": "あらず",
        "meaningEn": "Wrong / Negative"
      },
      {
        "char": "車",
        "name": "くるま",
        "meaningEn": "Vehicle"
      }
    ],
    "onyomi": [
      "ハイ"
    ],
    "kunyomi": [
      "ばら",
      "やから",
      "やかい",
      "ともがら"
    ],
    "meaningEn": "Comrade, Fellow, People",
    "meaningMy": "ရဲဘော် / စီနီယာဂျူနီယာ",
    "examples": [
      {
        "word": "先輩",
        "reading": "せんぱい",
        "meaningEn": "Senior colleague / classmate",
        "meaningMy": "စီနီယာ",
        "sentenceJa": "私は新しいパソコンがほしいです。",
        "sentenceEn": "Example context featuring 先輩 (Senior colleague / classmate)."
      },
      {
        "word": "後輩",
        "reading": "こうはい",
        "meaningEn": "Junior colleague / classmate",
        "meaningMy": "ဂျူနီယာ",
        "sentenceJa": "私は新しいパソコンがほしいです。",
        "sentenceEn": "Example context featuring 後輩 (Junior colleague / classmate)."
      }
    ]
  },
  "肩": {
    "char": "肩",
    "level": "N2",
    "strokes": 8,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "戸",
        "name": "と",
        "meaningEn": "Door"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "ケン"
    ],
    "kunyomi": [
      "かた"
    ],
    "meaningEn": "Shoulder",
    "meaningMy": "ပခုံး",
    "examples": [
      {
        "word": "肩",
        "reading": "かた",
        "meaningEn": "Shoulder",
        "meaningMy": "ပခုံး",
        "sentenceJa": "私は新しいパソコンがほしいです。",
        "sentenceEn": "Example context featuring 肩 (Shoulder)."
      },
      {
        "word": "肩こり",
        "reading": "かたこり",
        "meaningEn": "Stiff shoulders",
        "meaningMy": "ပခုံးကြွက်သားတောင့်တင်းခြင်း",
        "sentenceJa": "長時間パソコンを使うと肩こりがひどくなります。",
        "sentenceEn": "Using a computer for long hours worsens stiff shoulders."
      }
    ]
  },
  "腰": {
    "char": "腰",
    "level": "N2",
    "strokes": 13,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "要",
        "name": "いる",
        "meaningEn": "Need"
      },
      {
        "char": "覀",
        "name": "にし",
        "meaningEn": "Cover / West"
      }
    ],
    "onyomi": [
      "ヨウ"
    ],
    "kunyomi": [
      "こし"
    ],
    "meaningEn": "Loins, Hips, Waist",
    "meaningMy": "ခါး / ခါးပိုင်း",
    "examples": [
      {
        "word": "腰",
        "reading": "こし",
        "meaningEn": "Lower back / waist",
        "meaningMy": "ခါး",
        "sentenceJa": "すみませんが、ちょっと手伝ってください。",
        "sentenceEn": "Example context featuring 腰 (Lower back / waist)."
      },
      {
        "word": "腰を据える",
        "reading": "こしをすえる",
        "meaningEn": "To settle down firmly to task",
        "meaningMy": "စိတ်အေးလက်အေးအခြေချလုပ်ဆောင်သည်",
        "sentenceJa": "新事業計画の詳細につきまして、ぜひ一度ご説明させていただきたく存じます。",
        "sentenceEn": "Example context featuring 腰を据える (To settle down firmly to task)."
      }
    ]
  },
  "膝": {
    "char": "膝",
    "level": "N5",
    "strokes": 15,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "氺",
        "name": "したみず",
        "meaningEn": "Water bottom"
      }
    ],
    "onyomi": [
      "シツ"
    ],
    "kunyomi": [
      "ひざ"
    ],
    "meaningEn": "Knee, Lap",
    "meaningMy": "ဒူးခေါင်း",
    "examples": [
      {
        "word": "膝",
        "reading": "ひざ",
        "meaningEn": "Knee",
        "meaningMy": "ဒူးခေါင်း",
        "sentenceJa": "すみませんが、ちょっと手伝ってください。",
        "sentenceEn": "Example context featuring 膝 (Knee)."
      },
      {
        "word": "膝掛け",
        "reading": "ひざかけ",
        "meaningEn": "Lap blanket",
        "meaningMy": "ဒူးခြုံစောင်ငယ်",
        "sentenceJa": "寒いオフィスでは膝掛けを使っています。",
        "sentenceEn": "I use a lap blanket in the chilly office."
      }
    ]
  },
  "豚": {
    "char": "豚",
    "level": "N2",
    "strokes": 11,
    "radical": "豕",
    "radicalName": "いのこ",
    "radicalMeaning": "Pig",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "豕",
        "name": "いのこ",
        "meaningEn": "Pig"
      }
    ],
    "onyomi": [
      "トン"
    ],
    "kunyomi": [
      "ぶた"
    ],
    "meaningEn": "Pork, Pig",
    "meaningMy": "ဝက် / ဝက်သား",
    "examples": [
      {
        "word": "豚肉",
        "reading": "ぶたにく",
        "meaningEn": "Pork",
        "meaningMy": "ဝက်သား",
        "sentenceJa": "この資料を見てもいいですか。ええ、どうぞ。",
        "sentenceEn": "Example context featuring 豚肉 (Pork)."
      },
      {
        "word": "豚汁",
        "reading": "とんじる",
        "meaningEn": "Pork miso soup",
        "meaningMy": "ဝက်သားမီဆိုဟင်းချို",
        "sentenceJa": "冬の寒い日には温かい豚汁が美味しいです。",
        "sentenceEn": "Hot pork miso soup tastes wonderful on cold winter days."
      }
    ]
  },
  "鶏": {
    "char": "鶏",
    "level": "N2",
    "strokes": 19,
    "radical": "鳥",
    "radicalName": "とり",
    "radicalMeaning": "Bird",
    "components": [
      {
        "char": "奚",
        "name": "なんぞ",
        "meaningEn": "Servant"
      },
      {
        "char": "⺤",
        "name": "とり",
        "meaningEn": "Bird"
      },
      {
        "char": "夫",
        "name": "おっと",
        "meaningEn": "Husband"
      }
    ],
    "onyomi": [
      "ケイ"
    ],
    "kunyomi": [
      "にわとり",
      "とり"
    ],
    "meaningEn": "Chicken",
    "meaningMy": "ကြက် / ကြက်သား",
    "examples": [
      {
        "word": "鶏肉",
        "reading": "とりにく",
        "meaningEn": "Chicken meat",
        "meaningMy": "ကြက်သား",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 鶏肉 (Chicken meat)."
      },
      {
        "word": "養鶏場",
        "reading": "ようけいじょう",
        "meaningEn": "Poultry chicken farm",
        "meaningMy": "ကြက်မွေးမြူရေးခြံ",
        "sentenceJa": "祖父は田舎で小さな養鶏場を営んでいます。",
        "sentenceEn": "My grandfather runs a small poultry farm in the countryside."
      }
    ]
  },
  "菜": {
    "char": "菜",
    "level": "N2",
    "strokes": 11,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "采",
        "name": "とる",
        "meaningEn": "Dice"
      },
      {
        "char": "⺤",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      }
    ],
    "onyomi": [
      "サイ"
    ],
    "kunyomi": [
      "な"
    ],
    "meaningEn": "Vegetable, Side Dish, Greens",
    "meaningMy": "ဟင်းသီးဟင်းရွက်",
    "examples": [
      {
        "word": "野菜",
        "reading": "やさい",
        "meaningEn": "Vegetables",
        "meaningMy": "ဟင်းသီးဟင်းရွက်",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 野菜 (Vegetables)."
      },
      {
        "word": "惣菜",
        "reading": "そうざい",
        "meaningEn": "Daily side dish / delicatessen",
        "meaningMy": "ချက်ပြီးသားအဆာပြေဟင်းလျာ",
        "sentenceJa": "天然資源の枯渇を防ぐため、再生可能エネルギーの技術開発が急速に進められている。",
        "sentenceEn": "Example context featuring 惣菜 (Daily side dish / delicatessen)."
      }
    ]
  },
  "玉": {
    "char": "玉",
    "level": "N2",
    "strokes": 5,
    "radical": "玉",
    "radicalName": "たま",
    "radicalMeaning": "Jewel / Ball",
    "components": [
      {
        "char": "王",
        "name": "おう",
        "meaningEn": "King"
      },
      {
        "char": "丶",
        "name": "てん",
        "meaningEn": "Dot"
      }
    ],
    "onyomi": [
      "ギョク"
    ],
    "kunyomi": [
      "たま",
      "だま"
    ],
    "meaningEn": "Jewel, Ball",
    "meaningMy": "ကျောက်မျက် / အလုံး",
    "examples": [
      {
        "word": "玉ねぎ",
        "reading": "たまねぎ",
        "meaningEn": "Onion",
        "meaningMy": "ကြက်သွန်နီ",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 玉ねぎ (Onion)."
      },
      {
        "word": "目玉焼き",
        "reading": "めだまやき",
        "meaningEn": "Sunny-side-up fried egg",
        "meaningMy": "ကြက်ဥတစ်ခြမ်းကြော်",
        "sentenceJa": "朝ごはんに目玉焼きとトーストを食べました。",
        "sentenceEn": "I ate a fried egg and toast for breakfast."
      }
    ]
  },
  "林": {
    "char": "林",
    "level": "N2",
    "strokes": 8,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "リン"
    ],
    "kunyomi": [
      "はやし"
    ],
    "meaningEn": "Grove, Forest",
    "meaningMy": "တောအုပ် / သစ်တောငယ်",
    "examples": [
      {
        "word": "林檎",
        "reading": "りんご",
        "meaningEn": "Apple",
        "meaningMy": "ပန်းသီး",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 林檎 (Apple)."
      },
      {
        "word": "熱帯雨林",
        "reading": "ねったいうりん",
        "meaningEn": "Tropical rainforest jungle",
        "meaningMy": "အပူပိုင်းမိုးသစ်တော",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 熱帯雨林 (Tropical rainforest jungle)."
      }
    ]
  },
  "紅": {
    "char": "紅",
    "level": "N2",
    "strokes": 9,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "工",
        "name": "こう",
        "meaningEn": "Craft"
      }
    ],
    "onyomi": [
      "コウ",
      "ク"
    ],
    "kunyomi": [
      "べに",
      "くれない",
      "あか・い"
    ],
    "meaningEn": "Crimson, Deep Red",
    "meaningMy": "ကြက်သွေးရောင် / လက်ဖက်ခြောက်နီ",
    "examples": [
      {
        "word": "紅茶",
        "reading": "こうちゃ",
        "meaningEn": "Black tea",
        "meaningMy": "လက်ဖက်ရည်ချို",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 紅茶 (Black tea)."
      },
      {
        "word": "紅葉",
        "reading": "こうよう",
        "meaningEn": "Autumn foliage",
        "meaningMy": "ဆောင်းဦးရွက်ကြွေကာလ",
        "sentenceJa": "部屋の明かりが消えていて静かなので、家族はみんな出かけたようです。",
        "sentenceEn": "Example context featuring 紅葉 (Autumn foliage)."
      }
    ]
  },
  "糖": {
    "char": "糖",
    "level": "N2",
    "strokes": 16,
    "radical": "米",
    "radicalName": "こめ",
    "radicalMeaning": "Rice",
    "components": [
      {
        "char": "米",
        "name": "こめ",
        "meaningEn": "Rice"
      },
      {
        "char": "唐",
        "name": "から",
        "meaningEn": "T'ang"
      },
      {
        "char": "广",
        "name": "まだれ",
        "meaningEn": "Dotted cliff"
      }
    ],
    "onyomi": [
      "トウ"
    ],
    "kunyomi": [],
    "meaningEn": "Sugar",
    "meaningMy": "သကြား / အချိုဓာတ်",
    "examples": [
      {
        "word": "砂糖",
        "reading": "さとう",
        "meaningEn": "Sugar",
        "meaningMy": "သကြား",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 砂糖 (Sugar)."
      },
      {
        "word": "血糖値",
        "reading": "けっとうち",
        "meaningEn": "Blood sugar glucose level",
        "meaningMy": "သွေးတွင်းသကြားဓာတ်ပမာဏ",
        "sentenceJa": "甘い物を控えめにして血糖値に気をつけています。",
        "sentenceEn": "I watch my blood sugar by limiting sweet foods."
      }
    ]
  },
  "塩": {
    "char": "塩",
    "level": "N2",
    "strokes": 13,
    "radical": "土",
    "radicalName": "つち",
    "radicalMeaning": "Earth",
    "components": [
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "エン"
    ],
    "kunyomi": [
      "しお"
    ],
    "meaningEn": "Salt",
    "meaningMy": "ဆား",
    "examples": [
      {
        "word": "塩",
        "reading": "しお",
        "meaningEn": "Salt",
        "meaningMy": "ဆား",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 塩 (Salt)."
      },
      {
        "word": "塩分",
        "reading": "えんぶん",
        "meaningEn": "Salt content / salinity",
        "meaningMy": "ဆားပါဝင်မှုပမာဏ",
        "sentenceJa": "健康のために塩分の取りすぎに注意しましょう。",
        "sentenceEn": "Let us avoid excessive salt intake for our health."
      }
    ]
  },
  "醤": {
    "char": "醤",
    "level": "N5",
    "strokes": 17,
    "radical": "酉",
    "radicalName": "とり",
    "radicalMeaning": "Wine / Alcohol",
    "components": [
      {
        "char": "将",
        "name": "まさに",
        "meaningEn": "Leader"
      },
      {
        "char": "⺦",
        "name": "とり",
        "meaningEn": "Wine / Alcohol"
      },
      {
        "char": "⺤",
        "name": "とり",
        "meaningEn": "Wine / Alcohol"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "ひしお"
    ],
    "meaningEn": "A Kind Of Miso",
    "meaningMy": "ပဲငံပြာရည် / မီဆိုအနှစ်",
    "examples": [
      {
        "word": "醤油",
        "reading": "しょうゆ",
        "meaningEn": "Soy sauce",
        "meaningMy": "ပဲငံပြာရည်",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 醤油 (Soy sauce)."
      },
      {
        "word": "豆板醤",
        "reading": "とうばんじゃん",
        "meaningEn": "Spicy chili bean paste",
        "meaningMy": "ပဲငရုတ်သီးအနှစ်",
        "sentenceJa": "麻婆豆腐に豆板醤を少し加えると本格的になります。",
        "sentenceEn": "Adding a little chili bean paste makes mapo tofu authentic."
      }
    ]
  },
  "胡": {
    "char": "胡",
    "level": "N2",
    "strokes": 9,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "古",
        "name": "ふるい",
        "meaningEn": "Old"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "ウ",
      "コ",
      "ゴ"
    ],
    "kunyomi": [
      "なんぞ"
    ],
    "meaningEn": "Barbarian, Foreign",
    "meaningMy": "ငရုတ်ကောင်းပင် / နိုင်ငံခြား",
    "examples": [
      {
        "word": "胡椒",
        "reading": "こしょう",
        "meaningEn": "Pepper spice",
        "meaningMy": "ငရုတ်ကောင်း",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 胡椒 (Pepper spice)."
      },
      {
        "word": "胡麻",
        "reading": "ごま",
        "meaningEn": "Sesame seeds",
        "meaningMy": "နှမ်းစေ့",
        "sentenceJa": "ほうれん草に胡麻をかけて食べます。",
        "sentenceEn": "I sprinkle sesame seeds on spinach before eating."
      }
    ]
  },
  "椒": {
    "char": "椒",
    "level": "N5",
    "strokes": 12,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "叔",
        "name": "しゅく",
        "meaningEn": "Uncle"
      },
      {
        "char": "尗",
        "name": "まめ",
        "meaningEn": "Younger Of Brothers"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "はじかみ"
    ],
    "meaningEn": "Japanese Pepper Tree",
    "meaningMy": "ငရုတ်ကောင်းစေ့",
    "examples": [
      {
        "word": "胡椒",
        "reading": "こしょう",
        "meaningEn": "Pepper spice",
        "meaningMy": "ငရုတ်ကောင်း",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring 胡椒 (Pepper spice)."
      },
      {
        "word": "山椒",
        "reading": "さんしょう",
        "meaningEn": "Japanese pepper spice",
        "meaningMy": "ဂျပန်ငရုတ်ကောင်းမွှေး",
        "sentenceJa": "うな重に山椒を少し振ると香りが良くなります。",
        "sentenceEn": "Sprinkling Japanese pepper over grilled eel enhances its aroma."
      }
    ]
  },
  "捨": {
    "char": "捨",
    "level": "N2",
    "strokes": 11,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "舎",
        "name": "やどる",
        "meaningEn": "Cottage"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "シャ"
    ],
    "kunyomi": [
      "す・てる"
    ],
    "meaningEn": "Discard, Throw Away, Abandon",
    "meaningMy": "စွန့်ပစ်ခြင်း / စွန့်လွှတ်ခြင်း",
    "examples": [
      {
        "word": "捨てます",
        "reading": "すてます",
        "meaningEn": "To throw away / discard",
        "meaningMy": "စွန့်ပစ်သည်",
        "sentenceJa": "ゴミを捨てる前に、分別してください。",
        "sentenceEn": "Example context featuring 捨てます (To throw away / discard)."
      },
      {
        "word": "偏見捨てる",
        "reading": "へんけんをすてる",
        "meaningEn": "Discarding prejudices and dogmas",
        "meaningMy": "ဘက်လိုက်မှုအစွဲအလမ်းများကိုစွန့်ပယ်ခြင်း",
        "sentenceJa": "息子の将来を心配するあまり、母親は過干渉な態度をとって反発を招いた。",
        "sentenceEn": "Example context featuring 偏見捨てる (Discarding prejudices and dogmas)."
      }
    ]
  },
  "寺": {
    "char": "寺",
    "level": "N2",
    "strokes": 6,
    "radical": "寸",
    "radicalName": "すん",
    "radicalMeaning": "Inch / Measurement",
    "components": [
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "寸",
        "name": "すん",
        "meaningEn": "Inch / Measurement"
      }
    ],
    "onyomi": [
      "ジ"
    ],
    "kunyomi": [
      "てら"
    ],
    "meaningEn": "Buddhist Temple",
    "meaningMy": "ဗုဒ္ဓဘာသာဘုန်းကြီးကျောင်း",
    "examples": [
      {
        "word": "お寺",
        "reading": "おてら",
        "meaningEn": "Buddhist temple",
        "meaningMy": "ဗုဒ္ဓဘာသာဘုရားကျောင်း",
        "sentenceJa": "日本で富士山に登ったことがあります。",
        "sentenceEn": "Example context featuring お寺 (Buddhist temple)."
      },
      {
        "word": "寺院",
        "reading": "じいん",
        "meaningEn": "Buddhist temple",
        "meaningMy": "ဗုဒ္ဓဘာသာဘုရားကျောင်း",
        "sentenceJa": "体力の限界を感じたときは、無理をせずに休息を取るほかない。",
        "sentenceEn": "Example context featuring 寺院 (Buddhist temple)."
      }
    ]
  },
  "棚": {
    "char": "棚",
    "level": "N2",
    "strokes": 12,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "朋",
        "name": "とも",
        "meaningEn": "Companion"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "ホウ"
    ],
    "kunyomi": [
      "たな",
      "だな"
    ],
    "meaningEn": "Shelf, Ledge, Rack",
    "meaningMy": "စင် / စာအုပ်စင်",
    "examples": [
      {
        "word": "棚",
        "reading": "たな",
        "meaningEn": "Shelf / rack",
        "meaningMy": "စင်",
        "sentenceJa": "週末は公園でテニスをしたり、散歩をしたりします。",
        "sentenceEn": "Example context featuring 棚 (Shelf / rack)."
      },
      {
        "word": "本棚",
        "reading": "ほんだな",
        "meaningEn": "Bookshelf",
        "meaningMy": "စာအုပ်စင်",
        "sentenceJa": "週末は公園でテニスをしたり、散歩をしたりします。",
        "sentenceEn": "Example context featuring 本棚 (Bookshelf)."
      }
    ]
  },
  "枕": {
    "char": "枕",
    "level": "N5",
    "strokes": 8,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "冘",
        "name": "おこたる",
        "meaningEn": "To Move On"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      }
    ],
    "onyomi": [
      "チン",
      "シン"
    ],
    "kunyomi": [
      "まくら"
    ],
    "meaningEn": "Pillow",
    "meaningMy": "ခေါင်းအုံး",
    "examples": [
      {
        "word": "枕",
        "reading": "まくら",
        "meaningEn": "Pillow",
        "meaningMy": "ခေါင်းအုံး",
        "sentenceJa": "週末、みんなと日本語でたくさん話す。",
        "sentenceEn": "Example context featuring 枕 (Pillow)."
      },
      {
        "word": "手枕",
        "reading": "てまくら",
        "meaningEn": "Using arm as pillow",
        "meaningMy": "လက်မောင်းကိုခေါင်းအုံးခြင်း",
        "sentenceJa": "畳の上で手枕をして少し昼寝をしました。",
        "sentenceEn": "I took a short nap resting my head on my arm on the tatami."
      }
    ]
  },
  "鍵": {
    "char": "鍵",
    "level": "N5",
    "strokes": 17,
    "radical": "金",
    "radicalName": "かね",
    "radicalMeaning": "Metal / Gold",
    "components": [
      {
        "char": "金",
        "name": "かね",
        "meaningEn": "Metal / Gold"
      },
      {
        "char": "建",
        "name": "たてる",
        "meaningEn": "Build"
      },
      {
        "char": "聿",
        "name": "ふで",
        "meaningEn": "Brush"
      }
    ],
    "onyomi": [
      "ケン"
    ],
    "kunyomi": [
      "かぎ"
    ],
    "meaningEn": "Key",
    "meaningMy": "သော့ / ခလုတ်",
    "examples": [
      {
        "word": "鍵",
        "reading": "かぎ",
        "meaningEn": "Key",
        "meaningMy": "သော့",
        "sentenceJa": "週末、みんなと日本語でたくさん話す。",
        "sentenceEn": "Example context featuring 鍵 (Key)."
      },
      {
        "word": "合鍵",
        "reading": "あいかぎ",
        "meaningEn": "Spare duplicate key",
        "meaningMy": "အပိုသော့တူ",
        "sentenceJa": "引っ越したばかりなので、合鍵を一つ作りました。",
        "sentenceEn": "Since I just moved, I had a duplicate key made."
      }
    ]
  },
  "鹸": {
    "char": "鹸",
    "level": "N5",
    "strokes": 19,
    "radical": "鹵",
    "radicalName": "ろ",
    "radicalMeaning": "Salt",
    "components": [
      {
        "char": "鹵",
        "name": "ろ",
        "meaningEn": "Salt"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      },
      {
        "char": "囗",
        "name": "くにがまえ",
        "meaningEn": "Enclosure"
      }
    ],
    "onyomi": [
      "ケン",
      "カン",
      "セン"
    ],
    "kunyomi": [
      "あ・く"
    ],
    "meaningEn": "Saltiness",
    "meaningMy": "ဆပ်ပြာ / ဆားငန်ဓာတ်",
    "examples": [
      {
        "word": "石鹸",
        "reading": "せっけん",
        "meaningEn": "Soap",
        "meaningMy": "ဆပ်ပြာ",
        "sentenceJa": "田中さんは明日会社を休むと言いました。",
        "sentenceEn": "Example context featuring 石鹸 (Soap)."
      },
      {
        "word": "固形石鹸",
        "reading": "こけいせっけん",
        "meaningEn": "Bar soap",
        "meaningMy": "ဆပ်ပြာခဲ",
        "sentenceJa": "環境に優しい固形石鹸を毎日使っています。",
        "sentenceEn": "I use eco-friendly bar soap every day."
      }
    ]
  },
  "掛": {
    "char": "掛",
    "level": "N3",
    "strokes": 11,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "卦",
        "name": "うらかた",
        "meaningEn": "A Divination Sign"
      },
      {
        "char": "圭",
        "name": "けい",
        "meaningEn": "Square Jewel"
      }
    ],
    "onyomi": [
      "カイ",
      "ケイ"
    ],
    "kunyomi": [
      "か・ける",
      "か・け",
      "が・け",
      "か・かる",
      "が・かる"
    ],
    "meaningEn": "Hang, Suspend, Depend",
    "meaningMy": "ချိတ်ဆွဲခြင်း / တပ်ဆင်ခြင်း",
    "examples": [
      {
        "word": "掛ける",
        "reading": "かける",
        "meaningEn": "To hang / wear glasses",
        "meaningMy": "မျက်မှန်တပ်သည်",
        "sentenceJa": "明日もし曇りで雨が降ったら、山登りに行きません。",
        "sentenceEn": "Example context featuring 掛ける (To hang / wear glasses)."
      },
      {
        "word": "掛け算",
        "reading": "かけざん",
        "meaningEn": "Multiplication",
        "meaningMy": "အမြှောက်သင်္ချာ",
        "sentenceJa": "小学校の二年生で掛け算の九九を覚えます。",
        "sentenceEn": "Students memorize the multiplication table in second grade."
      }
    ]
  },
  "良": {
    "char": "良",
    "level": "N3",
    "strokes": 7,
    "radical": "艮",
    "radicalName": "よ・い",
    "radicalMeaning": "Good",
    "components": [
      {
        "char": "艮",
        "name": "うしとら",
        "meaningEn": "Northeast (oriental Zodiac)"
      }
    ],
    "onyomi": [
      "リョウ"
    ],
    "kunyomi": [
      "よ・い",
      "い・い"
    ],
    "meaningEn": "Good, Pleasing, Skilled",
    "meaningMy": "ကောင်းမွန်သော / အရည်အသွေးမြင့်",
    "examples": [
      {
        "word": "良い",
        "reading": "いい",
        "meaningEn": "Good / fine",
        "meaningMy": "ကောင်းသော",
        "sentenceJa": "明日もし曇りで雨が降ったら、山登りに行きません。",
        "sentenceEn": "Example context featuring 良い (Good / fine)."
      },
      {
        "word": "不良債権",
        "reading": "ふりょうさいけん",
        "meaningEn": "Non-performing loan / bad debt",
        "meaningMy": "ပြန်မရနိုင်သောကြွေးမြီဆိုး",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 不良債権 (Non-performing loan / bad debt)."
      }
    ]
  },
  "甘": {
    "char": "甘",
    "level": "N2",
    "strokes": 5,
    "radical": "甘",
    "radicalName": "あまい",
    "radicalMeaning": "Sweet",
    "components": [
      {
        "char": "廿",
        "name": "にじゅう",
        "meaningEn": "Twenty"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "カン"
    ],
    "kunyomi": [
      "あま・い",
      "あま・える",
      "あま・やかす",
      "うま・い"
    ],
    "meaningEn": "Sweet, Coax, Pamper",
    "meaningMy": "ချိုမြိန်သော / ပေါ့ဆသော",
    "examples": [
      {
        "word": "甘い",
        "reading": "あまい",
        "meaningEn": "Sweet taste",
        "meaningMy": "ချိုသော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 甘い (Sweet taste)."
      },
      {
        "word": "甘口",
        "reading": "あまくち",
        "meaningEn": "Mild sweet flavor",
        "meaningMy": "အချိုအရသာ",
        "sentenceJa": "子供たちは甘口のカレーが大好きです。",
        "sentenceEn": "Children love mild sweet curry."
      }
    ]
  },
  "軽": {
    "char": "軽",
    "level": "N2",
    "strokes": 12,
    "radical": "車",
    "radicalName": "くるま",
    "radicalMeaning": "Vehicle",
    "components": [
      {
        "char": "車",
        "name": "くるま",
        "meaningEn": "Vehicle"
      },
      {
        "char": "圣",
        "name": "たがやす",
        "meaningEn": "Holy"
      },
      {
        "char": "又",
        "name": "また",
        "meaningEn": "Again / Right hand"
      }
    ],
    "onyomi": [
      "ケイ",
      "キョウ",
      "キン"
    ],
    "kunyomi": [
      "かる・い",
      "かろ・やか",
      "かろ・んじる"
    ],
    "meaningEn": "Lightly, Trifling, Unimportant",
    "meaningMy": "ပေါ့ပါးသော / ပေါ့တန်သော",
    "examples": [
      {
        "word": "軽い",
        "reading": "かるい",
        "meaningEn": "Light weight",
        "meaningMy": "ပေါ့သော",
        "sentenceJa": "毎朝ジョギングをして、体を大切にしています。",
        "sentenceEn": "Example context featuring 軽い (Light weight)."
      },
      {
        "word": "軽率",
        "reading": "けいそつ",
        "meaningEn": "Rash / Thoughtless",
        "meaningMy": "ပေါ့ဆဆင်ခြင်တုံတရားမဲ့သော",
        "sentenceJa": "複雑化した事態の概略を把握し、潜在的なリスクが顕在化する前に対策を打つ。",
        "sentenceEn": "Example context featuring 軽率 (Rash / Thoughtless)."
      }
    ]
  },
  "丈": {
    "char": "丈",
    "level": "N5",
    "strokes": 3,
    "radical": "一",
    "radicalName": "いち",
    "radicalMeaning": "One",
    "components": [
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "乂",
        "name": "おさめる",
        "meaningEn": "Mow"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ジョウ"
    ],
    "kunyomi": [
      "たけ",
      "だけ"
    ],
    "meaningEn": "Length, Ten Shaku, Measure",
    "meaningMy": "ခိုင်မာတောင့်တင်းမှု / အရှည်အတိုင်းအတာ",
    "examples": [
      {
        "word": "大丈夫",
        "reading": "だいじょうぶ",
        "meaningEn": "Safe / okay",
        "meaningMy": "အဆင်ပြေပါသည်",
        "sentenceJa": "午後は市役所へ行く用事があります。",
        "sentenceEn": "Example context featuring 大丈夫 (Safe / okay)."
      },
      {
        "word": "身の丈",
        "reading": "みのたけ",
        "meaningEn": "One’s stature / one’s bounds",
        "meaningMy": "မိမိအရည်အချင်းအဆင့်အတန်း",
        "sentenceJa": "財政難が限界に達したため、新規採用の見送りを決断せざるを得ない。",
        "sentenceEn": "Example context featuring 身の丈 (One’s stature / one’s bounds)."
      }
    ]
  },
  "皿": {
    "char": "皿",
    "level": "N2",
    "strokes": 5,
    "radical": "皿",
    "radicalName": "さら",
    "radicalMeaning": "Dish / Plate",
    "components": [
      {
        "char": "皿",
        "name": "さら",
        "meaningEn": "Dish / Plate"
      }
    ],
    "onyomi": [
      "ベイ"
    ],
    "kunyomi": [
      "さら"
    ],
    "meaningEn": "Dish, A Helping, Plate",
    "meaningMy": "ပန်းကန်ပြား",
    "examples": [
      {
        "word": "お皿",
        "reading": "おさら",
        "meaningEn": "Dish plate (polite)",
        "meaningMy": "ပန်းကန်ပြား",
        "sentenceJa": "N5の文法と漢字を全部復習しました。",
        "sentenceEn": "Example context featuring お皿 (Dish plate (polite))."
      },
      {
        "word": "皿",
        "reading": "さら",
        "meaningEn": "Plate / dish",
        "meaningMy": "ပန်းကန်ပြား",
        "sentenceJa": "実は、今年の十二月に日本語能力試験N4を受験することに決めました。",
        "sentenceEn": "Example context featuring 皿 (Plate / dish)."
      }
    ]
  },
  "将": {
    "char": "将",
    "level": "N2",
    "strokes": 10,
    "radical": "寸",
    "radicalName": "すん",
    "radicalMeaning": "Inch / Measurement",
    "components": [
      {
        "char": "⺦",
        "name": "すん",
        "meaningEn": "Inch / Measurement"
      },
      {
        "char": "⺤",
        "name": "すん",
        "meaningEn": "Inch / Measurement"
      },
      {
        "char": "寸",
        "name": "すん",
        "meaningEn": "Inch / Measurement"
      }
    ],
    "onyomi": [
      "ショウ",
      "ソウ"
    ],
    "kunyomi": [
      "まさ・に",
      "はた",
      "まさ",
      "ひきい・る",
      "もって"
    ],
    "meaningEn": "Leader, Commander, General",
    "meaningMy": "အနာဂတ် / စစ်သူကြီး",
    "examples": [
      {
        "word": "将来",
        "reading": "しょうらい",
        "meaningEn": "future (usually near or personal future)",
        "meaningMy": "အနာဂတ်",
        "sentenceJa": "将来の夢をかなえるために、一生懸命日本語を勉強しています。",
        "sentenceEn": "Example context featuring 将来 (future (usually near or personal future))."
      },
      {
        "word": "将棋",
        "reading": "しょうぎ",
        "meaningEn": "Japanese chess (shogi)",
        "meaningMy": "ဂျပန်စစ်တုရင်",
        "sentenceJa": "天然資源の枯渇を防ぐため、再生可能エネルギーの技術開発が急速に進められている。",
        "sentenceEn": "Example context featuring 将棋 (Japanese chess (shogi))."
      }
    ]
  },
  "濡": {
    "char": "濡",
    "level": "N4",
    "strokes": 17,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "需",
        "name": "じゅ",
        "meaningEn": "Demand"
      },
      {
        "char": "雨",
        "name": "あめ",
        "meaningEn": "Rain"
      }
    ],
    "onyomi": [
      "ジュ",
      "ニュ"
    ],
    "kunyomi": [
      "ぬれ・る",
      "ぬら・す",
      "ぬ・れる",
      "ぬ・らす",
      "うるお・い"
    ],
    "meaningEn": "Get Wet, Damp, Make Love",
    "meaningMy": "စိုစွတ်ခြင်း / စိုရွှဲခြင်း",
    "examples": [
      {
        "word": "濡らす",
        "reading": "ぬらす",
        "meaningEn": "To wet / soak (transitive)",
        "meaningMy": "စိုစွတ်စေသည်",
        "sentenceJa": "安全のために、工場の規則をしっかり守ってください。",
        "sentenceEn": "Example context featuring 濡らす (To wet / soak (transitive))."
      },
      {
        "word": "濡れる",
        "reading": "ぬれる",
        "meaningEn": "To get wet (intransitive)",
        "meaningMy": "စိုရွှဲသည်",
        "sentenceJa": "安全のために、工場の規則をしっかり守ってください。",
        "sentenceEn": "Example context featuring 濡れる (To get wet (intransitive))."
      }
    ]
  },
  "詳": {
    "char": "詳",
    "level": "N2",
    "strokes": 13,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "羊",
        "name": "ひつじ",
        "meaningEn": "Sheep"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "くわ・しい",
      "つまび・らか"
    ],
    "meaningEn": "Detailed, Full, Minute",
    "meaningMy": "အသေးစိတ်ကျသော / နှံ့စပ်သော",
    "examples": [
      {
        "word": "詳しい",
        "reading": "くわしい",
        "meaningEn": "detailed; knowledgeable",
        "meaningMy": "အသေးစိတ်ကျသော/ကျွမ်းကျင်နှံ့စပ်သော",
        "sentenceJa": "詳しい専門家に相談すれば、きっと良い解決策が見つかるはずです。",
        "sentenceEn": "Example context featuring 詳しい (detailed; knowledgeable)."
      },
      {
        "word": "詳細",
        "reading": "しょうさい",
        "meaningEn": "Details / particulars",
        "meaningMy": "အသေးစိတ်အချက်အလက်",
        "sentenceJa": "イベントの詳細はウェブサイトでご確認ください。",
        "sentenceEn": "Please check the event details on the website."
      }
    ]
  },
  "繋": {
    "char": "繋",
    "level": "N4",
    "strokes": 17,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "車",
        "name": "くるま",
        "meaningEn": "Vehicle"
      },
      {
        "char": "殳",
        "name": "るまた",
        "meaningEn": "Weapon"
      },
      {
        "char": "几",
        "name": "きにょう",
        "meaningEn": "Table"
      }
    ],
    "onyomi": [
      "ケイ"
    ],
    "kunyomi": [
      "つな・ぐ",
      "かか・る",
      "か・ける"
    ],
    "meaningEn": "Tie, Fasten, Chain",
    "meaningMy": "ချိတ်ဆက်ခြင်း / ချည်နှောင်ခြင်း",
    "examples": [
      {
        "word": "繋ぐ",
        "reading": "つなぐ",
        "meaningEn": "To connect / link (transitive)",
        "meaningMy": "ဆက်သွယ်ချိတ်ဆက်သည်",
        "sentenceJa": "温泉でゆっくり休みたいなら、群馬県の草津温泉が一番のおすすめです。",
        "sentenceEn": "Example context featuring 繋ぐ (To connect / link (transitive))."
      },
      {
        "word": "繋がる",
        "reading": "つながる",
        "meaningEn": "To be connected (intransitive)",
        "meaningMy": "ချိတ်ဆက်မိသည်",
        "sentenceJa": "温泉でゆっくり休みたいなら、群馬県の草津温泉が一番のおすすめです。",
        "sentenceEn": "Example context featuring 繋がる (To be connected (intransitive))."
      }
    ]
  },
  "飾": {
    "char": "飾",
    "level": "N2",
    "strokes": 13,
    "radical": "飠",
    "radicalName": "しょくへん",
    "radicalMeaning": "Food left",
    "components": [
      {
        "char": "飠",
        "name": "しょくへん",
        "meaningEn": "Food left"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      },
      {
        "char": "巾",
        "name": "はば",
        "meaningEn": "Cloth / Towel"
      }
    ],
    "onyomi": [
      "ショク"
    ],
    "kunyomi": [
      "かざ・る",
      "かざ・り"
    ],
    "meaningEn": "Decorate, Ornament, Adorn",
    "meaningMy": "အလှဆင်ခြင်း / တန်ဆာဆင်ခြင်း",
    "examples": [
      {
        "word": "飾る",
        "reading": "かざる",
        "meaningEn": "to decorate; to display",
        "meaningMy": "အလှဆင်သည်/ခင်းကျင်းပြသသည်",
        "sentenceJa": "受付のテーブルの上に、きれいな季節の花が飾ってあります。",
        "sentenceEn": "Example context featuring 飾る (to decorate; to display)."
      },
      {
        "word": "粉飾決算",
        "reading": "ふんしょくけっさん",
        "meaningEn": "Window dressing fraudulent accounting",
        "meaningMy": "စာရင်းလိမ်လည်ဖောင်းပွပြခြင်း",
        "sentenceJa": "社長は海外営業部長を兼任し、出張を兼ねて各国の重要顧客を歴訪している。",
        "sentenceEn": "Example context featuring 粉飾決算 (Window dressing fraudulent accounting)."
      }
    ]
  },
  "胃": {
    "char": "胃",
    "level": "N2",
    "strokes": 9,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "田",
        "name": "た",
        "meaningEn": "Rice field"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "イ"
    ],
    "kunyomi": [],
    "meaningEn": "Stomach, Paunch, Crop",
    "meaningMy": "အစာအိမ်",
    "examples": [
      {
        "word": "胃",
        "reading": "い",
        "meaningEn": "Stomach",
        "meaningMy": "အစာအိမ်",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 胃 (Stomach)."
      },
      {
        "word": "胃腸薬",
        "reading": "いちょうやく",
        "meaningEn": "Digestive stomach medicine",
        "meaningMy": "အစာအိမ်နှင့်အူလမ်းကြောင်းဆေး",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 胃腸薬 (Digestive stomach medicine)."
      }
    ]
  },
  "脈": {
    "char": "脈",
    "level": "N2",
    "strokes": 10,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "𠂢",
        "name": "は",
        "meaningEn": "To Branch"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ミャク"
    ],
    "kunyomi": [
      "すじ"
    ],
    "meaningEn": "Vein, Pulse, Hope",
    "meaningMy": "သွေးခုန်နှုန်း / ဆက်စပ်စီးကြောင်း",
    "examples": [
      {
        "word": "脈",
        "reading": "みゃく",
        "meaningEn": "Pulse",
        "meaningMy": "သွေးခုန်နှုန်း",
        "sentenceJa": "天気予報によると、明日は午後から激しい大雨になるそうです。",
        "sentenceEn": "Example context featuring 脈 (Pulse)."
      },
      {
        "word": "文脈",
        "reading": "ぶんみゃく",
        "meaningEn": "Context / textual background flow",
        "meaningMy": "စကားစပ် / အကြောင်းအရာဝန်းကျင်",
        "sentenceJa": "理論上の計算だけでなく、実際の現場の状況に即して安全マニュアルを改定した。",
        "sentenceEn": "Example context featuring 文脈 (Context / textual background flow)."
      }
    ]
  },
  "吐": {
    "char": "吐",
    "level": "N2",
    "strokes": 6,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      }
    ],
    "onyomi": [
      "ト"
    ],
    "kunyomi": [
      "は・く",
      "つ・く"
    ],
    "meaningEn": "Spit, Vomit, Belch",
    "meaningMy": "အန်ခြင်း / ထုတ်ပြောခြင်း",
    "examples": [
      {
        "word": "吐き気",
        "reading": "はきけ",
        "meaningEn": "Nausea",
        "meaningMy": "ပျို့အန်ချင်စိတ်",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 吐き気 (Nausea)."
      },
      {
        "word": "弱音を吐く",
        "reading": "よわねをはく",
        "meaningEn": "To utter whiny complaints / show white feather",
        "meaningMy": "အားနည်းချက်ကိုညည်းတွားပြောဆိုသည်",
        "sentenceJa": "東京ドームでの公演を皮切りに、人気ロックバンドの全国十都市ツアーが幕を開けた。",
        "sentenceEn": "Example context featuring 弱音を吐く (To utter whiny complaints / show white feather)."
      }
    ]
  },
  "傷": {
    "char": "傷",
    "level": "N2",
    "strokes": 13,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "𬀷",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "𠂉",
        "name": "𠂉",
        "meaningEn": "Component"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "きず",
      "いた・む",
      "いた・める"
    ],
    "meaningEn": "Wound, Hurt, Injure",
    "meaningMy": "ဒဏ်ရာ / ထိခိုက်နာကျင်စေခြင်း",
    "examples": [
      {
        "word": "火傷",
        "reading": "やけど",
        "meaningEn": "Burn (injury)",
        "meaningMy": "မီးလောင်ဒဏ်ရာ",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 火傷 (Burn (injury))."
      },
      {
        "word": "自尊心傷つ",
        "reading": "じそんしんがきずつく",
        "meaningEn": "Having self-esteem wounded",
        "meaningMy": "မိမိကိုယ်ကိုလေးစားသောစိတ်ထိခိုက်ဒဏ်ရာရခြင်း",
        "sentenceJa": "現場に残された動かぬ証拠から見て、彼が主犯であることは相違ない。",
        "sentenceEn": "Example context featuring 自尊心傷つ (Having self-esteem wounded)."
      }
    ]
  },
  "睡": {
    "char": "睡",
    "level": "N2",
    "strokes": 13,
    "radical": "目",
    "radicalName": "め",
    "radicalMeaning": "Eye",
    "components": [
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      },
      {
        "char": "垂",
        "name": "たれる",
        "meaningEn": "Droop"
      },
      {
        "char": "千",
        "name": "ち",
        "meaningEn": "Thousand"
      }
    ],
    "onyomi": [
      "スイ"
    ],
    "kunyomi": [
      "ねむ・る",
      "ねむ・い"
    ],
    "meaningEn": "Drowsy, Sleep, Die",
    "meaningMy": "အိပ်စက်ခြင်း / အိပ်ငိုက်မှု",
    "examples": [
      {
        "word": "睡眠",
        "reading": "すいみん",
        "meaningEn": "Sleep",
        "meaningMy": "အိပ်စက်အနားယူခြင်း",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 睡眠 (Sleep)."
      },
      {
        "word": "熟睡する",
        "reading": "じゅくすいする",
        "meaningEn": "To sleep soundly",
        "meaningMy": "နှစ်နှစ်ခြိုက်ခြိုက်အိပ်ပျော်သည်",
        "sentenceJa": "昨日は疲れていたので朝まで熟睡しました。",
        "sentenceEn": "I was tired yesterday, so I slept deeply until morning."
      }
    ]
  },
  "症": {
    "char": "症",
    "level": "N2",
    "strokes": 10,
    "radical": "疒",
    "radicalName": "やまいだれ",
    "radicalMeaning": "Sickness",
    "components": [
      {
        "char": "疒",
        "name": "やまいだれ",
        "meaningEn": "Sickness"
      },
      {
        "char": "正",
        "name": "ただしい",
        "meaningEn": "Correct"
      },
      {
        "char": "止",
        "name": "とめる",
        "meaningEn": "Stop"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [],
    "meaningEn": "Symptoms, Illness",
    "meaningMy": "ရောဂါလက္ခဏာ",
    "examples": [
      {
        "word": "花粉症",
        "reading": "かふんしょう",
        "meaningEn": "Hay fever / pollen allergy",
        "meaningMy": "ဝတ်မှုန်မတည့်သောရောဂါ",
        "sentenceJa": "引っ越しを手伝ってくれたお礼に、友達を美味しいレストランに招待しました。",
        "sentenceEn": "Example context featuring 花粉症 (Hay fever / pollen allergy)."
      },
      {
        "word": "症状",
        "reading": "しょうじょう",
        "meaningEn": "Symptom",
        "meaningMy": "ရောဂါလက္ခဏာ",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 症状 (Symptom)."
      }
    ]
  },
  "架": {
    "char": "架",
    "level": "N2",
    "strokes": 9,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "加",
        "name": "くわえる",
        "meaningEn": "Add"
      },
      {
        "char": "力",
        "name": "ちから",
        "meaningEn": "Power / Strength"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "カ"
    ],
    "kunyomi": [
      "か・ける",
      "か・かる"
    ],
    "meaningEn": "Erect, Frame, Mount",
    "meaningMy": "တံတားထိုးခြင်း / တင်ဆောင်စင်",
    "examples": [
      {
        "word": "担架",
        "reading": "たんか",
        "meaningEn": "Stretcher",
        "meaningMy": "လူနာထမ်းစင်",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 担架 (Stretcher)."
      },
      {
        "word": "架け橋",
        "reading": "かけはし",
        "meaningEn": "kakehashi",
        "meaningMy": "တံတား/ချိတ်ဆက်ပေးသောအရာ",
        "sentenceJa": "このN3学習の完成は、より高度なN2合格への確かな架け橋となります。",
        "sentenceEn": "Example context featuring 架け橋 (kakehashi)."
      }
    ]
  },
  "札": {
    "char": "札",
    "level": "N2",
    "strokes": 5,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "乙",
        "name": "おつ",
        "meaningEn": "Second / Hook"
      }
    ],
    "onyomi": [
      "サツ"
    ],
    "kunyomi": [
      "ふだ"
    ],
    "meaningEn": "Tag, Paper Money, Counter For Bonds",
    "meaningMy": "စာရွက်ကတ်ပြား / ငွေစက္ကူ",
    "examples": [
      {
        "word": "改札口",
        "reading": "かいさつぐち",
        "meaningEn": "Ticket barrier / gate",
        "meaningMy": "လက်မှတ်စစ်ဆေးသည့်ဂိတ်",
        "sentenceJa": "私はテストで百点を取って、先生に褒められました。",
        "sentenceEn": "Example context featuring 改札口 (Ticket barrier / gate)."
      },
      {
        "word": "荷札",
        "reading": "にふだ",
        "meaningEn": "Baggage tag / label",
        "meaningMy": "လိပ်စာကတ်ပြား",
        "sentenceJa": "二つの計画を並行して進めながら、同時に進行状況を確認する習慣をつけている。",
        "sentenceEn": "Example context featuring 荷札 (Baggage tag / label)."
      }
    ]
  },
  "挨": {
    "char": "挨",
    "level": "N4",
    "strokes": 10,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "矣",
        "name": "い",
        "meaningEn": "Sentence Particle"
      },
      {
        "char": "厶",
        "name": "む",
        "meaningEn": "Private"
      }
    ],
    "onyomi": [
      "アイ"
    ],
    "kunyomi": [
      "ひら・く"
    ],
    "meaningEn": "Approach, Draw Near, Push Open",
    "meaningMy": "နှုတ်ဆက်ခြင်း / တိုးဝင်ခြင်း",
    "examples": [
      {
        "word": "挨拶する",
        "reading": "あいさつする",
        "meaningEn": "to greet",
        "meaningMy": "နှုတ်ဆက်သည်",
        "sentenceJa": "支店長は毎朝玄関に立って、社員一人ひとりに笑顔でご挨拶なさいます。",
        "sentenceEn": "Example context featuring 挨拶する (to greet)."
      },
      {
        "word": "挨拶",
        "reading": "あいさつ",
        "meaningEn": "aisatsu",
        "meaningMy": "နှုတ်ဆက်စကား",
        "sentenceJa": "自炊は経済的なだけでなく、自分好みの味付けができる利点があります。",
        "sentenceEn": "Example context featuring 挨拶 (aisatsu)."
      }
    ]
  },
  "拶": {
    "char": "拶",
    "level": "N4",
    "strokes": 9,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "巛",
        "name": "かわ",
        "meaningEn": "Curving River Radical (no.47)"
      },
      {
        "char": "夕",
        "name": "ゆう",
        "meaningEn": "Evening"
      }
    ],
    "onyomi": [
      "サツ"
    ],
    "kunyomi": [
      "せま・る"
    ],
    "meaningEn": "Be Imminent, Draw Close",
    "meaningMy": "နီးကပ်နှုတ်ဆက်ခြင်း",
    "examples": [
      {
        "word": "挨拶する",
        "reading": "あいさつする",
        "meaningEn": "to greet",
        "meaningMy": "နှုတ်ဆက်သည်",
        "sentenceJa": "支店長は毎朝玄関に立って、社員一人ひとりに笑顔でご挨拶なさいます。",
        "sentenceEn": "Example context featuring 挨拶する (to greet)."
      },
      {
        "word": "挨拶",
        "reading": "あいさつ",
        "meaningEn": "aisatsu",
        "meaningMy": "နှုတ်ဆက်စကား",
        "sentenceJa": "自炊は経済的なだけでなく、自分好みの味付けができる利点があります。",
        "sentenceEn": "Example context featuring 挨拶 (aisatsu)."
      }
    ]
  },
  "頓": {
    "char": "頓",
    "level": "N4",
    "strokes": 13,
    "radical": "頁",
    "radicalName": "おおがい",
    "radicalMeaning": "Head / Page",
    "components": [
      {
        "char": "屯",
        "name": "たむろ",
        "meaningEn": "Barracks"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "屮",
        "name": "ひだりて",
        "meaningEn": "Left Hand"
      }
    ],
    "onyomi": [
      "トン",
      "トツ"
    ],
    "kunyomi": [
      "にわか・に",
      "とん・と",
      "つまず・く",
      "とみ・に",
      "ぬかずく"
    ],
    "meaningEn": "Suddenly, Immediately, In A Hurry",
    "meaningMy": "စနစ်တကျစီခြင်း / ရုတ်တရက်",
    "examples": [
      {
        "word": "整頓",
        "reading": "せいとん",
        "meaningEn": "Putting in order",
        "meaningMy": "နေရာတကျထားရှိခြင်း",
        "sentenceJa": "東京本社から参りました、営業部の田中と申します。",
        "sentenceEn": "Example context featuring 整頓 (Putting in order)."
      },
      {
        "word": "頓挫する",
        "reading": "とんざする",
        "meaningEn": "To be frustrated / stumble midway",
        "meaningMy": "လမ်းခုလတ်တွင်ပျက်ပြားရပ်တန့်သည်",
        "sentenceJa": "標高が高くなるにしたがって、気温と気圧が徐々に低下していく。",
        "sentenceEn": "Example context featuring 頓挫する (To be frustrated / stumble midway)."
      }
    ]
  },
  "潔": {
    "char": "潔",
    "level": "N2",
    "strokes": 15,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "絜",
        "name": "あさ",
        "meaningEn": "Marking Line"
      },
      {
        "char": "刀",
        "name": "かたな",
        "meaningEn": "Knife / Sword"
      }
    ],
    "onyomi": [
      "ケツ"
    ],
    "kunyomi": [
      "いさぎよ・い"
    ],
    "meaningEn": "Undefiled, Pure, Clean",
    "meaningMy": "စင်ကြယ်သန့်ရှင်းသော / ကျစ်လျစ်သော",
    "examples": [
      {
        "word": "清潔",
        "reading": "せいけつ",
        "meaningEn": "Clean / sanitary",
        "meaningMy": "သန့်ရှင်းစင်ကြယ်သော",
        "sentenceJa": "東京本社から参りました、営業部の田中と申します。",
        "sentenceEn": "Example context featuring 清潔 (Clean / sanitary)."
      },
      {
        "word": "簡潔",
        "reading": "かんけつ",
        "meaningEn": "Concise / succinct / brief",
        "meaningMy": "တိကျရှင်းလင်းတိုတောင်းသော",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 簡潔 (Concise / succinct / brief)."
      }
    ]
  },
  "炊": {
    "char": "炊",
    "level": "N2",
    "strokes": 8,
    "radical": "火",
    "radicalName": "ひ",
    "radicalMeaning": "Fire",
    "components": [
      {
        "char": "火",
        "name": "ひ",
        "meaningEn": "Fire"
      },
      {
        "char": "欠",
        "name": "あくび",
        "meaningEn": "Lack / Yawn"
      }
    ],
    "onyomi": [
      "スイ"
    ],
    "kunyomi": [
      "た・く",
      "だ・き"
    ],
    "meaningEn": "Cook, Boil",
    "meaningMy": "ထမင်းချက်ခြင်း / ချက်ပြုတ်ခြင်း",
    "examples": [
      {
        "word": "炊飯器",
        "reading": "すいはんき",
        "meaningEn": "Rice cooker",
        "meaningMy": "ထမင်းပေါင်းအိုး",
        "sentenceJa": "電源が入らないので、このパソコンは故障しているのかもしれません。",
        "sentenceEn": "Example context featuring 炊飯器 (Rice cooker)."
      },
      {
        "word": "自炊",
        "reading": "じすい",
        "meaningEn": "jisui",
        "meaningMy": "ကိုယ်တိုင်ချက်ပြုတ်စားသောက်ခြင်း",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 自炊 (jisui)."
      }
    ]
  },
  "滞": {
    "char": "滞",
    "level": "N2",
    "strokes": 13,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "帯",
        "name": "おびる",
        "meaningEn": "Sash"
      },
      {
        "char": "丗",
        "name": "よ",
        "meaningEn": "Thirty"
      }
    ],
    "onyomi": [
      "タイ",
      "テイ"
    ],
    "kunyomi": [
      "とどこお・る"
    ],
    "meaningEn": "Stagnate, Be Delayed, Overdue",
    "meaningMy": "ရပ်ဆိုင်းကြန့်ကြာခြင်း / ပိတ်ဆို့မှု",
    "examples": [
      {
        "word": "渋滞",
        "reading": "じゅうたい",
        "meaningEn": "traffic congestion; traffic jam",
        "meaningMy": "ယာဉ်ကြောပိတ်ဆို့ခြင်း",
        "sentenceJa": "事故による激しい渋滞が発生しているので、到着が遅れるかもしれません。",
        "sentenceEn": "Example context featuring 渋滞 (traffic congestion; traffic jam)."
      },
      {
        "word": "滞在",
        "reading": "たいざい",
        "meaningEn": "Stay / sojourn",
        "meaningMy": "တည်းခိုနေထိုင်ခြင်း",
        "sentenceJa": "出張で大阪に一週間滞在する予定です。",
        "sentenceEn": "I plan to stay in Osaka for a week on business."
      }
    ]
  },
  "宴": {
    "char": "宴",
    "level": "N2",
    "strokes": 10,
    "radical": "宀",
    "radicalName": "うかんむり",
    "radicalMeaning": "Roof",
    "components": [
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "エン"
    ],
    "kunyomi": [
      "うたげ"
    ],
    "meaningEn": "Banquet, Feast, Party",
    "meaningMy": "ဧည့်ခံပွဲ / စားသောက်ပွဲ",
    "examples": [
      {
        "word": "宴会",
        "reading": "えんかい",
        "meaningEn": "Banquet / party",
        "meaningMy": "ဧည့်ခံပါတီ",
        "sentenceJa": "電源が入らないので、このパソコンは故障しているのかもしれません。",
        "sentenceEn": "Example context featuring 宴会 (Banquet / party)."
      },
      {
        "word": "披露宴",
        "reading": "ひろうえん",
        "meaningEn": "Wedding banquet reception",
        "meaningMy": "မင်္ဂလာဧည့်ခံပွဲ",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 披露宴 (Wedding banquet reception)."
      }
    ]
  },
  "貯": {
    "char": "貯",
    "level": "N2",
    "strokes": 12,
    "radical": "貝",
    "radicalName": "かい",
    "radicalMeaning": "Shell / Money",
    "components": [
      {
        "char": "貝",
        "name": "かい",
        "meaningEn": "Shell / Money"
      },
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "チョ"
    ],
    "kunyomi": [
      "た・める",
      "たくわ・える"
    ],
    "meaningEn": "Savings, Store, Lay In",
    "meaningMy": "စုဆောင်းသိမ်းဆည်းခြင်း / ငွေစုခြင်း",
    "examples": [
      {
        "word": "貯金する",
        "reading": "ちょきんする",
        "meaningEn": "to save money",
        "meaningMy": "ငွေစုဆောင်းသည်",
        "sentenceJa": "将来自分の店を開くために、毎月給料の二割を貯金することにしています。",
        "sentenceEn": "Example context featuring 貯金する (to save money)."
      },
      {
        "word": "貯蓄",
        "reading": "ちょちく",
        "meaningEn": "Savings accumulation",
        "meaningMy": "စုဆောင်းငွေ",
        "sentenceJa": "電車のドアが開くか開かないかのうちに、乗客は我先にとホームへ飛び出した。",
        "sentenceEn": "Example context featuring 貯蓄 (Savings accumulation)."
      }
    ]
  },
  "唐": {
    "char": "唐",
    "level": "N4",
    "strokes": 10,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "广",
        "name": "まだれ",
        "meaningEn": "Dotted cliff"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      },
      {
        "char": "⺕",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "トウ"
    ],
    "kunyomi": [
      "から"
    ],
    "meaningEn": "T'ang, China, Foreign",
    "meaningMy": "ရုတ်တရက် / ထန်မင်းဆက်",
    "examples": [
      {
        "word": "唐辛子",
        "reading": "とうがらし",
        "meaningEn": "Chili pepper",
        "meaningMy": "ငရုတ်သီး",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 唐辛子 (Chili pepper)."
      },
      {
        "word": "唐突",
        "reading": "とうとつ",
        "meaningEn": "abrupt / sudden / unexpected",
        "meaningMy": "မမျှော်လင့်ဘဲ ရုတ်ခြည်းဖြစ်သော",
        "sentenceJa": "部長が唐突に辞任を告げたかと思うと、次期後任の指名を即座に発表した。",
        "sentenceEn": "Example context featuring 唐突 (abrupt / sudden / unexpected)."
      }
    ]
  },
  "豆": {
    "char": "豆",
    "level": "N2",
    "strokes": 7,
    "radical": "豆",
    "radicalName": "まめ",
    "radicalMeaning": "Bean",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "トウ",
      "ズ"
    ],
    "kunyomi": [
      "まめ"
    ],
    "meaningEn": "Beans, Pea, Midget",
    "meaningMy": "ပဲ / ပဲစေ့",
    "examples": [
      {
        "word": "豆腐",
        "reading": "とうふ",
        "meaningEn": "Tofu / bean curd",
        "meaningMy": "တို့ဟူး",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 豆腐 (Tofu / bean curd)."
      },
      {
        "word": "納豆",
        "reading": "なっとう",
        "meaningEn": "Fermented soybeans",
        "meaningMy": "ပဲပုပ်",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 納豆 (Fermented soybeans)."
      }
    ]
  },
  "刺": {
    "char": "刺",
    "level": "N2",
    "strokes": 8,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "朿",
        "name": "とげ",
        "meaningEn": "Thorn"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      }
    ],
    "onyomi": [
      "シ"
    ],
    "kunyomi": [
      "さ・す",
      "さ・さる",
      "さ・し",
      "さし",
      "とげ"
    ],
    "meaningEn": "Thorn, Pierce, Stab",
    "meaningMy": "ဆူး / ငါးစိမ်းလွှာ / ထိုးစိုက်ခြင်း",
    "examples": [
      {
        "word": "刺身",
        "reading": "さしみ",
        "meaningEn": "Raw sliced fish",
        "meaningMy": "ငါးစိမ်းလွှာ",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 刺身 (Raw sliced fish)."
      },
      {
        "word": "釘を刺す",
        "reading": "くぎをさす",
        "meaningEn": "To drive in nail / warn in advance",
        "meaningMy": "ကြိုတင်သတိပေးကန့်သတ်ထားသည်",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 釘を刺す (To drive in nail / warn in advance)."
      }
    ]
  },
  "寿": {
    "char": "寿",
    "level": "N4",
    "strokes": 7,
    "radical": "寸",
    "radicalName": "すん",
    "radicalMeaning": "Inch / Measurement",
    "components": [
      {
        "char": "三",
        "name": "み",
        "meaningEn": "Three"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ジュ",
      "ス",
      "シュウ"
    ],
    "kunyomi": [
      "ことぶき",
      "ことぶ・く",
      "ことほ・ぐ"
    ],
    "meaningEn": "Longevity, Congratulations, One's Natural Life",
    "meaningMy": "အသက်ရှည်ခြင်း / ဆူရှီ",
    "examples": [
      {
        "word": "寿司",
        "reading": "すし",
        "meaningEn": "Sushi",
        "meaningMy": "ဆူရှီ",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 寿司 (Sushi)."
      },
      {
        "word": "平均寿命",
        "reading": "へいきんじゅみょう",
        "meaningEn": "Average life expectancy lifespan",
        "meaningMy": "ပျမ်းမျှသက်တမ်း",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 平均寿命 (Average life expectancy lifespan)."
      }
    ]
  },
  "煮": {
    "char": "煮",
    "level": "N2",
    "strokes": 12,
    "radical": "灬",
    "radicalName": "れっか",
    "radicalMeaning": "Fire bottom",
    "components": [
      {
        "char": "者",
        "name": "もの",
        "meaningEn": "Someone"
      },
      {
        "char": "耂",
        "name": "おいかんむり",
        "meaningEn": "Old top"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      }
    ],
    "onyomi": [
      "シャ"
    ],
    "kunyomi": [
      "に・る",
      "に",
      "に・える",
      "に・やす"
    ],
    "meaningEn": "Boil, Cook",
    "meaningMy": "ပြုတ်ချက်ခြင်း / ဆူပွက်အောင်ချက်ခြင်း",
    "examples": [
      {
        "word": "煮物",
        "reading": "にもの",
        "meaningEn": "Simmered dish",
        "meaningMy": "ဟင်းရည်ချက်",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 煮物 (Simmered dish)."
      },
      {
        "word": "煮る",
        "reading": "にる",
        "meaningEn": "To simmer / boil in broth",
        "meaningMy": "ပြုတ်သည် / ချက်သည်",
        "sentenceJa": "このスマートフォンの画面は丈夫で、落としても壊れにくいです。",
        "sentenceEn": "Example context featuring 煮る (To simmer / boil in broth)."
      }
    ]
  },
  "炒": {
    "char": "炒",
    "level": "N4",
    "strokes": 8,
    "radical": "火",
    "radicalName": "ひ",
    "radicalMeaning": "Fire",
    "components": [
      {
        "char": "火",
        "name": "ひ",
        "meaningEn": "Fire"
      },
      {
        "char": "少",
        "name": "すくない",
        "meaningEn": "Few"
      },
      {
        "char": "小",
        "name": "しょう",
        "meaningEn": "Small"
      }
    ],
    "onyomi": [
      "ソウ",
      "ショウ"
    ],
    "kunyomi": [
      "い・る",
      "いた・める"
    ],
    "meaningEn": "Broil, Parch, Roast",
    "meaningMy": "ကြော်လှော်ခြင်း",
    "examples": [
      {
        "word": "炒め物",
        "reading": "いためもの",
        "meaningEn": "Stir-fry dish",
        "meaningMy": "အကြော်ဟင်း",
        "sentenceJa": "健康のために、毎朝三十分ウォーキングをすることにしました。",
        "sentenceEn": "Example context featuring 炒め物 (Stir-fry dish)."
      },
      {
        "word": "炒める",
        "reading": "いためる",
        "meaningEn": "To stir-fry",
        "meaningMy": "ဆီသတ်ကြော်သည်",
        "sentenceJa": "このスマートフォンの画面は丈夫で、落としても壊れにくいです。",
        "sentenceEn": "Example context featuring 炒める (To stir-fry)."
      }
    ]
  },
  "蒸": {
    "char": "蒸",
    "level": "N2",
    "strokes": 13,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "烝",
        "name": "むす",
        "meaningEn": "Many"
      },
      {
        "char": "丞",
        "name": "すくう",
        "meaningEn": "Help"
      }
    ],
    "onyomi": [
      "ジョウ",
      "セイ"
    ],
    "kunyomi": [
      "む・す",
      "む・れる",
      "む・らす"
    ],
    "meaningEn": "Steam, Heat, Sultry",
    "meaningMy": "ပေါင်းခြင်း / အငွေ့ပျံခြင်း",
    "examples": [
      {
        "word": "蒸す",
        "reading": "むす",
        "meaningEn": "To steam food",
        "meaningMy": "ပေါင်းခံချက်သည်",
        "sentenceJa": "このスマートフォンの画面は丈夫で、落としても壊れにくいです。",
        "sentenceEn": "Example context featuring 蒸す (To steam food)."
      },
      {
        "word": "蒸発",
        "reading": "じょうはつ",
        "meaningEn": "Evaporation",
        "meaningMy": "အငွေ့ပျံခြင်း",
        "sentenceJa": "社会の公正さを維持するために、福祉制度の改革を進めるべきだ。",
        "sentenceEn": "Example context featuring 蒸発 (Evaporation)."
      }
    ]
  },
  "以": {
    "char": "以",
    "level": "N4",
    "strokes": 5,
    "radical": "人",
    "radicalName": "ひと",
    "radicalMeaning": "Person",
    "components": [
      {
        "char": "丶",
        "name": "てん",
        "meaningEn": "Dot"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "イ"
    ],
    "kunyomi": [
      "もっ・て"
    ],
    "meaningEn": "By Means Of, Because, In View Of",
    "meaningMy": "ဖြင့် / ယခင် / အစွမ်းဖြင့်",
    "examples": [
      {
        "word": "以前",
        "reading": "いぜん",
        "meaningEn": "before; previously; formerly",
        "meaningMy": "ယခင်က/အရင်တုန်းက",
        "sentenceJa": "以前は休日に一日中寝てばかりいましたが、最近は朝早く外出するようになりました。",
        "sentenceEn": "Example context featuring 以前 (before; previously; formerly)."
      },
      {
        "word": "以心伝心",
        "reading": "いしんでんしん",
        "meaningEn": "Telepathy / tacit understanding",
        "meaningMy": "နှလုံးသားချင်းစကားပြောခြင်း",
        "sentenceJa": "同僚が手伝ってくれたおかげで、難しいプロジェクトが大成功を収めた。",
        "sentenceEn": "Example context featuring 以心伝心 (Telepathy / tacit understanding)."
      }
    ]
  },
  "賛": {
    "char": "賛",
    "level": "N3",
    "strokes": 15,
    "radical": "貝",
    "radicalName": "かい",
    "radicalMeaning": "Shell / Money",
    "components": [
      {
        "char": "夫",
        "name": "おっと",
        "meaningEn": "Husband"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      },
      {
        "char": "貝",
        "name": "かい",
        "meaningEn": "Shell / Money"
      }
    ],
    "onyomi": [
      "サン"
    ],
    "kunyomi": [
      "たす・ける",
      "たた・える"
    ],
    "meaningEn": "Approve, Praise, Title Or Inscription On Picture",
    "meaningMy": "ထောက်ခံသဘောတူခြင်း / ချီးမွမ်းခြင်း",
    "examples": [
      {
        "word": "賛成する",
        "reading": "さんせいする",
        "meaningEn": "to agree; to approve",
        "meaningMy": "သဘောတူထောက်ခံသည်",
        "sentenceJa": "私たちは便利な暮らしを見直し、環境保護についてもっと考えるべきではないでしょうか。",
        "sentenceEn": "Example context featuring 賛成する (to agree; to approve)."
      },
      {
        "word": "称賛",
        "reading": "しょうさん",
        "meaningEn": "Praise / admiration",
        "meaningMy": "ချီးကျူးဩဘာပေးခြင်း",
        "sentenceJa": "会社でフルタイムの仕事を続けつつ、夜間大学院に通って研究を進めている。",
        "sentenceEn": "Example context featuring 称賛 (Praise / admiration)."
      }
    ]
  },
  "宝": {
    "char": "宝",
    "level": "N2",
    "strokes": 8,
    "radical": "宀",
    "radicalName": "うかんむり",
    "radicalMeaning": "Roof",
    "components": [
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "玉",
        "name": "たま",
        "meaningEn": "Jewel / Ball"
      }
    ],
    "onyomi": [
      "ホウ"
    ],
    "kunyomi": [
      "たから"
    ],
    "meaningEn": "Treasure, Wealth, Valuables",
    "meaningMy": "ရတနာ / တန်ဖိုးရှိပစ္စည်း",
    "examples": [
      {
        "word": "宝くじ",
        "reading": "たからくじ",
        "meaningEn": "lottery ticket",
        "meaningMy": "ထီလက်မှတ်",
        "sentenceJa": "近所のおじいさんが買った宝くじが、百万円当たったらしい。",
        "sentenceEn": "Example context featuring 宝くじ (lottery ticket)."
      },
      {
        "word": "宝物",
        "reading": "たからもの",
        "meaningEn": "treasure; cherished item",
        "meaningMy": "ဘဏ္ဍာ/တန်ဖိုးရှိသောပစ္စည်း",
        "sentenceJa": "祖父からもらった古い懐中時計を、宝物みたいに大切に箱にしまっています。",
        "sentenceEn": "Example context featuring 宝物 (treasure; cherished item)."
      }
    ]
  },
  "頑": {
    "char": "頑",
    "level": "N2",
    "strokes": 13,
    "radical": "頁",
    "radicalName": "おおがい",
    "radicalMeaning": "Head / Page",
    "components": [
      {
        "char": "元",
        "name": "もと",
        "meaningEn": "Beginning"
      },
      {
        "char": "二",
        "name": "ふた",
        "meaningEn": "Two"
      },
      {
        "char": "儿",
        "name": "ひとあし",
        "meaningEn": "Human legs"
      }
    ],
    "onyomi": [
      "ガン"
    ],
    "kunyomi": [
      "かたく"
    ],
    "meaningEn": "Stubborn, Foolish, Firmly",
    "meaningMy": "ခေါင်းမာသော / ကြံ့ခိုင်သော",
    "examples": [
      {
        "word": "頑固",
        "reading": "がんこ",
        "meaningEn": "Stubborn / obstinate",
        "meaningMy": "ခေါင်းမာသော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 頑固 (Stubborn / obstinate)."
      },
      {
        "word": "頑なな",
        "reading": "かたくなな",
        "meaningEn": "Stubborn / obstinate / rigid",
        "meaningMy": "ခေါင်းမာခိုင်မာလွန်းသော",
        "sentenceJa": "新事業計画の詳細につきまして、ぜひ一度ご説明させていただきたく存じます。",
        "sentenceEn": "Example context featuring 頑なな (Stubborn / obstinate / rigid)."
      }
    ]
  },
  "暴": {
    "char": "暴",
    "level": "N2",
    "strokes": 15,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "㳟",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "共",
        "name": "とも",
        "meaningEn": "Together"
      }
    ],
    "onyomi": [
      "ボウ",
      "バク"
    ],
    "kunyomi": [
      "あば・く",
      "あば・れる"
    ],
    "meaningEn": "Outburst, Rave, Fret",
    "meaningMy": "ကြမ်းတမ်းရမ်းကားခြင်း",
    "examples": [
      {
        "word": "乱暴",
        "reading": "らんぼう",
        "meaningEn": "Violent / rough",
        "meaningMy": "ကြမ်းတမ်းသော",
        "sentenceJa": "街の噂によると、駅前の古い本屋は来月閉店するらしい。",
        "sentenceEn": "Example context featuring 乱暴 (Violent / rough)."
      },
      {
        "word": "自暴自棄",
        "reading": "じぼうじき",
        "meaningEn": "Despair / reckless self-abandonment",
        "meaningMy": "ကိုယ့်ကိုယ်ကိုဖျက်ဆီးလိုစိတ်",
        "sentenceJa": "昨今の市場動向により利用者の増加が見られる上に、契約継続率も非常に高い。",
        "sentenceEn": "Example context featuring 自暴自棄 (Despair / reckless self-abandonment)."
      }
    ]
  },
  "葉": {
    "char": "葉",
    "level": "N3",
    "strokes": 12,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "枼",
        "name": "うすいきふだ",
        "meaningEn": "Table"
      },
      {
        "char": "世",
        "name": "よ",
        "meaningEn": "Generation"
      }
    ],
    "onyomi": [
      "ヨウ"
    ],
    "kunyomi": [
      "は"
    ],
    "meaningEn": "Leaf, Plane, Lobe",
    "meaningMy": "သစ်ရွက် / အရွက်",
    "examples": [
      {
        "word": "紅葉",
        "reading": "こうよう",
        "meaningEn": "Autumn foliage",
        "meaningMy": "ဆောင်းဦးရွက်ကြွေကာလ",
        "sentenceJa": "部屋の明かりが消えていて静かなので、家族はみんな出かけたようです。",
        "sentenceEn": "Example context featuring 紅葉 (Autumn foliage)."
      },
      {
        "word": "落葉樹",
        "reading": "らくようじゅ",
        "meaningEn": "Deciduous tree",
        "meaningMy": "ရွက်ကြွေပင်",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 落葉樹 (Deciduous tree)."
      }
    ]
  },
  "霧": {
    "char": "霧",
    "level": "N2",
    "strokes": 19,
    "radical": "雨",
    "radicalName": "きり",
    "radicalMeaning": "Fog",
    "components": [
      {
        "char": "雨",
        "name": "あめ",
        "meaningEn": "Rain"
      },
      {
        "char": "務",
        "name": "つとめる",
        "meaningEn": "Task"
      },
      {
        "char": "矛",
        "name": "ほこ",
        "meaningEn": "Halberd"
      }
    ],
    "onyomi": [
      "ム",
      "ボウ",
      "ブ"
    ],
    "kunyomi": [
      "きり"
    ],
    "meaningEn": "Fog, Mist",
    "meaningMy": "မြူခိုး / နှင်းမြူ",
    "examples": [
      {
        "word": "霧",
        "reading": "きり",
        "meaningEn": "Fog / mist",
        "meaningMy": "မြူခိုး",
        "sentenceJa": "憧れの選手に直接サインをもらえて、本当に夢みたいです！",
        "sentenceEn": "Example context featuring 霧 (Fog / mist)."
      },
      {
        "word": "濃霧",
        "reading": "のうむ",
        "meaningEn": "Dense fog / thick mist",
        "meaningMy": "ထူထပ်သောမြူခိုး",
        "sentenceJa": "現代社会において、地球環境の保護と経済活動の両立は最重要の課題である。",
        "sentenceEn": "Example context featuring 濃霧 (Dense fog / thick mist)."
      }
    ]
  },
  "叶": {
    "char": "叶",
    "level": "N2",
    "strokes": 5,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "キョウ"
    ],
    "kunyomi": [
      "かな・える",
      "かな・う"
    ],
    "meaningEn": "Grant, Answer",
    "meaningMy": "ဆန္ဒပြည့်ဝခြင်း / အဖြေပေးခြင်း",
    "examples": [
      {
        "word": "叶う",
        "reading": "かなう",
        "meaningEn": "to come true (dream, wish); to be fulfilled",
        "meaningMy": "အကောင်အထည်ပေါ်သည်/ပြည့်စုံသည်",
        "sentenceJa": "子どもの頃からの夢が叶うように、最後まで諦めずに挑戦を続けます。",
        "sentenceEn": "Example context featuring 叶う (to come true (dream, wish); to be fulfilled)."
      },
      {
        "word": "念願叶う",
        "reading": "ねんがんがかなう",
        "meaningEn": "Cherished prayer granted and realized",
        "meaningMy": "နှစ်ရှည်တောင့်တချက်ပြည့်ဝခြင်း",
        "sentenceJa": "息子の将来を心配するあまり、母親は過干渉な態度をとって反発を招いた。",
        "sentenceEn": "Example context featuring 念願叶う (Cherished prayer granted and realized)."
      }
    ]
  },
  "板": {
    "char": "板",
    "level": "N2",
    "strokes": 8,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "反",
        "name": "そる",
        "meaningEn": "Anti-"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      }
    ],
    "onyomi": [
      "ハン",
      "バン"
    ],
    "kunyomi": [
      "いた"
    ],
    "meaningEn": "Plank, Board, Plate",
    "meaningMy": "သစ်သားပြား / သင်ပုန်း",
    "examples": [
      {
        "word": "黒板",
        "reading": "こくばん",
        "meaningEn": "Blackboard",
        "meaningMy": "ကျောက်သင်ပုန်း",
        "sentenceJa": "将来日本の大学に入学するために、毎日四時間日本語を勉強しています。",
        "sentenceEn": "Example context featuring 黒板 (Blackboard)."
      },
      {
        "word": "まな板",
        "reading": "まないた",
        "meaningEn": "Cutting board / chopping board",
        "meaningMy": "စင်းတီတုံး",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring まな板 (Cutting board / chopping board)."
      }
    ]
  },
  "池": {
    "char": "池",
    "level": "N2",
    "strokes": 6,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "也",
        "name": "なり",
        "meaningEn": "To Be (classical)"
      },
      {
        "char": "乙",
        "name": "おつ",
        "meaningEn": "Second / Hook"
      }
    ],
    "onyomi": [
      "チ"
    ],
    "kunyomi": [
      "いけ"
    ],
    "meaningEn": "Pond, Cistern, Pool",
    "meaningMy": "ရေကန် / ဘက်ထရီဓာတ်ခဲ",
    "examples": [
      {
        "word": "電池",
        "reading": "でんち",
        "meaningEn": "Battery cell",
        "meaningMy": "ဓာတ်ခဲ",
        "sentenceJa": "社会の一員として、私たちは国の法律をきちんと守らなければなりません。",
        "sentenceEn": "Example context featuring 電池 (Battery cell)."
      },
      {
        "word": "燃料電池",
        "reading": "ねんりょうでんち",
        "meaningEn": "Fuel cell battery",
        "meaningMy": "လောင်စာဆဲလ်ဓာတ်ခဲ",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 燃料電池 (Fuel cell battery)."
      }
    ]
  },
  "農": {
    "char": "農",
    "level": "N2",
    "strokes": 13,
    "radical": "辰",
    "radicalName": "しん",
    "radicalMeaning": "Morning / Sign",
    "components": [
      {
        "char": "曲",
        "name": "まがる",
        "meaningEn": "Bend"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "廾",
        "name": "にじゅうあし",
        "meaningEn": "Two hands"
      }
    ],
    "onyomi": [
      "ノウ"
    ],
    "kunyomi": [],
    "meaningEn": "Agriculture, Farmers",
    "meaningMy": "စိုက်ပျိုးရေး / လယ်ယာလုပ်ငန်း",
    "examples": [
      {
        "word": "農業",
        "reading": "のうぎょう",
        "meaningEn": "Agriculture / farming",
        "meaningMy": "စိုက်ပျိုးရေး",
        "sentenceJa": "私は紅葉の季節に、京都の有名な寺院を二度訪れたことがあります。",
        "sentenceEn": "Example context featuring 農業 (Agriculture / farming)."
      },
      {
        "word": "篤農家",
        "reading": "とくのうか",
        "meaningEn": "Exemplary devoted farmer",
        "meaningMy": "စံပြကြိုးစားသောတောင်သူကြီး",
        "sentenceJa": "台風の被害は家屋の損壊ばかりか、インフラの寸断にまで及んだ。",
        "sentenceEn": "Example context featuring 篤農家 (Exemplary devoted farmer)."
      }
    ]
  },
  "漁": {
    "char": "漁",
    "level": "N2",
    "strokes": 14,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "魚",
        "name": "うお",
        "meaningEn": "Fish"
      },
      {
        "char": "𠂊",
        "name": "さんずい",
        "meaningEn": "Water left"
      }
    ],
    "onyomi": [
      "ギョ",
      "リョウ"
    ],
    "kunyomi": [
      "あさ・る"
    ],
    "meaningEn": "Fishing, Fishery",
    "meaningMy": "ငါးဖမ်းလုပ်ငန်း / ရေလုပ်ငန်း",
    "examples": [
      {
        "word": "漁業",
        "reading": "ぎょぎょう",
        "meaningEn": "Fishery",
        "meaningMy": "ငါးဖမ်းလုပ်ငန်း",
        "sentenceJa": "私は紅葉の季節に、京都の有名な寺院を二度訪れたことがあります。",
        "sentenceEn": "Example context featuring 漁業 (Fishery)."
      },
      {
        "word": "漁夫の利",
        "reading": "ぎょふのり",
        "meaningEn": "Third party profiting from others’ fight",
        "meaningMy": "နှစ်ဦးတိုက်ခိုက်ရာမှတတိယလူကအမြတ်ရခြင်း",
        "sentenceJa": "大都市への人口集中が進む一方で、過疎に悩む地方の衰退が顕著になっている。",
        "sentenceEn": "Example context featuring 漁夫の利 (Third party profiting from others’ fight)."
      }
    ]
  },
  "挽": {
    "char": "挽",
    "level": "N4",
    "strokes": 10,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "免",
        "name": "まぬかれる",
        "meaningEn": "Excuse"
      },
      {
        "char": "𠂊",
        "name": "てへん",
        "meaningEn": "Hand left"
      }
    ],
    "onyomi": [
      "バン"
    ],
    "kunyomi": [
      "ひ・く"
    ],
    "meaningEn": "Saw, Turn (lathe), Grind",
    "meaningMy": "ကြိတ်ချေခြင်း / ပြန်လည်ဆယ်တင်ခြင်း",
    "examples": [
      {
        "word": "挽肉",
        "reading": "ひきにく",
        "meaningEn": "Minced ground meat",
        "meaningMy": "အသားကြိတ်",
        "sentenceJa": "台風の影響で飛行機が予定通り飛ぶかどうか、空港の案内所で調査してもらいました。",
        "sentenceEn": "Example context featuring 挽肉 (Minced ground meat)."
      },
      {
        "word": "挽回",
        "reading": "ばんかい",
        "meaningEn": "recovery / restoration / regaining",
        "meaningMy": "အခြေအနေ ပြန်လည်ဆယ်တင်ခြင်း",
        "sentenceJa": "過去の手痛い失敗から得た教訓を生かして、次のプロジェクトに備えて準備しておけばよかった。",
        "sentenceEn": "Example context featuring 挽回 (recovery / restoration / regaining)."
      }
    ]
  },
  "蓋": {
    "char": "蓋",
    "level": "N4",
    "strokes": 13,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "盍",
        "name": "おおう",
        "meaningEn": "Come Together"
      },
      {
        "char": "去",
        "name": "さる",
        "meaningEn": "Gone"
      }
    ],
    "onyomi": [
      "ガイ",
      "カイ",
      "コウ"
    ],
    "kunyomi": [
      "ふた",
      "けだ・し",
      "おお・う",
      "かさ",
      "かこう"
    ],
    "meaningEn": "Cover, Lid, Flap",
    "meaningMy": "အဖုံး / ဖြစ်နိုင်ခြေ",
    "examples": [
      {
        "word": "蓋",
        "reading": "ふた",
        "meaningEn": "Cover / lid / cap",
        "meaningMy": "အဖုံး",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 蓋 (Cover / lid / cap)."
      },
      {
        "word": "蓋然性",
        "reading": "がいぜんせい",
        "meaningEn": "Probability / likelihood",
        "meaningMy": "ဖြစ်နိုင်ခြေရာခိုင်နှုန်း",
        "sentenceJa": "世論の厳しい批判に反して、政府はその法案の審議を強引に進めた。",
        "sentenceEn": "Example context featuring 蓋然性 (Probability / likelihood)."
      }
    ]
  },
  "缶": {
    "char": "缶",
    "level": "N2",
    "strokes": 6,
    "radical": "缶",
    "radicalName": "ほとぎ",
    "radicalMeaning": "Jar / Can",
    "components": [
      {
        "char": "缶",
        "name": "ほとぎ",
        "meaningEn": "Jar / Can"
      }
    ],
    "onyomi": [
      "カン"
    ],
    "kunyomi": [
      "かま"
    ],
    "meaningEn": "Tin Can, Container, Jar Radical (no. 121)",
    "meaningMy": "သံဘူး / စည်သွတ်ဘူး",
    "examples": [
      {
        "word": "缶",
        "reading": "かん",
        "meaningEn": "Tin can / beverage can",
        "meaningMy": "သံဗူး",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 缶 (Tin can / beverage can)."
      },
      {
        "word": "缶切り",
        "reading": "かんきり",
        "meaningEn": "Can opener",
        "meaningMy": "သံဗူးဖွင့်တံ",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 缶切り (Can opener)."
      }
    ]
  },
  "噴": {
    "char": "噴",
    "level": "N2",
    "strokes": 15,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "賁",
        "name": "ふん",
        "meaningEn": "Decorate"
      },
      {
        "char": "卉",
        "name": "くさ",
        "meaningEn": "Grass"
      }
    ],
    "onyomi": [
      "フン"
    ],
    "kunyomi": [
      "ふ・く"
    ],
    "meaningEn": "Erupt, Spout, Emit",
    "meaningMy": "ပန်းထွက်ခြင်း / မီးတောင်ပေါက်ကွဲခြင်း",
    "examples": [
      {
        "word": "噴水",
        "reading": "ふんすい",
        "meaningEn": "Water fountain in park",
        "meaningMy": "ရေပန်း",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 噴水 (Water fountain in park)."
      },
      {
        "word": "噴火",
        "reading": "ふんか",
        "meaningEn": "Eruption of volcano",
        "meaningMy": "မီးတောင်ပေါက်ကွဲခြင်း",
        "sentenceJa": "現代社会において、地球環境の保護と経済活動の両立は最重要の課題である。",
        "sentenceEn": "Example context featuring 噴火 (Eruption of volcano)."
      }
    ]
  },
  "灯": {
    "char": "灯",
    "level": "N2",
    "strokes": 6,
    "radical": "火",
    "radicalName": "ひ",
    "radicalMeaning": "Fire",
    "components": [
      {
        "char": "火",
        "name": "ひ",
        "meaningEn": "Fire"
      },
      {
        "char": "丁",
        "name": "ひのと",
        "meaningEn": "Street"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "トウ"
    ],
    "kunyomi": [
      "ひ",
      "ほ",
      "ともしび",
      "とも・す",
      "あかり"
    ],
    "meaningEn": "Lamp, A Light, Light",
    "meaningMy": "မီးအိမ် / လမ်းမီး",
    "examples": [
      {
        "word": "街灯",
        "reading": "がいとう",
        "meaningEn": "Street light lamp",
        "meaningMy": "လမ်းမီးတိုင်",
        "sentenceJa": "雨で傘がなくて困っていた友人に、私の予備の折りたたみ傘を貸してあげました。",
        "sentenceEn": "Example context featuring 街灯 (Street light lamp)."
      },
      {
        "word": "懐中電灯",
        "reading": "かいちゅうでんとう",
        "meaningEn": "Flashlight torch light",
        "meaningMy": "လက်နှိပ်ဓာတ်မီး",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 懐中電灯 (Flashlight torch light)."
      }
    ]
  },
  "腸": {
    "char": "腸",
    "level": "N2",
    "strokes": 13,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "昜",
        "name": "よう",
        "meaningEn": "Open"
      },
      {
        "char": "旦",
        "name": "あきらか",
        "meaningEn": "Daybreak"
      }
    ],
    "onyomi": [
      "チョウ"
    ],
    "kunyomi": [
      "はらわた",
      "わた"
    ],
    "meaningEn": "Intestines, Guts, Bowels",
    "meaningMy": "အူသိမ်အူမ",
    "examples": [
      {
        "word": "胃腸薬",
        "reading": "いちょうやく",
        "meaningEn": "Digestive stomach medicine",
        "meaningMy": "အစာအိမ်နှင့်အူလမ်းကြောင်းဆေး",
        "sentenceJa": "何百万人もの人々に愛される新しい大ヒットキャラクターが誕生しました。",
        "sentenceEn": "Example context featuring 胃腸薬 (Digestive stomach medicine)."
      },
      {
        "word": "断腸",
        "reading": "だんちょう",
        "meaningEn": "Heartbreaking / Gut-wrenching",
        "meaningMy": "အူပြတ်မတတ်ရင်ကွဲဖွယ်",
        "sentenceJa": "親友の苦境を知った以上、見過ごすことはできず、手を差し伸べずにはいられない。",
        "sentenceEn": "Example context featuring 断腸 (Heartbreaking / Gut-wrenching)."
      }
    ]
  },
  "響": {
    "char": "響",
    "level": "N2",
    "strokes": 20,
    "radical": "音",
    "radicalName": "おと",
    "radicalMeaning": "Sound",
    "components": [
      {
        "char": "郷",
        "name": "さと",
        "meaningEn": "Home Town"
      },
      {
        "char": "乡",
        "name": "おと",
        "meaningEn": "Sound"
      },
      {
        "char": "艮",
        "name": "うしとら",
        "meaningEn": "Northeast (oriental Zodiac)"
      }
    ],
    "onyomi": [
      "キョウ"
    ],
    "kunyomi": [
      "ひび・く"
    ],
    "meaningEn": "Echo, Sound, Resound",
    "meaningMy": "ပဲ့တင်ထပ်ခြင်း / သက်ရောက်မှု",
    "examples": [
      {
        "word": "影響",
        "reading": "えいきょう",
        "meaningEn": "Influence / impact",
        "meaningMy": "လွှမ်းမိုးသက်ရောက်မှု",
        "sentenceJa": "今回のアンケートは、日本語を学ぶ留学生を対象として実施されました。",
        "sentenceEn": "Example context featuring 影響 (Influence / impact)."
      },
      {
        "word": "交響曲",
        "reading": "こうきょうきょく",
        "meaningEn": "Symphony orchestra piece",
        "meaningMy": "ဆင်ဖိုနီဂီတသံစဉ်",
        "sentenceJa": "留学生を対象とした、日本文化を分かりやすく紹介する初心者向けガイドブックを作成した。",
        "sentenceEn": "Example context featuring 交響曲 (Symphony orchestra piece)."
      }
    ]
  },
  "洞": {
    "char": "洞",
    "level": "N2",
    "strokes": 9,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "同",
        "name": "おなじ",
        "meaningEn": "Same"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      }
    ],
    "onyomi": [
      "ドウ"
    ],
    "kunyomi": [
      "ほら"
    ],
    "meaningEn": "Den, Cave, Excavation",
    "meaningMy": "လိုဏ်ဂူ / ထိုးထွင်းသိမြင်မှု",
    "examples": [
      {
        "word": "洞察",
        "reading": "どうさつ",
        "meaningEn": "Insight / discernment",
        "meaningMy": "ထိုးထွင်းသိမြင်မှု",
        "sentenceJa": "停電の原因は、落雷によって電線が切れたことだと判明しました。",
        "sentenceEn": "Example context featuring 洞察 (Insight / discernment)."
      },
      {
        "word": "空洞化",
        "reading": "くうどうか",
        "meaningEn": "Hollowing out / hollowing of industry",
        "meaningMy": "အတွင်းပိုင်းအူချည်းစက်မှုလုပ်ငန်းကျဆင်းခြင်း",
        "sentenceJa": "世論の厳しい批判に反して、政府はその法案の審議を強引に進めた。",
        "sentenceEn": "Example context featuring 空洞化 (Hollowing out / hollowing of industry)."
      }
    ]
  },
  "劣": {
    "char": "劣",
    "level": "N2",
    "strokes": 6,
    "radical": "力",
    "radicalName": "ちから",
    "radicalMeaning": "Power / Strength",
    "components": [
      {
        "char": "少",
        "name": "すくない",
        "meaningEn": "Few"
      },
      {
        "char": "小",
        "name": "しょう",
        "meaningEn": "Small"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "レツ"
    ],
    "kunyomi": [
      "おと・る"
    ],
    "meaningEn": "Inferiority, Be Inferior To, Be Worse",
    "meaningMy": "ညံ့ဖျင်းသော / နိမ့်ကျမှု",
    "examples": [
      {
        "word": "劣等感",
        "reading": "れっとうかん",
        "meaningEn": "Inferiority complex",
        "meaningMy": "နိမ့်ကျသည်ဟူသောစိတ်",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 劣等感 (Inferiority complex)."
      },
      {
        "word": "劣化",
        "reading": "れっか",
        "meaningEn": "Deterioration / degradation",
        "meaningMy": "အရည်အသွေးကျဆင်းယိုယွင်းခြင်း",
        "sentenceJa": "古い電池は劣化して持ち時間が短くなります。",
        "sentenceEn": "Old batteries degrade and hold less charge."
      }
    ]
  },
  "傲": {
    "char": "傲",
    "level": "N3",
    "strokes": 13,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "敖",
        "name": "あそぶ",
        "meaningEn": "Play"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      }
    ],
    "onyomi": [
      "ゴウ"
    ],
    "kunyomi": [
      "おご・る",
      "あなど・る"
    ],
    "meaningEn": "Be Proud",
    "meaningMy": "မာန်မာနကြီးသော",
    "examples": [
      {
        "word": "傲慢",
        "reading": "ごうまん",
        "meaningEn": "Arrogant / haughty",
        "meaningMy": "မောက်မာဝင့်ဝါသော",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 傲慢 (Arrogant / haughty)."
      },
      {
        "word": "傲岸",
        "reading": "ごうがん",
        "meaningEn": "Haughty / arrogant bearing",
        "meaningMy": "မောက်မာရိုင်းစိုင်းသော",
        "sentenceJa": "成功しても傲岸な態度を取ってはいけません。",
        "sentenceEn": "Even if successful, one must not adopt an arrogant attitude."
      }
    ]
  },
  "胆": {
    "char": "胆",
    "level": "N2",
    "strokes": 9,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "旦",
        "name": "あきらか",
        "meaningEn": "Daybreak"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "タン"
    ],
    "kunyomi": [
      "きも"
    ],
    "meaningEn": "Gall Bladder, Courage, Pluck",
    "meaningMy": "သည်းခြေ / သတ္တိဗျတ္တိ",
    "examples": [
      {
        "word": "落胆",
        "reading": "らくたん",
        "meaningEn": "Disheartenment / discouragement",
        "meaningMy": "စိတ်ပျက်အားလျော့ခြင်း",
        "sentenceJa": "厳しい経済状況にもかかわらず、その企業の売上は右肩上がりに伸びている。",
        "sentenceEn": "Example context featuring 落胆 (Disheartenment / discouragement)."
      },
      {
        "word": "豪胆",
        "reading": "ごうたん",
        "meaningEn": "Daring / bold / fearless courage",
        "meaningMy": "ရဲရင့်သတ္တိပြောင်မြောက်သော",
        "sentenceJa": "当社の採用試験は、学歴や年齢を問わず、意欲と実力を持つ人材を広く求めている。",
        "sentenceEn": "Example context featuring 豪胆 (Daring / bold / fearless courage)."
      }
    ]
  },
  "渉": {
    "char": "渉",
    "level": "N2",
    "strokes": 11,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "歩",
        "name": "あるく",
        "meaningEn": "Walk"
      },
      {
        "char": "止",
        "name": "とめる",
        "meaningEn": "Stop"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "わた・る"
    ],
    "meaningEn": "Ford, Go Cross, Transit",
    "meaningMy": "ညှိနှိုင်းဆောင်ရွက်ခြင်း",
    "examples": [
      {
        "word": "交渉",
        "reading": "こうしょう",
        "meaningEn": "Negotiation / bargaining",
        "meaningMy": "စေ့စပ်ညှိနှိုင်းခြင်း",
        "sentenceJa": "会社でフルタイムの仕事を続けつつ、夜間大学院に通って研究を進めている。",
        "sentenceEn": "Example context featuring 交渉 (Negotiation / bargaining)."
      },
      {
        "word": "団体交渉",
        "reading": "だんたいこうしょう",
        "meaningEn": "Collective bargaining negotiation",
        "meaningMy": "စုပေါင်းညှိနှိုင်းဆွေးနွေးပွဲ",
        "sentenceJa": "指導者の熱心な教えを抜きにしては、全６０課の学習完成はあり得なかった。",
        "sentenceEn": "Example context featuring 団体交渉 (Collective bargaining negotiation)."
      }
    ]
  },
  "昇": {
    "char": "昇",
    "level": "N2",
    "strokes": 8,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "升",
        "name": "ます",
        "meaningEn": "Measuring Box"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "のぼ・る"
    ],
    "meaningEn": "Rise Up",
    "meaningMy": "မြင့်တက်ခြင်း / ရာထူးတိုးခြင်း",
    "examples": [
      {
        "word": "昇進",
        "reading": "しょうしん",
        "meaningEn": "Promotion in rank",
        "meaningMy": "ရာထူးတိုးမြှင့်ခြင်း",
        "sentenceJa": "最近の若者は、スマートフォンの画面ばかり見て内向的になりがちな傾向がある。",
        "sentenceEn": "Example context featuring 昇進 (Promotion in rank)."
      },
      {
        "word": "海面上昇",
        "reading": "かいめんじょうしょう",
        "meaningEn": "Rising sea levels",
        "meaningMy": "ပင်လယ်ရေမျက်နှာပြင်မြင့်တက်ခြင်း",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 海面上昇 (Rising sea levels)."
      }
    ]
  },
  "析": {
    "char": "析",
    "level": "N2",
    "strokes": 8,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "斤",
        "name": "きん",
        "meaningEn": "Axe"
      }
    ],
    "onyomi": [
      "セキ"
    ],
    "kunyomi": [],
    "meaningEn": "Chop, Divide, Tear",
    "meaningMy": "ခွဲခြမ်းစိတ်ဖြာခြင်း",
    "examples": [
      {
        "word": "分析",
        "reading": "ぶんせき",
        "meaningEn": "Analysis",
        "meaningMy": "ခွဲခြမ်းစိတ်ဖြာဆန်းစစ်မှု",
        "sentenceJa": "綿密な調査と分析を重ねた結果、全員が納得できる最終的な結論に至った。",
        "sentenceEn": "Example context featuring 分析 (Analysis)."
      },
      {
        "word": "ゲノム解析",
        "reading": "げのむかいせき",
        "meaningEn": "Genome sequencing / analysis",
        "meaningMy": "မျိုးရိုးဗီဇကုဒ်စနစ်စစ်ဆေးခွဲခြမ်းစိတ်ဖြာခြင်း",
        "sentenceJa": "最近は慢性的な睡眠不足で疲労気味のため、仕事の能率が落ちている。",
        "sentenceEn": "Example context featuring ゲノム解析 (Genome sequencing / analysis)."
      }
    ]
  },
  "鳴": {
    "char": "鳴",
    "level": "N3",
    "strokes": 14,
    "radical": "鳥",
    "radicalName": "とり",
    "radicalMeaning": "Bird",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "鳥",
        "name": "とり",
        "meaningEn": "Bird"
      },
      {
        "char": "灬",
        "name": "れっか",
        "meaningEn": "Fire bottom"
      }
    ],
    "onyomi": [
      "メイ"
    ],
    "kunyomi": [
      "な・く",
      "な・る",
      "な・らす"
    ],
    "meaningEn": "Chirp, Cry, Bark",
    "meaningMy": "အော်မြည်ခြင်း / အသံမြည်ခြင်း",
    "examples": [
      {
        "word": "悲鳴",
        "reading": "ひめい",
        "meaningEn": "shriek; scream",
        "meaningMy": "အော်ဟစ်အော်သံ/ကြောက်လန့်အော်သံ",
        "sentenceJa": "夜道で黒い影が現れたとたん、彼女は大きな悲鳴をあげて逃げ出した。",
        "sentenceEn": "Example context featuring 悲鳴 (shriek; scream)."
      },
      {
        "word": "共鳴",
        "reading": "きょうめい",
        "meaningEn": "Resonance / sympathy",
        "meaningMy": "ပဲ့တင်ထပ်တူညီခံစားမှု",
        "sentenceJa": "彼の熱い言葉に多くの若者が共鳴しました。",
        "sentenceEn": "Many young people resonated with his passionate words."
      }
    ]
  },
  "編": {
    "char": "編",
    "level": "N2",
    "strokes": 15,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "扁",
        "name": "ひらたい",
        "meaningEn": "Level"
      },
      {
        "char": "戸",
        "name": "と",
        "meaningEn": "Door"
      }
    ],
    "onyomi": [
      "ヘン"
    ],
    "kunyomi": [
      "あ・む",
      "あ・み"
    ],
    "meaningEn": "Compilation, Knit, Plait",
    "meaningMy": "တည်းဖြတ်စီစဉ်ခြင်း / သိုးမွေးထိုးခြင်း",
    "examples": [
      {
        "word": "編集長",
        "reading": "へんしゅうちょう",
        "meaningEn": "Editor-in-chief",
        "meaningMy": "အယ်ဒီတာချုပ်",
        "sentenceJa": "現地に到着し次第、すぐに担当者へ電話でご報告いたします。",
        "sentenceEn": "Example context featuring 編集長 (Editor-in-chief)."
      },
      {
        "word": "編み物",
        "reading": "あみもの",
        "meaningEn": "Knitting / crochet",
        "meaningMy": "သိုးမွေးထိုးလုပ်ငန်း",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 編み物 (Knitting / crochet)."
      }
    ]
  },
  "漏": {
    "char": "漏",
    "level": "N2",
    "strokes": 14,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "尸",
        "name": "しかばね",
        "meaningEn": "Flag / Roof"
      },
      {
        "char": "雨",
        "name": "あめ",
        "meaningEn": "Rain"
      }
    ],
    "onyomi": [
      "ロウ"
    ],
    "kunyomi": [
      "も・る",
      "も・れる",
      "も・らす"
    ],
    "meaningEn": "Leak, Escape, Time",
    "meaningMy": "ယိုစိမ့်ခြင်း / ပေါက်ကြားခြင်း",
    "examples": [
      {
        "word": "情報漏洩",
        "reading": "じょうほうろうえい",
        "meaningEn": "Data leakage / leak",
        "meaningMy": "လျှို့ဝှက်အချက်အလက်ပေါက်ကြားမှု",
        "sentenceJa": "現地に到着し次第、すぐに担当者へ電話でご報告いたします。",
        "sentenceEn": "Example context featuring 情報漏洩 (Data leakage / leak)."
      },
      {
        "word": "放射能漏れ",
        "reading": "ほうしゃのうもれ",
        "meaningEn": "Radioactive leak",
        "meaningMy": "ရေဒီယိုသတ္တိကြွပစ္စည်းယိုစိမ့်မှု",
        "sentenceJa": "事業の劇的な成功は、社員全員の不屈の献身の賜物にほかならない。",
        "sentenceEn": "Example context featuring 放射能漏れ (Radioactive leak)."
      }
    ]
  },
  "項": {
    "char": "項",
    "level": "N2",
    "strokes": 12,
    "radical": "頁",
    "radicalName": "おおがい",
    "radicalMeaning": "Head / Page",
    "components": [
      {
        "char": "工",
        "name": "こう",
        "meaningEn": "Craft"
      },
      {
        "char": "頁",
        "name": "おおがい",
        "meaningEn": "Head / Page"
      },
      {
        "char": "貝",
        "name": "かい",
        "meaningEn": "Shell / Money"
      }
    ],
    "onyomi": [
      "コウ"
    ],
    "kunyomi": [
      "うなじ"
    ],
    "meaningEn": "Paragraph, Nape Of Neck, Clause",
    "meaningMy": "အကြောင်းအရာအပိုဒ် / ခေါင်းစဉ်ခွဲ",
    "examples": [
      {
        "word": "注意事項",
        "reading": "ちゅういじこう",
        "meaningEn": "cautions; points to note; guidelines",
        "meaningMy": "သတိပြုရန်အချက်များ",
        "sentenceJa": "館内では他の方のご迷惑にならないよう、注意事項を必ずお守りください。",
        "sentenceEn": "Example context featuring 注意事項 (cautions; points to note; guidelines)."
      },
      {
        "word": "項目",
        "reading": "こうもく",
        "meaningEn": "koumoku",
        "meaningMy": "ကဏ္ဍ/အချက်အလက်",
        "sentenceJa": "店には様々な種類の日用品や修理道具がきれいに並んでいます。",
        "sentenceEn": "Example context featuring 項目 (koumoku)."
      }
    ]
  },
  "扱": {
    "char": "扱",
    "level": "N2",
    "strokes": 6,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "及",
        "name": "およぶ",
        "meaningEn": "Reach Out"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ソウ",
      "キュウ"
    ],
    "kunyomi": [
      "あつか・い",
      "あつか・う",
      "あつか・る",
      "こ・く"
    ],
    "meaningEn": "Handle, Entertain, Thresh",
    "meaningMy": "ကိုင်တွယ်ဖြေရှင်းခြင်း / ဆက်ဆံခြင်း",
    "examples": [
      {
        "word": "扱う",
        "reading": "あつかう",
        "meaningEn": "To handle / treat / manage",
        "meaningMy": "ကိုင်တွယ်ဖြေရှင်းသည်",
        "sentenceJa": "新しい都市再開発の計画をめぐって、住民と行政の間で激しい議論が続いている。",
        "sentenceEn": "Example context featuring 扱う (To handle / treat / manage)."
      },
      {
        "word": "取り扱う",
        "reading": "とりあつかう",
        "meaningEn": "To handle / deal with / trade",
        "meaningMy": "ကိုင်တွယ်ရောင်းဝယ်သည်",
        "sentenceJa": "暗闇の中に潜む未知の危険に対して、誰もが強い恐怖を感じる。",
        "sentenceEn": "Example context featuring 取り扱う (To handle / deal with / trade)."
      }
    ]
  },
  "覆": {
    "char": "覆",
    "level": "N2",
    "strokes": 18,
    "radical": "覀",
    "radicalName": "にし",
    "radicalMeaning": "Cover / West",
    "components": [
      {
        "char": "覀",
        "name": "にし",
        "meaningEn": "Cover / West"
      },
      {
        "char": "復",
        "name": "また",
        "meaningEn": "Restore"
      },
      {
        "char": "彳",
        "name": "ぎょうにんべん",
        "meaningEn": "Step"
      }
    ],
    "onyomi": [
      "フク"
    ],
    "kunyomi": [
      "おお・う",
      "くつがえ・す",
      "くつがえ・る"
    ],
    "meaningEn": "Capsize, Cover, Shade",
    "meaningMy": "ဖုံးအုပ်ခြင်း / မှောက်လှန်ခြင်း",
    "examples": [
      {
        "word": "覆う",
        "reading": "おおう",
        "meaningEn": "To cover / envelop",
        "meaningMy": "ဖုံးအုပ်လွှမ်းခြုံသည်",
        "sentenceJa": "外国人観光客の視点から見ると、日本の駅の案内表示は非常に分かりやすい。",
        "sentenceEn": "Example context featuring 覆う (To cover / envelop)."
      },
      {
        "word": "根底から覆す",
        "reading": "こんていからくつがえす",
        "meaningEn": "To overturn from the very foundation",
        "meaningMy": "အခြေခံအုတ်မြစ်မှစ၍ပြောင်းပြန်လှန်ဖျက်ဆီးသည်",
        "sentenceJa": "いくら景気が回復基調にあるとはいえ、中小企業の経営環境は依然として厳しい。",
        "sentenceEn": "Example context featuring 根底から覆す (To overturn from the very foundation)."
      }
    ]
  },
  "伏": {
    "char": "伏",
    "level": "N2",
    "strokes": 6,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "犬",
        "name": "いぬ",
        "meaningEn": "Dog"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "フク"
    ],
    "kunyomi": [
      "ふ・せる",
      "ふ・す"
    ],
    "meaningEn": "Prostrated, Bend Down, Bow",
    "meaningMy": "ဝပ်တွားဦးညွှတ်ခြင်း / အရှုံးပေးခြင်း",
    "examples": [
      {
        "word": "降伏する",
        "reading": "こうふくする",
        "meaningEn": "To surrender / capitulate",
        "meaningMy": "လက်နက်ချအညံ့ခံသည်",
        "sentenceJa": "煙が充満する建物から、何とかして脱出しようとする人々が非常口へ殺到した。",
        "sentenceEn": "Example context featuring 降伏する (To surrender / capitulate)."
      },
      {
        "word": "ねじ伏せる",
        "reading": "ねじふせる",
        "meaningEn": "To pin down / overpower forcefully",
        "meaningMy": "အတင်းအကျပ်ဖိနှိပ်ချုပ်ကိုင်သည်",
        "sentenceJa": "地球温暖化の影響は、生態系の破壊のみならず、農業や経済活動全体にも及んでいる。",
        "sentenceEn": "Example context featuring ねじ伏せる (To pin down / overpower forcefully)."
      }
    ]
  },
  "澄": {
    "char": "澄",
    "level": "N2",
    "strokes": 15,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "登",
        "name": "のぼる",
        "meaningEn": "Ascend"
      },
      {
        "char": "癶",
        "name": "はつ",
        "meaningEn": "Dotted Tent Radical (no. 105)"
      }
    ],
    "onyomi": [
      "チョウ"
    ],
    "kunyomi": [
      "す・む",
      "す・ます"
    ],
    "meaningEn": "Lucidity, Be Clear, Clear",
    "meaningMy": "ကြည်လင်တောက်ပခြင်း / အာရုံစိုက်နားထောင်ခြင်း",
    "examples": [
      {
        "word": "澄む",
        "reading": "すむ",
        "meaningEn": "To become clear / transparent",
        "meaningMy": "ကြည်လင်သွားသည်",
        "sentenceJa": "煙が充満する建物から、何とかして脱出しようとする人々が非常口へ殺到した。",
        "sentenceEn": "Example context featuring 澄む (To become clear / transparent)."
      },
      {
        "word": "耳を澄ます",
        "reading": "みみをすます",
        "meaningEn": "To listen attentively and keenly",
        "meaningMy": "နားစွင့်အာရုံစိုက်နားထောင်သည်",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 耳を澄ます (To listen attentively and keenly)."
      }
    ]
  },
  "膨": {
    "char": "膨",
    "level": "N2",
    "strokes": 16,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "彭",
        "name": "ほう",
        "meaningEn": "Swelling"
      },
      {
        "char": "壴",
        "name": "たてる",
        "meaningEn": "Component"
      }
    ],
    "onyomi": [
      "ボウ"
    ],
    "kunyomi": [
      "ふく・らむ",
      "ふく・れる"
    ],
    "meaningEn": "Swell, Get Fat, Thick",
    "meaningMy": "ဖောင်းကားခြင်း / ကြီးမားကျယ်ပြန့်ခြင်း",
    "examples": [
      {
        "word": "膨らむ",
        "reading": "ふくらむ",
        "meaningEn": "To swell / expand",
        "meaningMy": "ဖောင်းပွလာသည်",
        "sentenceJa": "急な悪天候のせいで、楽しみにしていたサッカーの試合が延期になってしまった。",
        "sentenceEn": "Example context featuring 膨らむ (To swell / expand)."
      },
      {
        "word": "膨大",
        "reading": "ぼうだい",
        "meaningEn": "Vast / Colossal / Huge",
        "meaningMy": "အလွန်များပြားကြီးမားသော",
        "sentenceJa": "膨大な累積赤字を抱えた企業は、極端な人員削減策を断行せざるを得なかった。",
        "sentenceEn": "Example context featuring 膨大 (Vast / Colossal / Huge)."
      }
    ]
  },
  "幸": {
    "char": "幸",
    "level": "N3",
    "strokes": 8,
    "radical": "干",
    "radicalName": "ほす",
    "radicalMeaning": "Dry",
    "components": [
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "𢆉",
        "name": "ほす",
        "meaningEn": "Dry"
      },
      {
        "char": "䒑",
        "name": "䒑",
        "meaningEn": "Grass"
      }
    ],
    "onyomi": [
      "コウ"
    ],
    "kunyomi": [
      "さいわ・い",
      "さち",
      "しあわ・せ"
    ],
    "meaningEn": "Happiness, Blessing, Fortune",
    "meaningMy": "ပျော်ရွှင်ချမ်းမြေ့ခြင်း / ကံကောင်းမှု",
    "examples": [
      {
        "word": "幸い",
        "reading": "さいわい",
        "meaningEn": "fortunately; luckily; happiness",
        "meaningMy": "ကံကောင်းထောက်မစွာ/ဝမ်းသာစရာ",
        "sentenceJa": "シートベルトを着用していたおかげで、幸いにも大きな怪我をせずに済んだ。",
        "sentenceEn": "Example context featuring 幸い (fortunately; luckily; happiness)."
      },
      {
        "word": "幸福感",
        "reading": "こうふくかん",
        "meaningEn": "Feeling of happiness",
        "meaningMy": "ပျော်ရွှင်ချမ်းမြေ့မှုခံစားချက်",
        "sentenceJa": "提示された条件を受け入れれば、契約は無事に成立するだろう。",
        "sentenceEn": "Example context featuring 幸福感 (Feeling of happiness)."
      }
    ]
  },
  "鬱": {
    "char": "鬱",
    "level": "N3",
    "strokes": 29,
    "radical": "鬯",
    "radicalName": "ちょう",
    "radicalMeaning": "Sacrificial wine",
    "components": [
      {
        "char": "缶",
        "name": "ほとぎ",
        "meaningEn": "Jar / Can"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      }
    ],
    "onyomi": [
      "ウツ"
    ],
    "kunyomi": [
      "うっ・する",
      "ふさ・ぐ",
      "しげ・る"
    ],
    "meaningEn": "Gloom, Depression, Melancholy",
    "meaningMy": "စိတ်ဓာတ်ကျညှိုးငယ်ခြင်း",
    "examples": [
      {
        "word": "鬱陶しい",
        "reading": "うっとうしい",
        "meaningEn": "Gloomy / irritating",
        "meaningMy": "စိတ်မကြည်မွန်းကျပ်သော",
        "sentenceJa": "急な悪天候のせいで、楽しみにしていたサッカーの試合が延期になってしまった。",
        "sentenceEn": "Example context featuring 鬱陶しい (Gloomy / irritating)."
      },
      {
        "word": "憂鬱",
        "reading": "ゆううつ",
        "meaningEn": "Depression / melancholia",
        "meaningMy": "စိတ်ညစ်ညူးမှု",
        "sentenceJa": "提示された条件を受け入れれば、契約は無事に成立するだろう。",
        "sentenceEn": "Example context featuring 憂鬱 (Depression / melancholia)."
      }
    ]
  },
  "陶": {
    "char": "陶",
    "level": "N2",
    "strokes": 11,
    "radical": "⻖",
    "radicalName": "こざとへん",
    "radicalMeaning": "Mound left",
    "components": [
      {
        "char": "⻖",
        "name": "こざとへん",
        "meaningEn": "Mound left"
      },
      {
        "char": "勹",
        "name": "つつむ",
        "meaningEn": "Wrapping Enclosure"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "トウ"
    ],
    "kunyomi": [
      "すえ"
    ],
    "meaningEn": "Pottery, Porcelain",
    "meaningMy": "အိုးထိန်းပညာ / ကြွေထည်",
    "examples": [
      {
        "word": "鬱陶しい",
        "reading": "うっとうしい",
        "meaningEn": "Gloomy / irritating",
        "meaningMy": "စိတ်မကြည်မွန်းကျပ်သော",
        "sentenceJa": "急な悪天候のせいで、楽しみにしていたサッカーの試合が延期になってしまった。",
        "sentenceEn": "Example context featuring 鬱陶しい (Gloomy / irritating)."
      },
      {
        "word": "陶芸",
        "reading": "とうげい",
        "meaningEn": "Ceramic art / pottery",
        "meaningMy": "မြေထည်အိုးလုပ်ငန်း",
        "sentenceJa": "体力の限界を感じたときは、無理をせずに休息を取るほかない。",
        "sentenceEn": "Example context featuring 陶芸 (Ceramic art / pottery)."
      }
    ]
  },
  "貴": {
    "char": "貴",
    "level": "N2",
    "strokes": 12,
    "radical": "貝",
    "radicalName": "かい",
    "radicalMeaning": "Shell / Money",
    "components": [
      {
        "char": "中",
        "name": "なか",
        "meaningEn": "In"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      }
    ],
    "onyomi": [
      "キ"
    ],
    "kunyomi": [
      "たっと・い",
      "とうと・い",
      "たっと・ぶ",
      "とうと・ぶ"
    ],
    "meaningEn": "Precious, Value, Prize",
    "meaningMy": "တန်ဖိုးကြီးမားသော / လေးစားအပ်သော",
    "examples": [
      {
        "word": "貴重",
        "reading": "きちょう",
        "meaningEn": "precious; valuable; priceless",
        "meaningMy": "အဖိုးတန်သော/တန်ဖိုးရှိသော",
        "sentenceJa": "多忙な人生において、健康な体と心ほど貴重な財産はないと実感している。",
        "sentenceEn": "Example context featuring 貴重 (precious; valuable; priceless)."
      },
      {
        "word": "貴社",
        "reading": "きしゃ",
        "meaningEn": "Your esteemed company",
        "meaningMy": "လူကြီးမင်းတို့၏ကုမ္ပဏီ",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 貴社 (Your esteemed company)."
      }
    ]
  },
  "辱": {
    "char": "辱",
    "level": "N2",
    "strokes": 10,
    "radical": "辰",
    "radicalName": "しん",
    "radicalMeaning": "Morning / Sign",
    "components": [
      {
        "char": "辰",
        "name": "しん",
        "meaningEn": "Morning / Sign"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      },
      {
        "char": "寸",
        "name": "すん",
        "meaningEn": "Inch / Measurement"
      }
    ],
    "onyomi": [
      "ジョク"
    ],
    "kunyomi": [
      "はずかし・める"
    ],
    "meaningEn": "Embarrass, Humiliate, Shame",
    "meaningMy": "အရှက်ခွဲစော်ကားခြင်း",
    "examples": [
      {
        "word": "屈辱",
        "reading": "くつじょく",
        "meaningEn": "humiliation; disgrace; indignity",
        "meaningMy": "အရှက်ရခြင်း/သိက္ခာကျဆင်းခြင်း",
        "sentenceJa": "信念を曲げてまで屈辱に耐えるくらいなら、すべてを失っても堂々と生きていきたい。",
        "sentenceEn": "Example context featuring 屈辱 (humiliation; disgrace; indignity)."
      },
      {
        "word": "侮辱",
        "reading": "ぶじょく",
        "meaningEn": "Insult / contempt",
        "meaningMy": "စော်ကားမော်ကားပြုမှု",
        "sentenceJa": "相手の努力を侮辱するような発言は避けるべきだ。",
        "sentenceEn": "One should avoid remarks that insult others efforts."
      }
    ]
  },
  "華": {
    "char": "華",
    "level": "N2",
    "strokes": 10,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      }
    ],
    "onyomi": [
      "カ",
      "ケ"
    ],
    "kunyomi": [
      "はな"
    ],
    "meaningEn": "Splendor, Flower, Petal",
    "meaningMy": "ခမ်းနားတင့်တယ်မှု / ပန်းအလှ",
    "examples": [
      {
        "word": "華道",
        "reading": "かどう",
        "meaningEn": "Flower arrangement art",
        "meaningMy": "ပန်းအလှဆင်ပညာ",
        "sentenceJa": "体力の限界を感じたときは、無理をせずに休息を取るほかない。",
        "sentenceEn": "Example context featuring 華道 (Flower arrangement art)."
      },
      {
        "word": "繁華街",
        "reading": "はんかがい",
        "meaningEn": "Busy downtown district",
        "meaningMy": "စည်ကားသောမြို့လယ်ရပ်ကွက်",
        "sentenceJa": "どんなに困難な状況であっても、決して諦めずに努力を続ける。",
        "sentenceEn": "Example context featuring 繁華街 (Busy downtown district)."
      }
    ]
  },
  "冠": {
    "char": "冠",
    "level": "N2",
    "strokes": 9,
    "radical": "冖",
    "radicalName": "わかんむり",
    "radicalMeaning": "Cover",
    "components": [
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "元",
        "name": "もと",
        "meaningEn": "Beginning"
      },
      {
        "char": "二",
        "name": "ふた",
        "meaningEn": "Two"
      }
    ],
    "onyomi": [
      "カン"
    ],
    "kunyomi": [
      "かんむり"
    ],
    "meaningEn": "Crown, Best, Peerless",
    "meaningMy": "သရဖူ / ထိပ်ဆုံးအခမ်းအနား",
    "examples": [
      {
        "word": "冠婚葬祭",
        "reading": "かんこんそうさい",
        "meaningEn": "Ceremonial occasions of life",
        "meaningMy": "မင်္ဂလာဆောင်နှင့်နာရေးအခမ်းအနားများ",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 冠婚葬祭 (Ceremonial occasions of life)."
      },
      {
        "word": "栄冠",
        "reading": "えいかん",
        "meaningEn": "Laurel crown / championship trophy",
        "meaningMy": "အောင်ပွဲသရဖူ",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 栄冠 (Laurel crown / championship trophy)."
      }
    ]
  },
  "典": {
    "char": "典",
    "level": "N2",
    "strokes": 8,
    "radical": "八",
    "radicalName": "はち",
    "radicalMeaning": "Eight",
    "components": [
      {
        "char": "曲",
        "name": "まがる",
        "meaningEn": "Bend"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "廾",
        "name": "にじゅうあし",
        "meaningEn": "Two hands"
      }
    ],
    "onyomi": [
      "テン",
      "デン"
    ],
    "kunyomi": [],
    "meaningEn": "Code, Ceremony, Law",
    "meaningMy": "အခမ်းအနား / ကျမ်းဂန်စာအုပ်",
    "examples": [
      {
        "word": "香典",
        "reading": "こうでん",
        "meaningEn": "Funeral condolence gift",
        "meaningMy": "နာရေးထောက်ပံ့ကြေး",
        "sentenceJa": "ネット通販はいつでも買い物ができて極めて利便性が高い反面、地域の商店街を衰退させる要因にもなっている。",
        "sentenceEn": "Example context featuring 香典 (Funeral condolence gift)."
      },
      {
        "word": "式典",
        "reading": "しきてん",
        "meaningEn": "ceremony / formal celebration",
        "meaningMy": "တရားဝင်အခမ်းအနား",
        "sentenceJa": "新社屋落成の記念式典を挙行するに際して、長年貢献された地域住民を賓客として招待した。",
        "sentenceEn": "Example context featuring 式典 (ceremony / formal celebration)."
      }
    ]
  },
  "興": {
    "char": "興",
    "level": "N2",
    "strokes": 16,
    "radical": "𦥑",
    "radicalName": "うす",
    "radicalMeaning": "Mortar",
    "components": [
      {
        "char": "𦥑",
        "name": "うす",
        "meaningEn": "Mortar"
      },
      {
        "char": "同",
        "name": "おなじ",
        "meaningEn": "Same"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      }
    ],
    "onyomi": [
      "コウ",
      "キョウ"
    ],
    "kunyomi": [
      "おこ・る",
      "おこ・す"
    ],
    "meaningEn": "Entertain, Revive, Retrieve",
    "meaningMy": "စိတ်ဝင်စားဖွယ် / ပြန်လည်ထူထောင်ခြင်း",
    "examples": [
      {
        "word": "復興",
        "reading": "ふっこう",
        "meaningEn": "Reconstruction / revival",
        "meaningMy": "ပြန်လည်ထူထောင်ရေး",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 復興 (Reconstruction / revival)."
      },
      {
        "word": "興味深い",
        "reading": "きょうみぶかい",
        "meaningEn": "Very interesting",
        "meaningMy": "အလွန်စိတ်ဝင်စားဖွယ်ကောင်းသော",
        "sentenceJa": "歴史に関する興味深い講演を聴きました。",
        "sentenceEn": "I attended a fascinating lecture on history."
      }
    ]
  },
  "福": {
    "char": "福",
    "level": "N3",
    "strokes": 13,
    "radical": "礻",
    "radicalName": "しめすへん",
    "radicalMeaning": "Spirit left",
    "components": [
      {
        "char": "礻",
        "name": "しめすへん",
        "meaningEn": "Spirit left"
      },
      {
        "char": "畐",
        "name": "ふく",
        "meaningEn": "To Fill"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "フク"
    ],
    "kunyomi": [],
    "meaningEn": "Blessing, Fortune, Luck",
    "meaningMy": "ကောင်းချီးမင်္ဂလာ / လူမှုဖူလုံရေး",
    "examples": [
      {
        "word": "福祉",
        "reading": "ふくし",
        "meaningEn": "Social welfare",
        "meaningMy": "လူမှုဖူလုံရေး",
        "sentenceJa": "全体の順序を確認しつつ、担当者は作業の段取りを進めた。",
        "sentenceEn": "Example context featuring 福祉 (Social welfare)."
      },
      {
        "word": "幸福感",
        "reading": "こうふくかん",
        "meaningEn": "Feeling of happiness",
        "meaningMy": "ပျော်ရွှင်ချမ်းမြေ့မှုခံစားချက်",
        "sentenceJa": "提示された条件を受け入れれば、契約は無事に成立するだろう。",
        "sentenceEn": "Example context featuring 幸福感 (Feeling of happiness)."
      }
    ]
  },
  "麻": {
    "char": "麻",
    "level": "N2",
    "strokes": 11,
    "radical": "麻",
    "radicalName": "あさ",
    "radicalMeaning": "Hemp",
    "components": [
      {
        "char": "广",
        "name": "まだれ",
        "meaningEn": "Dotted cliff"
      },
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      },
      {
        "char": "林",
        "name": "はやし",
        "meaningEn": "Grove"
      }
    ],
    "onyomi": [
      "マ",
      "マア"
    ],
    "kunyomi": [
      "あさ"
    ],
    "meaningEn": "Hemp, Flax, Numb",
    "meaningMy": "လျှော်ပင် / ထုံဆေး",
    "examples": [
      {
        "word": "麻酔",
        "reading": "ますい",
        "meaningEn": "Anesthesia",
        "meaningMy": "ထုံဆေး / မေ့ဆေး",
        "sentenceJa": "社会の公正さを維持するために、福祉制度の改革を進めるべきだ。",
        "sentenceEn": "Example context featuring 麻酔 (Anesthesia)."
      },
      {
        "word": "麻",
        "reading": "あさ",
        "meaningEn": "Linen / hemp / flax",
        "meaningMy": "လျှော်တေထည်",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 麻 (Linen / hemp / flax)."
      }
    ]
  },
  "黙": {
    "char": "黙",
    "level": "N2",
    "strokes": 15,
    "radical": "黒",
    "radicalName": "くろ",
    "radicalMeaning": "Black",
    "components": [
      {
        "char": "黒",
        "name": "くろ",
        "meaningEn": "Black"
      },
      {
        "char": "里",
        "name": "さと",
        "meaningEn": "Village"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "モク",
      "ボク"
    ],
    "kunyomi": [
      "だま・る",
      "もだ・す"
    ],
    "meaningEn": "Silence, Become Silent, Stop Speaking",
    "meaningMy": "တိတ်ဆိတ်နှုတ်ဆိတ်နေခြင်း",
    "examples": [
      {
        "word": "黙々と",
        "reading": "もくもくと",
        "meaningEn": "Silently and diligently",
        "meaningMy": "တိတ်တဆိတ်မနားတမ်း",
        "sentenceJa": "市民センターでは、高齢者向けに最新の健康情報を提供する講座を開講している。",
        "sentenceEn": "Example context featuring 黙々と (Silently and diligently)."
      },
      {
        "word": "黙秘権",
        "reading": "もくひけん",
        "meaningEn": "Right to remain silent",
        "meaningMy": "နှုတ်ဆိတ်နေပိုင်ခွင့်",
        "sentenceJa": "短期間での過剰な成果を求めるあまり、深夜までの過酷な労働で心身の疲労が蓄積した。",
        "sentenceEn": "Example context featuring 黙秘権 (Right to remain silent)."
      }
    ]
  },
  "悠": {
    "char": "悠",
    "level": "N2",
    "strokes": 11,
    "radical": "心",
    "radicalName": "こころ",
    "radicalMeaning": "Heart",
    "components": [
      {
        "char": "攸",
        "name": "ところ",
        "meaningEn": "Relaxed"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      }
    ],
    "onyomi": [
      "ユウ"
    ],
    "kunyomi": [],
    "meaningEn": "Permanence, Distant, Long Time",
    "meaningMy": "အေးဆေးတည်ငြိမ်သော / ကာလကြာရှည်",
    "examples": [
      {
        "word": "悠々と",
        "reading": "ゆうゆうと",
        "meaningEn": "Leisurely / serenely",
        "meaningMy": "အေးအေးလူလူသက်သောင့်သက်သာ",
        "sentenceJa": "市民センターでは、高齢者向けに最新の健康情報を提供する講座を開講している。",
        "sentenceEn": "Example context featuring 悠々と (Leisurely / serenely)."
      },
      {
        "word": "悠々自適",
        "reading": "ゆうゆうじてき",
        "meaningEn": "Living leisurely at quiet ease",
        "meaningMy": "အေးအေးလူလူစိတ်ချမ်းသာစွာနေထိုင်မှု",
        "sentenceJa": "大都市への人口集中が進む一方で、過疎に悩む地方の衰退が顕著になっている。",
        "sentenceEn": "Example context featuring 悠々自適 (Living leisurely at quiet ease)."
      }
    ]
  },
  "濃": {
    "char": "濃",
    "level": "N2",
    "strokes": 16,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "農",
        "name": "のう",
        "meaningEn": "Agriculture"
      },
      {
        "char": "曲",
        "name": "まがる",
        "meaningEn": "Bend"
      }
    ],
    "onyomi": [
      "ノウ"
    ],
    "kunyomi": [
      "こ・い"
    ],
    "meaningEn": "Concentrated, Thick, Dark",
    "meaningMy": "ပျစ်ခဲသော / ထူထပ်သော",
    "examples": [
      {
        "word": "濃霧",
        "reading": "のうむ",
        "meaningEn": "Dense fog / thick mist",
        "meaningMy": "ထူထပ်သောမြူခိုး",
        "sentenceJa": "現代社会において、地球環境の保護と経済活動の両立は最重要の課題である。",
        "sentenceEn": "Example context featuring 濃霧 (Dense fog / thick mist)."
      },
      {
        "word": "濃厚な",
        "reading": "のうこうな",
        "meaningEn": "Dense / rich flavor / high probability",
        "meaningMy": "ထူထပ်ပြင်းထန်သောအလားအလာရှိသော",
        "sentenceJa": "新事業計画の詳細につきまして、ぜひ一度ご説明させていただきたく存じます。",
        "sentenceEn": "Example context featuring 濃厚な (Dense / rich flavor / high probability)."
      }
    ]
  },
  "罰": {
    "char": "罰",
    "level": "N2",
    "strokes": 14,
    "radical": "罒",
    "radicalName": "あみがしら",
    "radicalMeaning": "Net",
    "components": [
      {
        "char": "罒",
        "name": "あみがしら",
        "meaningEn": "Net"
      },
      {
        "char": "䚯",
        "name": "䚯",
        "meaningEn": "To Quell (uprising_ Rebellion_ Etc.) To Punish (another Nation_ Etc.) By Force Of Arms"
      },
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      }
    ],
    "onyomi": [
      "バツ",
      "バチ",
      "ハツ"
    ],
    "kunyomi": [
      "ばっ・する"
    ],
    "meaningEn": "Penalty, Punishment",
    "meaningMy": "ဒဏ်ငွေ / အပြစ်ဒဏ်ပေးခြင်း",
    "examples": [
      {
        "word": "罰金",
        "reading": "ばっきん",
        "meaningEn": "Fine / penalty money",
        "meaningMy": "ဒဏ်ငွေ",
        "sentenceJa": "現代社会において、地球環境の保護と経済活動の両立は最重要の課題である。",
        "sentenceEn": "Example context featuring 罰金 (Fine / penalty money)."
      },
      {
        "word": "罰金刑",
        "reading": "ばっきんけい",
        "meaningEn": "Fine / financial penalty",
        "meaningMy": "ဒဏ်ငွေချမှတ်ခြင်း",
        "sentenceJa": "最近は慢性的な睡眠不足で疲労気味のため、仕事の能率が落ちている。",
        "sentenceEn": "Example context featuring 罰金刑 (Fine / financial penalty)."
      }
    ]
  },
  "遇": {
    "char": "遇",
    "level": "N2",
    "strokes": 12,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "禺",
        "name": "おながざる",
        "meaningEn": "Long-tailed Monkey"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "田",
        "name": "た",
        "meaningEn": "Rice field"
      }
    ],
    "onyomi": [
      "グウ"
    ],
    "kunyomi": [
      "あ・う"
    ],
    "meaningEn": "Meet, Encounter, Interview",
    "meaningMy": "ဆက်ဆံခံရမှု / ကြုံတွေ့ခြင်း",
    "examples": [
      {
        "word": "待遇",
        "reading": "たいぐう",
        "meaningEn": "treatment; working conditions; compensation",
        "meaningMy": "ဆက်ဆံမှု/လုပ်ခလစာနှင့်ခံစားခွင့်များ",
        "sentenceJa": "成果を上げた社員には、能力と貢献度に応じた公正な待遇が与えられるべきだ。",
        "sentenceEn": "Example context featuring 待遇 (treatment; working conditions; compensation)."
      },
      {
        "word": "境遇",
        "reading": "きょうぐう",
        "meaningEn": "environment / circumstances",
        "meaningMy": "ဘဝအခြေအနေ",
        "sentenceJa": "過酷な逆境にあっても、彼は希望を失わず前向きに生き抜いた。",
        "sentenceEn": "Example context featuring 境遇 (environment / circumstances)."
      }
    ]
  },
  "脚": {
    "char": "脚",
    "level": "N2",
    "strokes": 11,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "却",
        "name": "かえって",
        "meaningEn": "Instead"
      },
      {
        "char": "去",
        "name": "さる",
        "meaningEn": "Gone"
      }
    ],
    "onyomi": [
      "キャク",
      "キャ",
      "カク"
    ],
    "kunyomi": [
      "あし"
    ],
    "meaningEn": "Skids, Leg, Undercarriage",
    "meaningMy": "ခြေထောက် / ဇာတ်ညွှန်း",
    "examples": [
      {
        "word": "脚本",
        "reading": "きゃくほん",
        "meaningEn": "Scenario / script",
        "meaningMy": "ဇာတ်လမ်းဇာတ်ညွှန်း",
        "sentenceJa": "客観的な評価基準に基づいて、全社員の業績を公平に査定する。",
        "sentenceEn": "Example context featuring 脚本 (Scenario / script)."
      },
      {
        "word": "脚立",
        "reading": "きゃたつ",
        "meaningEn": "Stepladder",
        "meaningMy": "လှေကားခုံ",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 脚立 (Stepladder)."
      }
    ]
  },
  "隔": {
    "char": "隔",
    "level": "N2",
    "strokes": 13,
    "radical": "⻖",
    "radicalName": "こざとへん",
    "radicalMeaning": "Mound left",
    "components": [
      {
        "char": "⻖",
        "name": "こざとへん",
        "meaningEn": "Mound left"
      },
      {
        "char": "鬲",
        "name": "かなえ",
        "meaningEn": "Tripod"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "カク"
    ],
    "kunyomi": [
      "へだ・てる",
      "へだ・たる"
    ],
    "meaningEn": "Isolate, Alternate, Distance",
    "meaningMy": "ကွာဝေးခြင်း / ခြားနားကန့်သတ်ခြင်း",
    "examples": [
      {
        "word": "遠隔操作",
        "reading": "えんかくそうさ",
        "meaningEn": "Remote operation control",
        "meaningMy": "အဝေးထိန်းစနစ်ဖြင့်ခုတ်မောင်းခြင်း",
        "sentenceJa": "留学生を対象とした、日本文化を分かりやすく紹介する初心者向けガイドブックを作成した。",
        "sentenceEn": "Example context featuring 遠隔操作 (Remote operation control)."
      },
      {
        "word": "遠隔医療",
        "reading": "えんかくいりょう",
        "meaningEn": "Telemedicine remote care",
        "meaningMy": "အဝေးရောက်ဆေးကုသမှု",
        "sentenceJa": "公の場では個人的な感情を抑え、冷静に議論を進めることが求められる。",
        "sentenceEn": "Example context featuring 遠隔医療 (Telemedicine remote care)."
      }
    ]
  },
  "郷": {
    "char": "郷",
    "level": "N2",
    "strokes": 11,
    "radical": "⻏",
    "radicalName": "おおざと",
    "radicalMeaning": "Village right",
    "components": [
      {
        "char": "乡",
        "name": "おおざと",
        "meaningEn": "Village right"
      },
      {
        "char": "艮",
        "name": "うしとら",
        "meaningEn": "Northeast (oriental Zodiac)"
      },
      {
        "char": "⻏",
        "name": "おおざと",
        "meaningEn": "Village right"
      }
    ],
    "onyomi": [
      "キョウ",
      "ゴウ"
    ],
    "kunyomi": [
      "さと"
    ],
    "meaningEn": "Home Town, Village, Native Place",
    "meaningMy": "မွေးရပ်မြေ / ကျေးလက်ဒေသ",
    "examples": [
      {
        "word": "郷土料理",
        "reading": "きょうどりょうり",
        "meaningEn": "Local regional cuisine",
        "meaningMy": "ဒေသထွက်ရိုးရာအစားအစာ",
        "sentenceJa": "天然資源の枯渇を防ぐため、再生可能エネルギーの技術開発が急速に進められている。",
        "sentenceEn": "Example context featuring 郷土料理 (Local regional cuisine)."
      },
      {
        "word": "郷愁駆られ",
        "reading": "きょうしゅうにかられ",
        "meaningEn": "Seized by waves of poignant nostalgia",
        "meaningMy": "ဇာတိမြေကိုလွမ်းမောတောင့်တသောစိတ်ဝင်ရောက်ခြင်း",
        "sentenceJa": "現場に残された動かぬ証拠から見て、彼が主犯であることは相違ない。",
        "sentenceEn": "Example context featuring 郷愁駆られ (Seized by waves of poignant nostalgia)."
      }
    ]
  },
  "銘": {
    "char": "銘",
    "level": "N2",
    "strokes": 14,
    "radical": "金",
    "radicalName": "かね",
    "radicalMeaning": "Metal / Gold",
    "components": [
      {
        "char": "金",
        "name": "かね",
        "meaningEn": "Metal / Gold"
      },
      {
        "char": "名",
        "name": "な",
        "meaningEn": "Name"
      },
      {
        "char": "夕",
        "name": "ゆう",
        "meaningEn": "Evening"
      }
    ],
    "onyomi": [
      "メイ"
    ],
    "kunyomi": [],
    "meaningEn": "Inscription, Signature (of Artisan)",
    "meaningMy": "စွဲမြဲမှတ်သားခြင်း / အမှတ်တံဆိပ်",
    "examples": [
      {
        "word": "銘柄",
        "reading": "めいがら",
        "meaningEn": "Brand name / stock name",
        "meaningMy": "နာမည်ကြီးတံဆိပ်",
        "sentenceJa": "天気予報によると、明日は朝から強い風が吹くそうだ。",
        "sentenceEn": "Example context featuring 銘柄 (Brand name / stock name)."
      },
      {
        "word": "肝に銘じる",
        "reading": "きもにめいじる",
        "meaningEn": "To engrave on heart / bear firmly in mind",
        "meaningMy": "ရင်ထဲစွဲစွဲမြဲမြဲမှတ်သားသည်",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 肝に銘じる (To engrave on heart / bear firmly in mind)."
      }
    ]
  },
  "忠": {
    "char": "忠",
    "level": "N2",
    "strokes": 8,
    "radical": "心",
    "radicalName": "こころ",
    "radicalMeaning": "Heart",
    "components": [
      {
        "char": "中",
        "name": "なか",
        "meaningEn": "In"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      }
    ],
    "onyomi": [
      "チュウ"
    ],
    "kunyomi": [],
    "meaningEn": "Loyalty, Fidelity, Faithfulness",
    "meaningMy": "သစ္စာစောင့်သိမှု / သတိပေးအကြံဉာဏ်",
    "examples": [
      {
        "word": "忠告",
        "reading": "ちゅうこく",
        "meaningEn": "advice, warning",
        "meaningMy": "သတိပေးတိုက်တွန်းချက်",
        "sentenceJa": "親切な先輩から、わからないことがあれば遠慮せず質問するように言われた。",
        "sentenceEn": "Example context featuring 忠告 (advice, warning)."
      },
      {
        "word": "忠誠",
        "reading": "ちゅうせい",
        "meaningEn": "loyalty / allegiance",
        "meaningMy": "သစ္စာစောင့်သိမှု",
        "sentenceJa": "裁判官による有罪宣告が下されたことは、法的正義の貫徹にほかならない。",
        "sentenceEn": "Example context featuring 忠誠 (loyalty / allegiance)."
      }
    ]
  },
  "繁": {
    "char": "繁",
    "level": "N2",
    "strokes": 16,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "敏",
        "name": "さとい",
        "meaningEn": "Cleverness"
      },
      {
        "char": "毎",
        "name": "ごと",
        "meaningEn": "Every"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ハン"
    ],
    "kunyomi": [
      "しげ・る",
      "しげ・く"
    ],
    "meaningEn": "Luxuriant, Thick, Overgrown",
    "meaningMy": "စည်ကားတိုးတက်ဖွံ့ဖြိုးခြင်း",
    "examples": [
      {
        "word": "繁華街",
        "reading": "はんかがい",
        "meaningEn": "Busy downtown district",
        "meaningMy": "စည်ကားသောမြို့လယ်ရပ်ကွက်",
        "sentenceJa": "どんなに困難な状況であっても、決して諦めずに努力を続ける。",
        "sentenceEn": "Example context featuring 繁華街 (Busy downtown district)."
      },
      {
        "word": "繁栄",
        "reading": "はんえい",
        "meaningEn": "Prosperity / flourishing success",
        "meaningMy": "ဖွံ့ဖြိုးစည်ပင်သာယာခြင်း",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 繁栄 (Prosperity / flourishing success)."
      }
    ]
  },
  "樹": {
    "char": "樹",
    "level": "N2",
    "strokes": 16,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "壴",
        "name": "たてる",
        "meaningEn": "Component"
      },
      {
        "char": "吉",
        "name": "よし",
        "meaningEn": "Good Luck"
      }
    ],
    "onyomi": [
      "ジュ"
    ],
    "kunyomi": [
      "き"
    ],
    "meaningEn": "Timber, Trees, Wood",
    "meaningMy": "သစ်ပင်ကြီး / သစ်သား",
    "examples": [
      {
        "word": "落葉樹",
        "reading": "らくようじゅ",
        "meaningEn": "Deciduous tree",
        "meaningMy": "ရွက်ကြွေပင်",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 落葉樹 (Deciduous tree)."
      },
      {
        "word": "常緑樹",
        "reading": "じょうりょくじゅ",
        "meaningEn": "Evergreen tree",
        "meaningMy": "အမြဲစိမ်းပင်",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 常緑樹 (Evergreen tree)."
      }
    ]
  },
  "須": {
    "char": "須",
    "level": "N2",
    "strokes": 12,
    "radical": "頁",
    "radicalName": "おおがい",
    "radicalMeaning": "Head / Page",
    "components": [
      {
        "char": "彡",
        "name": "さん",
        "meaningEn": "Three"
      },
      {
        "char": "頁",
        "name": "おおがい",
        "meaningEn": "Head / Page"
      },
      {
        "char": "貝",
        "name": "かい",
        "meaningEn": "Shell / Money"
      }
    ],
    "onyomi": [
      "ス",
      "シュ"
    ],
    "kunyomi": [
      "すべから・く",
      "すべし",
      "ひげ",
      "まつ",
      "もち・いる"
    ],
    "meaningEn": "Ought, By All Means, Necessarily",
    "meaningMy": "မရှိမဖြစ်လိုအပ်သော / လက်ဖက်ရည်အိုး",
    "examples": [
      {
        "word": "急須",
        "reading": "きゅうす",
        "meaningEn": "Small teapot for green tea",
        "meaningMy": "ဂျပန်လက်ဖက်ရည်ကရား",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 急須 (Small teapot for green tea)."
      },
      {
        "word": "必須",
        "reading": "ひっす",
        "meaningEn": "Essential / Indispensable / Mandatory",
        "meaningMy": "မရှိမဖြစ် လိုအပ်သော / မဖြစ်မနေ",
        "sentenceJa": "安全基準を満たすことが必須の前提条件であり、妥協することは許されない。",
        "sentenceEn": "Example context featuring 必須 (Essential / Indispensable / Mandatory)."
      }
    ]
  },
  "呑": {
    "char": "呑",
    "level": "N3",
    "strokes": 7,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "夭",
        "name": "わかい",
        "meaningEn": "Early Death"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      }
    ],
    "onyomi": [
      "トン",
      "ドン"
    ],
    "kunyomi": [
      "の・む"
    ],
    "meaningEn": "Drink",
    "meaningMy": "သောက်မျိုခြင်း / အသက်အောင့်ခြင်း",
    "examples": [
      {
        "word": "湯呑み",
        "reading": "ゆのみ",
        "meaningEn": "Tea teacup for green tea",
        "meaningMy": "ဂျပန်လက်ဖက်ရည်သောက်ခွက်",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 湯呑み (Tea teacup for green tea)."
      },
      {
        "word": "息を呑む",
        "reading": "いきをのむ",
        "meaningEn": "To catch breath in suspense / gasp",
        "meaningMy": "အသက်ရှူမှားလောက်အောင်ရင်သပ်ရှုမောသည်",
        "sentenceJa": "電車の延着があったものだから、弁解の余地なく遅刻してしまった。",
        "sentenceEn": "Example context featuring 息を呑む (To catch breath in suspense / gasp)."
      }
    ]
  },
  "栓": {
    "char": "栓",
    "level": "N2",
    "strokes": 10,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "全",
        "name": "まったく",
        "meaningEn": "Whole"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "セン"
    ],
    "kunyomi": [],
    "meaningEn": "Plug, Bolt, Cork",
    "meaningMy": "အဆို့ပိတ် / ရေပိုက်ခေါင်း",
    "examples": [
      {
        "word": "栓抜き",
        "reading": "せんぬき",
        "meaningEn": "Bottle opener",
        "meaningMy": "ပုလင်းဖွင့်တံ",
        "sentenceJa": "約束の時間を過ぎているのに、彼はまだ現れない。",
        "sentenceEn": "Example context featuring 栓抜き (Bottle opener)."
      },
      {
        "word": "消火栓",
        "reading": "しょうかせん",
        "meaningEn": "Fire hydrant",
        "meaningMy": "မီးသတ်ပိုက်ခေါင်း",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 消火栓 (Fire hydrant)."
      }
    ]
  },
  "楚": {
    "char": "楚",
    "level": "N3",
    "strokes": 13,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "林",
        "name": "はやし",
        "meaningEn": "Grove"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "疋",
        "name": "ひき",
        "meaningEn": "Bolt of cloth"
      }
    ],
    "onyomi": [
      "ソ",
      "ショ"
    ],
    "kunyomi": [
      "いばら",
      "しもと",
      "すわえ"
    ],
    "meaningEn": "Whip, Cane",
    "meaningMy": "ဝိုင်းရံပိတ်ဆို့ခံရမှု / ကြိမ်လုံး",
    "examples": [
      {
        "word": "四面楚歌",
        "reading": "しめんそか",
        "meaningEn": "Surrounded by enemies on all sides",
        "meaningMy": "လေးဖက်လေးတန်ရန်သူဝိုင်းထားခြင်း",
        "sentenceJa": "同僚が手伝ってくれたおかげで、難しいプロジェクトが大成功を収めた。",
        "sentenceEn": "Example context featuring 四面楚歌 (Surrounded by enemies on all sides)."
      },
      {
        "word": "清楚",
        "reading": "せいそ",
        "meaningEn": "Neat and clean modesty",
        "meaningMy": "သန့်ရှင်းသပ်ရပ်သိမ်မွေ့သော",
        "sentenceJa": "彼女はいつも清楚な服装を好んでいます。",
        "sentenceEn": "She always prefers neat and modest attire."
      }
    ]
  },
  "粘": {
    "char": "粘",
    "level": "N2",
    "strokes": 11,
    "radical": "米",
    "radicalName": "こめ",
    "radicalMeaning": "Rice",
    "components": [
      {
        "char": "米",
        "name": "こめ",
        "meaningEn": "Rice"
      },
      {
        "char": "占",
        "name": "しめる",
        "meaningEn": "Fortune-telling"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      }
    ],
    "onyomi": [
      "ネン"
    ],
    "kunyomi": [
      "ねば・る"
    ],
    "meaningEn": "Sticky, Glutinous, Greasy",
    "meaningMy": "စေးကပ်သော / ဇွဲသန်မာခြင်း",
    "examples": [
      {
        "word": "粘着テープ",
        "reading": "ねんちゃくテープ",
        "meaningEn": "Adhesive sticky tape",
        "meaningMy": "ကော်တိပ်",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 粘着テープ (Adhesive sticky tape)."
      },
      {
        "word": "粘り強さ",
        "reading": "ねばりづよさ",
        "meaningEn": "Tenacity / stubborn persistence",
        "meaningMy": "မလျှော့သောဇွဲသတ္တိ",
        "sentenceJa": "分かりやすく説明するために、身近な実例をいくつか挙げてください。",
        "sentenceEn": "Example context featuring 粘り強さ (Tenacity / stubborn persistence)."
      }
    ]
  },
  "釘": {
    "char": "釘",
    "level": "N3",
    "strokes": 10,
    "radical": "金",
    "radicalName": "かね",
    "radicalMeaning": "Metal / Gold",
    "components": [
      {
        "char": "金",
        "name": "かね",
        "meaningEn": "Metal / Gold"
      },
      {
        "char": "丁",
        "name": "ひのと",
        "meaningEn": "Street"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "テイ",
      "チョウ"
    ],
    "kunyomi": [
      "くぎ"
    ],
    "meaningEn": "Nail, Tack, Peg",
    "meaningMy": "သံချွန် / သတိပေးတားမြစ်မှု",
    "examples": [
      {
        "word": "釘",
        "reading": "くぎ",
        "meaningEn": "Iron nail",
        "meaningMy": "သံမှို",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 釘 (Iron nail)."
      },
      {
        "word": "釘を刺す",
        "reading": "くぎをさす",
        "meaningEn": "To drive in nail / warn in advance",
        "meaningMy": "ကြိုတင်သတိပေးကန့်သတ်ထားသည်",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 釘を刺す (To drive in nail / warn in advance)."
      }
    ]
  },
  "槌": {
    "char": "槌",
    "level": "N3",
    "strokes": 14,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "追",
        "name": "おう",
        "meaningEn": "Chase"
      },
      {
        "char": "𠂤",
        "name": "たい",
        "meaningEn": "To Store Up"
      }
    ],
    "onyomi": [
      "ツイ"
    ],
    "kunyomi": [
      "つち"
    ],
    "meaningEn": "Hammer, Mallet",
    "meaningMy": "တူ / ပြင်းထန်စွာရိုက်နှက်မှု",
    "examples": [
      {
        "word": "金槌",
        "reading": "かなづち",
        "meaningEn": "Iron hammer",
        "meaningMy": "တူ",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 金槌 (Iron hammer)."
      },
      {
        "word": "鉄槌を下す",
        "reading": "てっついをくだす",
        "meaningEn": "To strike with crushing hammer blow",
        "meaningMy": "ပြင်းထန်သောအပြစ်ဒဏ်ချမှတ်သည်",
        "sentenceJa": "全５９課にわたる知識の蓄積は、総合的な日本語力の向上にほかならない。",
        "sentenceEn": "Example context featuring 鉄槌を下す (To strike with crushing hammer blow)."
      }
    ]
  },
  "塗": {
    "char": "塗",
    "level": "N2",
    "strokes": 13,
    "radical": "土",
    "radicalName": "つち",
    "radicalMeaning": "Earth",
    "components": [
      {
        "char": "涂",
        "name": "みち",
        "meaningEn": "Surname"
      },
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "余",
        "name": "あまる",
        "meaningEn": "Too Much"
      }
    ],
    "onyomi": [
      "ト"
    ],
    "kunyomi": [
      "ぬ・る",
      "ぬ・り",
      "まみ・れる"
    ],
    "meaningEn": "Paint, Plaster, Daub",
    "meaningMy": "ဆေးသုတ်ခြင်း / လိမ်းကျံခြင်း",
    "examples": [
      {
        "word": "塗装",
        "reading": "とそう",
        "meaningEn": "Coating / painting",
        "meaningMy": "ဆေးသုတ်ခြင်း",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 塗装 (Coating / painting)."
      },
      {
        "word": "顔に泥を塗る",
        "reading": "かおにどろをぬる",
        "meaningEn": "To smear mud on face / bring disgrace",
        "meaningMy": "မျက်နှာအိုးမည်းသုတ်ဂုဏ်ဖျက်သည်",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 顔に泥を塗る (To smear mud on face / bring disgrace)."
      }
    ]
  },
  "装": {
    "char": "装",
    "level": "N2",
    "strokes": 12,
    "radical": "衣",
    "radicalName": "ころも",
    "radicalMeaning": "Clothes",
    "components": [
      {
        "char": "壮",
        "name": "さかん",
        "meaningEn": "Robust"
      },
      {
        "char": "⺦",
        "name": "ころも",
        "meaningEn": "Clothes"
      },
      {
        "char": "士",
        "name": "さむらい",
        "meaningEn": "Gentleman"
      }
    ],
    "onyomi": [
      "ソウ",
      "ショウ"
    ],
    "kunyomi": [
      "よそお・う",
      "よそお・い"
    ],
    "meaningEn": "Attire, Dress, Pretend",
    "meaningMy": "ဝတ်ဆင်ပြင်ဆင်ခြင်း / ထုပ်ပိုးမှု",
    "examples": [
      {
        "word": "塗装",
        "reading": "とそう",
        "meaningEn": "Coating / painting",
        "meaningMy": "ဆေးသုတ်ခြင်း",
        "sentenceJa": "将来の夢を実現するために、専門的な知識と技能を熱心に学んでいる。",
        "sentenceEn": "Example context featuring 塗装 (Coating / painting)."
      },
      {
        "word": "包装紙",
        "reading": "ほうそうし",
        "meaningEn": "Wrapping paper",
        "meaningMy": "လက်ဆောင်ထုပ်စက္ကူ",
        "sentenceJa": "二つの計画を並行して進めながら、同時に進行状況を確認する習慣をつけている。",
        "sentenceEn": "Example context featuring 包装紙 (Wrapping paper)."
      }
    ]
  },
  "陳": {
    "char": "陳",
    "level": "N2",
    "strokes": 11,
    "radical": "⻖",
    "radicalName": "こざとへん",
    "radicalMeaning": "Mound left",
    "components": [
      {
        "char": "⻖",
        "name": "こざとへん",
        "meaningEn": "Mound left"
      },
      {
        "char": "東",
        "name": "ひがし",
        "meaningEn": "East"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "チン"
    ],
    "kunyomi": [
      "ひ・ねる"
    ],
    "meaningEn": "Exhibit, State, Relate",
    "meaningMy": "ပြသတင်ပြခြင်း / တောင်းပန်လျှောက်လဲခြင်း",
    "examples": [
      {
        "word": "新陳代謝",
        "reading": "しんちんたいしゃ",
        "meaningEn": "Metabolism turnover",
        "meaningMy": "ဇီဝရုပ်ဖြစ်ပျက်မှု",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring 新陳代謝 (Metabolism turnover)."
      },
      {
        "word": "陳謝",
        "reading": "ちんしゃ",
        "meaningEn": "apology with explanation",
        "meaningMy": "အကျိုးပြတောင်းပန်ခြင်း",
        "sentenceJa": "説明資料の誤字脱字につきましては、準備の急場によるものとご容赦の上、お許し願います。",
        "sentenceEn": "Example context featuring 陳謝 (apology with explanation)."
      }
    ]
  },
  "脂": {
    "char": "脂",
    "level": "N2",
    "strokes": 10,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "旨",
        "name": "むね",
        "meaningEn": "Delicious"
      },
      {
        "char": "匕",
        "name": "さじ",
        "meaningEn": "Spoon"
      }
    ],
    "onyomi": [
      "シ"
    ],
    "kunyomi": [
      "あぶら"
    ],
    "meaningEn": "Fat, Grease, Tallow",
    "meaningMy": "အဆီ / ခန္ဓာကိုယ်အဆီ",
    "examples": [
      {
        "word": "体脂肪率",
        "reading": "たいしぼうりつ",
        "meaningEn": "Body fat percentage",
        "meaningMy": "ခန္ဓာကိုယ်အဆီရာခိုင်နှုန်း",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring 体脂肪率 (Body fat percentage)."
      },
      {
        "word": "脂質",
        "reading": "ししつ",
        "meaningEn": "Lipid / dietary fats",
        "meaningMy": "အဆီဓာတ်",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 脂質 (Lipid / dietary fats)."
      }
    ]
  },
  "透": {
    "char": "透",
    "level": "N2",
    "strokes": 10,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "秀",
        "name": "ひいでる",
        "meaningEn": "Excel"
      },
      {
        "char": "禾",
        "name": "のぎへん",
        "meaningEn": "Grain"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "トウ"
    ],
    "kunyomi": [
      "す・く",
      "す・かす",
      "す・ける",
      "とう・る",
      "とう・す"
    ],
    "meaningEn": "Transparent, Permeate, Filter",
    "meaningMy": "ဖောက်ထွင်းမြင်ရသော / စိမ့်ဝင်ခြင်း",
    "examples": [
      {
        "word": "透明性",
        "reading": "とうめいせい",
        "meaningEn": "Transparency",
        "meaningMy": "ပွင့်လင်းမြင်သာမှု",
        "sentenceJa": "日本に住み始めてから、納豆や刺身が美味しく食べられるようになった。",
        "sentenceEn": "Example context featuring 透明性 (Transparency)."
      },
      {
        "word": "浸透",
        "reading": "しんとう",
        "meaningEn": "penetration / permeation",
        "meaningMy": "စိမ့်ဝင်ပျံ့နှံ့ခြင်း",
        "sentenceJa": "今日を限りに退職する同僚のため、力の限り最高の送別会を準備しよう。",
        "sentenceEn": "Example context featuring 浸透 (penetration / permeation)."
      }
    ]
  },
  "熟": {
    "char": "熟",
    "level": "N2",
    "strokes": 15,
    "radical": "灬",
    "radicalName": "れっか",
    "radicalMeaning": "Fire bottom",
    "components": [
      {
        "char": "孰",
        "name": "いずれ",
        "meaningEn": "Which"
      },
      {
        "char": "享",
        "name": "うける",
        "meaningEn": "Enjoy"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      }
    ],
    "onyomi": [
      "ジュク"
    ],
    "kunyomi": [
      "う・れる"
    ],
    "meaningEn": "Mellow, Ripen, Mature",
    "meaningMy": "ကျွမ်းကျင်ရင့်ကျက်ခြင်း / မှည့်ဝင်းခြင်း",
    "examples": [
      {
        "word": "熟練",
        "reading": "じゅくれん",
        "meaningEn": "skillful, expert",
        "meaningMy": "ကျွမ်းကျင်ရင့်ကျက်မှု",
        "sentenceJa": "熟練の職人の技術を見ているうちに、自分も伝統工芸の奥深さに魅了された。",
        "sentenceEn": "Example context featuring 熟練 (skillful, expert)."
      },
      {
        "word": "熟考",
        "reading": "じゅっこう",
        "meaningEn": "Deliberation / Mature reflection",
        "meaningMy": "အလေးအနက်စဉ်းစားတွေးခေါ်ခြင်း",
        "sentenceJa": "今朝、一口コーヒーを飲んだきり、忙しくて夕方まで何も口にしていなかった。",
        "sentenceEn": "Example context featuring 熟考 (Deliberation / Mature reflection)."
      }
    ]
  },
  "戸": {
    "char": "戸",
    "level": "N2",
    "strokes": 4,
    "radical": "戸",
    "radicalName": "と",
    "radicalMeaning": "Door",
    "components": [
      {
        "char": "戸",
        "name": "と",
        "meaningEn": "Door"
      }
    ],
    "onyomi": [
      "コ"
    ],
    "kunyomi": [
      "と"
    ],
    "meaningEn": "Door, Counter For Houses, Door Radical (no. 63)",
    "meaningMy": "တံခါး / အိမ်ထောင်စု",
    "examples": [
      {
        "word": "戸籍謄本",
        "reading": "こせきとうほん",
        "meaningEn": "Official family registry transcript",
        "meaningMy": "မိသားစုမှတ်ပုံတင်မိတ္တူမှန်",
        "sentenceJa": "二つの商品を比較して、どちらが優れているか調べます。",
        "sentenceEn": "Example context featuring 戸籍謄本 (Official family registry transcript)."
      },
      {
        "word": "門戸開放",
        "reading": "もんこかいほう",
        "meaningEn": "Open door policy to outside world",
        "meaningMy": "နိုင်ငံတကာသို့တံခါးဖွင့်ပေးခြင်း",
        "sentenceJa": "仮に大地震が発生したとしたら、この古いビルは倒壊を免れないだろう。",
        "sentenceEn": "Example context featuring 門戸開放 (Open door policy to outside world)."
      }
    ]
  },
  "把": {
    "char": "把",
    "level": "N2",
    "strokes": 7,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "巴",
        "name": "ともえ",
        "meaningEn": "Comma-design"
      },
      {
        "char": "己",
        "name": "おのれ",
        "meaningEn": "Self"
      }
    ],
    "onyomi": [
      "ハ",
      "ワ"
    ],
    "kunyomi": [],
    "meaningEn": "Grasp, Faggot, Bunch",
    "meaningMy": "ဆုပ်ကိုင်နားလည်ခြင်း",
    "examples": [
      {
        "word": "大雑把",
        "reading": "おおざっぱ",
        "meaningEn": "Rough / sloppy / broad-brush",
        "meaningMy": "အကြမ်းဖျင်းပေါ့ပေါ့တန်တန်လုပ်တတ်သော",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 大雑把 (Rough / sloppy / broad-brush)."
      },
      {
        "word": "把握",
        "reading": "はあく",
        "meaningEn": "Grasping / Understanding thoroughly",
        "meaningMy": "သဘောပေါက်နားလည်ခြင်း",
        "sentenceJa": "平和憲法が守られている限り、我が国が侵略戦争を行うことはない。",
        "sentenceEn": "Example context featuring 把握 (Grasping / Understanding thoroughly)."
      }
    ]
  },
  "訓": {
    "char": "訓",
    "level": "N2",
    "strokes": 10,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "川",
        "name": "かわ",
        "meaningEn": "Stream"
      }
    ],
    "onyomi": [
      "クン",
      "キン"
    ],
    "kunyomi": [
      "おし・える",
      "よ・む",
      "くん・ずる"
    ],
    "meaningEn": "Instruction, Japanese Character Reading, Explanation",
    "meaningMy": "လေ့ကျင့်သင်ကြားခြင်း / ခွန်ယောမိဖတ်နည်း",
    "examples": [
      {
        "word": "避難訓練",
        "reading": "ひなんくんれん",
        "meaningEn": "Disaster evacuation drill",
        "meaningMy": "ဘေးလွတ်ရာတိမ်းရှောင်ရေးဇာတ်တိုက်လေ့ကျင့်မှု",
        "sentenceJa": "体力の限界を感じる前に、適度な休憩を取ることが不可欠です。",
        "sentenceEn": "Example context featuring 避難訓練 (Disaster evacuation drill)."
      },
      {
        "word": "教訓",
        "reading": "きょうくん",
        "meaningEn": "lesson / moral instruction",
        "meaningMy": "သင်ခန်းစာ / ဆုံးမစကား",
        "sentenceJa": "困っている仲間を見かけたら、損得勘定を抜きにして手を差し伸べるものだ。",
        "sentenceEn": "Example context featuring 教訓 (lesson / moral instruction)."
      }
    ]
  },
  "区": {
    "char": "区",
    "level": "N2",
    "strokes": 4,
    "radical": "匸",
    "radicalName": "かくしがまえ",
    "radicalMeaning": "Hiding enclosure",
    "components": [
      {
        "char": "匸",
        "name": "かくしがまえ",
        "meaningEn": "Hiding enclosure"
      },
      {
        "char": "乂",
        "name": "おさめる",
        "meaningEn": "Mow"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ク",
      "オウ",
      "コウ"
    ],
    "kunyomi": [],
    "meaningEn": "Ward, District",
    "meaningMy": "မြို့နယ်ရပ်ကွက် / နယ်မြေအပိုင်း",
    "examples": [
      {
        "word": "区役所",
        "reading": "くやくしょ",
        "meaningEn": "Ward municipal district office",
        "meaningMy": "ခရိုင်ရုံး / ရပ်ကွက်ရုံး",
        "sentenceJa": "子供たちに夢や希望を与えるような素晴らしい本を贈りたい。",
        "sentenceEn": "Example context featuring 区役所 (Ward municipal district office)."
      },
      {
        "word": "区域",
        "reading": "くいき",
        "meaningEn": "zone / boundary area",
        "meaningMy": "သတ်မှတ်ဧရိယာ",
        "sentenceJa": "今回を限りに役員を退任し、後進の育成に専念することといたしました。",
        "sentenceEn": "Example context featuring 区域 (zone / boundary area)."
      }
    ]
  },
  "呈": {
    "char": "呈",
    "level": "N2",
    "strokes": 7,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "王",
        "name": "おう",
        "meaningEn": "King"
      }
    ],
    "onyomi": [
      "テイ"
    ],
    "kunyomi": [],
    "meaningEn": "Display, Offer, Present",
    "meaningMy": "တင်ဆက်ဖော်ပြခြင်း / ပေါ်ထွက်ခြင်း",
    "examples": [
      {
        "word": "露呈",
        "reading": "ろてい",
        "meaningEn": "Exposure / disclosure of defect",
        "meaningMy": "ပေါ်လွင်ထင်ရှားလာခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 露呈 (Exposure / disclosure of defect)."
      },
      {
        "word": "露呈する",
        "reading": "ろていする",
        "meaningEn": "To come to light / reveal defect",
        "meaningMy": "အားနည်းချက်ပေါ်လွင်လာသည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 露呈する (To come to light / reveal defect)."
      }
    ]
  },
  "凌": {
    "char": "凌",
    "level": "N2",
    "strokes": 10,
    "radical": "冫",
    "radicalName": "にすい",
    "radicalMeaning": "Ice",
    "components": [
      {
        "char": "冫",
        "name": "にすい",
        "meaningEn": "Ice"
      },
      {
        "char": "夌",
        "name": "しのぐ",
        "meaningEn": "To Dawdle"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      }
    ],
    "onyomi": [
      "リョウ"
    ],
    "kunyomi": [
      "しの・ぐ"
    ],
    "meaningEn": "Endure, Keep (rain)out, Stave Off",
    "meaningMy": "ကျော်လွှားအနိုင်ယူခြင်း",
    "examples": [
      {
        "word": "凌駕",
        "reading": "りょうが",
        "meaningEn": "Surpassing / excelling / outdoing",
        "meaningMy": "ကျော်လွန်သာလွန်သွားခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 凌駕 (Surpassing / excelling / outdoing)."
      },
      {
        "word": "凌駕する",
        "reading": "りょうがする",
        "meaningEn": "To surpass / outstrip competitors",
        "meaningMy": "ပြိုင်ဘက်ကိုကျော်လွန်သည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 凌駕する (To surpass / outstrip competitors)."
      }
    ]
  },
  "駕": {
    "char": "駕",
    "level": "N2",
    "strokes": 15,
    "radical": "馬",
    "radicalName": "うま",
    "radicalMeaning": "Horse",
    "components": [
      {
        "char": "加",
        "name": "くわえる",
        "meaningEn": "Add"
      },
      {
        "char": "力",
        "name": "ちから",
        "meaningEn": "Power / Strength"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "カ",
      "ガ"
    ],
    "kunyomi": [
      "かご",
      "が・する",
      "しのぐ",
      "のる"
    ],
    "meaningEn": "Vehicle, Palanquin, Litter",
    "meaningMy": "ယာဉ် / ကျော်တက်စီးနင်းခြင်း",
    "examples": [
      {
        "word": "凌駕",
        "reading": "りょうが",
        "meaningEn": "Surpassing / excelling / outdoing",
        "meaningMy": "ကျော်လွန်သာလွန်သွားခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 凌駕 (Surpassing / excelling / outdoing)."
      },
      {
        "word": "凌駕する",
        "reading": "りょうがする",
        "meaningEn": "To surpass / outstrip competitors",
        "meaningMy": "ပြိုင်ဘက်ကိုကျော်လွန်သည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 凌駕する (To surpass / outstrip competitors)."
      }
    ]
  },
  "牽": {
    "char": "牽",
    "level": "N2",
    "strokes": 11,
    "radical": "牛",
    "radicalName": "うし",
    "radicalMeaning": "Cow",
    "components": [
      {
        "char": "玄",
        "name": "げん",
        "meaningEn": "Profound / Dark"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "幺",
        "name": "ちいさい",
        "meaningEn": "Short Thread Radical (no. 52)"
      }
    ],
    "onyomi": [
      "ケン"
    ],
    "kunyomi": [
      "ひ・く"
    ],
    "meaningEn": "Pull, Tug, Drag",
    "meaningMy": "ဆွဲငင်ဦးဆောင်ခြင်း",
    "examples": [
      {
        "word": "牽引",
        "reading": "けんいん",
        "meaningEn": "Towing / driving / traction / pulling",
        "meaningMy": "ရှေ့ဆောင်ဆွဲငင်မောင်းနှင်ခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 牽引 (Towing / driving / traction / pulling)."
      },
      {
        "word": "牽引する",
        "reading": "けんいんする",
        "meaningEn": "To pull forward / lead advance",
        "meaningMy": "ရှေ့ဆောင်ဆွဲငင်သည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 牽引する (To pull forward / lead advance)."
      }
    ]
  },
  "蔽": {
    "char": "蔽",
    "level": "N2",
    "strokes": 15,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "敝",
        "name": "やぶれる",
        "meaningEn": "Be Worn-out"
      },
      {
        "char": "小",
        "name": "しょう",
        "meaningEn": "Small"
      }
    ],
    "onyomi": [
      "ヘイ",
      "ヘツ",
      "フツ"
    ],
    "kunyomi": [
      "おお・う",
      "おお・い"
    ],
    "meaningEn": "Cover, Shade, Mantle",
    "meaningMy": "ဖုံးကွယ်လှည့်စားခြင်း",
    "examples": [
      {
        "word": "隠蔽",
        "reading": "いんぺい",
        "meaningEn": "Concealment / cover-up",
        "meaningMy": "ဖုံးကွယ်ဖုံးဖိထားခြင်း",
        "sentenceJa": "理論上の計画と実際の現場状況とが乖離する際には、即座に修正計画を立案すべきだ。",
        "sentenceEn": "Example context featuring 隠蔽 (Concealment / cover-up)."
      },
      {
        "word": "隠蔽する",
        "reading": "いんぺいする",
        "meaningEn": "To conceal facts / cover up scandal",
        "meaningMy": "အချက်အလက်ကိုဖုံးဖိသည်",
        "sentenceJa": "約束の時間を守るのは社会人として当然守るべきことだし、遅刻はしないものだ。",
        "sentenceEn": "Example context featuring 隠蔽する (To conceal facts / cover up scandal)."
      }
    ]
  },
  "縦": {
    "char": "縦",
    "level": "N2",
    "strokes": 16,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "従",
        "name": "したがう",
        "meaningEn": "Accompany"
      },
      {
        "char": "彳",
        "name": "ぎょうにんべん",
        "meaningEn": "Step"
      }
    ],
    "onyomi": [
      "ジュウ"
    ],
    "kunyomi": [
      "たて"
    ],
    "meaningEn": "Vertical, Length, Height",
    "meaningMy": "ဒေါင်လိုက် / ထိန်းချုပ်မောင်းနှင်မှု",
    "examples": [
      {
        "word": "操縦",
        "reading": "そうじゅう",
        "meaningEn": "Control / steering / piloting / manipulation",
        "meaningMy": "ထိန်းချုပ်မောင်းနှင်ခြင်း / ကြိုးကိုင်ခြင်း",
        "sentenceJa": "消費者の視点から見ると、客観的なデータに基づかない宣伝は信頼に値しない。",
        "sentenceEn": "Example context featuring 操縦 (Control / steering / piloting / manipulation)."
      },
      {
        "word": "縦横無尽",
        "reading": "じゅうおうむじん",
        "meaningEn": "Freely in all directions without limit",
        "meaningMy": "အတားအဆီးမရှိလွတ်လပ်စွာလှုပ်ရှားမှု",
        "sentenceJa": "大都市への人口集中が進む一方で、過疎に悩む地方の衰退が顕著になっている。",
        "sentenceEn": "Example context featuring 縦横無尽 (Freely in all directions without limit)."
      }
    ]
  },
  "剰": {
    "char": "剰",
    "level": "N2",
    "strokes": 11,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "乗",
        "name": "のる",
        "meaningEn": "Ride"
      },
      {
        "char": "千",
        "name": "ち",
        "meaningEn": "Thousand"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ジョウ"
    ],
    "kunyomi": [
      "あまつさえ",
      "あま・り",
      "あま・る"
    ],
    "meaningEn": "Surplus, Besides",
    "meaningMy": "ပိုလျှံငွေ / အပိုအလျှံ",
    "examples": [
      {
        "word": "過剰",
        "reading": "かじょう",
        "meaningEn": "Excess / Surplus / Overabundance",
        "meaningMy": "လွန်ကဲသော / အပိုပိုလျှံလျှံ",
        "sentenceJa": "短期間での過剰な成果を求めるあまり、深夜までの過酷な労働で心身の疲労が蓄積した。",
        "sentenceEn": "Example context featuring 過剰 (Excess / Surplus / Overabundance)."
      },
      {
        "word": "利益剰余金",
        "reading": "りえきじょうよきん",
        "meaningEn": "Retained profit earnings surplus",
        "meaningMy": "စုဆောင်းထားသောအမြတ်ငွေပို",
        "sentenceJa": "絶対的な自信があっても、事前の準備なしに1日で高度なプログラミング言語をマスターできっこない。",
        "sentenceEn": "Example context featuring 利益剰余金 (Retained profit earnings surplus)."
      }
    ]
  },
  "盟": {
    "char": "盟",
    "level": "N2",
    "strokes": 13,
    "radical": "皿",
    "radicalName": "さら",
    "radicalMeaning": "Dish / Plate",
    "components": [
      {
        "char": "明",
        "name": "あかり",
        "meaningEn": "Bright"
      },
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      }
    ],
    "onyomi": [
      "メイ"
    ],
    "kunyomi": [],
    "meaningEn": "Alliance, Oath",
    "meaningMy": "မဟာမိတ်အဖွဲ့ / ကျမ်းသစ္စာ",
    "examples": [
      {
        "word": "関税同盟",
        "reading": "かんぜいどうめい",
        "meaningEn": "Customs tariff union",
        "meaningMy": "အကောက်ခွန်မဟာမိတ်အဖွဲ့",
        "sentenceJa": "仮にその仮定が正しいとしたら、我々の事業計画を根本から見直さなければならない。",
        "sentenceEn": "Example context featuring 関税同盟 (Customs tariff union)."
      },
      {
        "word": "加盟",
        "reading": "かめい",
        "meaningEn": "affiliation / joining an alliance",
        "meaningMy": "အဖွဲ့ဝင်အဖြစ် ပါဝင်ခြင်း",
        "sentenceJa": "新しい業界団体への加盟は、企業信用の向上ばかりでなく、新規販路の拡大にも寄与する。",
        "sentenceEn": "Example context featuring 加盟 (affiliation / joining an alliance)."
      }
    ]
  },
  "壁": {
    "char": "壁",
    "level": "N2",
    "strokes": 16,
    "radical": "土",
    "radicalName": "つち",
    "radicalMeaning": "Earth",
    "components": [
      {
        "char": "辟",
        "name": "きみ",
        "meaningEn": "False"
      },
      {
        "char": "𡰪",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "尸",
        "name": "しかばね",
        "meaningEn": "Flag / Roof"
      }
    ],
    "onyomi": [
      "ヘキ"
    ],
    "kunyomi": [
      "かべ"
    ],
    "meaningEn": "Wall, Lining (stomach), Fence",
    "meaningMy": "နံရံ / အတားအဆီး",
    "examples": [
      {
        "word": "非関税障壁",
        "reading": "ひかんぜいしょうへき",
        "meaningEn": "Non-tariff trade barriers",
        "meaningMy": "အကောက်ခွန်မဟုတ်သောကုန်သွယ်မှုအတားအဆီး",
        "sentenceJa": "仮にその仮定が正しいとしたら、我々の事業計画を根本から見直さなければならない。",
        "sentenceEn": "Example context featuring 非関税障壁 (Non-tariff trade barriers)."
      },
      {
        "word": "関税障壁",
        "reading": "かんぜいしょうへき",
        "meaningEn": "Tariff barrier",
        "meaningMy": "အကောက်ခွန်အတားအဆီး",
        "sentenceJa": "重大な欠陥が判明した製品を除いて、すべての出荷準備が完了した。",
        "sentenceEn": "Example context featuring 関税障壁 (Tariff barrier)."
      }
    ]
  },
  "炉": {
    "char": "炉",
    "level": "N2",
    "strokes": 8,
    "radical": "火",
    "radicalName": "ひ",
    "radicalMeaning": "Fire",
    "components": [
      {
        "char": "火",
        "name": "ひ",
        "meaningEn": "Fire"
      },
      {
        "char": "戸",
        "name": "と",
        "meaningEn": "Door"
      }
    ],
    "onyomi": [
      "ロ"
    ],
    "kunyomi": [
      "いろり"
    ],
    "meaningEn": "Hearth, Furnace, Kiln",
    "meaningMy": "မီးဖို / နျူကလီးယားဓာတ်ပေါင်းဖို",
    "examples": [
      {
        "word": "廃炉",
        "reading": "はいろ",
        "meaningEn": "Decommissioning nuclear reactor",
        "meaningMy": "နျူကလီးယားဓာတ်ပေါင်းဖိုဖျက်သိမ်းခြင်း",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 廃炉 (Decommissioning nuclear reactor)."
      },
      {
        "word": "核融合炉",
        "reading": "かくゆうごうろ",
        "meaningEn": "Nuclear fusion reactor vessel",
        "meaningMy": "နျူကလီးယားပေါင်းစပ်ဓာတ်ပေါင်းဖို",
        "sentenceJa": "情熱と健康さえあれば、どんな困難な試練も乗り越えることができる。",
        "sentenceEn": "Example context featuring 核融合炉 (Nuclear fusion reactor vessel)."
      }
    ]
  },
  "惧": {
    "char": "惧",
    "level": "N2",
    "strokes": 11,
    "radical": "忄",
    "radicalName": "りっしんべん",
    "radicalMeaning": "Heart left",
    "components": [
      {
        "char": "忄",
        "name": "りっしんべん",
        "meaningEn": "Heart left"
      },
      {
        "char": "具",
        "name": "そなえる",
        "meaningEn": "Tool"
      },
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      }
    ],
    "onyomi": [
      "ク",
      "グ"
    ],
    "kunyomi": [
      "おそ・れる"
    ],
    "meaningEn": "Fear, Be Afraid Of, Dread",
    "meaningMy": "စိုးရိမ်ထိတ်လန့်ခြင်း",
    "examples": [
      {
        "word": "絶滅危惧",
        "reading": "ぜつめつきぐ",
        "meaningEn": "Endangered species threat",
        "meaningMy": "မျိုးသုဉ်းပျောက်ကွယ်မည့်အန္တရာယ်",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 絶滅危惧 (Endangered species threat)."
      },
      {
        "word": "危惧",
        "reading": "きぐ",
        "meaningEn": "Misgivings / Unease",
        "meaningMy": "စိုးရိမ်ကြောက်လန့်ခြင်း",
        "sentenceJa": "連日の睡眠不足のせいで、朝から少し風邪気味で頭が重い。",
        "sentenceEn": "Example context featuring 危惧 (Misgivings / Unease)."
      }
    ]
  },
  "杞": {
    "char": "杞",
    "level": "N2",
    "strokes": 7,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "己",
        "name": "おのれ",
        "meaningEn": "Self"
      }
    ],
    "onyomi": [
      "コ",
      "キ"
    ],
    "kunyomi": [],
    "meaningEn": "River Willow",
    "meaningMy": "မလိုအပ်ဘဲစိုးရိမ်ပူပန်မှု",
    "examples": [
      {
        "word": "杞憂",
        "reading": "きゆう",
        "meaningEn": "Groundless fear / needless worry",
        "meaningMy": "အခြေအမြစ်မရှိဘဲအလဟဿစိုးရိမ်ခြင်း",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 杞憂 (Groundless fear / needless worry)."
      },
      {
        "word": "杞憂に終わる",
        "reading": "きゆうにおわる",
        "meaningEn": "To turn out to be groundless fear",
        "meaningMy": "အချည်းနှီးစိုးရိမ်မှုအဖြစ်ပြီးဆုံးသည်",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 杞憂に終わる (To turn out to be groundless fear)."
      }
    ]
  },
  "齟": {
    "char": "齟",
    "level": "N2",
    "strokes": 20,
    "radical": "齒",
    "radicalName": "は",
    "radicalMeaning": "Tooth",
    "components": [
      {
        "char": "齒",
        "name": "は",
        "meaningEn": "Tooth"
      },
      {
        "char": "止",
        "name": "とめる",
        "meaningEn": "Stop"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      }
    ],
    "onyomi": [
      "ソ",
      "サ",
      "ショ"
    ],
    "kunyomi": [
      "かむ"
    ],
    "meaningEn": "Uneven, Bite, Disagree",
    "meaningMy": "ကွဲလွဲသဘောမတူမှု",
    "examples": [
      {
        "word": "齟齬",
        "reading": "そご",
        "meaningEn": "Discord / inconsistency / conflict",
        "meaningMy": "သဘောထားကွဲလွဲမကိုက်ညီမှု",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 齟齬 (Discord / inconsistency / conflict)."
      },
      {
        "word": "齟齬を来す",
        "reading": "そごをきたす",
        "meaningEn": "To cause discord / conflict",
        "meaningMy": "သဘောထားကွဲလွဲမှုဖြစ်ပေါ်စေသည်",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 齟齬を来す (To cause discord / conflict)."
      }
    ]
  },
  "齬": {
    "char": "齬",
    "level": "N2",
    "strokes": 22,
    "radical": "齒",
    "radicalName": "は",
    "radicalMeaning": "Tooth",
    "components": [
      {
        "char": "齒",
        "name": "は",
        "meaningEn": "Tooth"
      },
      {
        "char": "止",
        "name": "とめる",
        "meaningEn": "Stop"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      }
    ],
    "onyomi": [
      "ゴ"
    ],
    "kunyomi": [],
    "meaningEn": "Irregular Teeth",
    "meaningMy": "မညီညာသော / အငြင်းပွားမှု",
    "examples": [
      {
        "word": "齟齬",
        "reading": "そご",
        "meaningEn": "Discord / inconsistency / conflict",
        "meaningMy": "သဘောထားကွဲလွဲမကိုက်ညီမှု",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 齟齬 (Discord / inconsistency / conflict)."
      },
      {
        "word": "齟齬を来す",
        "reading": "そごをきたす",
        "meaningEn": "To cause discord / conflict",
        "meaningMy": "သဘောထားကွဲလွဲမှုဖြစ်ပေါ်စေသည်",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 齟齬を来す (To cause discord / conflict)."
      }
    ]
  },
  "翻": {
    "char": "翻",
    "level": "N2",
    "strokes": 18,
    "radical": "羽",
    "radicalName": "はね",
    "radicalMeaning": "Feather",
    "components": [
      {
        "char": "番",
        "name": "つがい",
        "meaningEn": "Turn"
      },
      {
        "char": "釆",
        "name": "とる",
        "meaningEn": "Separate"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ホン",
      "ハン"
    ],
    "kunyomi": [
      "ひるがえ・る",
      "ひるがえ・す"
    ],
    "meaningEn": "Flip, Turn Over, Wave",
    "meaningMy": "လှန်လှောခြင်း / ကစားကွက်ပြုခြင်း",
    "examples": [
      {
        "word": "翻弄",
        "reading": "ほんろう",
        "meaningEn": "Trifling with / toying with / plaything of fate",
        "meaningMy": "ကံကြမ္မာ၏လှည့်စားကစားခံရခြင်း",
        "sentenceJa": "十分な証拠がない現段階で、彼の有罪を断言することは極めて危険だ。",
        "sentenceEn": "Example context featuring 翻弄 (Trifling with / toying with / plaything of fate)."
      },
      {
        "word": "運命に翻弄",
        "reading": "うんめいにほんろう",
        "meaningEn": "Toyed with by cruel fate",
        "meaningMy": "ကံကြမ္မာ၏ကစားလှည့်စားခံရခြင်း",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 運命に翻弄 (Toyed with by cruel fate)."
      }
    ]
  },
  "辟": {
    "char": "辟",
    "level": "N2",
    "strokes": 13,
    "radical": "辛",
    "radicalName": "からい",
    "radicalMeaning": "Spicy / Bitter",
    "components": [
      {
        "char": "𡰪",
        "name": "からい",
        "meaningEn": "Spicy / Bitter"
      },
      {
        "char": "尸",
        "name": "しかばね",
        "meaningEn": "Flag / Roof"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ヘキ",
      "ヒ"
    ],
    "kunyomi": [
      "きみ",
      "ひら・く",
      "め・す"
    ],
    "meaningEn": "False, Punish, Crime",
    "meaningMy": "စိတ်ကုန်ငြီးငွေ့ခြင်း / ပြစ်ဒဏ်",
    "examples": [
      {
        "word": "辟易",
        "reading": "へきえき",
        "meaningEn": "Being fed up / shrink back / nonplussed",
        "meaningMy": "စိတ်ပျက်ငြီးငွေ့လက်လျှော့သွားခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 辟易 (Being fed up / shrink back / nonplussed)."
      },
      {
        "word": "辟易とする",
        "reading": "へきえきとする",
        "meaningEn": "To be thoroughly fed up / disgusted",
        "meaningMy": "စိတ်ပျက်လက်လျှော့ငြီးငွေ့သွားသည်",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 辟易とする (To be thoroughly fed up / disgusted)."
      }
    ]
  },
  "撼": {
    "char": "撼",
    "level": "N2",
    "strokes": 16,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "感",
        "name": "かん",
        "meaningEn": "Emotion"
      },
      {
        "char": "咸",
        "name": "かん",
        "meaningEn": "All"
      }
    ],
    "onyomi": [
      "カン"
    ],
    "kunyomi": [
      "うごか・す"
    ],
    "meaningEn": "Move",
    "meaningMy": "တုန်လှုပ်ချောက်ချားစေခြင်း",
    "examples": [
      {
        "word": "震撼",
        "reading": "しんかん",
        "meaningEn": "Shock / shaking / jolting society",
        "meaningMy": "လူ့အဖွဲ့အစည်းကိုတုန်လှုပ်ချောက်ချားစေခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 震撼 (Shock / shaking / jolting society)."
      },
      {
        "word": "震撼させる",
        "reading": "しんかんさせる",
        "meaningEn": "To shock / rock the nation",
        "meaningMy": "တစ်နိုင်ငံလုံးကိုတုန်လှုပ်စေသည်",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 震撼させる (To shock / rock the nation)."
      }
    ]
  },
  "衰": {
    "char": "衰",
    "level": "N2",
    "strokes": 10,
    "radical": "衣",
    "radicalName": "ころも",
    "radicalMeaning": "Clothes",
    "components": [
      {
        "char": "衣",
        "name": "ころも",
        "meaningEn": "Clothes"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "スイ"
    ],
    "kunyomi": [
      "おとろ・える"
    ],
    "meaningEn": "Decline, Wane, Weaken",
    "meaningMy": "ဆုတ်ယုတ်ကျဆင်းခြင်း / အားနည်းခြင်း",
    "examples": [
      {
        "word": "衰退",
        "reading": "すいたい",
        "meaningEn": "Decline / Decay / Deterioration",
        "meaningMy": "ဆုတ်ယုတ်ကျဆင်းခြင်း / ယိုယွင်းခြင်း",
        "sentenceJa": "少子高齢化が進む地方都市では、伝統産業の衰退を食い止める模索が続きつつある。",
        "sentenceEn": "Example context featuring 衰退 (Decline / Decay / Deterioration)."
      },
      {
        "word": "衰弱",
        "reading": "すいじゃく",
        "meaningEn": "Weakening / Debility",
        "meaningMy": "အားအင်ယုတ်လျော့ကျဆင်းခြင်း",
        "sentenceJa": "新制度の導入に伴い、農業に従事する若手後継者の育成プログラムが始動した。",
        "sentenceEn": "Example context featuring 衰弱 (Weakening / Debility)."
      }
    ]
  },
  "彷": {
    "char": "彷",
    "level": "N2",
    "strokes": 7,
    "radical": "彳",
    "radicalName": "ぎょうにんべん",
    "radicalMeaning": "Step",
    "components": [
      {
        "char": "彳",
        "name": "ぎょうにんべん",
        "meaningEn": "Step"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "方",
        "name": "ほう",
        "meaningEn": "Direction"
      }
    ],
    "onyomi": [
      "ホウ"
    ],
    "kunyomi": [
      "さまよ・う"
    ],
    "meaningEn": "Stray, Wander, Loiter",
    "meaningMy": "ဦးတည်ရာမဲ့လှည့်လည်ခြင်း",
    "examples": [
      {
        "word": "彷徨",
        "reading": "ほうこう",
        "meaningEn": "Wandering aimlessly / roaming",
        "meaningMy": "ဦးတည်ရာမရှိလျှောက်လည်ခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 彷徨 (Wandering aimlessly / roaming)."
      },
      {
        "word": "彷徨う",
        "reading": "さまよう",
        "meaningEn": "To wander aimlessly in wilderness",
        "meaningMy": "ဦးတည်ရာမဲ့လေလွင့်လှည့်လည်သည်",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 彷徨う (To wander aimlessly in wilderness)."
      }
    ]
  },
  "徨": {
    "char": "徨",
    "level": "N2",
    "strokes": 12,
    "radical": "彳",
    "radicalName": "ぎょうにんべん",
    "radicalMeaning": "Step",
    "components": [
      {
        "char": "彳",
        "name": "ぎょうにんべん",
        "meaningEn": "Step"
      },
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "皇",
        "name": "こう",
        "meaningEn": "Emperor"
      }
    ],
    "onyomi": [
      "コウ"
    ],
    "kunyomi": [
      "さまよ・う"
    ],
    "meaningEn": "Wandering",
    "meaningMy": "ခြေဦးတည့်ရာလျှောက်သွားခြင်း",
    "examples": [
      {
        "word": "彷徨",
        "reading": "ほうこう",
        "meaningEn": "Wandering aimlessly / roaming",
        "meaningMy": "ဦးတည်ရာမရှိလျှောက်လည်ခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 彷徨 (Wandering aimlessly / roaming)."
      },
      {
        "word": "彷徨う",
        "reading": "さまよう",
        "meaningEn": "To wander aimlessly in wilderness",
        "meaningMy": "ဦးတည်ရာမဲ့လေလွင့်လှည့်လည်သည်",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 彷徨う (To wander aimlessly in wilderness)."
      }
    ]
  },
  "朦": {
    "char": "朦",
    "level": "N2",
    "strokes": 17,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "蒙",
        "name": "こうむる",
        "meaningEn": "Ignorance"
      },
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      }
    ],
    "onyomi": [
      "モウ",
      "ボウ"
    ],
    "kunyomi": [
      "おぼろ"
    ],
    "meaningEn": "Dim, Obscure",
    "meaningMy": "မှုန်ဝါးဝေဝါးခြင်း",
    "examples": [
      {
        "word": "朦朧",
        "reading": "もうろう",
        "meaningEn": "Hazy / dim / faint consciousness",
        "meaningMy": "သတိမကပ်မသဲမကွဲဝေဝါးခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 朦朧 (Hazy / dim / faint consciousness)."
      },
      {
        "word": "意識朦朧",
        "reading": "いしきもうろう",
        "meaningEn": "Hazy semi-conscious mental state",
        "meaningMy": "သတိလစ်တစ်ဝက်ဝေဝါးနေသောအခြေအနေ",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 意識朦朧 (Hazy semi-conscious mental state)."
      }
    ]
  },
  "朧": {
    "char": "朧",
    "level": "N2",
    "strokes": 20,
    "radical": "月",
    "radicalName": "つき",
    "radicalMeaning": "Moon / Month",
    "components": [
      {
        "char": "月",
        "name": "つき",
        "meaningEn": "Moon / Month"
      },
      {
        "char": "龍",
        "name": "たつ",
        "meaningEn": "Dragon"
      },
      {
        "char": "立",
        "name": "たつ",
        "meaningEn": "Stand"
      }
    ],
    "onyomi": [
      "ロウ"
    ],
    "kunyomi": [
      "おぼろ"
    ],
    "meaningEn": "Haziness, Dreaminess, Gloom",
    "meaningMy": "သတိလစ်တဝက်မှုန်မွှားခြင်း",
    "examples": [
      {
        "word": "朦朧",
        "reading": "もうろう",
        "meaningEn": "Hazy / dim / faint consciousness",
        "meaningMy": "သတိမကပ်မသဲမကွဲဝေဝါးခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 朦朧 (Hazy / dim / faint consciousness)."
      },
      {
        "word": "意識朦朧",
        "reading": "いしきもうろう",
        "meaningEn": "Hazy semi-conscious mental state",
        "meaningMy": "သတိလစ်တစ်ဝက်ဝေဝါးနေသောအခြေအနေ",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 意識朦朧 (Hazy semi-conscious mental state)."
      }
    ]
  },
  "嗟": {
    "char": "嗟",
    "level": "N2",
    "strokes": 13,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "差",
        "name": "さす",
        "meaningEn": "Distinction"
      },
      {
        "char": "羊",
        "name": "ひつじ",
        "meaningEn": "Sheep"
      }
    ],
    "onyomi": [
      "サ",
      "シャ"
    ],
    "kunyomi": [
      "あ",
      "ああ",
      "なげ・く"
    ],
    "meaningEn": "Lament, Grieve, Sigh",
    "meaningMy": "ညည်းတွားတောက်ခေါက်ခြင်း",
    "examples": [
      {
        "word": "怨嗟",
        "reading": "えんさ",
        "meaningEn": "Resentment / bitter grievance",
        "meaningMy": "နာကျည်းမုန်းတီးစွာညည်းတွားခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 怨嗟 (Resentment / bitter grievance)."
      },
      {
        "word": "怨嗟の声",
        "reading": "えんさのこえ",
        "meaningEn": "Voices of bitter public resentment",
        "meaningMy": "နာကျည်းမုန်းတီးစွာညည်းတွားသံများ",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 怨嗟の声 (Voices of bitter public resentment)."
      }
    ]
  },
  "矜": {
    "char": "矜",
    "level": "N2",
    "strokes": 9,
    "radical": "矛",
    "radicalName": "あわ・れむ",
    "radicalMeaning": "Pride",
    "components": [
      {
        "char": "矛",
        "name": "ほこ",
        "meaningEn": "Halberd"
      },
      {
        "char": "予",
        "name": "あらかじめ",
        "meaningEn": "Beforehand"
      },
      {
        "char": "マ",
        "name": "あわ・れむ",
        "meaningEn": "Pride"
      }
    ],
    "onyomi": [
      "キン",
      "キョウ",
      "ケイ"
    ],
    "kunyomi": [
      "あわ・れむ",
      "つつし・む",
      "ほこ・る"
    ],
    "meaningEn": "Pride, Respect",
    "meaningMy": "ဂုဏ်သိက္ခာ / မိမိကိုယ်ကိုလေးစားမှု",
    "examples": [
      {
        "word": "矜持",
        "reading": "きょうじ",
        "meaningEn": "Pride / dignity / self-respect",
        "meaningMy": "မာနနှင့်ဂုဏ်သိက္ခာကိုထိန်းသိမ်းမှု",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 矜持 (Pride / dignity / self-respect)."
      },
      {
        "word": "矜持を保つ",
        "reading": "きょうじをたもつ",
        "meaningEn": "To maintain personal honor and pride",
        "meaningMy": "မိမိဂုဏ်သိက္ခာနှင့်မာနကိုထိန်းသိမ်းသည်",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 矜持を保つ (To maintain personal honor and pride)."
      }
    ]
  },
  "慚": {
    "char": "慚",
    "level": "N2",
    "strokes": 14,
    "radical": "忄",
    "radicalName": "りっしんべん",
    "radicalMeaning": "Heart left",
    "components": [
      {
        "char": "忄",
        "name": "りっしんべん",
        "meaningEn": "Heart left"
      },
      {
        "char": "斬",
        "name": "きる",
        "meaningEn": "Beheading"
      },
      {
        "char": "車",
        "name": "くるま",
        "meaningEn": "Vehicle"
      }
    ],
    "onyomi": [
      "ザン"
    ],
    "kunyomi": [
      "はじ",
      "はじ・る"
    ],
    "meaningEn": "Feel Ashamed",
    "meaningMy": "ရှက်ရွံ့နောင်တကြီးစွာရခြင်း",
    "examples": [
      {
        "word": "慚愧",
        "reading": "ざんき",
        "meaningEn": "Shame / remorse / humiliation",
        "meaningMy": "ရှက်ကြောက်နောင်တရခြင်း",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 慚愧 (Shame / remorse / humiliation)."
      },
      {
        "word": "慚愧の念",
        "reading": "ざんきのねん",
        "meaningEn": "Poignant feeling of bitter remorse",
        "meaningMy": "နောင်တနှင့်အရှက်ရသောစိတ်ခံစားချက်",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 慚愧の念 (Poignant feeling of bitter remorse)."
      }
    ]
  },
  "忸": {
    "char": "忸",
    "level": "N2",
    "strokes": 7,
    "radical": "忄",
    "radicalName": "りっしんべん",
    "radicalMeaning": "Heart left",
    "components": [
      {
        "char": "忄",
        "name": "りっしんべん",
        "meaningEn": "Heart left"
      },
      {
        "char": "丑",
        "name": "うし",
        "meaningEn": "Sign Of The Ox Or Cow"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      }
    ],
    "onyomi": [
      "ジク",
      "ジュウ"
    ],
    "kunyomi": [
      "はじ・る"
    ],
    "meaningEn": "Shame",
    "meaningMy": "ကိုယ့်လိပ်ပြာကိုယ်ရှက်ခြင်း",
    "examples": [
      {
        "word": "忸怩",
        "reading": "じくじ",
        "meaningEn": "Feeling ashamed / bashful conscience",
        "meaningMy": "ကိုယ့်ကိုယ်ကိုရှက်ရွံ့သောစိတ်",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 忸怩 (Feeling ashamed / bashful conscience)."
      },
      {
        "word": "忸怩たる",
        "reading": "じくじたる",
        "meaningEn": "Ashamed in conscience / chagrined",
        "meaningMy": "မိမိအမှားအတွက်ရှက်ရွံ့သောစိတ်ရှိသော",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 忸怩たる (Ashamed in conscience / chagrined)."
      }
    ]
  },
  "怩": {
    "char": "怩",
    "level": "N2",
    "strokes": 8,
    "radical": "忄",
    "radicalName": "りっしんべん",
    "radicalMeaning": "Heart left",
    "components": [
      {
        "char": "忄",
        "name": "りっしんべん",
        "meaningEn": "Heart left"
      },
      {
        "char": "尼",
        "name": "あま",
        "meaningEn": "Nun"
      },
      {
        "char": "尸",
        "name": "しかばね",
        "meaningEn": "Flag / Roof"
      }
    ],
    "onyomi": [
      "ジ"
    ],
    "kunyomi": [],
    "meaningEn": "Shame",
    "meaningMy": "အားနာရှက်ရွံ့စိတ်",
    "examples": [
      {
        "word": "忸怩",
        "reading": "じくじ",
        "meaningEn": "Feeling ashamed / bashful conscience",
        "meaningMy": "ကိုယ့်ကိုယ်ကိုရှက်ရွံ့သောစိတ်",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 忸怩 (Feeling ashamed / bashful conscience)."
      },
      {
        "word": "忸怩たる",
        "reading": "じくじたる",
        "meaningEn": "Ashamed in conscience / chagrined",
        "meaningMy": "မိမိအမှားအတွက်ရှက်ရွံ့သောစိတ်ရှိသော",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 忸怩たる (Ashamed in conscience / chagrined)."
      }
    ]
  },
  "慧": {
    "char": "慧",
    "level": "N2",
    "strokes": 15,
    "radical": "心",
    "radicalName": "こころ",
    "radicalMeaning": "Heart",
    "components": [
      {
        "char": "彗",
        "name": "ほうき",
        "meaningEn": "Comet"
      },
      {
        "char": "丰",
        "name": "みめよい",
        "meaningEn": "Abundant"
      },
      {
        "char": "三",
        "name": "み",
        "meaningEn": "Three"
      }
    ],
    "onyomi": [
      "ケイ",
      "エ"
    ],
    "kunyomi": [
      "さとい"
    ],
    "meaningEn": "Wise",
    "meaningMy": "ဉာဏ်ပညာထက်မြက်မှု",
    "examples": [
      {
        "word": "慧眼",
        "reading": "けいがん",
        "meaningEn": "Insight / keen discernment",
        "meaningMy": "စူးရှထက်မြက်သောအမြင်",
        "sentenceJa": "新事業の立ち上げに際して、幹部一同が集まり綿密な行動指針を策定した。",
        "sentenceEn": "Example context featuring 慧眼 (Insight / keen discernment)."
      },
      {
        "word": "慧眼の士",
        "reading": "けいがんのし",
        "meaningEn": "Person of profound keen insight",
        "meaningMy": "ထိုးထွင်းသိမြင်သောပညာရှင်ကြီး",
        "sentenceJa": "若者は自己の将来を見据え、自立した社会人としての責任を自覚すべきだ。",
        "sentenceEn": "Example context featuring 慧眼の士 (Person of profound keen insight)."
      }
    ]
  },
  "稀": {
    "char": "稀",
    "level": "N2",
    "strokes": 12,
    "radical": "禾",
    "radicalName": "のぎへん",
    "radicalMeaning": "Grain",
    "components": [
      {
        "char": "禾",
        "name": "のぎへん",
        "meaningEn": "Grain"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "キ",
      "ケ"
    ],
    "kunyomi": [
      "まれ",
      "まばら"
    ],
    "meaningEn": "Rare, Phenomenal, Dilute (acid)",
    "meaningMy": "ရှားပါးထူးခြားသော",
    "examples": [
      {
        "word": "稀代",
        "reading": "きだい",
        "meaningEn": "Uncommon / rare in generation",
        "meaningMy": "ခေတ်တစ်ခေတ်တွင်ရှားပါးသော",
        "sentenceJa": "当社の採用試験は、学歴や年齢を問わず、意欲と実力を持つ人材を広く求めている。",
        "sentenceEn": "Example context featuring 稀代 (Uncommon / rare in generation)."
      },
      {
        "word": "稀有",
        "reading": "けう",
        "meaningEn": "Extremely rare / marvelous occurrence",
        "meaningMy": "အလွန်အံ့ဩဖွယ်ရှားပါးသော",
        "sentenceJa": "台風の被害は家屋の損壊ばかりか、インフラの寸断にまで及んだ。",
        "sentenceEn": "Example context featuring 稀有 (Extremely rare / marvelous occurrence)."
      }
    ]
  },
  "薄": {
    "char": "薄",
    "level": "N2",
    "strokes": 16,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "溥",
        "name": "あまねし",
        "meaningEn": "Far And Wide"
      },
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      }
    ],
    "onyomi": [
      "ハク"
    ],
    "kunyomi": [
      "うす・い",
      "うす",
      "うす・める",
      "うす・まる",
      "うす・らぐ"
    ],
    "meaningEn": "Dilute, Thin, Weak (tea)",
    "meaningMy": "ပါးလွှာသော / အားပျော့သော",
    "examples": [
      {
        "word": "希薄",
        "reading": "きはく",
        "meaningEn": "Thin / dilute / faint sense of crisis",
        "meaningMy": "ပါးလွှာလျော့ပါးသော",
        "sentenceJa": "当社の採用試験は、学歴や年齢を問わず、意欲と実力を持つ人材を広く求めている。",
        "sentenceEn": "Example context featuring 希薄 (Thin / dilute / faint sense of crisis)."
      },
      {
        "word": "希薄な",
        "reading": "きはくな",
        "meaningEn": "Thin / sparse / diluted awareness",
        "meaningMy": "ပါးလျားအားနည်းသော",
        "sentenceJa": "新事業計画の詳細につきまして、ぜひ一度ご説明させていただきたく存じます。",
        "sentenceEn": "Example context featuring 希薄な (Thin / sparse / diluted awareness)."
      }
    ]
  },
  "靭": {
    "char": "靭",
    "level": "N2",
    "strokes": 12,
    "radical": "革",
    "radicalName": "かわ",
    "radicalMeaning": "Leather",
    "components": [
      {
        "char": "革",
        "name": "かわ",
        "meaningEn": "Leather"
      },
      {
        "char": "廿",
        "name": "にじゅう",
        "meaningEn": "Twenty"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "ジン",
      "ニン",
      "サ",
      "サイ"
    ],
    "kunyomi": [
      "うつぼ",
      "しな・やか",
      "ゆぎ"
    ],
    "meaningEn": "Soft, Pliable, Quiver",
    "meaningMy": "ခိုင်မာကြံ့ခိုင်သော / မာကျောပျော့ပျောင်း",
    "examples": [
      {
        "word": "強靭",
        "reading": "きょうじん",
        "meaningEn": "Tough / resilient / tenacious",
        "meaningMy": "ကြံ့ခိုင်သန်မာသော",
        "sentenceJa": "当社の採用試験は、学歴や年齢を問わず、意欲と実力を持つ人材を広く求めている。",
        "sentenceEn": "Example context featuring 強靭 (Tough / resilient / tenacious)."
      },
      {
        "word": "強靭な精神",
        "reading": "きょうじんなせいしん",
        "meaningEn": "Indomitable resilient mental spirit",
        "meaningMy": "မဆုတ်မနစ်ကြံ့ခိုင်သောစိတ်ဓာတ်",
        "sentenceJa": "被災地で懸命に復興に取り組む人々の姿を見て、胸が痛んでならない。",
        "sentenceEn": "Example context featuring 強靭な精神 (Indomitable resilient mental spirit)."
      }
    ]
  },
  "剛": {
    "char": "剛",
    "level": "N2",
    "strokes": 10,
    "radical": "刂",
    "radicalName": "りっとう",
    "radicalMeaning": "Knife right",
    "components": [
      {
        "char": "岡",
        "name": "おか",
        "meaningEn": "Mount"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      },
      {
        "char": "丨",
        "name": "すすむ",
        "meaningEn": "Number One"
      }
    ],
    "onyomi": [
      "ゴウ"
    ],
    "kunyomi": [],
    "meaningEn": "Sturdy, Strength",
    "meaningMy": "တောင့်တင်းကြံ့ခိုင်သော",
    "examples": [
      {
        "word": "剛健",
        "reading": "ごうけん",
        "meaningEn": "Robust / manly / sturdy",
        "meaningMy": "ခိုင်မာတောင့်တင်းသော",
        "sentenceJa": "当社の採用試験は、学歴や年齢を問わず、意欲と実力を持つ人材を広く求めている。",
        "sentenceEn": "Example context featuring 剛健 (Robust / manly / sturdy)."
      },
      {
        "word": "質実剛健",
        "reading": "しつじつごうけん",
        "meaningEn": "Simplicity and sturdy fortitude",
        "meaningMy": "ရိုးသားဖြောင့်မတ်ပြီးကြံ့ခိုင်သောစရိုက်",
        "sentenceJa": "被災地で懸命に復興に取り組む人々の姿を見て、胸が痛んでならない。",
        "sentenceEn": "Example context featuring 質実剛健 (Simplicity and sturdy fortitude)."
      }
    ]
  },
  "豪": {
    "char": "豪",
    "level": "N2",
    "strokes": 14,
    "radical": "豕",
    "radicalName": "いのこ",
    "radicalMeaning": "Pig",
    "components": [
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      }
    ],
    "onyomi": [
      "ゴウ"
    ],
    "kunyomi": [
      "えら・い"
    ],
    "meaningEn": "Overpowering, Great, Powerful",
    "meaningMy": "ခမ်းနားကြီးကျယ်သော / ရဲရင့်မှု",
    "examples": [
      {
        "word": "豪胆",
        "reading": "ごうたん",
        "meaningEn": "Daring / bold / fearless courage",
        "meaningMy": "ရဲရင့်သတ္တိပြောင်မြောက်သော",
        "sentenceJa": "当社の採用試験は、学歴や年齢を問わず、意欲と実力を持つ人材を広く求めている。",
        "sentenceEn": "Example context featuring 豪胆 (Daring / bold / fearless courage)."
      },
      {
        "word": "豪放磊落",
        "reading": "ごうほうらいらく",
        "meaningEn": "Broad-minded open generosity",
        "meaningMy": "ပွင့်လင်းရဲရင့်သဘောထားကြီးမှု",
        "sentenceJa": "被災地で懸命に復興に取り組む人々の姿を見て、胸が痛んでならない。",
        "sentenceEn": "Example context featuring 豪放磊落 (Broad-minded open generosity)."
      }
    ]
  },
  "磊": {
    "char": "磊",
    "level": "N2",
    "strokes": 15,
    "radical": "石",
    "radicalName": "いし",
    "radicalMeaning": "Stone",
    "components": [
      {
        "char": "石",
        "name": "いし",
        "meaningEn": "Stone"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "ライ"
    ],
    "kunyomi": [],
    "meaningEn": "Many Stones",
    "meaningMy": "စိတ်ထားပွင့်လင်းမြင့်မြတ်သော",
    "examples": [
      {
        "word": "磊落",
        "reading": "らいらく",
        "meaningEn": "Open-hearted / magnanimous",
        "meaningMy": "ပွင့်လင်းသဘောထားကြီးသော",
        "sentenceJa": "当社の採用試験は、学歴や年齢を問わず、意欲と実力を持つ人材を広く求めている。",
        "sentenceEn": "Example context featuring 磊落 (Open-hearted / magnanimous)."
      },
      {
        "word": "豪放磊落",
        "reading": "ごうほうらいらく",
        "meaningEn": "Broad-minded open generosity",
        "meaningMy": "ပွင့်လင်းရဲရင့်သဘောထားကြီးမှု",
        "sentenceJa": "被災地で懸命に復興に取り組む人々の姿を見て、胸が痛んでならない。",
        "sentenceEn": "Example context featuring 豪放磊落 (Broad-minded open generosity)."
      }
    ]
  },
  "闊": {
    "char": "闊",
    "level": "N2",
    "strokes": 17,
    "radical": "門",
    "radicalName": "もん",
    "radicalMeaning": "Gate",
    "components": [
      {
        "char": "門",
        "name": "もん",
        "meaningEn": "Gate"
      },
      {
        "char": "活",
        "name": "いきる",
        "meaningEn": "Lively"
      },
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      }
    ],
    "onyomi": [
      "カツ"
    ],
    "kunyomi": [
      "ひろ・い"
    ],
    "meaningEn": "Wide",
    "meaningMy": "ကျယ်ပြန့်လွတ်လပ်သောစိတ်",
    "examples": [
      {
        "word": "闊達",
        "reading": "かったつ",
        "meaningEn": "Broad-minded / free and open spirit",
        "meaningMy": "လွတ်လပ်ပေါ့ပါးသဘောထားပြည့်ဝသော",
        "sentenceJa": "当社の採用試験は、学歴や年齢を問わず、意欲と実力を持つ人材を広く求めている。",
        "sentenceEn": "Example context featuring 闊達 (Broad-minded / free and open spirit)."
      },
      {
        "word": "自由闊達",
        "reading": "じゆうかったつ",
        "meaningEn": "Free and open-minded spirit",
        "meaningMy": "လွတ်လပ်ပေါ့ပါးစွာတီထွင်ဆွေးနွေးနိုင်မှု",
        "sentenceJa": "被災地で懸命に復興に取り組む人々の姿を見て、胸が痛んでならない。",
        "sentenceEn": "Example context featuring 自由闊達 (Free and open-minded spirit)."
      }
    ]
  },
  "沼": {
    "char": "沼",
    "level": "N2",
    "strokes": 8,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "召",
        "name": "めす",
        "meaningEn": "Seduce"
      },
      {
        "char": "刀",
        "name": "かたな",
        "meaningEn": "Knife / Sword"
      }
    ],
    "onyomi": [
      "ショウ"
    ],
    "kunyomi": [
      "ぬま"
    ],
    "meaningEn": "Marsh, Lake, Bog",
    "meaningMy": "ရွှံ့နွံအိုင် / ရှေ့မတိုးသာမှု",
    "examples": [
      {
        "word": "泥沼化",
        "reading": "どろぬまか",
        "meaningEn": "Bogging down / stalemate mire",
        "meaningMy": "ရွှံ့နွံနစ်သလိုအဆုံးမရှိရှုပ်ထွေးလာခြင်း",
        "sentenceJa": "世論の厳しい批判に反して、政府はその法案の審議を強引に進めた。",
        "sentenceEn": "Example context featuring 泥沼化 (Bogging down / stalemate mire)."
      },
      {
        "word": "泥沼化する",
        "reading": "どろぬまかする",
        "meaningEn": "To become bogged in sticky swamp",
        "meaningMy": "ရုန်းထွက်မရရွှံ့နွံနစ်သကဲ့သို့ပိုမိုရှုပ်ထွေးသည်",
        "sentenceJa": "全５９課にわたる知識の蓄積は、総合的な日本語力の向上にほかならない。",
        "sentenceEn": "Example context featuring 泥沼化する (To become bogged in sticky swamp)."
      }
    ]
  },
  "躊": {
    "char": "躊",
    "level": "N2",
    "strokes": 21,
    "radical": "足",
    "radicalName": "あし",
    "radicalMeaning": "Foot",
    "components": [
      {
        "char": "足",
        "name": "あし",
        "meaningEn": "Foot"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "壽",
        "name": "ことぶき",
        "meaningEn": "Longevity"
      }
    ],
    "onyomi": [
      "チュウ",
      "チュ",
      "シュウ",
      "ジュ"
    ],
    "kunyomi": [
      "ためら・う"
    ],
    "meaningEn": "Hesitate",
    "meaningMy": "တွန့်ဆုတ်တွေဝေခြင်း",
    "examples": [
      {
        "word": "躊躇",
        "reading": "ちゅうちょ",
        "meaningEn": "Hesitation / Vacillation",
        "meaningMy": "တွေဝေတုံ့ဆိုင်းခြင်း",
        "sentenceJa": "提示された条件はあまりにも一方的であり、弊社としては到底承諾いたしかねます。",
        "sentenceEn": "Example context featuring 躊躇 (Hesitation / Vacillation)."
      },
      {
        "word": "躊躇する",
        "reading": "ちゅうちょする",
        "meaningEn": "To hesitate / vacillate",
        "meaningMy": "တွေဝေတုံ့ဆိုင်းသည်",
        "sentenceJa": "東京ドームでの公演を皮切りに、人気ロックバンドの全国十都市ツアーが幕を開けた。",
        "sentenceEn": "Example context featuring 躊躇する (To hesitate / vacillate)."
      }
    ]
  },
  "躇": {
    "char": "躇",
    "level": "N2",
    "strokes": 19,
    "radical": "足",
    "radicalName": "あし",
    "radicalMeaning": "Foot",
    "components": [
      {
        "char": "足",
        "name": "あし",
        "meaningEn": "Foot"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "著",
        "name": "あらわす",
        "meaningEn": "Renowned"
      }
    ],
    "onyomi": [
      "チョ",
      "チャク"
    ],
    "kunyomi": [
      "ためら・う"
    ],
    "meaningEn": "Hesitate",
    "meaningMy": "ဆုံးဖြတ်ရခက်တွန့်ဆုတ်ခြင်း",
    "examples": [
      {
        "word": "躊躇",
        "reading": "ちゅうちょ",
        "meaningEn": "Hesitation / Vacillation",
        "meaningMy": "တွေဝေတုံ့ဆိုင်းခြင်း",
        "sentenceJa": "提示された条件はあまりにも一方的であり、弊社としては到底承諾いたしかねます。",
        "sentenceEn": "Example context featuring 躊躇 (Hesitation / Vacillation)."
      },
      {
        "word": "躊躇する",
        "reading": "ちゅうちょする",
        "meaningEn": "To hesitate / vacillate",
        "meaningMy": "တွေဝေတုံ့ဆိုင်းသည်",
        "sentenceJa": "東京ドームでの公演を皮切りに、人気ロックバンドの全国十都市ツアーが幕を開けた。",
        "sentenceEn": "Example context featuring 躊躇する (To hesitate / vacillate)."
      }
    ]
  },
  "遵": {
    "char": "遵",
    "level": "N2",
    "strokes": 15,
    "radical": "⻌",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "尊",
        "name": "たっとい",
        "meaningEn": "Revered"
      },
      {
        "char": "酋",
        "name": "おさ",
        "meaningEn": "Chieftain"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "ジュン"
    ],
    "kunyomi": [],
    "meaningEn": "Abide By, Follow, Obey",
    "meaningMy": "ဥပဒေစည်းကမ်းလိုက်နာခြင်း",
    "examples": [
      {
        "word": "法令遵守",
        "reading": "ほうれいじゅんしゅ",
        "meaningEn": "Legal compliance",
        "meaningMy": "ဥပဒေစည်းမျဉ်းလိုက်နာမှု",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 法令遵守 (Legal compliance)."
      },
      {
        "word": "遵守",
        "reading": "じゅんしゅ",
        "meaningEn": "Compliance / Observance / Adherence",
        "meaningMy": "လိုက်နာစောင့်ထိန်းခြင်း",
        "sentenceJa": "チーム全員が睡眠を削って尽力しているのだから、リーダーが諦めるわけにはいかない。",
        "sentenceEn": "Example context featuring 遵守 (Compliance / Observance / Adherence)."
      }
    ]
  },
  "頻": {
    "char": "頻",
    "level": "N2",
    "strokes": 17,
    "radical": "頁",
    "radicalName": "おおがい",
    "radicalMeaning": "Head / Page",
    "components": [
      {
        "char": "歩",
        "name": "あるく",
        "meaningEn": "Walk"
      },
      {
        "char": "止",
        "name": "とめる",
        "meaningEn": "Stop"
      },
      {
        "char": "卜",
        "name": "うらなう",
        "meaningEn": "Divining"
      }
    ],
    "onyomi": [
      "ヒン"
    ],
    "kunyomi": [
      "しき・りに"
    ],
    "meaningEn": "Repeatedly, Recur",
    "meaningMy": "မကြာခဏ / အကြိမ်ရေများစွာ",
    "examples": [
      {
        "word": "頻発",
        "reading": "ひんぱつ",
        "meaningEn": "Frequent occurrence",
        "meaningMy": "မကြာခဏဖြစ်ပွားခြင်း",
        "sentenceJa": "ここ数日、株価は下落気味に推移しており、投資家は警戒感を強めている。",
        "sentenceEn": "Example context featuring 頻発 (Frequent occurrence)."
      },
      {
        "word": "頻度",
        "reading": "ひんど",
        "meaningEn": "Frequency / Occurrence rate",
        "meaningMy": "ကြိမ်နှုန်း / ဖြစ်ပွားနှုန်း",
        "sentenceJa": "上級レベルの語学力を習得するほど、異文化理解の深まりを実感できる。",
        "sentenceEn": "Example context featuring 頻度 (Frequency / Occurrence rate)."
      }
    ]
  },
  "逼": {
    "char": "逼",
    "level": "N2",
    "strokes": 13,
    "radical": "辶",
    "radicalName": "しんにょう",
    "radicalMeaning": "Road / Walk",
    "components": [
      {
        "char": "畐",
        "name": "ふく",
        "meaningEn": "To Fill"
      },
      {
        "char": "一",
        "name": "いち",
        "meaningEn": "One"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "フク",
      "ヒツ",
      "ヒョク",
      "ヒキ"
    ],
    "kunyomi": [
      "せま・る",
      "むかばき"
    ],
    "meaningEn": "Urge, Force, Imminent",
    "meaningMy": "ကျပ်တည်းပြင်းထန်လာခြင်း",
    "examples": [
      {
        "word": "逼迫",
        "reading": "ひっぱく",
        "meaningEn": "Stringency / Acute tension",
        "meaningMy": "အကျပ်အတည်းကြုံပြီးတင်းမာလာခြင်း",
        "sentenceJa": "最近の若手社員は失敗を恐れるあまり、少し消極的気味な傾向が見られる。",
        "sentenceEn": "Example context featuring 逼迫 (Stringency / Acute tension)."
      },
      {
        "word": "逼迫する",
        "reading": "ひっぱくする",
        "meaningEn": "To become tight / pressed financially",
        "meaningMy": "ငွေကြေးအကျပ်အတည်းဖြစ်သည်",
        "sentenceJa": "標高が高くなるにしたがって、気温と気圧が徐々に低下していく。",
        "sentenceEn": "Example context featuring 逼迫する (To become tight / pressed financially)."
      }
    ]
  },
  "謹": {
    "char": "謹",
    "level": "N2",
    "strokes": 17,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "堇",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      }
    ],
    "onyomi": [
      "キン"
    ],
    "kunyomi": [
      "つつし・む"
    ],
    "meaningEn": "Discreet, Reverently, Humbly",
    "meaningMy": "ရိုသေလေးမြတ်စွာ",
    "examples": [
      {
        "word": "謹啓",
        "reading": "きんけい",
        "meaningEn": "Respectfully opening formal letter",
        "meaningMy": "အလွန်ရိုသေလေးစားစွာဖြင့်",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 謹啓 (Respectfully opening formal letter)."
      },
      {
        "word": "謹白",
        "reading": "きんぱく",
        "meaningEn": "Respectfully closing formal letter",
        "meaningMy": "အလွန်ရိုသေစွာဖြင့်နိဂုံးချုပ်အပ်ပါသည်",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 謹白 (Respectfully closing formal letter)."
      }
    ]
  },
  "衷": {
    "char": "衷",
    "level": "N2",
    "strokes": 9,
    "radical": "衣",
    "radicalName": "ころも",
    "radicalMeaning": "Clothes",
    "components": [
      {
        "char": "衣",
        "name": "ころも",
        "meaningEn": "Clothes"
      },
      {
        "char": "亠",
        "name": "なべぶた",
        "meaningEn": "Lid"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      }
    ],
    "onyomi": [
      "チュウ"
    ],
    "kunyomi": [],
    "meaningEn": "Inmost, Heart, Mind",
    "meaningMy": "နှလုံးသားအတွင်းပိုင်း / စိတ်ရင်း",
    "examples": [
      {
        "word": "衷心",
        "reading": "ちゅうしん",
        "meaningEn": "Innermost heart / bottom of heart",
        "meaningMy": "နှလုံးသား၏အတွင်းဆုံးမှ",
        "sentenceJa": "過度のストレスを放置すれば、深刻な心身の疾患を引き起こしかねない。",
        "sentenceEn": "Example context featuring 衷心 (Innermost heart / bottom of heart)."
      },
      {
        "word": "苦衷",
        "reading": "くちゅう",
        "meaningEn": "Inner distress / Bitter feelings",
        "meaningMy": "ရင်တွင်းဆင်းရဲဒုက္ခ",
        "sentenceJa": "主力工場の火災事故により、新製品の発売延期を余儀なくされた。",
        "sentenceEn": "Example context featuring 苦衷 (Inner distress / Bitter feelings)."
      }
    ]
  },
  "曖": {
    "char": "曖",
    "level": "N2",
    "strokes": 17,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "愛",
        "name": "いとしい",
        "meaningEn": "Love"
      },
      {
        "char": "⺤",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "アイ"
    ],
    "kunyomi": [
      "くら・い"
    ],
    "meaningEn": "Dark, Not Clear",
    "meaningMy": "မရေရာမသေချာသော",
    "examples": [
      {
        "word": "曖昧",
        "reading": "あいまい",
        "meaningEn": "Ambiguous / Vague",
        "meaningMy": "မသဲကွဲဝေဝါးသော",
        "sentenceJa": "傲慢な態度は慎み、周囲の助言に対して常に謙虚に耳を傾けるべきだ。",
        "sentenceEn": "Example context featuring 曖昧 (Ambiguous / Vague)."
      },
      {
        "word": "曖昧さ",
        "reading": "あいまいさ",
        "meaningEn": "Ambiguity / vagueness of expression",
        "meaningMy": "မသဲမကွဲဝေဝါးမှု",
        "sentenceJa": "理論上の計算だけでなく、実際の現場の状況に即して安全マニュアルを改定した。",
        "sentenceEn": "Example context featuring 曖昧さ (Ambiguity / vagueness of expression)."
      }
    ]
  },
  "昧": {
    "char": "昧",
    "level": "N2",
    "strokes": 9,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "未",
        "name": "いまだ",
        "meaningEn": "Un-"
      },
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      }
    ],
    "onyomi": [
      "マイ",
      "バイ"
    ],
    "kunyomi": [
      "くら・い",
      "むさぼ・る"
    ],
    "meaningEn": "Dark, Foolish",
    "meaningMy": "ဝေဝါးနားမလည်နိုင်သော",
    "examples": [
      {
        "word": "曖昧",
        "reading": "あいまい",
        "meaningEn": "Ambiguous / Vague",
        "meaningMy": "မသဲကွဲဝေဝါးသော",
        "sentenceJa": "傲慢な態度は慎み、周囲の助言に対して常に謙虚に耳を傾けるべきだ。",
        "sentenceEn": "Example context featuring 曖昧 (Ambiguous / Vague)."
      },
      {
        "word": "曖昧さ",
        "reading": "あいまいさ",
        "meaningEn": "Ambiguity / vagueness of expression",
        "meaningMy": "မသဲမကွဲဝေဝါးမှု",
        "sentenceJa": "理論上の計算だけでなく、実際の現場の状況に即して安全マニュアルを改定した。",
        "sentenceEn": "Example context featuring 曖昧さ (Ambiguity / vagueness of expression)."
      }
    ]
  },
  "漂": {
    "char": "漂",
    "level": "N2",
    "strokes": 14,
    "radical": "氵",
    "radicalName": "さんずい",
    "radicalMeaning": "Water left",
    "components": [
      {
        "char": "氵",
        "name": "さんずい",
        "meaningEn": "Water left"
      },
      {
        "char": "票",
        "name": "ひょう",
        "meaningEn": "Ballot"
      },
      {
        "char": "覀",
        "name": "にし",
        "meaningEn": "Cover / West"
      }
    ],
    "onyomi": [
      "ヒョウ"
    ],
    "kunyomi": [
      "ただよ・う"
    ],
    "meaningEn": "Drift, Float (on Liquid)",
    "meaningMy": "မျောပါခြင်း / လေလွင့်ခြင်း",
    "examples": [
      {
        "word": "漂流",
        "reading": "ひょうりゅう",
        "meaningEn": "Drifting / Wandering",
        "meaningMy": "လွင့်မျောနေခြင်း",
        "sentenceJa": "各部署が自己主張を譲らなかったあげく、予算編成方針は白紙撤回された。",
        "sentenceEn": "Example context featuring 漂流 (Drifting / Wandering)."
      },
      {
        "word": "漂流する",
        "reading": "ひょうりゅうする",
        "meaningEn": "To drift at sea / wander aimlessly",
        "meaningMy": "ပင်လယ်ထဲမျောပါနေသည် / ဦးတည်ရာမဲ့သည်",
        "sentenceJa": "標高が高くなるにしたがって、気温と気圧が徐々に低下していく。",
        "sentenceEn": "Example context featuring 漂流する (To drift at sea / wander aimlessly)."
      }
    ]
  },
  "偽": {
    "char": "偽",
    "level": "N2",
    "strokes": 11,
    "radical": "亻",
    "radicalName": "にんべん",
    "radicalMeaning": "Person left",
    "components": [
      {
        "char": "亻",
        "name": "にんべん",
        "meaningEn": "Person left"
      },
      {
        "char": "為",
        "name": "ため",
        "meaningEn": "Do"
      },
      {
        "char": "丶",
        "name": "てん",
        "meaningEn": "Dot"
      }
    ],
    "onyomi": [
      "ギ",
      "カ"
    ],
    "kunyomi": [
      "いつわ・る",
      "にせ",
      "いつわ・り"
    ],
    "meaningEn": "Falsehood, Lie, Deceive",
    "meaningMy": "လိမ်လည်အတုအပပြုခြင်း",
    "examples": [
      {
        "word": "偽証",
        "reading": "ぎしょう",
        "meaningEn": "Perjury / false testimony",
        "meaningMy": "မုသားသက်သေထွက်ဆိုခြင်း",
        "sentenceJa": "時代の急速な変化とともに、従来の生活様式は大きな変遷を遂げてきた。",
        "sentenceEn": "Example context featuring 偽証 (Perjury / false testimony)."
      },
      {
        "word": "真偽",
        "reading": "しんぎ",
        "meaningEn": "truth or falsehood / authenticity",
        "meaningMy": "အမှန်အမှား / အစစ်အမှန်ဟုတ်မဟုတ်",
        "sentenceJa": "近年の異常気象は、地球温暖化が加速度的に進行している兆候なのではなかろうか。",
        "sentenceEn": "Example context featuring 真偽 (truth or falsehood / authenticity)."
      }
    ]
  },
  "督": {
    "char": "督",
    "level": "N2",
    "strokes": 13,
    "radical": "目",
    "radicalName": "め",
    "radicalMeaning": "Eye",
    "components": [
      {
        "char": "叔",
        "name": "しゅく",
        "meaningEn": "Uncle"
      },
      {
        "char": "尗",
        "name": "まめ",
        "meaningEn": "Younger Of Brothers"
      },
      {
        "char": "上",
        "name": "うえ",
        "meaningEn": "Above"
      }
    ],
    "onyomi": [
      "トク"
    ],
    "kunyomi": [],
    "meaningEn": "Coach, Command, Urge",
    "meaningMy": "ကြီးကြပ်နှိုးဆော်ခြင်း / တိုက်တွန်းခြင်း",
    "examples": [
      {
        "word": "督促する",
        "reading": "とくそくする",
        "meaningEn": "To urge payment / press demand",
        "meaningMy": "ငွေပေးရန်အလျင်အမြန်တောင်းဆိုသည်",
        "sentenceJa": "街で流れている真偽不明の噂によると、あの老舗デパートが年内に閉店するとか。",
        "sentenceEn": "Example context featuring 督促する (To urge payment / press demand)."
      },
      {
        "word": "督励する",
        "reading": "とくれいする",
        "meaningEn": "To spur on / urge diligent performance",
        "meaningMy": "ကြိုးစားလုပ်ဆောင်ရန်တိုက်တွန်းသည်",
        "sentenceJa": "契約書に調印したものの、相手側の誠意には依然として疑念が残る。",
        "sentenceEn": "Example context featuring 督励する (To spur on / urge diligent performance)."
      }
    ]
  },
  "拾": {
    "char": "拾",
    "level": "N2",
    "strokes": 9,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "合",
        "name": "あう",
        "meaningEn": "Fit"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "シュウ",
      "ジュウ"
    ],
    "kunyomi": [
      "ひろ・う"
    ],
    "meaningEn": "Pick Up, Gather, Find",
    "meaningMy": "ကောက်ယူခြင်း / အခြေအနေထိန်းသိမ်းခြင်း",
    "examples": [
      {
        "word": "収拾する",
        "reading": "しゅうしゅうする",
        "meaningEn": "To control crisis / settle chaos",
        "meaningMy": "အခြေအနေကိုထိန်းသိမ်းဖြေရှင်းသည်",
        "sentenceJa": "街で流れている真偽不明の噂によると、あの老舗デパートが年内に閉店するとか。",
        "sentenceEn": "Example context featuring 収拾する (To control crisis / settle chaos)."
      },
      {
        "word": "収拾がつかない",
        "reading": "しゅうしゅうがつかない",
        "meaningEn": "Beyond control and out of hand",
        "meaningMy": "ထိန်းမနိုင်သိမ်းမရရှုပ်ထွေးသွားသည်",
        "sentenceJa": "全５９課にわたる知識の蓄積は、総合的な日本語力の向上にほかならない。",
        "sentenceEn": "Example context featuring 収拾がつかない (Beyond control and out of hand)."
      }
    ]
  },
  "誉": {
    "char": "誉",
    "level": "N2",
    "strokes": 13,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "⺍",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      },
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      }
    ],
    "onyomi": [
      "ヨ"
    ],
    "kunyomi": [
      "ほま・れ",
      "ほ・める"
    ],
    "meaningEn": "Reputation, Praise, Honor",
    "meaningMy": "ဂုဏ်သတင်း / ချီးကျူးဂုဏ်ပြုမှု",
    "examples": [
      {
        "word": "名誉毀損",
        "reading": "めいよきそん",
        "meaningEn": "Defamation / slander of reputation",
        "meaningMy": "ဂုဏ်သိက္ခာညှိုးနွမ်းစေမှု",
        "sentenceJa": "標高が高くなるにしたがって、気温と気圧が徐々に低下していく。",
        "sentenceEn": "Example context featuring 名誉毀損 (Defamation / slander of reputation)."
      },
      {
        "word": "栄誉",
        "reading": "えいよ",
        "meaningEn": "Honor / glory / high renown",
        "meaningMy": "ဂုဏ်အသရေရှိမှု",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 栄誉 (Honor / glory / high renown)."
      }
    ]
  },
  "鋭": {
    "char": "鋭",
    "level": "N2",
    "strokes": 15,
    "radical": "金",
    "radicalName": "かね",
    "radicalMeaning": "Metal / Gold",
    "components": [
      {
        "char": "金",
        "name": "かね",
        "meaningEn": "Metal / Gold"
      },
      {
        "char": "兌",
        "name": "よろこぶ",
        "meaningEn": "Exchange"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "エイ"
    ],
    "kunyomi": [
      "するど・い"
    ],
    "meaningEn": "Pointed, Sharpness, Edge",
    "meaningMy": "ထက်မြက်စူးရှသော / ပြင်းထန်မှု",
    "examples": [
      {
        "word": "尖鋭化する",
        "reading": "せんえいかする",
        "meaningEn": "To become acute / radicalized",
        "meaningMy": "စူးရှပြတ်သားပြင်းထန်လာသည်",
        "sentenceJa": "標高が高くなるにしたがって、気温と気圧が徐々に低下していく。",
        "sentenceEn": "Example context featuring 尖鋭化する (To become acute / radicalized)."
      },
      {
        "word": "少数精鋭",
        "reading": "しょうすうせいえい",
        "meaningEn": "Small select elite body",
        "meaningMy": "လူနည်းသော်လည်းလက်ရွေးစင်ထူးချွန်သူများ",
        "sentenceJa": "大雨で中止と思いきや、午後から急速に晴れ上がって試合が開催された。",
        "sentenceEn": "Example context featuring 少数精鋭 (Small select elite body)."
      }
    ]
  },
  "鼓": {
    "char": "鼓",
    "level": "N2",
    "strokes": 13,
    "radical": "鼓",
    "radicalName": "つづみ",
    "radicalMeaning": "Drum",
    "components": [
      {
        "char": "壴",
        "name": "たてる",
        "meaningEn": "Component"
      },
      {
        "char": "吉",
        "name": "よし",
        "meaningEn": "Good Luck"
      },
      {
        "char": "士",
        "name": "さむらい",
        "meaningEn": "Gentleman"
      }
    ],
    "onyomi": [
      "コ"
    ],
    "kunyomi": [
      "つづみ"
    ],
    "meaningEn": "Drum, Beat, Rouse",
    "meaningMy": "ဗုံ / အားပေးလှုံ့ဆော်ခြင်း",
    "examples": [
      {
        "word": "鼓舞する",
        "reading": "こぶする",
        "meaningEn": "To encourage / cheer up / inspire",
        "meaningMy": "စိတ်ဓာတ်တက်ကြွအောင်လှုံ့ဆော်သည်",
        "sentenceJa": "契約書に調印したものの、相手側の誠意には依然として疑念が残る。",
        "sentenceEn": "Example context featuring 鼓舞する (To encourage / cheer up / inspire)."
      },
      {
        "word": "太鼓判を押す",
        "reading": "たいこばんをおす",
        "meaningEn": "To give stamp of wholehearted guarantee",
        "meaningMy": "ရာနှုန်းပြည့်အာမခံချက်ပေးသည်",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 太鼓判を押す (To give stamp of wholehearted guarantee)."
      }
    ]
  },
  "堅": {
    "char": "堅",
    "level": "N2",
    "strokes": 12,
    "radical": "土",
    "radicalName": "つち",
    "radicalMeaning": "Earth",
    "components": [
      {
        "char": "臣",
        "name": "しん",
        "meaningEn": "Minister"
      },
      {
        "char": "又",
        "name": "また",
        "meaningEn": "Again / Right hand"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      }
    ],
    "onyomi": [
      "ケン"
    ],
    "kunyomi": [
      "かた・い",
      "がた・い"
    ],
    "meaningEn": "Strict, Hard, Solid",
    "meaningMy": "ခိုင်မာမြဲမြံသော / တင်းကျပ်သော",
    "examples": [
      {
        "word": "堅持",
        "reading": "けんじ",
        "meaningEn": "Adherence / Firm holding / Persistence",
        "meaningMy": "ခိုင်ခိုင်မာမာဆုပ်ကိုင်ထားခြင်း",
        "sentenceJa": "専門家として認められたといっても、まだ実務経験はわずか三年足らずだ。",
        "sentenceEn": "Example context featuring 堅持 (Adherence / Firm holding / Persistence)."
      },
      {
        "word": "堅牢な",
        "reading": "けんろうな",
        "meaningEn": "Solid / robust and sturdy",
        "meaningMy": "ကြံ့ခိုင်ခိုင်မာတောင့်တင်းသော",
        "sentenceJa": "新事業計画の詳細につきまして、ぜひ一度ご説明させていただきたく存じます。",
        "sentenceEn": "Example context featuring 堅牢な (Solid / robust and sturdy)."
      }
    ]
  },
  "擢": {
    "char": "擢",
    "level": "N2",
    "strokes": 17,
    "radical": "扌",
    "radicalName": "てへん",
    "radicalMeaning": "Hand left",
    "components": [
      {
        "char": "扌",
        "name": "てへん",
        "meaningEn": "Hand left"
      },
      {
        "char": "翟",
        "name": "きじ",
        "meaningEn": "Surname"
      },
      {
        "char": "羽",
        "name": "はね",
        "meaningEn": "Feather"
      }
    ],
    "onyomi": [
      "テキ",
      "タク"
    ],
    "kunyomi": [
      "ぬ・く",
      "ぬき・んでる"
    ],
    "meaningEn": "Excel In, Surpass, Pull Out",
    "meaningMy": "ထူးချွန်စွာရွေးချယ်မြှင့်တင်ခြင်း",
    "examples": [
      {
        "word": "抜擢する",
        "reading": "ばってきする",
        "meaningEn": "To select specially / promote exceptionally",
        "meaningMy": "ထူးချွန်သူကိုအရွေးချယ်ချီးမြှင့်သည်",
        "sentenceJa": "契約書に調印したものの、相手側の誠意には依然として疑念が残る。",
        "sentenceEn": "Example context featuring 抜擢する (To select specially / promote exceptionally)."
      },
      {
        "word": "抜擢",
        "reading": "ばってき",
        "meaningEn": "selection / promotion",
        "meaningMy": "ရွေးချယ်မြှောက်စားခြင်း",
        "sentenceJa": "社員一人ひとりの献身的な貢献を抜きにしては、わが社の飛躍的な成長は語れない。",
        "sentenceEn": "Example context featuring 抜擢 (selection / promotion)."
      }
    ]
  },
  "是": {
    "char": "是",
    "level": "N2",
    "strokes": 9,
    "radical": "日",
    "radicalName": "ひ",
    "radicalMeaning": "Sun / Day",
    "components": [
      {
        "char": "日",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      },
      {
        "char": "疋",
        "name": "ひき",
        "meaningEn": "Bolt of cloth"
      },
      {
        "char": "龰",
        "name": "ひ",
        "meaningEn": "Sun / Day"
      }
    ],
    "onyomi": [
      "ゼ",
      "シ"
    ],
    "kunyomi": [
      "これ",
      "この",
      "ここ"
    ],
    "meaningEn": "Just So, This, Right",
    "meaningMy": "မှန်ကန်သော / တည့်မတ်ပြုပြင်ခြင်း",
    "examples": [
      {
        "word": "是正する",
        "reading": "ぜせいする",
        "meaningEn": "To rectify / correct abuse or gap",
        "meaningMy": "မှားယွင်းကွာဟချက်ကိုတည့်မတ်သည်",
        "sentenceJa": "東京ドームでの公演を皮切りに、人気ロックバンドの全国十都市ツアーが幕を開けた。",
        "sentenceEn": "Example context featuring 是正する (To rectify / correct abuse or gap)."
      },
      {
        "word": "是が非でも",
        "reading": "ぜがひでも",
        "meaningEn": "By all means / at all costs",
        "meaningMy": "မည်သို့ပင်ဖြစ်စေသေချာပေါက်",
        "sentenceJa": "新事業計画の詳細につきまして、ぜひ一度ご説明させていただきたく存じます。",
        "sentenceEn": "Example context featuring 是が非でも (By all means / at all costs)."
      }
    ]
  },
  "綱": {
    "char": "綱",
    "level": "N2",
    "strokes": 14,
    "radical": "糸",
    "radicalName": "いと",
    "radicalMeaning": "Thread",
    "components": [
      {
        "char": "糸",
        "name": "いと",
        "meaningEn": "Thread"
      },
      {
        "char": "岡",
        "name": "おか",
        "meaningEn": "Mount"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      }
    ],
    "onyomi": [
      "コウ"
    ],
    "kunyomi": [
      "つな"
    ],
    "meaningEn": "Hawser, Class (genus), Rope",
    "meaningMy": "ကြိုးကြီး / စည်းကမ်းစနစ်",
    "examples": [
      {
        "word": "綱紀",
        "reading": "こうき",
        "meaningEn": "Official discipline and order",
        "meaningMy": "စည်းကမ်းဥပဒေထိန်းသိမ်းမှု",
        "sentenceJa": "考えれば考えるほど、事態の深刻さと解決の難しさを痛感する。",
        "sentenceEn": "Example context featuring 綱紀 (Official discipline and order)."
      },
      {
        "word": "手綱を締める",
        "reading": "たづなをしめる",
        "meaningEn": "To tighten reins / enforce discipline",
        "meaningMy": "ဇက်ကြိုးတင်းတင်းဆွဲကာထိန်းချုပ်သည်",
        "sentenceJa": "全５９課にわたる知識の蓄積は、総合的な日本語力の向上にほかならない。",
        "sentenceEn": "Example context featuring 手綱を締める (To tighten reins / enforce discipline)."
      }
    ]
  },
  "塞": {
    "char": "塞",
    "level": "N2",
    "strokes": 13,
    "radical": "土",
    "radicalName": "つち",
    "radicalMeaning": "Earth",
    "components": [
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      },
      {
        "char": "三",
        "name": "み",
        "meaningEn": "Three"
      }
    ],
    "onyomi": [
      "ソク",
      "サイ"
    ],
    "kunyomi": [
      "ふさ・ぐ",
      "とりで",
      "み・ちる"
    ],
    "meaningEn": "Close, Shut, Cover",
    "meaningMy": "ပိတ်ဆို့ခြင်း / ကြိုတင်မသိနိုင်သောကံ",
    "examples": [
      {
        "word": "塞翁が馬",
        "reading": "さいおうがうま",
        "meaningEn": "Inscrutable fortune / blessing in disguise",
        "meaningMy": "ကံကောင်းခြင်းဆိုးခြင်းမသိနိုင်သောဘဝ",
        "sentenceJa": "大都市への人口集中が進む一方で、過疎に悩む地方の衰退が顕著になっている。",
        "sentenceEn": "Example context featuring 塞翁が馬 (Inscrutable fortune / blessing in disguise)."
      },
      {
        "word": "閉塞感",
        "reading": "へいそくかん",
        "meaningEn": "Feeling of entrapment / stagnation",
        "meaningMy": "ထွက်ပေါက်ပိတ်ပြီးပိတ်လှောင်ခံရသည့်ခံစားချက်",
        "sentenceJa": "昨年の不祥事の発端を契機に、企業統治の抜本的な改革を断行した。",
        "sentenceEn": "Example context featuring 閉塞感 (Feeling of entrapment / stagnation)."
      }
    ]
  },
  "窮": {
    "char": "窮",
    "level": "N2",
    "strokes": 15,
    "radical": "穴",
    "radicalName": "あな",
    "radicalMeaning": "Cave / Hole",
    "components": [
      {
        "char": "穴",
        "name": "あな",
        "meaningEn": "Cave / Hole"
      },
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      }
    ],
    "onyomi": [
      "キュウ",
      "キョウ"
    ],
    "kunyomi": [
      "きわ・める",
      "きわ・まる",
      "きわ・まり",
      "きわ・み"
    ],
    "meaningEn": "Hard Up, Destitute, Suffer",
    "meaningMy": "ဆင်းရဲကျပ်တည်းဒုက္ခရောက်ခြင်း",
    "examples": [
      {
        "word": "窮状",
        "reading": "きゅうじょう",
        "meaningEn": "Distress / miserable condition",
        "meaningMy": "ဆင်းရဲဒုက္ခရောက်နေသောအခြေအနေ",
        "sentenceJa": "仮に大地震が発生したとしたら、この古いビルは倒壊を免れないだろう。",
        "sentenceEn": "Example context featuring 窮状 (Distress / miserable condition)."
      },
      {
        "word": "困窮",
        "reading": "こんきゅう",
        "meaningEn": "Destitution / poverty distress",
        "meaningMy": "ငွေကြေးချို့တဲ့ဒုက္ခရောက်ခြင်း",
        "sentenceJa": "仮に大地震が発生したとしたら、この古いビルは倒壊を免れないだろう。",
        "sentenceEn": "Example context featuring 困窮 (Destitution / poverty distress)."
      }
    ]
  },
  "喩": {
    "char": "喩",
    "level": "N2",
    "strokes": 12,
    "radical": "口",
    "radicalName": "くち",
    "radicalMeaning": "Mouth",
    "components": [
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "兪",
        "name": "しかり",
        "meaningEn": "Affirmative Response"
      },
      {
        "char": "入",
        "name": "いる",
        "meaningEn": "Enter"
      }
    ],
    "onyomi": [
      "ユ"
    ],
    "kunyomi": [
      "たと・える",
      "さと・す"
    ],
    "meaningEn": "Metaphor, Compare",
    "meaningMy": "ဥပမာတင်စားနှိုင်းယှဉ်ချက်",
    "examples": [
      {
        "word": "隠喩",
        "reading": "いんゆ",
        "meaningEn": "Metaphor / implied comparison",
        "meaningMy": "အနက်ဆောင်ဥပမာတင်စားချက်",
        "sentenceJa": "理論上の計算だけでなく、実際の現場の状況に即して安全マニュアルを改定した。",
        "sentenceEn": "Example context featuring 隠喩 (Metaphor / implied comparison)."
      },
      {
        "word": "直喩",
        "reading": "ちょくゆ",
        "meaningEn": "Simile / explicit figurative comparison",
        "meaningMy": "တိုက်ရိုက်နှိုင်းယှဉ်ချက်",
        "sentenceJa": "理論上の計算だけでなく、実際の現場の状況に即して安全マニュアルを改定した。",
        "sentenceEn": "Example context featuring 直喩 (Simile / explicit figurative comparison)."
      }
    ]
  },
  "眉": {
    "char": "眉",
    "level": "N2",
    "strokes": 9,
    "radical": "目",
    "radicalName": "め",
    "radicalMeaning": "Eye",
    "components": [
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "目",
        "name": "め",
        "meaningEn": "Eye"
      }
    ],
    "onyomi": [
      "ビ",
      "ミ"
    ],
    "kunyomi": [
      "まゆ"
    ],
    "meaningEn": "Eyebrow",
    "meaningMy": "မျက်ခုံး",
    "examples": [
      {
        "word": "眉をひそめる",
        "reading": "まゆをひそめる",
        "meaningEn": "To knit brows in displeasure",
        "meaningMy": "မျက်မှောင်ကြုတ်မကျေနပ်သည်",
        "sentenceJa": "客観的な証拠を突きつけられた以上、自らの非を認めざるを得ない。",
        "sentenceEn": "Example context featuring 眉をひそめる (To knit brows in displeasure)."
      },
      {
        "word": "焦眉の急",
        "reading": "しょうびのきゅう",
        "meaningEn": "Immediate burning urgency",
        "meaningMy": "မျက်ခုံးမွေးမီးလောင်သကဲ့သို့အရေးတကြီးအခြေအနေ",
        "sentenceJa": "いくら景気が回復基調にあるとはいえ、中小企業の経営環境は依然として厳しい。",
        "sentenceEn": "Example context featuring 焦眉の急 (Immediate burning urgency)."
      }
    ]
  },
  "軌": {
    "char": "軌",
    "level": "N2",
    "strokes": 9,
    "radical": "車",
    "radicalName": "くるま",
    "radicalMeaning": "Vehicle",
    "components": [
      {
        "char": "車",
        "name": "くるま",
        "meaningEn": "Vehicle"
      },
      {
        "char": "九",
        "name": "ここの",
        "meaningEn": "Nine"
      },
      {
        "char": "乙",
        "name": "おつ",
        "meaningEn": "Second / Hook"
      }
    ],
    "onyomi": [
      "キ"
    ],
    "kunyomi": [],
    "meaningEn": "Rut, Wheel, Track",
    "meaningMy": "ရထားသံလမ်း / လမ်းကြောင်းမှန်",
    "examples": [
      {
        "word": "軌道に乗せる",
        "reading": "きどうにのせる",
        "meaningEn": "To set on right track track",
        "meaningMy": "လမ်းမှန်ပေါ်သို့ရောက်အောင်ထိန်းကျောင်းသည်",
        "sentenceJa": "現場で働く労働者の立場からすれば、労働環境の改善こそが最優先の課題である。",
        "sentenceEn": "Example context featuring 軌道に乗せる (To set on right track track)."
      },
      {
        "word": "軌道修正",
        "reading": "きどうしゅうせい",
        "meaningEn": "Course correction adjust strategy",
        "meaningMy": "လမ်းကြောင်းမှန်အောင်ပြန်လည်ပြင်ဆင်ခြင်း",
        "sentenceJa": "いくら景気が回復基調にあるとはいえ、中小企業の経営環境は依然として厳しい。",
        "sentenceEn": "Example context featuring 軌道修正 (Course correction adjust strategy)."
      }
    ]
  },
  "零": {
    "char": "零",
    "level": "N2",
    "strokes": 13,
    "radical": "雨",
    "radicalName": "ぜろ",
    "radicalMeaning": "Zero",
    "components": [
      {
        "char": "雨",
        "name": "あめ",
        "meaningEn": "Rain"
      },
      {
        "char": "令",
        "name": "れい",
        "meaningEn": "Orders"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "レイ"
    ],
    "kunyomi": [
      "ぜろ",
      "こぼ・す",
      "こぼ・れる"
    ],
    "meaningEn": "Zero, Spill, Overflow",
    "meaningMy": "သုည / ဖိတ်စဉ်ခြင်း",
    "examples": [
      {
        "word": "零",
        "reading": "れい",
        "meaningEn": "Zero (formal)",
        "meaningMy": "သုည",
        "sentenceJa": "わたしはがくせいです。",
        "sentenceEn": "Example context featuring 零 (Zero (formal))."
      },
      {
        "word": "零細企業",
        "reading": "れいさいきぎょう",
        "meaningEn": "Micro small enterprise",
        "meaningMy": "အသေးစားစီးပွားရေးလုပ်ငန်း",
        "sentenceJa": "地域の零細企業を支援する制度が整いました。",
        "sentenceEn": "A support system for local micro-businesses has been established."
      }
    ]
  },
  "誌": {
    "char": "誌",
    "level": "N2",
    "strokes": 14,
    "radical": "言",
    "radicalName": "ごんべん",
    "radicalMeaning": "Speech / Word",
    "components": [
      {
        "char": "言",
        "name": "ごんべん",
        "meaningEn": "Speech / Word"
      },
      {
        "char": "口",
        "name": "くち",
        "meaningEn": "Mouth"
      },
      {
        "char": "志",
        "name": "しりんぐ",
        "meaningEn": "Intention"
      }
    ],
    "onyomi": [
      "シ"
    ],
    "kunyomi": [],
    "meaningEn": "Document, Records",
    "meaningMy": "မဂ္ဂဇင်း / မှတ်တမ်းစာစောင်",
    "examples": [
      {
        "word": "雑誌",
        "reading": "ざっし",
        "meaningEn": "Magazine",
        "meaningMy": "မဂ္ဂဇင်း",
        "sentenceJa": "あなたの雑誌はどれですか。",
        "sentenceEn": "Example context featuring 雑誌 (Magazine)."
      },
      {
        "word": "日誌",
        "reading": "にっし",
        "meaningEn": "Daily log / journal",
        "meaningMy": "နေ့စဉ်မှတ်တမ်း",
        "sentenceJa": "実習生は毎日の作業を日誌に記録しています。",
        "sentenceEn": "The trainee records daily work in a journal."
      }
    ]
  },
  "鞄": {
    "char": "鞄",
    "level": "N5",
    "strokes": 14,
    "radical": "革",
    "radicalName": "かわ",
    "radicalMeaning": "Leather",
    "components": [
      {
        "char": "革",
        "name": "かわ",
        "meaningEn": "Leather"
      },
      {
        "char": "廿",
        "name": "にじゅう",
        "meaningEn": "Twenty"
      },
      {
        "char": "十",
        "name": "じゅう",
        "meaningEn": "Ten"
      }
    ],
    "onyomi": [
      "ハク",
      "ホウ",
      "ビョウ"
    ],
    "kunyomi": [
      "かばん"
    ],
    "meaningEn": "Suitcase, Bag, Briefcase",
    "meaningMy": "လက်ဆွဲအိတ် / ကျောင်းလွယ်အိတ်",
    "examples": [
      {
        "word": "鞄",
        "reading": "かばん",
        "meaningEn": "Bag",
        "meaningMy": "အိတ်",
        "sentenceJa": "この鞄は田中さんのです。",
        "sentenceEn": "Example context featuring 鞄 (Bag)."
      },
      {
        "word": "革鞄",
        "reading": "かわかばん",
        "meaningEn": "Leather bag / briefcase",
        "meaningMy": "သားရေလက်ဆွဲအိတ်",
        "sentenceJa": "就職祝いに丈夫な革鞄をもらいました。",
        "sentenceEn": "I received a sturdy leather briefcase as a job gift."
      }
    ]
  },
  "犬": {
    "char": "犬",
    "level": "N4",
    "strokes": 4,
    "radical": "犬",
    "radicalName": "いぬ",
    "radicalMeaning": "Dog",
    "components": [
      {
        "char": "大",
        "name": "だい",
        "meaningEn": "Big"
      },
      {
        "char": "丶",
        "name": "てん",
        "meaningEn": "Dot"
      }
    ],
    "onyomi": [
      "ケン"
    ],
    "kunyomi": [
      "いぬ"
    ],
    "meaningEn": "Dog",
    "meaningMy": "ခွေး",
    "examples": [
      {
        "word": "犬",
        "reading": "いぬ",
        "meaningEn": "Dog",
        "meaningMy": "ခွေး",
        "sentenceJa": "鞄の後ろに鍵がありますよ。",
        "sentenceEn": "Example context featuring 犬 (Dog)."
      },
      {
        "word": "盲導犬",
        "reading": "もうどうけん",
        "meaningEn": "Guide dog",
        "meaningMy": "မျက်မမြင်လမ်းပြခွေး",
        "sentenceJa": "駅で訓練された盲導犬を見かけました。",
        "sentenceEn": "I saw a trained guide dog at the station."
      }
    ]
  },
  "猫": {
    "char": "猫",
    "level": "N3",
    "strokes": 11,
    "radical": "⺨",
    "radicalName": "けものへん",
    "radicalMeaning": "Animal left",
    "components": [
      {
        "char": "⺨",
        "name": "けものへん",
        "meaningEn": "Animal left"
      },
      {
        "char": "苗",
        "name": "なえ",
        "meaningEn": "Seedling"
      },
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      }
    ],
    "onyomi": [
      "ビョウ"
    ],
    "kunyomi": [
      "ねこ"
    ],
    "meaningEn": "Cat",
    "meaningMy": "ကြောင်",
    "examples": [
      {
        "word": "猫",
        "reading": "ねこ",
        "meaningEn": "Cat",
        "meaningMy": "ကြောင်",
        "sentenceJa": "庭の大きな木の下に白い猫がいます。",
        "sentenceEn": "Example context featuring 猫 (Cat)."
      },
      {
        "word": "子猫",
        "reading": "こねこ",
        "meaningEn": "Kitten",
        "meaningMy": "ကြောင်ကလေး",
        "sentenceJa": "公園のベンチの下で可愛い子猫が眠っています。",
        "sentenceEn": "A cute kitten is sleeping under the park bench."
      }
    ]
  },
  "奥": {
    "char": "奥",
    "level": "N2",
    "strokes": 12,
    "radical": "大",
    "radicalName": "だい",
    "radicalMeaning": "Big",
    "components": [
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      },
      {
        "char": "冂",
        "name": "けいがまえ",
        "meaningEn": "Upside down box"
      },
      {
        "char": "米",
        "name": "こめ",
        "meaningEn": "Rice"
      }
    ],
    "onyomi": [
      "オウ"
    ],
    "kunyomi": [
      "おく",
      "おく・まる",
      "くま"
    ],
    "meaningEn": "Heart, Interior",
    "meaningMy": "အတွင်းပိုင်း / ဇနီးသည်",
    "examples": [
      {
        "word": "奥さん",
        "reading": "おくさん",
        "meaningEn": "Wife (polite)",
        "meaningMy": "ဇနီးသည်",
        "sentenceJa": "新幹線は飛行機より安いです。",
        "sentenceEn": "Example context featuring 奥さん (Wife (polite))."
      },
      {
        "word": "奥行き",
        "reading": "おくゆき",
        "meaningEn": "Depth / profundity",
        "meaningMy": "အနက်အရှိုင်း / နက်နဲမှု",
        "sentenceJa": "この部屋は奥行きがあって広く見えます。",
        "sentenceEn": "This room has depth and looks spacious."
      }
    ]
  },
  "嬢": {
    "char": "嬢",
    "level": "N2",
    "strokes": 16,
    "radical": "女",
    "radicalName": "おんな",
    "radicalMeaning": "Woman",
    "components": [
      {
        "char": "女",
        "name": "おんな",
        "meaningEn": "Woman"
      },
      {
        "char": "㐮",
        "name": "㐮",
        "meaningEn": "To Help"
      },
      {
        "char": "六",
        "name": "む",
        "meaningEn": "Six"
      }
    ],
    "onyomi": [
      "ジョウ"
    ],
    "kunyomi": [
      "むすめ"
    ],
    "meaningEn": "Lass, Girl, Miss",
    "meaningMy": "သမီးပျို / မိန်းမပျိုလေး",
    "examples": [
      {
        "word": "お嬢さん",
        "reading": "おじょうさん",
        "meaningEn": "Daughter / young lady (polite)",
        "meaningMy": "သမီးလေး",
        "sentenceJa": "新幹線は飛行機より安いです。",
        "sentenceEn": "Example context featuring お嬢さん (Daughter / young lady (polite))."
      },
      {
        "word": "令嬢",
        "reading": "れいじょう",
        "meaningEn": "Young lady of good family",
        "meaningMy": "သခင်မ / အမျိုးသမီးငယ်",
        "sentenceJa": "彼女は礼儀正しい令嬢として知られています。",
        "sentenceEn": "She is known as a polite young lady."
      }
    ]
  },
  "氏": {
    "char": "氏",
    "level": "N2",
    "strokes": 4,
    "radical": "氏",
    "radicalName": "うじ",
    "radicalMeaning": "Clan",
    "components": [
      {
        "char": "氏",
        "name": "うじ",
        "meaningEn": "Clan"
      }
    ],
    "onyomi": [
      "シ"
    ],
    "kunyomi": [
      "うじ"
    ],
    "meaningEn": "Family Name, Surname, Clan",
    "meaningMy": "မျိုးရိုးအမည် / အမျိုးသားအမည်နောက်ဆက်",
    "examples": [
      {
        "word": "彼氏",
        "reading": "かれし",
        "meaningEn": "Boyfriend",
        "meaningMy": "ရည်းစားကောင်လေး",
        "sentenceJa": "新幹線は飛行機より安いです。",
        "sentenceEn": "Example context featuring 彼氏 (Boyfriend)."
      },
      {
        "word": "氏名",
        "reading": "しめい",
        "meaningEn": "Full name",
        "meaningMy": "အမည်အပြည့်အစုံ",
        "sentenceJa": "書類の上部に氏名と住所を記入してください。",
        "sentenceEn": "Please write your full name and address at the top of the form."
      }
    ]
  },
  "黄": {
    "char": "黄",
    "level": "N2",
    "strokes": 11,
    "radical": "黄",
    "radicalName": "きいろ",
    "radicalMeaning": "Yellow",
    "components": [
      {
        "char": "龷",
        "name": "きいろ",
        "meaningEn": "Yellow"
      },
      {
        "char": "由",
        "name": "よし",
        "meaningEn": "Wherefore"
      },
      {
        "char": "八",
        "name": "はち",
        "meaningEn": "Eight"
      }
    ],
    "onyomi": [
      "コウ",
      "オウ"
    ],
    "kunyomi": [
      "き",
      "こ"
    ],
    "meaningEn": "Yellow",
    "meaningMy": "အဝါရောင်",
    "examples": [
      {
        "word": "黄色",
        "reading": "きいろ",
        "meaningEn": "Yellow color",
        "meaningMy": "အဝါရောင်",
        "sentenceJa": "すみませんが、ちょっと手伝ってください。",
        "sentenceEn": "Example context featuring 黄色 (Yellow color)."
      },
      {
        "word": "黄金色",
        "reading": "こがねいろ",
        "meaningEn": "Golden yellow color",
        "meaningMy": "ရွှေဝါရောင်",
        "sentenceJa": "秋の田んぼが黄金色に輝いています。",
        "sentenceEn": "The autumn rice fields shine golden yellow."
      }
    ]
  },
  "灰": {
    "char": "灰",
    "level": "N2",
    "strokes": 6,
    "radical": "火",
    "radicalName": "ひ",
    "radicalMeaning": "Fire",
    "components": [
      {
        "char": "厂",
        "name": "かりがね",
        "meaningEn": "Wild Goose"
      },
      {
        "char": "火",
        "name": "ひ",
        "meaningEn": "Fire"
      }
    ],
    "onyomi": [
      "カイ"
    ],
    "kunyomi": [
      "はい"
    ],
    "meaningEn": "Ashes, Puckery Juice, Cremate",
    "meaningMy": "မီးခိုးရောင် / ပြာ",
    "examples": [
      {
        "word": "灰色",
        "reading": "はいいろ",
        "meaningEn": "Grey color",
        "meaningMy": "မီးခိုးရောင်",
        "sentenceJa": "この資料を見てもいいですか。ええ、どうぞ。",
        "sentenceEn": "Example context featuring 灰色 (Grey color)."
      },
      {
        "word": "灰皿",
        "reading": "はいざら",
        "meaningEn": "Ashtray",
        "meaningMy": "ဆေးလိပ်ပြာခွက်",
        "sentenceJa": "現在は駅構内に灰皿がほとんどありません。",
        "sentenceEn": "Nowadays there are hardly any ashtrays inside stations."
      }
    ]
  },
  "米": {
    "char": "米",
    "level": "N3",
    "strokes": 6,
    "radical": "米",
    "radicalName": "こめ",
    "radicalMeaning": "Rice",
    "components": [
      {
        "char": "米",
        "name": "こめ",
        "meaningEn": "Rice"
      }
    ],
    "onyomi": [
      "ベイ",
      "マイ",
      "メエトル"
    ],
    "kunyomi": [
      "こめ",
      "よね"
    ],
    "meaningEn": "Rice, Usa, Metre",
    "meaningMy": "ဆန် / စပါး / အမေရိကန်",
    "examples": [
      {
        "word": "お米",
        "reading": "おこめ",
        "meaningEn": "Uncooked rice",
        "meaningMy": "ဆန်",
        "sentenceJa": "この資料を見てもいいですか。ええ、どうぞ。",
        "sentenceEn": "Example context featuring お米 (Uncooked rice)."
      },
      {
        "word": "新米",
        "reading": "しんまい",
        "meaningEn": "New crop rice / newcomer",
        "meaningMy": "ဆန်သစ် / လူသစ်",
        "sentenceJa": "秋になると新米がとても美味しくなります。",
        "sentenceEn": "In autumn, freshly harvested rice becomes delicious."
      }
    ]
  },
  "麺": {
    "char": "麺",
    "level": "N5",
    "strokes": 16,
    "radical": "麦",
    "radicalName": "むぎ",
    "radicalMeaning": "Wheat",
    "components": [
      {
        "char": "麦",
        "name": "むぎ",
        "meaningEn": "Wheat"
      },
      {
        "char": "龶",
        "name": "むぎ",
        "meaningEn": "Wheat"
      },
      {
        "char": "夂",
        "name": "しゅう",
        "meaningEn": "Late"
      }
    ],
    "onyomi": [
      "メン",
      "ベン"
    ],
    "kunyomi": [
      "むぎこ"
    ],
    "meaningEn": "Noodles, Wheat Flour",
    "meaningMy": "ခေါက်ဆွဲ / ဂျုံမှုန့်",
    "examples": [
      {
        "word": "麺",
        "reading": "めん",
        "meaningEn": "Noodles",
        "meaningMy": "ခေါက်ဆွဲ",
        "sentenceJa": "この資料を見てもいいですか。ええ、どうぞ。",
        "sentenceEn": "Example context featuring 麺 (Noodles)."
      },
      {
        "word": "即席麺",
        "reading": "そくせきめん",
        "meaningEn": "Instant noodles",
        "meaningMy": "အသင့်စားခေါက်ဆွဲ",
        "sentenceJa": "忙しい夜は即席麺で簡単に済ませることがあります。",
        "sentenceEn": "On busy nights I sometimes have quick instant noodles."
      }
    ]
  },
  "老": {
    "char": "老",
    "level": "N3",
    "strokes": 6,
    "radical": "老",
    "radicalName": "おいる",
    "radicalMeaning": "Old",
    "components": [
      {
        "char": "耂",
        "name": "おいかんむり",
        "meaningEn": "Old top"
      },
      {
        "char": "土",
        "name": "つち",
        "meaningEn": "Earth"
      },
      {
        "char": "匕",
        "name": "さじ",
        "meaningEn": "Spoon"
      }
    ],
    "onyomi": [
      "ロウ"
    ],
    "kunyomi": [
      "お・いる",
      "ふ・ける"
    ],
    "meaningEn": "Old Man, Old Age, Grow Old",
    "meaningMy": "အသက်ကြီးရင့်ခြင်း / ပုစွန်",
    "examples": [
      {
        "word": "海老",
        "reading": "えび",
        "meaningEn": "Shrimp / prawn",
        "meaningMy": "ပုစွန်",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 海老 (Shrimp / prawn)."
      },
      {
        "word": "老人",
        "reading": "ろうじん",
        "meaningEn": "Elderly person",
        "meaningMy": "သက်ကြီးရွယ်အို",
        "sentenceJa": "バスではお年寄りや老人に席を譲りましょう。",
        "sentenceEn": "Let us offer our seats to the elderly on the bus."
      }
    ]
  },
  "蟹": {
    "char": "蟹",
    "level": "N5",
    "strokes": 19,
    "radical": "虫",
    "radicalName": "むし",
    "radicalMeaning": "Insect",
    "components": [
      {
        "char": "解",
        "name": "とく",
        "meaningEn": "Unravel"
      },
      {
        "char": "角",
        "name": "つの",
        "meaningEn": "Horn"
      },
      {
        "char": "𠂊",
        "name": "むし",
        "meaningEn": "Insect"
      }
    ],
    "onyomi": [
      "カイ"
    ],
    "kunyomi": [
      "かに"
    ],
    "meaningEn": "Crab",
    "meaningMy": "ဂဏန်း",
    "examples": [
      {
        "word": "蟹",
        "reading": "かに",
        "meaningEn": "Crab",
        "meaningMy": "ဂဏန်း",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 蟹 (Crab)."
      },
      {
        "word": "蟹鍋",
        "reading": "かになべ",
        "meaningEn": "Crab hot pot",
        "meaningMy": "ဂဏန်းဟော့ပေါ့",
        "sentenceJa": "北海道旅行で名物の蟹鍋を食べました。",
        "sentenceEn": "I ate the specialty crab hot pot on my trip to Hokkaido."
      }
    ]
  },
  "檎": {
    "char": "檎",
    "level": "N5",
    "strokes": 17,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "禽",
        "name": "とり",
        "meaningEn": "Bird"
      },
      {
        "char": "人",
        "name": "ひと",
        "meaningEn": "Person"
      }
    ],
    "onyomi": [
      "キン",
      "ゴン",
      "ゴ"
    ],
    "kunyomi": [],
    "meaningEn": "Apple",
    "meaningMy": "ပန်းသီး",
    "examples": [
      {
        "word": "林檎",
        "reading": "りんご",
        "meaningEn": "Apple",
        "meaningMy": "ပန်းသီး",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 林檎 (Apple)."
      },
      {
        "word": "林檎園",
        "reading": "りんごえん",
        "meaningEn": "Apple orchard",
        "meaningMy": "ပန်းသီးခြံ",
        "sentenceJa": "週末に友達と林檎園へリンゴ狩りに行きます。",
        "sentenceEn": "This weekend I am going apple picking at an orchard with friends."
      }
    ]
  },
  "蜜": {
    "char": "蜜",
    "level": "N5",
    "strokes": 14,
    "radical": "虫",
    "radicalName": "むし",
    "radicalMeaning": "Insect",
    "components": [
      {
        "char": "宓",
        "name": "やすらか",
        "meaningEn": "Quiet"
      },
      {
        "char": "宀",
        "name": "うかんむり",
        "meaningEn": "Roof"
      },
      {
        "char": "冖",
        "name": "わかんむり",
        "meaningEn": "Cover"
      }
    ],
    "onyomi": [
      "ミツ",
      "ビツ"
    ],
    "kunyomi": [],
    "meaningEn": "Honey, Nectar, Molasses",
    "meaningMy": "ပျားရည် / ချိုမြိန်ရည်",
    "examples": [
      {
        "word": "蜜柑",
        "reading": "みかん",
        "meaningEn": "Mandarin orange",
        "meaningMy": "လိမ္မော်သီး",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 蜜柑 (Mandarin orange)."
      },
      {
        "word": "蜂蜜",
        "reading": "はちみつ",
        "meaningEn": "Honey",
        "meaningMy": "ပျားရည်စစ်စစ်",
        "sentenceJa": "喉が痛いときは温かい紅茶に蜂蜜を入れます。",
        "sentenceEn": "When my throat hurts, I put honey in warm black tea."
      }
    ]
  },
  "柑": {
    "char": "柑",
    "level": "N5",
    "strokes": 9,
    "radical": "木",
    "radicalName": "き",
    "radicalMeaning": "Tree / Wood",
    "components": [
      {
        "char": "木",
        "name": "き",
        "meaningEn": "Tree / Wood"
      },
      {
        "char": "甘",
        "name": "あまい",
        "meaningEn": "Sweet"
      },
      {
        "char": "廿",
        "name": "にじゅう",
        "meaningEn": "Twenty"
      }
    ],
    "onyomi": [
      "コン",
      "カン"
    ],
    "kunyomi": [],
    "meaningEn": "Citrus, Orange",
    "meaningMy": "လိမ္မော်မျိုးနွယ်အသီး",
    "examples": [
      {
        "word": "蜜柑",
        "reading": "みかん",
        "meaningEn": "Mandarin orange",
        "meaningMy": "လိမ္မော်သီး",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 蜜柑 (Mandarin orange)."
      },
      {
        "word": "柑橘類",
        "reading": "かんきつるい",
        "meaningEn": "Citrus fruits",
        "meaningMy": "ရှောက်သံပရာမျိုးနွယ်အသီးများ",
        "sentenceJa": "冬はビタミン豊富な柑橘類をよく食べます。",
        "sentenceEn": "In winter I often eat vitamin-rich citrus fruits."
      }
    ]
  },
  "葡": {
    "char": "葡",
    "level": "N5",
    "strokes": 12,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "匍",
        "name": "はう",
        "meaningEn": "Crawl"
      },
      {
        "char": "勹",
        "name": "つつむ",
        "meaningEn": "Wrapping Enclosure"
      }
    ],
    "onyomi": [
      "ブ",
      "ホ"
    ],
    "kunyomi": [],
    "meaningEn": "Wild Grape, Portugal",
    "meaningMy": "စပျစ်သီး",
    "examples": [
      {
        "word": "葡萄",
        "reading": "ぶどう",
        "meaningEn": "Grapes",
        "meaningMy": "စပျစ်သီး",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 葡萄 (Grapes)."
      },
      {
        "word": "葡萄園",
        "reading": "ぶどうえん",
        "meaningEn": "Vineyard",
        "meaningMy": "စပျစ်ခြံ",
        "sentenceJa": "山梨県の葡萄園で甘いブドウを味わいました。",
        "sentenceEn": "I tasted sweet grapes at a vineyard in Yamanashi."
      }
    ]
  },
  "萄": {
    "char": "萄",
    "level": "N5",
    "strokes": 11,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "勹",
        "name": "つつむ",
        "meaningEn": "Wrapping Enclosure"
      },
      {
        "char": "丿",
        "name": "の",
        "meaningEn": "Slash"
      }
    ],
    "onyomi": [
      "ドウ",
      "トウ"
    ],
    "kunyomi": [],
    "meaningEn": "Grape Vine, Wild Grape",
    "meaningMy": "စပျစ်နွယ်ပင်",
    "examples": [
      {
        "word": "葡萄",
        "reading": "ぶどう",
        "meaningEn": "Grapes",
        "meaningMy": "စပျစ်သီး",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 葡萄 (Grapes)."
      },
      {
        "word": "葡萄酒",
        "reading": "ぶどうしゅ",
        "meaningEn": "Grape wine",
        "meaningMy": "စပျစ်ဝိုင်",
        "sentenceJa": "記念日に特別な葡萄酒で乾杯しました。",
        "sentenceEn": "We toasted with a special grape wine on our anniversary."
      }
    ]
  },
  "苺": {
    "char": "苺",
    "level": "N5",
    "strokes": 8,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "母",
        "name": "はは",
        "meaningEn": "Mother"
      },
      {
        "char": "毋",
        "name": "なかれ",
        "meaningEn": "Do not"
      }
    ],
    "onyomi": [
      "バイ",
      "マイ"
    ],
    "kunyomi": [
      "いちご"
    ],
    "meaningEn": "Strawberry",
    "meaningMy": "စတော်ဘယ်ရီသီး",
    "examples": [
      {
        "word": "苺",
        "reading": "いちご",
        "meaningEn": "Strawberry",
        "meaningMy": "စတော်ဘယ်ရီသီး",
        "sentenceJa": "朝起きて、シャワーを浴びて、それから朝ご飯を食べます。",
        "sentenceEn": "Example context featuring 苺 (Strawberry)."
      },
      {
        "word": "苺狩り",
        "reading": "いちごがり",
        "meaningEn": "Strawberry picking",
        "meaningMy": "စတော်ဘယ်ရီသီးခူးခြင်း",
        "sentenceJa": "春の休日に家族で苺狩りを楽しみました。",
        "sentenceEn": "My family enjoyed strawberry picking during the spring holiday."
      }
    ]
  },
  "菓": {
    "char": "菓",
    "level": "N2",
    "strokes": 11,
    "radical": "艹",
    "radicalName": "くさかんむり",
    "radicalMeaning": "Grass",
    "components": [
      {
        "char": "艹",
        "name": "くさかんむり",
        "meaningEn": "Grass"
      },
      {
        "char": "果",
        "name": "はたす",
        "meaningEn": "Fruit"
      },
      {
        "char": "田",
        "name": "た",
        "meaningEn": "Rice field"
      }
    ],
    "onyomi": [
      "カ"
    ],
    "kunyomi": [],
    "meaningEn": "Candy, Cakes, Fruit",
    "meaningMy": "မုန့်ပဲသရေစာ / သကြားလုံး",
    "examples": [
      {
        "word": "お菓子",
        "reading": "おかし",
        "meaningEn": "Sweets / snacks",
        "meaningMy": "မုန့်",
        "sentenceJa": "熱がありますから、無理をしないでください。",
        "sentenceEn": "Example context featuring お菓子 (Sweets / snacks)."
      },
      {
        "word": "和菓子",
        "reading": "わがし",
        "meaningEn": "Traditional Japanese sweets",
        "meaningMy": "ဂျပန်ရိုးရာမုန့်ချို",
        "sentenceJa": "京都のお土産に上品な和菓子を買いました。",
        "sentenceEn": "I bought elegant traditional Japanese sweets as a Kyoto souvenir."
      }
    ]
  }
};
