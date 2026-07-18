import { Injectable, Inject, Optional, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class Token {

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    @Inject('SSR_TOKEN') @Optional() private ssrToken: string | null
  ){}

  getToken(): string | null{
    if(isPlatformBrowser(this.platformId)){
      const storage = this.getStorage();
      const token = this.findStoredToken(storage);

      if (token) {
        storage?.setItem('token', token);
      }

      return token;
    }

    return this.ssrToken;
  }

  getRole(): string | null{
    if(isPlatformBrowser(this.platformId)){
      const storage = this.getStorage();
      const storedRole = storage?.getItem('role') ?? null;

      if (storedRole) {
        return storedRole;
      }

      const roleFromToken = this.extractRoleFromToken(storage?.getItem('token') ?? null);

      if (roleFromToken) {
        storage?.setItem('role', roleFromToken);
      }

      return roleFromToken;
    }

    return null;
  }

  getTokenRole(): string | null {
    return this.extractRoleFromToken(this.getToken());
  }

  setToken(res: any): string |null{
    let token = this.normalizeTokenValue(this.extractAuthValue(res, 'token'));

    if (!token) {
      token = this.normalizeTokenValue(
        res?.headers?.get?.('Authorization')
        ?? res?.headers?.get?.('authorization')
        ?? res?.headers?.get?.('x-access-token')
        ?? res?.headers?.get?.('X-Access-Token')
      );
    }

    if(token && isPlatformBrowser(this.platformId)){
      this.getStorage()?.setItem('token', token);
    }

    return token;
  }

  setRole(res: any, fallbackRole: string | null = null): string |null{
    const role = this.extractAuthValue(res, 'role') ?? fallbackRole;
    if(role && isPlatformBrowser(this.platformId)){
      this.getStorage()?.setItem('role', role);
    }

    return role;
  }

  public getStorage(): Storage | null{
    if(typeof window === 'undefined') return null;
    return localStorage;
  }

  public getStrorage(): Storage | null{
    return this.getStorage();
  }

  private extractAuthValue(res: any, key: 'token' | 'role'): string | null {
    const body = res?.body ?? res;
    const data = body?.data ?? body;
    const user = data?.user ?? body?.user;
    const value = key === 'token'
      ? data?.token
        ?? data?.accessToken
        ?? data?.access_token
        ?? data?.jwt
        ?? data?.jwtToken
        ?? data?.bearerToken
        ?? data?.idToken
        ?? body?.token
        ?? body?.accessToken
        ?? body?.access_token
        ?? body?.jwt
        ?? body?.jwtToken
        ?? body?.bearerToken
        ?? body?.idToken
      : data?.role
        ?? body?.role
        ?? user?.role
        ?? data?.roles
        ?? body?.roles
        ?? user?.roles
        ?? data?.authorities
        ?? body?.authorities
        ?? user?.authorities;

    const authValue = this.normalizeAuthValue(value);

    if (authValue) {
      return authValue;
    }

    if (key === 'token') {
      return this.findTokenInObject(body);
    }

    if (key === 'role') {
      return this.extractRoleFromToken(this.extractAuthValue(res, 'token'));
    }

    return null;
  }

  private findTokenInObject(value: unknown): string | null {
    if (typeof value === 'string') {
      const token = this.normalizeTokenValue(value);
      return token && this.looksLikeJwt(token) ? token : null;
    }

    if (!value || typeof value !== 'object') {
      return null;
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        const token = this.findTokenInObject(item);

        if (token) {
          return token;
        }
      }

      return null;
    }

    const tokenKeys = new Set([
      'token',
      'authToken',
      'accessToken',
      'access_token',
      'jwt',
      'jwtToken',
      'bearerToken',
      'idToken'
    ]);

    for (const [objectKey, objectValue] of Object.entries(value)) {
      if (tokenKeys.has(objectKey)) {
        const token = this.normalizeTokenValue(
          typeof objectValue === 'string' ? objectValue : null
        );

        if (token) {
          return token;
        }
      }
    }

    for (const objectValue of Object.values(value)) {
      const token = this.findTokenInObject(objectValue);

      if (token) {
        return token;
      }
    }

    return null;
  }

  private extractRoleFromToken(token: string | null): string | null {
    if (!token || !isPlatformBrowser(this.platformId)) {
      return null;
    }

    try {
      const payload = token.split('.')[1];

      if (!payload) {
        return null;
      }

      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const paddedBase64 = base64.padEnd(base64.length + (4 - base64.length % 4) % 4, '=');
      const decodedPayload = JSON.parse(atob(paddedBase64));

      return this.normalizeAuthValue(
        decodedPayload?.role
        ?? decodedPayload?.roles
        ?? decodedPayload?.authorities
        ?? decodedPayload?.scope
      );
    } catch {
      return null;
    }
  }

  private normalizeAuthValue(value: unknown): string | null {
    if (Array.isArray(value)) {
      const roles = value
        .map(role => {
          if (typeof role === 'string') {
            return role;
          }

          if (role && typeof role === 'object') {
            const possibleRole = role as { authority?: unknown; role?: unknown; name?: unknown };
            return possibleRole.authority ?? possibleRole.role ?? possibleRole.name;
          }

          return null;
        })
        .map(role => typeof role === 'string' ? role : null)
        .filter((role): role is string => !!role?.trim());

      return roles.length ? roles.join(',') : null;
    }

    return typeof value === 'string' && value.trim() ? value : null;
  }

  private findStoredToken(storage: Storage | null): string | null {
    if (!storage) {
      return null;
    }

    const knownTokenKeys = [
      'token',
      'authToken',
      'accessToken',
      'access_token',
      'jwt',
      'jwtToken',
      'bearerToken',
      'idToken'
    ];

    for (const key of knownTokenKeys) {
      const token = this.normalizeTokenValue(storage.getItem(key));

      if (token) {
        return token;
      }
    }

    for (let index = 0; index < storage.length; index++) {
      const storageKey = storage.key(index);

      if (!storageKey) {
        continue;
      }

      const token = this.extractTokenFromStoredValue(storage.getItem(storageKey));

      if (token) {
        return token;
      }
    }

    return null;
  }

  private extractTokenFromStoredValue(value: string | null): string | null {
    const token = this.normalizeTokenValue(value);

    if (token && this.looksLikeJwt(token)) {
      return token;
    }

    if (!value) {
      return null;
    }

    try {
      const parsedValue = JSON.parse(value);
      const parsedToken = this.extractAuthValue(parsedValue, 'token');
      return this.normalizeTokenValue(parsedToken);
    } catch {
      return null;
    }
  }

  private looksLikeJwt(token: string): boolean {
    return token.split('.').length === 3;
  }

  private normalizeTokenValue(token: string | null): string | null {
    if (!token) {
      return null;
    }

    const cleanToken = token.trim();

    if (!cleanToken || cleanToken === 'null' || cleanToken === 'undefined') {
      return null;
    }

    return cleanToken.startsWith('Bearer ') ? cleanToken.slice(7).trim() : cleanToken;
  }
}
