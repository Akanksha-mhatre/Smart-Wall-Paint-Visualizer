
import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-projects',
  standalone: true,
  template: `
    <main style="padding:30px;font-family:Arial">
      <h1>My Projects</h1>
      <p>Welcome to your SmartPaint workspace.</p>

      <div style="padding:20px;border:1px solid #ddd;border-radius:12px;margin:20px 0">
        <h2>Smart Wall Paint Visualizer</h2>
        <p>Upload a room image and try different wall colours.</p>
        <button (click)="goToPaint()">Create New Design</button>
      </div>

      <button (click)="goToDashboard()">Back to Dashboard</button>
    </main>
  `
})
export class Projects {
  constructor(private router: Router) {}

  goToPaint() {
    this.router.navigate(['/paint']);
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }
}
