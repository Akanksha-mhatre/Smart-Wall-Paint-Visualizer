import { RouterOutlet } from '@angular/router';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface WallPoint {
  x: number;
  y: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  roomImage: string | null = null;
  previewImage: string | null = null;

  selectedColor = '#8fa9c7';
  opacity = 70;
  designType = 'Single Tone';

  isSelecting = false;
  selectionFinished = false;
  isColorApplied = false;
  isProcessing = false;
  showOriginal = false;

  processingMessage = '';

  points: WallPoint[] = [];

  private originalImage: HTMLImageElement | null = null;
  private paintedImage: string | null = null;

  // Upload image
  onImageUpload(event: Event): void {

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image.');
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {

      const image = new Image();

      image.onload = () => {

        this.roomImage = reader.result as string;
        this.originalImage = image;

        this.previewImage = null;
        this.paintedImage = null;

        this.points = [];
        this.isSelecting = false;
        this.selectionFinished = false;
        this.isColorApplied = false;
        this.showOriginal = false;

        this.processingMessage = '';

        setTimeout(() => this.drawCanvas(), 0);
      };

      image.onerror = () => {
        alert('Unable to load this image.');
      };

      image.src = reader.result as string;
    };

    reader.onerror = () => {
      alert('Unable to read the selected image.');
    };

    reader.readAsDataURL(file);
  }

  // Start selecting a wall
  startSelection(): void {

    if (!this.originalImage) {
      alert('Please upload a room image first.');
      return;
    }

    this.points = [];
    this.isSelecting = true;
    this.selectionFinished = false;
    this.isColorApplied = false;
    this.previewImage = null;
    this.paintedImage = null;

    this.showOriginal = false;
    this.processingMessage = 'Click around the wall boundary.';

    this.drawCanvas();
  }

  // Handle clicks on the image
  addPoint(event: MouseEvent): void {

    if (!this.isSelecting || !this.originalImage) return;

    const canvas = event.currentTarget as HTMLCanvasElement;
    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left) *
      (canvas.width / rect.width);

    const y = (event.clientY - rect.top) *
      (canvas.height / rect.height);

    this.points.push({ x, y });

    this.drawCanvas();
  }

  // Undo last point
  undoPoint(): void {

    if (this.points.length > 0) {
      this.points.pop();
      this.drawCanvas();
    }
  }

  // Clear selection
  clearSelection(): void {

    this.points = [];
    this.isSelecting = false;
    this.selectionFinished = false;
    this.isColorApplied = false;
    this.previewImage = null;
    this.paintedImage = null;

    this.processingMessage = '';

    this.drawCanvas();
  }

  // Finish polygon selection
  finishSelection(): void {

    if (this.points.length < 3) {
      alert('Please select at least three points around the wall.');
      return;
    }

    this.isSelecting = false;
    this.selectionFinished = true;

    this.processingMessage =
      'Wall selected. Choose a colour and apply it.';

    this.drawCanvas();
  }

  // Select colour
  selectColor(color: string): void {

    this.selectedColor = color;
    this.isColorApplied = false;
    this.previewImage = null;
    this.paintedImage = null;
    this.showOriginal = false;

    this.drawCanvas();
  }

  // Change opacity
  changeOpacity(event: Event): void {

    const input = event.target as HTMLInputElement;

    this.opacity = Number(input.value);

    this.isColorApplied = false;
    this.previewImage = null;
    this.paintedImage = null;
    this.showOriginal = false;
  }

  // Change design type
  changeDesign(event: Event): void {

    const input = event.target as HTMLSelectElement;

    this.designType = input.value;
  }

  // Draw original image and selection
  private drawCanvas(): void {

    const canvas = document.getElementById(
      'roomCanvas'
    ) as HTMLCanvasElement | null;

    if (!canvas || !this.originalImage) return;

    canvas.width = this.originalImage.naturalWidth;
    canvas.height = this.originalImage.naturalHeight;

    const context = canvas.getContext('2d');

    if (!context) return;

    context.clearRect(0, 0, canvas.width, canvas.height);

    context.drawImage(this.originalImage, 0, 0);

    if (this.points.length === 0) return;

    context.save();

    context.beginPath();

    context.moveTo(this.points[0].x, this.points[0].y);

    for (let i = 1; i < this.points.length; i++) {
      context.lineTo(this.points[i].x, this.points[i].y);
    }

    if (this.selectionFinished) {
      context.closePath();
      context.fillStyle = 'rgba(30, 144, 255, 0.20)';
      context.fill();
    }

    context.strokeStyle = '#00a6ff';
    context.lineWidth = Math.max(3, canvas.width / 400);
    context.setLineDash([10, 6]);
    context.stroke();

    context.setLineDash([]);

    for (const point of this.points) {

      context.beginPath();
      context.arc(
        point.x,
        point.y,
        Math.max(5, canvas.width / 250),
        0,
        Math.PI * 2
      );

      context.fillStyle = '#ffffff';
      context.fill();

      context.strokeStyle = '#007bff';
      context.lineWidth = 3;
      context.stroke();
    }

    context.restore();
  }

  // Apply colour to selected wall only
  async applyColor(): Promise<void> {

    if (!this.originalImage) {
      alert('Please upload a room image first.');
      return;
    }

    if (!this.selectionFinished || this.points.length < 3) {
      alert('Please select a wall and finish the selection first.');
      return;
    }

    if (this.isProcessing) return;

    this.isProcessing = true;

    try {

      const canvas = document.createElement('canvas');

      canvas.width = this.originalImage.naturalWidth;
      canvas.height = this.originalImage.naturalHeight;

      const context = canvas.getContext('2d');

      if (!context) {
        throw new Error('Unable to create image canvas.');
      }

      // Draw original photograph
      context.drawImage(this.originalImage, 0, 0);

      // Create wall boundary
      context.beginPath();

      context.moveTo(this.points[0].x, this.points[0].y);

      for (let i = 1; i < this.points.length; i++) {
        context.lineTo(this.points[i].x, this.points[i].y);
      }

      context.closePath();

      // Restrict painting to selected polygon
      context.clip();

      // Preserve original image texture
      context.globalCompositeOperation = 'color';
      context.globalAlpha = this.opacity / 100;
      context.fillStyle = this.selectedColor;

      context.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

      // Reset canvas settings
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';

      // Store painted image
      this.paintedImage = canvas.toDataURL('image/png');
      this.previewImage = this.paintedImage;

      this.isColorApplied = true;
      this.showOriginal = false;

      this.processingMessage =
        'Colour successfully applied to selected wall!';

    } catch (error) {

      console.error('Paint error:', error);

      this.processingMessage = 'Unable to apply colour.';

      alert('Unable to apply colour. Please try again.');

    } finally {

      this.isProcessing = false;

    }
  }

  // Before and After
  toggleBeforeAfter(): void {

    if (!this.paintedImage) {
      alert('Please apply a colour first.');
      return;
    }

    this.showOriginal = !this.showOriginal;
  }

  // Save design
  saveDesign(): void {

    if (!this.paintedImage) {
      alert('Please apply a colour first.');
      return;
    }

    try {

      const design = {
        image: this.paintedImage,
        color: this.selectedColor,
        opacity: this.opacity,
        designType: this.designType,
        savedAt: new Date().toISOString()
      };

      localStorage.setItem(
        'smartPaintSavedDesign',
        JSON.stringify(design)
      );

      alert('Design saved successfully!');

    } catch (error) {

      console.error(error);

      alert('Unable to save design. Browser storage may be full.');

    }
  }

  // Download design
  downloadDesign(): void {

    if (!this.paintedImage) {
      alert('Please apply a colour first.');
      return;
    }

    const link = document.createElement('a');

    link.href = this.paintedImage;
    link.download = 'SmartPaint-Design.png';

    link.click();
  }

}
