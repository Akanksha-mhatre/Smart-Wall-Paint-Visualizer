
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-saved-designs',
  standalone: true,
  imports: [CommonModule],
  template: `
    <main style="padding:30px;font-family:Arial">
      <h1>Saved Designs</h1>
      <p>Your saved room designs appear here.</p>

      <div *ngIf="savedImage; else empty">
        <img [src]="savedImage" alt="Saved room design"
             style="width:100%;max-width:600px;border-radius:12px">

        <p>Colour: {{ savedColor }}</p>
        <p>Opacity: {{ savedOpacity }}%</p>
      </div>

      <ng-template #empty>
        <p>No designs saved yet. Visit Paint Visualizer and save a design.</p>
      </ng-template>

      <button (click)="goToPaint()">Create Design</button>
      <button (click)="goToDashboard()">Back to Dashboard</button>
    </main>
  `
})
export class SavedDesigns implements OnInit {
  savedImage: string | null = null;
  savedColor = '';
  savedOpacity = 0;

  constructor(private router: Router) {}

  ngOnInit() {
    const data = localStorage.getItem('smartPaintSavedDesign');

    if (data) {
      try {
        const design = JSON.parse(data);
        this.savedImage = design.image;
        this.savedColor = design.color;
        this.savedOpacity = design.opacity;
      } catch {
        this.savedImage = null;
      }
    }
  }

  goToPaint() {
    this.router.navigate(['/paint']);
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }
}
