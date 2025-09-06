export const GENDER_OPTIONS: string[] = ["男性", "女性", "その他"];

export const LANGUAGE_OPTIONS: string[] = ["日本語", "英語", "中国語"];

// Tool Language Level Options
export const LEVEL_OPTIONS = ["初級", "中級", "上級", "エキスパート"] as const;

// Operating Conditions Options
export const WORKING_DAYS_OPTIONS = [1, 2, 3, 4, 5] as const;
export const DAILY_HOURS_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const WORKPLACE_OPTIONS = [
  "完全リモート",
  "部分リモート",
  "完全出社",
] as const;

// Role Options for Registration
export interface RoleOption {
  value: string;
  label: string;
  description: string;
  icon: React.ReactNode;
}

// Profile Tab Options
export interface TabOption {
  id: string;
  label: string;
  icon: React.ReactNode;
}

// SpeedDial Action Options
export interface SpeedDialAction {
  icon: React.ReactNode;
  name: string;
  action: () => void;
}

export interface BusinessAreaGroup {
  title: string;
  options: string[];
}

export const BUSINESS_AREA_GROUPS: BusinessAreaGroup[] = [
  {
    title: "イラスト・モデリング・漫画",
    options: [
      "イラスト作成",
      "Vtuberイラスト・モデリング",
      "アイコン・SNSイラスト作成",
      "似顔絵作成",
      "キャラクター作成",
      "漫画・コミック制作",
      "LINEスタンプ・配布用スタンプ作成",
      "ウェルカムボード作成",
      "キャラクター販売（完成品）",
      "その他（イラスト・モデリング・漫画）",
      "ゲームイラスト作成",
      "TRPGイラスト作成",
      "絵画・アート・美術",
      "メタバース（衣装・アバター）",
    ],
  },
  {
    title: "デザイン",
    options: [
      "ロゴデザイン",
      "チラシ作成・チラシデザイン",
      "名刺作成・各種カードデザイン",
      "パンフレット・カタログデザイン",
      "ポスター・看板デザイン",
      "パッケージ・ラベルデザイン",
      "プロダクトデザイン",
      "書籍・表紙デザイン",
      "ファッション・グッズデザイン",
      "メニュー・POPデザイン",
      "結婚式・記念日デザイン",
      "デザインデータ修正・変換",
      "写真編集・加工",
      "その他（デザイン）",
    ],
  },
  {
    title: "Webサイト制作・Webデザイン",
    options: [
      "ランディングページ制作",
      "コーポレートサイト制作",
      "ECサイト制作",
      "Webバナー作成",
      "Webデザイン",
      "その他（Web）",
    ],
  },
  {
    title: "動画・アニメーション・撮影",
    options: ["動画編集", "アニメーション", "撮影・ロケ撮影", "その他（動画）"],
  },
  {
    title: "マーケティング・Webマーケティング",
    options: [
      "SEO",
      "SNSマーケティング",
      "広告運用",
      "その他（マーケティング）",
    ],
  },
  {
    title: "音楽・ナレーション",
    options: ["音楽制作", "ナレーション・声優", "その他（音楽）"],
  },
  {
    title: "ライティング・翻訳",
    options: [
      "記事作成",
      "コピーライティング",
      "翻訳",
      "その他（ライティング・翻訳）",
    ],
  },
  {
    title: "ビジネス代理・アシスタント",
    options: [
      "データ入力",
      "リサーチ",
      "アシスタント",
      "その他（ビジネスサポート）",
    ],
  },
  {
    title: "IT・プログラミング・開発",
    options: [
      "Webアプリケーション",
      "モバイルアプリ",
      "自動化・スクリプト",
      "その他（開発）",
    ],
  },
  { title: "占い", options: ["タロット", "占い（その他）"] },
  {
    title: "悩み・恋愛・会話の相談",
    options: ["相談", "チャット・会話"],
  },
  {
    title: "勉強・就職・資格・コーチング",
    options: ["勉強指導", "キャリア相談", "資格サポート"],
  },
  {
    title: "住まい・美容・ライフスタイル・趣味",
    options: ["ライフスタイル相談", "美容相談", "趣味サポート"],
  },
  {
    title: "オンラインレッスン・相談",
    options: ["語学レッスン", "プログラミングレッスン", "デザインレッスン"],
  },
  {
    title: "お金・副業・アフィリエイト",
    options: ["副業相談", "アフィリエイト相談"],
  },
  {
    title: "コンサルティング・専門サービス",
    options: ["法律・税務相談", "ビジネス相談"],
  },
  { title: "AI", options: ["AI相談", "AIプロンプト・アセット作成"] },
  {
    title: "出張撮影・出張サービス",
    options: ["出張撮影", "出張サポート"],
  },
  {
    title: "ハンドメイド",
    options: ["ハンドメイド作品", "オーダーメイド商品"],
  },
];
