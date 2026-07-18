import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, throwError } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { catchError, map } from 'rxjs/operators';
import { Token } from './token';
import {RegisterRequest, LoginRequest, AuthResponse, RegisterResponse} from '../models/users';




@Injectable({
  providedIn: 'root'
})
export class Auth {
  private apiUrl = 'https://trinityserver-j65k.onrender.com'; 
  private registerUrl = `${this.apiUrl}/auth/register`;
  private loginUrl = `${this.apiUrl}/auth/login`;
  private profileUrl = `${this.apiUrl}/auth/users/{userId}`;
  //private currentUserSubject = new BehaviorSubject<User | null>(null);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private accessToken: string | null = null;
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());

  isAuthenticated$ = this.isAuthenticatedSubject.asObservable();


  constructor(
    private http: HttpClient, 
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: any,
    private tokenService: Token
  ) {
    // Remove or implement checkSession
    // this.checkSession().subscribe();
  }

  doctorregister(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<AuthResponse>(this.registerUrl, data).pipe(
      tap((response) => console.log('Registration successful:', response)),
      catchError(error => {
        this.loadingSubject.next(false);
        return throwError(() => error);
      }),
      tap(() => this.loadingSubject.next(false))
    );
    
  }
  doctorlogin(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.loginUrl, data).pipe(
      tap((res) => {
        console.log('Raw login response:', JSON.stringify(res));
        const token = this.tokenService.setToken(res);
        const role = this.tokenService.setRole(res);
        console.log('Login token saved:', !!token, token ? token.substring(0, 20) + '...' : 'none');
        console.log('Login role saved:', role);
        this.isAuthenticatedSubject.next(!!token);
      }),
      map((res) => {
        if (!res) {
          throw new Error('No response body');
        }
        return res;
      }),
      catchError((err) =>
        throwError(() => new Error(err.error?.message || 'login failed'))
      ),
    );
  }

  
  doctorProfile(): Observable<any> {
    return this.http.get<any>(this.profileUrl).pipe(
      tap(response => {
        console.log('Profile fetched successfully:', response);
      }),
      map(response => response.data),
      catchError(error => {
        console.error('Error fetching profile:', error);
        return throwError(() => error);
      })
    );
  }

  logout(): void {
    if(isPlatformBrowser(this.platformId)){
      this.getStorage()?.removeItem('token');
      this.getStorage()?.removeItem('role');
      this.isAuthenticatedSubject.next(false);
      this.router.navigate(['/login']);
    }
  }

  isAuthenticated(): boolean{
    return !!this.tokenService.getToken();
  }
  private hasToken(): boolean{
    return !!this.getStorage()?.getItem('token');
  }
  getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  return localStorage;
  }
}
