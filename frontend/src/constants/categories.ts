export interface Category {
  value: string;
  label: string;
  icon?: string;
}

export interface SubCategory {
  value: string;
  label: string;
}

export interface CategoryWithSubCategories {
  category: Category;
  subCategories: SubCategory[];
}

export const CATEGORIES_WITH_SUBCATEGORIES: CategoryWithSubCategories[] = [
  {
    category: { value: "it-programming", label: "IT・プログラミング" },
    subCategories: [
      { value: "programming-software", label: "プログラミング・ソフトウェア" },
      { value: "system-development", label: "システム開発" },
      {
        value: "web-application-development",
        label: "Webアプリケーション開発",
      },
      { value: "it-support", label: "ITサポート" },
      {
        value: "maintenance-operation-management",
        label: "保守・運用・管理",
      },
      {
        value: "hardware-design-development",
        label: "ハードウェア設計・開発",
      },
      { value: "others-it-programming", label: "その他（IT・プログラミング）" },
      { value: "programming-lessons", label: "プログラミングレッスン" },
      {
        value: "job-automation-efficiency",
        label: "業務自動化・効率化",
      },
      { value: "mobile-app-development", label: "モバイルアプリ開発" },
      {
        value: "mac-windows-application-development",
        label: "Mac/Windowsアプリケーション開発",
      },
      {
        value: "server-infrastructure-development",
        label: "サーバー・インフラ開発",
      },
      { value: "game-vr-development", label: "ゲーム・VR開発" },
      { value: "qa-testing-code-review", label: "QA・テスト・コードレビュー" },
      { value: "ai-machine-learning", label: "AI・機械学習" },
    ],
  },
  {
    category: { value: "design", label: "デザイン" },
    subCategories: [
      { value: "logo-design", label: "ロゴデザイン" },
      { value: "web-design", label: "Webデザイン" },
      { value: "ui-ux-design", label: "UI/UXデザイン" },
      { value: "graphic-design", label: "グラフィックデザイン" },
      { value: "illustration", label: "イラスト" },
      { value: "print-design", label: "印刷デザイン" },
      { value: "branding", label: "ブランディング" },
      { value: "packaging-design", label: "パッケージデザイン" },
    ],
  },
  {
    category: { value: "writing-translation", label: "ライティング・翻訳" },
    subCategories: [
      { value: "content-writing", label: "コンテンツライティング" },
      { value: "copywriting", label: "コピーライティング" },
      { value: "technical-writing", label: "技術文書作成" },
      { value: "creative-writing", label: "クリエイティブライティング" },
      { value: "japanese-english", label: "日本語 ↔ 英語" },
      { value: "chinese-english", label: "中国語 ↔ 英語" },
      { value: "japanese-chinese", label: "日本語 ↔ 中国語" },
      { value: "other-languages", label: "その他の言語" },
    ],
  },
  {
    category: { value: "digital-marketing", label: "デジタルマーケティング" },
    subCategories: [
      {
        value: "social-media-marketing",
        label: "ソーシャルメディアマーケティング",
      },
      { value: "seo", label: "SEO" },
      { value: "email-marketing", label: "メールマーケティング" },
      { value: "content-marketing", label: "コンテンツマーケティング" },
      { value: "ppc-advertising", label: "PPC広告" },
      {
        value: "influencer-marketing",
        label: "インフルエンサーマーケティング",
      },
    ],
  },
  {
    category: { value: "website-production", label: "Webサイト制作" },
    subCategories: [
      { value: "landing-page", label: "ランディングページ" },
      { value: "corporate-website", label: "コーポレートサイト" },
      { value: "e-commerce", label: "ECサイト" },
      { value: "blog", label: "ブログ" },
      { value: "portfolio", label: "ポートフォリオ" },
      { value: "web-app", label: "Webアプリケーション" },
    ],
  },
  {
    category: {
      value: "video-animation-photography",
      label: "動画・アニメーション・写真",
    },
    subCategories: [
      { value: "video-editing", label: "動画編集" },
      { value: "animation", label: "アニメーション" },
      { value: "photography", label: "写真" },
      { value: "motion-graphics", label: "モーショングラフィックス" },
      { value: "video-production", label: "動画制作" },
      { value: "3d-animation", label: "3Dアニメーション" },
    ],
  },
  {
    category: {
      value: "illustration-modeling-manga",
      label: "イラスト・モデリング・漫画",
    },
    subCategories: [
      { value: "character-design", label: "キャラクターデザイン" },
      { value: "manga-illustration", label: "漫画イラスト" },
      { value: "3d-modeling", label: "3Dモデリング" },
      { value: "concept-art", label: "コンセプトアート" },
      { value: "digital-art", label: "デジタルアート" },
      { value: "traditional-art", label: "伝統芸術" },
    ],
  },
  {
    category: { value: "music-narration", label: "音楽・ナレーション" },
    subCategories: [
      { value: "music-composition", label: "音楽作曲" },
      { value: "music-arrangement", label: "音楽編曲" },
      { value: "voice-acting", label: "声優" },
      { value: "narration", label: "ナレーション" },
      { value: "sound-design", label: "サウンドデザイン" },
      { value: "audio-editing", label: "音声編集" },
    ],
  },
  {
    category: {
      value: "business-agency-assistant",
      label: "ビジネス・代理・アシスタント",
    },
    subCategories: [
      { value: "business-plan", label: "ビジネスプラン" },
      { value: "financial-analysis", label: "財務分析" },
      { value: "market-research", label: "市場調査" },
      { value: "virtual-assistant", label: "バーチャルアシスタント" },
      { value: "data-entry", label: "データ入力" },
      { value: "project-management", label: "プロジェクト管理" },
    ],
  },
  {
    category: {
      value: "casual-counselling",
      label: "カジュアルカウンセリング",
    },
    subCategories: [
      { value: "love-consultation", label: "恋愛相談" },
      { value: "life-advice", label: "人生相談" },
      { value: "relationship-counselling", label: "人間関係相談" },
      { value: "career-advice", label: "キャリア相談" },
      { value: "stress-management", label: "ストレス管理" },
      { value: "personal-development", label: "自己啓発" },
    ],
  },
  {
    category: { value: "ai", label: "AI" },
    subCategories: [
      { value: "ai-development", label: "AI開発" },
      { value: "machine-learning", label: "機械学習" },
      { value: "ai-integration", label: "AI統合" },
      { value: "chatbot-development", label: "チャットボット開発" },
      { value: "ai-consulting", label: "AIコンサルティング" },
      { value: "data-analysis", label: "データ分析" },
    ],
  },
];

// Helper function to get subcategories for a specific category
export const getSubCategories = (categoryValue: string): SubCategory[] => {
  const categoryData = CATEGORIES_WITH_SUBCATEGORIES.find(
    (cat) => cat.category.value === categoryValue
  );
  return categoryData ? categoryData.subCategories : [];
};

// Helper function to get all categories as a simple array for backward compatibility
export const getCategories = (): Category[] => {
  return CATEGORIES_WITH_SUBCATEGORIES.map((cat) => cat.category);
};
