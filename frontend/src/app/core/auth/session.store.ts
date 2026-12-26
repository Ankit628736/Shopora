import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { UserResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class SessionStore {

  private userSubject = new BehaviorSubject<UserResponse | null>(null);

  user$: Observable<UserResponse | null> = this.userSubject.asObservable();

  setUser(user: UserResponse): void {
    this.userSubject.next(user);
  }

  getUser(): UserResponse | null {
    return this.userSubject.value;
  }

  clearUser(): void {
    this.userSubject.next(null);
  }

  isLoggedIn(): boolean {
    return this.userSubject.value !== null;
  }

  isAdmin(): boolean {
    return this.userSubject.value?.role === 'ADMIN';
  }
}