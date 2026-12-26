import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { SessionStore } from '../../core/auth/session.store';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {

  private sessionStore = inject(SessionStore);
  private authService = inject(AuthService);
  private router = inject(Router);

  user$ = this.sessionStore.user$;

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}