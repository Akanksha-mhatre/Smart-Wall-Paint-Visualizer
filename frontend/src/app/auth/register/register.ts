
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  error = '';

  constructor(private router: Router) {}

  register(): void {
    this.error = '';

    if (!this.name || !this.email || !this.password || !this.confirmPassword) {
      this.error = 'Please fill in all fields.';
      return;
    }

    if (this.password.length < 6) {
      this.error = 'Password must contain at least 6 characters.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }

    const users = JSON.parse(localStorage.getItem('smartPaintUsers') || '[]');

    if (users.some((user: any) => user.email === this.email)) {
      this.error = 'This email is already registered.';
      return;
    }

    users.push({
      name: this.name,
      email: this.email,
      password: this.password
    });

    localStorage.setItem('smartPaintUsers', JSON.stringify(users));
    alert('Registration successful! Please log in.');
    this.router.navigate(['/login']);
  }
}