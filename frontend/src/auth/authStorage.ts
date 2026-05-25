export type Me = {
  id: number;
  name: string;
  email: string;
  roles: string[];
};

const ACCESS_TOKEN_KEY = 'accessToken';
const ME_KEY = 'authMe';

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(token: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function getMe(): Me | null {
  const raw = localStorage.getItem(ME_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Me;
  } catch {
    return null;
  }
}

export function setMe(me: Me): void {
  localStorage.setItem(ME_KEY, JSON.stringify(me));
}

export function clearMe(): void {
  localStorage.removeItem(ME_KEY);
}

