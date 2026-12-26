import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../../data/user.service';
import { UserResponse } from '../../../../../core/models/user.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css',
})
export class UserListComponent implements OnInit {
  private userService = inject(UserService);

  users: UserResponse[] = [];
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.userService.getAllUsers().subscribe({
      next: (response) => {
        this.users = response;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to load users.';
        this.loading = false;
      },
    });
  }
  deleteUser(userId: number): void {
    const confirmed = confirm('Are you sure you want to delete this user?');

    if (!confirmed) {
      return;
    }

    this.userService.deleteUser(userId).subscribe({
      next: (response) => {
        this.users = this.users.filter((user) => user.id !== userId);
        alert(response);
      },
      error: (error) => {
        alert(error.error?.message || 'Failed to delete user.');
      },
    });
  }
}
