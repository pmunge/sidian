import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import { Token } from '../services/token';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const isPublicAuthRequest = req.url.includes('/auth/login') || req.url.includes('/auth/register');
  const platformId = inject(PLATFORM_ID);

  // Guard: localStorage only exists in the browser, not on the server
  if (!isPlatformBrowser(platformId)) {
    return next(req);  // SSR — skip token injection entirely
  }

  if (isPublicAuthRequest) {
    return next(req);
  }

  const tokenService = inject(Token);
  const token = tokenService.getToken();
  const role = tokenService.getRole();
  const tokenRole = tokenService.getTokenRole();

  console.log('Auth interceptor - URL:', req.url);
  console.log('Auth interceptor - Token available:', !!token);
  console.log('Auth interceptor - Role available:', !!role);
  console.log('Auth interceptor - Role inside token:', tokenRole);

  const storage = tokenService.getStorage();
  console.log('Auth interceptor - Storage available:', !!storage);
  console.log('Auth interceptor - Storage keys:', storage ? Object.keys(storage).slice(0, 20) : []);

  if (!token && !role) {
    console.log('No token or role available, sending request without auth headers');
    return next(req);
  }

  const headers: Record<string, string> = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    console.log('Adding Authorization header with token:', token.substring(0, 20) + '...');
  }

  if (role) {
    headers['X-User-Role'] = role;
    headers['role'] = role;
    console.log('Adding role header:', role);
  }

  const authReq = req.clone({
    setHeaders: headers
  });

  return next(authReq);
};
