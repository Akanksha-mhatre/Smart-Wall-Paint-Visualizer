
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {
  showAccount = false;

  constructor(private router: Router) {}

  openPaint() {
    this.router.navigate(['/paint']);
  }

  openProjects() {
    this.router.navigate(['/projects']);
  }

  openSavedDesigns() {
    this.router.navigate(['/saved-designs']);
  }

  openAccount() {
    this.showAccount = !this.showAccount;
  }

  logout() {
    this.router.navigate(['/login']);
  }
}


