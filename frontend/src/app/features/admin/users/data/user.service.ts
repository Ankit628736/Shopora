import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../../../../core/config/api.config';
import { UserResponse } from '../../../../core/models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);
  private apiUrl = `${API_CONFIG.baseUrl}/users`;

  getAllUsers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(this.apiUrl);
  }
  deleteUser(userId: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${userId}`, {
      responseType: 'text',
    });
  }
}
