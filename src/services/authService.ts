export type AuthProviderType = 'google' | 'password';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  company: string;
  role: string;
  provider: AuthProviderType;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
  issuedAt: string;
}

export class AuthServiceError extends Error {
  code: 'INVALID_INPUT' | 'INVALID_CREDENTIALS' | 'ACCOUNT_DISABLED' | 'NETWORK_ERROR';

  constructor(
    message: string,
    code: AuthServiceError['code'] = 'INVALID_CREDENTIALS'
  ) {
    super(message);
    this.name = 'AuthServiceError';
    this.code = code;
  }
}

export interface AuthAdapter {
  signInWithEmail(
    email: string,
    password: string,
    remember?: boolean
  ): Promise<AuthSession>;
  signInWithGoogle(remember?: boolean): Promise<AuthSession>;
  signOut(): Promise<void>;
  getStoredSession(): AuthSession | null;
}

const SESSION_KEY = 'solarpro_auth_session';

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function persistSession(session: AuthSession, remember: boolean) {
  try {
    const serialized = JSON.stringify(session);
    if (remember) {
      localStorage.setItem(SESSION_KEY, serialized);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, serialized);
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Solar Engineer';
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Mock authentication adapter matching Firebase/Supabase/Google Auth shapes.
 * Swap this implementation when connecting a live backend provider.
 */
class MockAuthService implements AuthAdapter {
  async signInWithEmail(
    email: string,
    password: string,
    remember = true
  ): Promise<AuthSession> {
    await delay(650);

    const normalizedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      throw new AuthServiceError(
        'Please enter a valid work email address.',
        'INVALID_INPUT'
      );
    }

    if (password.length < 6) {
      throw new AuthServiceError(
        'Password must be at least 6 characters long.',
        'INVALID_INPUT'
      );
    }

    if (normalizedEmail.startsWith('disabled@')) {
      throw new AuthServiceError(
        'This account is deactivated. Contact your workspace administrator.',
        'ACCOUNT_DISABLED'
      );
    }

    if (password === 'wrongpass' || password === 'invalid') {
      throw new AuthServiceError(
        'Incorrect email or password. Please verify your credentials.',
        'INVALID_CREDENTIALS'
      );
    }

    const isDefaultDemo = normalizedEmail === 'usman@solarpro.pk';
    const session: AuthSession = {
      user: {
        id: 'USR-001',
        name: isDefaultDemo ? 'Usman Farooq' : deriveNameFromEmail(normalizedEmail),
        email: normalizedEmail,
        company: 'Solar Pro Energy Solutions',
        role: 'Lead Solar Engineer',
        provider: 'password',
      },
      token: `mock-jwt-${Date.now()}`,
      issuedAt: new Date().toISOString(),
    };

    persistSession(session, remember);
    return session;
  }

  async signInWithGoogle(remember = true): Promise<AuthSession> {
    await delay(750);

    const session: AuthSession = {
      user: {
        id: 'USR-GOOGLE-001',
        name: 'Usman Farooq',
        email: 'usman@solarpro.pk',
        company: 'Solar Pro Energy Solutions',
        role: 'Lead Solar Engineer',
        provider: 'google',
      },
      token: `mock-google-oauth-${Date.now()}`,
      issuedAt: new Date().toISOString(),
    };

    persistSession(session, remember);
    return session;
  }

  async signOut(): Promise<void> {
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  getStoredSession(): AuthSession | null {
    try {
      const raw =
        localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthSession;
      if (!parsed?.user?.email) return null;
      return parsed;
    } catch {
      return null;
    }
  }
}

export const authService: AuthAdapter = new MockAuthService();
