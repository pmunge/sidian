import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { Token } from './token';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    @Inject(PLATFORM_ID) private platformId: any,
    private tokenService: Token
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const isPublicAuthRequest = req.url.includes('/auth/login') || req.url.includes('/auth/register');

    if (isPublicAuthRequest) {
      return next.handle(req);
    }

    let token: string | null = null;
    let role: string | null = null;

    if (isPlatformBrowser(this.platformId)) {
      token = this.tokenService.getToken();
      role = this.tokenService.getRole();
    }

    const headers: Record<string, string> = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      console.log('Token attached to request:', token.substring(0, 20) + '...');
    } else {
      console.log('No token found for request');
    }

    if (role) {
      headers['X-User-Role'] = role;
      headers['role'] = role;
      console.log('Role attached to request:', role);
    }

    if (Object.keys(headers).length) {
      req = req.clone({ setHeaders: headers });
    }

    return next.handle(req);
  }
}
