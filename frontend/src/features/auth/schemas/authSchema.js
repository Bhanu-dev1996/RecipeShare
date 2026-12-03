export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const USERNAME_REGEX = /^[a-z0-9_]{3,30}$/;

export const RESERVED_USERNAMES = new Set([
  "admin",
  "root",
  "support",
  "recipeshare",
  "mod",
  "moderator",
  "system",
  "api",
  "login",
  "register",
  "forgot_password",
  "reset_password",
  "feed",
  "explore",
  "cuisines",
  "community",
  "settings",
  "onboarding",
  "auth",
]);

const COMMON_PASSWORDS = new Set([
  "password",
  "password1",
  "password123",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty123",
  "qwertyui",
  "letmein12",
  "welcome1",
  "iloveyou",
  "admin123",
  "recipeshare",
  "cooking123",
  "changeme",
  "abc12345",
  "11111111",
  "00000000",
]);

export function sanitizeReturnUrl(raw, fallback = "/feed") {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  const blockedPrefixes = [
    "/login",
    "/signin",
    "/register",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/check-email",
    "/auth/callback",
  ];
  if (blockedPrefixes.some((prefix) => trimmed === prefix || trimmed.startsWith(`${prefix}?`))) {
    return fallback;
  }
  return trimmed;
}

export function evaluatePasswordStrength(password = "") {
  const value = String(password);
  const lower = value.toLowerCase();
  const isCommon = COMMON_PASSWORDS.has(lower);

  const checks = {
    minLength: value.length >= 8,
    recommendedLength: value.length >= 12,
    hasUpper: /[A-Z]/.test(value),
    hasLower: /[a-z]/.test(value),
    hasNumber: /\d/.test(value),
    hasSymbol: /[^A-Za-z0-9]/.test(value),
    notCommon: value.length > 0 && !isCommon,
  };

  let score = 0;
  if (checks.minLength) score += 1;
  if (checks.hasUpper && checks.hasLower) score += 1;
  if (checks.hasNumber || checks.hasSymbol) score += 1;
  if (checks.recommendedLength && checks.hasNumber && checks.hasSymbol) score += 1;
  if (isCommon) score = Math.min(score, 1);

  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
  return {
    score,
    label: labels[score] || "Weak",
    isCommon,
    checks,
  };
}

export function validateEmailField(email) {
  const v = String(email || "").trim();
  if (!v) return "Email address is required.";
  if (!EMAIL_REGEX.test(v)) return "Enter a valid email address.";
  return null;
}

export function validateFullNameField(fullName) {
  const v = String(fullName || "").trim();
  if (!v) return "Full name is required.";
  if (v.length < 2 || v.length > 60) return "Full name must be between 2 and 60 characters.";
  return null;
}

export function validateUsernameField(username) {
  const v = String(username || "").trim().toLowerCase();
  if (!v) return "Username is required.";
  if (!USERNAME_REGEX.test(v)) {
    return "Use 3–30 lowercase letters, numbers, or underscores.";
  }
  if (RESERVED_USERNAMES.has(v)) return "This username is reserved.";
  return null;
}

export function validatePasswordPolicy(password) {
  const v = String(password || "");
  if (!v) return "Password is required.";
  if (v.length < 8) return "Password must be at least 8 characters.";
  const strength = evaluatePasswordStrength(v);
  if (strength.isCommon) {
    return "This password is too common. Choose a more unique password.";
  }
  return null;
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const emailErr = validateEmailField(email);
  if (emailErr) errors.email = emailErr;
  if (!String(password || "")) errors.password = "Password is required.";
  return errors;
}

export function validateRegisterForm({
  fullName,
  username,
  email,
  password,
  confirmPassword,
  acceptedTerms,
}) {
  const errors = {};
  const nameErr = validateFullNameField(fullName);
  if (nameErr) errors.fullName = nameErr;

  const userErr = validateUsernameField(username);
  if (userErr) errors.username = userErr;

  const emailErr = validateEmailField(email);
  if (emailErr) errors.email = emailErr;

  const passErr = validatePasswordPolicy(password);
  if (passErr) errors.password = passErr;

  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (!acceptedTerms) {
    errors.acceptedTerms = "You must accept the Terms of Service and Privacy Policy.";
  }
  return errors;
}

export function validateResetPasswordForm({ password, confirmPassword }) {
  const errors = {};
  const passErr = validatePasswordPolicy(password);
  if (passErr) errors.password = passErr;
  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your new password.";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }
  return errors;
}

export function validateOnboardingForm({ fullName, username, acceptedTerms }) {
  const errors = {};
  const nameErr = validateFullNameField(fullName);
  if (nameErr) errors.fullName = nameErr;

  const userErr = validateUsernameField(username);
  if (userErr) errors.username = userErr;

  if (!acceptedTerms) {
    errors.acceptedTerms = "Please accept the Terms of Service and Privacy Policy to continue.";
  }
  return errors;
}
