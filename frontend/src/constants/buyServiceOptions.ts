// Buy Service Form Options
export const INDUSTRIES = [
  "飲食",
  "小売",
  "メディア",
  "教育",
  "美容・ファッション",
  "住宅・不動産",
  "エンタメ",
  "行政・士業",
  "医療・ヘルス",
  "IT・テクノロジー",
  "ライフスタイル",
  "プライベート",
] as const;

export const REQUEST_TYPES = [
  "新規作成",
  "リニューアル",
  "運用・更新",
] as const;

export const USE_WEBSITES = [
  "会社・店舗サイト",
  "プロモーション",
  "アフィリエイト",
  "ランディングページ",
  "ECサイト（通販）",
  "採用サイト",
  "ブログ・ニュース",
  "バナー／ヘッダー／素材",
  "コーポレートサイト",
  "メディア",
  "掲示板・口コミ",
  "プライベート",
] as const;

export const REQUIRED_PAGES = [
  "トップページ",
  "お問い合わせ",
  "採用情報",
  "商品紹介",
  "アクセス／地図",
  "店舗情報",
  "会社紹介",
  "会社概要",
  "利用規約",
] as const;

export const COLORS = [
  "赤",
  "青",
  "緑",
  "黄／オレンジ",
  "ピンク",
  "茶",
  "黒",
  "特になし",
] as const;

export const REQUIRED_SELLER = [
  "企画",
  "デザイン",
  "コーディング（Webページ制作）",
  "SEO対策",
  "スマホ対応",
  "ロゴ制作",
  "文章作成",
  "写真撮影／準備",
  "イラスト制作／準備",
  "動画制作／準備",
  "外国語翻訳",
  "ドメイン取得",
  "サーバー手配",
  "公開作業",
  "CMS／WordPress導入",
] as const;

export const PROVIDED_BUYER = [
  "ロゴ",
  "文章",
  "写真",
  "イラスト",
  "動画",
  "既存サイトURL",
  "なし",
] as const;

export const FILE_FORMATS = [
  "JPG",
  "PNG",
  "GIF",
  "SVG",
  "PDF",
  "AI",
  "PSD",
  "EPS",
] as const;

// File upload constraints
export const FILE_UPLOAD_CONSTRAINTS = {
  MAX_FILES: 5,
  MAX_SIZE_MB: 100,
  ACCEPTED_TYPES:
    ".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.svg,.ai,.psd,.eps",
} as const;

// Form validation limits
export const FORM_LIMITS = {
  REQUEST_DETAIL_MAX_LENGTH: 3000,
} as const;

// Step titles
export const STEP_TITLES = [
  "見積もり依頼を送る",
  "提案を受け取り確認する",
  "提案を購入する",
] as const;
