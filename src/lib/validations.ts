export function isValidPhone(phone: string): boolean {
  return /^[0-9]{10}$/.test(phone.trim());
}

export function isValidPin(pin: string): boolean {
  return /^[0-9]{6}$/.test(pin.trim());
}

export function isRequired(value: string, min = 1): boolean {
  return value.trim().length >= min;
}

export function isValidEmail(email: string): boolean {
  if (!email.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidRating(rating: number): boolean {
  return Number.isInteger(rating) && rating >= 1 && rating <= 5;
}
