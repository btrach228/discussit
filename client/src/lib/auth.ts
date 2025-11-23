export function getStoredEmail(): string | null {
  return localStorage.getItem('userEmail');
}

export function setStoredEmail(email: string): void {
  localStorage.setItem('userEmail', email);
}

export function clearStoredEmail(): void {
  localStorage.removeItem('userEmail');
}

export function isAuthenticated(): boolean {
  return !!getStoredEmail();
}
