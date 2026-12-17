
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface Point {
  x: number;
  y: number;
}

@Component({
  selector: 'app-paint',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <header>
        <button class="back" (click)="goBack()">← Dashboard</button>
        <h1>SmartPaint Visualizer</h1>
        <p>Upload your room, select a wall and try new colours.</p>
      </header>

      <section class="panel">
        <h2>1. Upload Your Room</h2>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          (change)="onUpload($event)"
        />
      </section>

      <section class="panel" *ngIf="roomImage">
        <h2>2. Select Your Wall</h2>
        <p>Click Select Wall, then click at least three points around the wall.</p>

        <div class="buttons">
          <button (click)="startSelection()">Select Wall</button>
          <button (click)="undoPoint()" [disabled]="points.length === 0">Undo Point</button>
          <button (click)="clearSelection()">Clear</button>
          <button (click)="finishSelection()" [disabled]="points.length < 3">
            Finish Selection
          </button>
        </div>

        <p class="status">{{ message }}</p>

        <div class="preview">
          <canvas
            #roomCanvas
            [hidden]="isApplied"
            (click)="addPoint($event)"
          ></canvas>

          <img
            *ngIf="isApplied && !showOriginal"
            [src]="paintedImage"
            alt="Painted room"
          />

          <img
            *ngIf="isApplied && showOriginal"
            [src]="roomImage"
            alt="Original room"
          />
        </div>
      </section>

      <section class="panel" *ngIf="roomImage">
        <h2>3. Choose Your Paint Colour</h2>

        <div class="colour-row">
          <input type="color" [(ngModel)]="selectedColor"
            (input)="resetPaint()" />
          <span>{{ selectedColor }}</span>
        </div>

        <div class="swatches">
          <button *ngFor="let colour of colours"
            [style.background]="colour"
            (click)="chooseColour(colour)"
            [title]="colour">
          </button>
        </div>

        <label>Colour opacity: {{ opacity }}%</label>
        <input type="range" min="10" max="100"
          [(ngModel)]="opacity" />

        <div class="buttons">
          <button class="primary" (click)="applyPaint()"
            [disabled]="!selectionFinished">
            Apply Colour
          </button>

          <button (click)="toggleBeforeAfter()" [disabled]="!isApplied">
            {{ showOriginal ? 'Show After' : 'Show Before' }}
          </button>

          <button (click)="download()" [disabled]="!isApplied">
            Download Design
          </button>
        </div>
      </section>
    </div>
  `,
  styles: [`
    * { box-sizing: border-box; }

    .page {
      min-height: 100vh;
      padding: 30px;
      background: #f4f6fb;
      color: #222;
      font-family: Arial, sans-serif;
    }

    header { margin-bottom: 25px; }
    h1 { color: #173b69; margin-bottom: 8px; }
    h2 { color: #173b69; font-size: 20px; }

    .panel {
      background: white;
      padding: 24px;
      margin: 20px 0;
      border-radius: 12px;
      box-shadow: 0 2px 10px #00000010;
    }

    button {
      border: 0;
      padding: 11px 17px;
      border-radius: 6px;
      background: #e3e9f2;
      cursor: pointer;
      margin: 5px;
    }

    button:disabled { opacity: .45; cursor: not-allowed; }
    .primary, .back { background: #174b83; color: white; }

    .buttons { display: flex; flex-wrap: wrap; gap: 5px; }
    .preview {
      margin-top: 18px;
      width: 100%;
      background: #eee;
      border-radius: 8px;
      overflow: hidden;
    }

    canvas, .preview img {
      display: block;
      width: 100%;
      height: auto;
    }

    canvas { cursor: crosshair; }
    canvas[hidden] { display: none; }

    .status { color: #174b83; font-weight: bold; }
    .colour-row { display: flex; align-items: center; gap: 12px; }
    .colour-row input { width: 65px; height: 45px; }
    .swatches { display: flex; flex-wrap: wrap; gap: 10px; margin: 15px 0; }
    .swatches button { width: 35px; height: 35px; border: 1px solid #aaa; }
    input[type="range"] { display: block; width: 100%; margin: 15px 0; }

    @media(max-width: 600px) {
      .page { padding: 15px; }
      .panel { padding: 15px; }
    }
  `]
})
export class Paint {
  roomImage: string | null = null;
  paintedImage: string | null = null;

  selectedColor = '#8fa9c7';
  opacity = 70;

  colours = [
    '#8fa9c7', '#e6c9a8', '#d6b4d0',
    '#a8c9a5', '#f1d36b', '#d98b80',
    '#ffffff', '#777777', '#294c72'
  ];

  points: Point[] = [];
  selectionFinished = false;
  isSelecting = false;
  isApplied = false;
  showOriginal = false;
  message = 'Upload a room image to begin.';

  private originalImage: HTMLImageElement | null = null;

  constructor(private router: Router) {}

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  onUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please choose an image file.');
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        this.roomImage = reader.result as string;
        this.originalImage = img;
        this.paintedImage = null;
        this.points = [];
        this.selectionFinished = false;
        this.isSelecting = false;
        this.isApplied = false;
        this.showOriginal = false;
        this.message = 'Image uploaded. Click Select Wall to begin.';

        setTimeout(() => this.drawCanvas(), 100);
      };

      img.onerror = () => alert('Could not load this image.');
      img.src = reader.result as string;
    };

    reader.readAsDataURL(file);
  }

  private drawCanvas(): void {
    const canvas = document.querySelector(
      'canvas'
    ) as HTMLCanvasElement | null;

    if (!canvas || !this.originalImage) return;

    canvas.width = this.originalImage.naturalWidth;
    canvas.height = this.originalImage.naturalHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(this.originalImage, 0, 0);

    if (!this.points.length) return;

    ctx.beginPath();
    ctx.moveTo(this.points[0].x, this.points[0].y);

    for (let i = 1; i < this.points.length; i++) {
      ctx.lineTo(this.points[i].x, this.points[i].y);
    }

    if (this.selectionFinished) {
      ctx.closePath();
      ctx.fillStyle = 'rgba(0,130,255,0.2)';
      ctx.fill();
    }

    ctx.strokeStyle = '#008cff';
    ctx.lineWidth = Math.max(3, canvas.width / 400);
    ctx.stroke();

    for (const point of this.points) {
      ctx.beginPath();
      ctx.arc(point.x, point.y, Math.max(5, canvas.width / 250),
        0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();
      ctx.strokeStyle = '#008cff';
      ctx.stroke();
    }
  }

  startSelection(): void {
    if (!this.originalImage) return;

    this.points = [];
    this.isSelecting = true;
    this.selectionFinished = false;
    this.isApplied = false;
    this.paintedImage = null;
    this.message = 'Click around the wall boundary.';
    setTimeout(() => this.drawCanvas(), 50);
  }

  addPoint(event: MouseEvent): void {
    if (!this.isSelecting) return;

    const canvas = event.currentTarget as HTMLCanvasElement;
    const rect = canvas.getBoundingClientRect();

    this.points.push({
      x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height
    });

    this.drawCanvas();
  }

  undoPoint(): void {
    this.points.pop();
    this.drawCanvas();
  }

  clearSelection(): void {
    this.points = [];
    this.isSelecting = false;
    this.selectionFinished = false;
    this.isApplied = false;
    this.paintedImage = null;
    this.message = 'Selection cleared.';
    setTimeout(() => this.drawCanvas(), 50);
  }

  finishSelection(): void {
    if (this.points.length < 3) return;

    this.isSelecting = false;
    this.selectionFinished = true;
    this.message = 'Wall selected. Choose a colour and apply it.';
    this.drawCanvas();
  }

  chooseColour(colour: string): void {
    this.selectedColor = colour;
    this.resetPaint();
  }

  resetPaint(): void {
    this.isApplied = false;
    this.paintedImage = null;
    this.showOriginal = false;
    setTimeout(() => this.drawCanvas(), 50);
  }

  applyPaint(): void {
    if (!this.originalImage || !this.selectionFinished) return;

    const canvas = document.createElement('canvas');
    canvas.width = this.originalImage.naturalWidth;
    canvas.height = this.originalImage.naturalHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(this.originalImage, 0, 0);
    ctx.beginPath();
    ctx.moveTo(this.points[0].x, this.points[0].y);

    for (let i = 1; i < this.points.length; i++) {
      ctx.lineTo(this.points[i].x, this.points[i].y);
    }

    ctx.closePath();
    ctx.clip();

    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = Number(this.opacity) / 100;
    ctx.fillStyle = this.selectedColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    this.paintedImage = canvas.toDataURL('image/png');
    this.isApplied = true;
    this.showOriginal = false;
    this.message = 'Colour applied to the selected area.';
  }

  toggleBeforeAfter(): void {
    this.showOriginal = !this.showOriginal;
  }

  download(): void {
    if (!this.paintedImage) return;

    const link = document.createElement('a');
    link.href = this.paintedImage;
    link.download = 'SmartPaint-Design.png';
    link.click();
  }
}
