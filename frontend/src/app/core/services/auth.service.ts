import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SessionStore } from '../auth/session.store';

import { API_CONFIG } from '../config/api.config';
import {
  LoginRequest,
  LoginResponse,
  UserRequest,
  UserResponse,
} from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = `${API_CONFIG.baseUrl}/users`;

  constructor(private http: HttpClient,private sessionStore: SessionStore) {
    const user = this.getUser();
    if (user) {
      this.sessionStore.setUser(user);
    }
  }

  register(user: UserRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>(this.apiUrl, user);
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials);
  }

  saveLoginData(response: LoginResponse): void {
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));

    this.sessionStore.setUser(response.user);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): UserResponse | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    this.sessionStore.clearUser();
  }

  getCurrentUser(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.apiUrl}/me`);
  }
}
