import { Injectable } from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Observable, catchError, throwError} from 'rxjs';


export type  QueryParams = Record<string, string | number | boolean | null | undefined>;
@Injectable({
  providedIn: 'root'
})
export class HttpService {
  private readonly baseUrl = 'https://trinityserver-j65k.onrender.com';
  constructor(private http: HttpClient){}
  
  get<T>(endpoint: string, params?: QueryParams): Observable<T>{
    return this.http.get<T>(this.url(endpoint), {params: this.buildParams(params)})
                    .pipe(catchError(error => this.handleError(error)));

  }
  post<TResponse, TBody = unknown>(endpoint: string, body: TBody): Observable<TResponse>{
    return this.http
          .post<TResponse>(this.url(endpoint), body)
          .pipe(catchError(error => this.handleError(error)));
  }
  put<TResponse, TBody = unknown>(endpoint: string, body: TBody):Observable<TResponse>{
    return this.http.put<TResponse>(this.url(endpoint), body)
                    .pipe(catchError(error => this.handleError(error)));
  }
  delete<T>(endpoint: string): Observable<T>{
    return this.http.delete<T>(this.url(endpoint))
                    .pipe(catchError(error => this.handleError(error)));
  }
  private url(endpoint: string): string{
    return `${this.baseUrl}/${endpoint.replace(/^\/+/, '')}`;
  }
  private buildParams(params?: QueryParams): HttpParams{
    let httpParams = new HttpParams();
    if(!params){
      return httpParams;
    }
    Object.entries(params).forEach(([key, value]) =>{
       if(value !== null && value !== undefined && value !== ''){
        httpParams = httpParams.set(key, String(value));
       }
    });
    return httpParams;
  }
  private handleError(error: unknown): Observable<never>{
    console.error('API request failed: ', error);
    return throwError(() => error);
  }
  
}
