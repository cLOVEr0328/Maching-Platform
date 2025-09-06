export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export interface RegisterFormData {
  role: "freelancer" | "client";
  email: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

export interface LoginFormData {
  email: string;
  password: string;
}

// Email validation
export const validateEmail = (email: string): string => {
  if (!email.trim()) {
    return "メールアドレスは必須です";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return "有効なメールアドレスを入力してください";
  }

  if (email.length > 254) {
    return "メールアドレスが長すぎます";
  }

  return "";
};

// Password validation
export const validatePassword = (password: string): string => {
  if (!password) {
    return "パスワードは必須です";
  }

  if (password.length < 8) {
    return "パスワードは8文字以上で入力してください";
  }

  if (password.length > 128) {
    return "パスワードが長すぎます";
  }

  if (!/(?=.*[a-z])/.test(password)) {
    return "パスワードには小文字を1文字以上含めてください";
  }

  if (!/(?=.*[A-Z])/.test(password)) {
    return "パスワードには大文字を1文字以上含めてください";
  }

  if (!/(?=.*\d)/.test(password)) {
    return "パスワードには数字を1文字以上含めてください";
  }

  if (!/(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password)) {
    return "パスワードには特殊文字を1文字以上含めてください";
  }

  return "";
};

// Confirm password validation
export const validateConfirmPassword = (
  password: string,
  confirmPassword: string
): string => {
  if (!confirmPassword) {
    return "パスワードの確認を入力してください";
  }

  if (password !== confirmPassword) {
    return "パスワードが一致しません";
  }

  return "";
};

// Terms validation
export const validateTerms = (terms: boolean): string => {
  if (!terms) {
    return "利用規約とプライバシーポリシーに同意してください";
  }

  return "";
};

// Account type validation
export const validateRole = (role: string): string => {
  if (!role) {
    return "アカウントタイプを選択してください";
  }

  if (!["freelancer", "client"].includes(role)) {
    return "無効なアカウントタイプです";
  }

  return "";
};

// Complete register form validation
export const validateRegisterForm = (
  formData: RegisterFormData
): ValidationResult => {
  const errors: Record<string, string> = {};

  // Validate email
  const emailError = validateEmail(formData.email);
  if (emailError) {
    errors.email = emailError;
  }

  // Validate password
  const passwordError = validatePassword(formData.password);
  if (passwordError) {
    errors.password = passwordError;
  }

  // Validate confirm password
  const confirmPasswordError = validateConfirmPassword(
    formData.password,
    formData.confirmPassword
  );
  if (confirmPasswordError) {
    errors.confirmPassword = confirmPasswordError;
  }

  // Validate terms
  const termsError = validateTerms(formData.terms);
  if (termsError) {
    errors.terms = termsError;
  }

  // Validate account type
  const roleError = validateRole(formData.role);
  if (roleError) {
    errors.role = roleError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Complete login form validation
export const validateLoginForm = (
  formData: LoginFormData
): ValidationResult => {
  const errors: Record<string, string> = {};

  // Validate email
  const emailError = validateEmail(formData.email);
  if (emailError) {
    errors.email = emailError;
  }

  // Validate password
  if (!formData.password) {
    errors.password = "パスワードは必須です";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
