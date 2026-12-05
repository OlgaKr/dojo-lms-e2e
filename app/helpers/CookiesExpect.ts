import { expect } from '@playwright/test';
import { Cookies } from './Cookies';

export class CookiesExpect {
  constructor(private readonly cookies: Cookies) {}

  async expectSessionCookie(): Promise<string> {
    const sessionCookie = await this.cookies.getByName('dojo_session');

    if (!sessionCookie) {
      throw new Error('Session cookie was not found');
    }

    const { value, ...attributes } = sessionCookie;

    expect(attributes).toMatchObject({
      name: 'dojo_session',
      httpOnly: true,
      sameSite: 'Lax',
      secure: false,
      path: '/',
    });

    const isTokenValid = /^[a-f0-9]{64}$/.test(value);
    expect(isTokenValid).toBe(true);

    return value;
  }

  async expectSessionCookieAbsent(): Promise<void> {
    const sessionCookie = await this.cookies.getByName('dojo_session');
    expect(sessionCookie).toBeUndefined();
  }
}
