import { expect } from '@playwright/test';
import { Cookies } from './Cookies';

export class CookiesExpect {
  constructor(private readonly cookies: Cookies) {}

  async expectSessionCookie(): Promise<string> {
    const sessionCookie = await this.cookies.getByName('dojo_session');

    if (!sessionCookie) {
      throw new Error('Session cookie was not found');
    }

    expect(sessionCookie).toBeDefined();

    expect(sessionCookie).toMatchObject({
      name: 'dojo_session',
      value: expect.stringMatching(/^[a-f0-9]{64}$/),
      httpOnly: true,
      sameSite: 'Lax',
      secure: false,
      path: '/',
    });

    return sessionCookie.value;
  }
}
