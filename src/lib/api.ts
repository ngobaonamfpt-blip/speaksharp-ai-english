export interface AccountUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher';
  createdAt?: string;
}

const TOKEN_KEY = 'speaksharp_session_token';
const USER_CACHE_KEY = 'speaksharp_cloud_user';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getSessionToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setSessionToken(token: string) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

export function getCachedUser(): AccountUser | null {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY);
    return raw ? (JSON.parse(raw) as AccountUser) : null;
  } catch {
    return null;
  }
}

export function setCachedUser(user: AccountUser | null) {
  try {
    if (user) localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_CACHE_KEY);
  } catch {
    // ignore
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getSessionToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(path, { ...options, headers });
  } catch {
    throw new ApiError(
      'Không kết nối được máy chủ tài khoản. Kiểm tra mạng hoặc thử lại sau.',
      0
    );
  }

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    // ignore non-json response
  }

  if (!res.ok) {
    const message =
      data && typeof data.error === 'string'
        ? data.error
        : res.status === 404
        ? 'Máy chủ chưa bật API tài khoản (hãy chạy bằng npm run dev hoặc npm start).'
        : 'Yêu cầu thất bại. Vui lòng thử lại.';
    throw new ApiError(message, res.status);
  }
  return data as T;
}

export function registerAccount(input: {
  name: string;
  email: string;
  password: string;
  role: 'student' | 'teacher';
}): Promise<{ token: string; user: AccountUser }> {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function loginAccount(input: {
  email: string;
  password: string;
}): Promise<{ token: string; user: AccountUser }> {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function fetchMe(): Promise<{ user: AccountUser }> {
  return request('/api/auth/me', { method: 'GET' });
}

export function logoutAccount(): Promise<{ ok: boolean }> {
  return request('/api/auth/logout', { method: 'POST', body: '{}' });
}

export function fetchCloudProgress(): Promise<{ progress: any; updatedAt: string | null }> {
  return request('/api/progress', { method: 'GET' });
}

export function pushCloudProgress(progress: any): Promise<{ ok: boolean; updatedAt: string }> {
  return request('/api/progress', {
    method: 'PUT',
    body: JSON.stringify({ progress }),
  });
}
