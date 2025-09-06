export interface JobCategoryGroup {
  title: string;
  options: string[];
}

export const JOB_CATEGORY_GROUPS: JobCategoryGroup[] = [
  {
    title: "デザイナー",
    options: [
      "グラフィックデザイナー",
      "Webデザイナー",
      "UI/UXデザイナー",
      "CGデザイナー（2D/3D）",
      "モーションデザイナー",
      "プロダクトデザイナー",
      "インテリアデザイナー",
      "その他のデザイナー",
    ],
  },
  {
    title: "イラストレーター・漫画家",
    options: [
      "イラストレーター",
      "アニメーター",
      "漫画家",
      "キャラクターデザイナー",
      "キャラクターモデラー",
    ],
  },
  {
    title: "クリエイター",
    options: [
      "動画クリエイター",
      "動画カメラマン・動画ディレクター",
      "写真家・カメラマン",
      "コピーライター",
      "ライター・編集者",
      "音楽家・作曲家・作詞家",
      "歌手・シンガー",
      "翻訳者・通訳者",
      "声優・ナレーター",
    ],
  },
  {
    title: "エンジニア",
    options: [
      "フロントエンドエンジニア",
      "バックエンドエンジニア",
      "フルスタックエンジニア",
      "モバイルエンジニア",
      "DevOpsエンジニア",
      "QAエンジニア",
    ],
  },
  // Remaining categories – initially without specific options (can be populated later)
  { title: "AI・機械学習", options: [] },
  { title: "Webサービス・制作", options: [] },
  { title: "ゲーム", options: [] },
  { title: "PM・PO・ディレクター", options: [] },
  { title: "マーケティング", options: [] },
  { title: "営業", options: [] },
  { title: "カスタマーサポート・カスタマーサクセス", options: [] },
  { title: "コンサルタント", options: [] },
  { title: "マネジメント", options: [] },
  { title: "管理職", options: [] },
  { title: "事務・ビジネスサポート", options: [] },
  { title: "人事", options: [] },
  { title: "研究・開発・設計", options: [] },
  { title: "生産・品質管理", options: [] },
  { title: "医療・介護", options: [] },
  { title: "物流・購買", options: [] },
  { title: "不動産", options: [] },
  { title: "建築・土木・建設管理", options: [] },
  { title: "メディア・出版・広告", options: [] },
  { title: "金融・専門職", options: [] },
  { title: "プロフェッショナル・職業", options: [] },
  { title: "ライフスタイル・その他", options: [] },
];

export const YEARS_LIST = (
  fromYear: number = new Date().getFullYear(),
  length: number = 50
): string[] => Array.from({ length }, (_, i) => (fromYear - i).toString());

export const MONTHS_LIST: string[] = Array.from({ length: 12 }, (_, i) =>
  (i + 1).toString().padStart(2, "0")
);
