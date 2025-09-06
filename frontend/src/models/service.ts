export interface Service {
  _id: string;
  userId: string;
  providerName?: string;
  providerAvatar?: string;
  title: string;
  subTitle: string;
  category: string;
  subCategory: string;
  description: string;
  price: number;
  deliveryTime: number;
  revisions: number;
  proposals: number;
  images: string[];
  status: "active" | "inactive" | "draft";
  isPublished: boolean;
  rating?: number;
  reviews?: number;
  createdAt: string;
}

export interface ServiceFormData {
  title: string;
  subTitle: string;
  category: string;
  subCategory: string;
  description: string;
  price: string;
  deliveryTime: string;
  revisions: string;
  proposals: string;
  images: string[];
  status: "active" | "inactive" | "draft";
  isPublished: boolean;
}

export interface ServiceFilters {
  category?: string;
  subCategory?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  status?: "active" | "inactive" | "draft";
  isPublished?: boolean;
}

export interface ServiceSearchParams {
  page?: number;
  limit?: number;
  sortBy?: "price" | "rating" | "createdAt" | "deliveryTime";
  sortOrder?: "asc" | "desc";
  filters?: ServiceFilters;
}

export interface ServiceResponse {
  services: Service[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Service validation model
export class ServiceModel {
  private data: ServiceFormData;

  constructor(data: ServiceFormData) {
    this.data = data;
  }

  validate(): { isValid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};

    if (!this.data.title.trim()) {
      errors.title = "タイトルは必須です";
    } else if (this.data.title.length > 50) {
      errors.title = "タイトルは50文字以内で入力してください";
    }

    if (!this.data.subTitle.trim()) {
      errors.subTitle = "サブタイトルは必須です";
    } else if (this.data.subTitle.length > 100) {
      errors.subTitle = "サブタイトルは100文字以内で入力してください";
    }

    if (!this.data.category) {
      errors.category = "カテゴリーは必須です";
    }

    if (!this.data.subCategory) {
      errors.subCategory = "サブカテゴリーは必須です";
    }

    if (!this.data.description.trim()) {
      errors.description = "説明は必須です";
    } else if (this.data.description.length > 1000) {
      errors.description = "説明は1000文字以内で入力してください";
    }

    if (!this.data.price) {
      errors.price = "価格は必須です";
    } else {
      const price = parseFloat(this.data.price);
      if (isNaN(price)) {
        errors.price = "価格は数値で入力してください";
      } else if (price < 500 || price > 1000000) {
        errors.price = "価格は¥500〜¥1,000,000の範囲で入力してください";
      }
    }

    if (!this.data.deliveryTime) {
      errors.deliveryTime = "納期は必須です";
    } else {
      const deliveryTime = parseInt(this.data.deliveryTime);
      if (isNaN(deliveryTime) || deliveryTime < 1 || deliveryTime > 99) {
        errors.deliveryTime = "納期は1〜99日の範囲で入力してください";
      }
    }

    if (!this.data.revisions) {
      errors.revisions = "修正回数は必須です";
    } else {
      const revisions = parseInt(this.data.revisions);
      if (isNaN(revisions) || revisions < 0 || revisions > 10) {
        errors.revisions = "修正回数は0〜10の範囲で入力してください";
      }
    }

    if (!this.data.proposals) {
      errors.proposals = "提案可能数は必須です";
    } else {
      const proposals = parseInt(this.data.proposals);
      if (isNaN(proposals) || proposals < 1 || proposals > 20) {
        errors.proposals = "提案可能数は1〜20の範囲で入力してください";
      }
    }

    // Validate status
    if (!this.data.status) {
      errors.status = "ステータスは必須です";
    } else if (!["active", "inactive", "draft"].includes(this.data.status)) {
      errors.status = "ステータスは active / inactive / draft のいずれかです";
    }

    // isPublished is a boolean, so no validation needed

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  getData(): ServiceFormData {
    return this.data;
  }

  setData(data: Partial<ServiceFormData>): void {
    this.data = { ...this.data, ...data };
  }
}
