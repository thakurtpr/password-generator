export const generateLocalPassword = (
  length: number,
  hasUpper: boolean,
  hasLower: boolean,
  hasNumbers: boolean,
  hasSymbols: boolean
): string => {
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";
  const symbols = "!@#$%^&*()_+~`|}{[]:;?><,./-=";

  let charSet = "";
  if (hasUpper) charSet += upper;
  if (hasLower) charSet += lower;
  if (hasNumbers) charSet += numbers;
  if (hasSymbols) charSet += symbols;

  if (charSet === "") return "";

  const randomValues = new Uint32Array(length);
  crypto.getRandomValues(randomValues);

  let password = "";
  for (let i = 0; i < length; i++) {
    password += charSet[randomValues[i] % charSet.length];
  }

  return password;
};

export const calculateStrength = (password: string): number => {
  let score = 0;
  if (!password) return 0;

  if (password.length > 8) score += 1;
  if (password.length > 12) score += 1;
  if (/[A-Z]/.test(password)) score += 0.5;
  if (/[a-z]/.test(password)) score += 0.5;
  if (/[0-9]/.test(password)) score += 0.5;
  if (/[^A-Za-z0-9]/.test(password)) score += 0.5;

  return Math.min(Math.floor(score), 4);
};

export const getStrengthLabel = (score: number): { label: string; color: string } => {
  switch (score) {
    case 0:
    case 1:
      return { label: 'Weak', color: 'text-brand-danger' };
    case 2:
      return { label: 'Fair', color: 'text-brand-warning' };
    case 3:
      return { label: 'Good', color: 'text-brand-accent' };
    case 4:
      return { label: 'Strong', color: 'text-brand-success' };
    default:
      return { label: 'Unknown', color: 'text-gray-400' };
  }
};
