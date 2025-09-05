import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dialog-backdrop" *ngIf="visible" (click)="onBackdropClick($event)">
      <div class="dialog-container" role="dialog" aria-modal="true">
        <div class="dialog-header">
          <h2 class="dialog-title">{{ title }}</h2>
        </div>
        <div class="dialog-content">
          <p>{{ message }}</p>
        </div>
        <div class="dialog-footer">
          <button class="btn-text" (click)="onCancel()">{{ cancelText }}</button>
          <button 
            class="btn-primary" 
            [class.btn-danger]="isDelete" 
            (click)="onConfirm()">
            {{ confirmText }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dialog-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.2s ease-out;
    }
    
    .dialog-container {
      background-color: white;
      border-radius: var(--border-radius-md);
      box-shadow: var(--shadow-lg);
      width: 100%;
      max-width: 400px;
      animation: scaleIn 0.2s ease-out;
    }
    
    .dialog-header {
      padding: var(--spacing-md);
      border-bottom: 1px solid var(--divider-color);
    }
    
    .dialog-title {
      margin: 0;
      font-size: 1.25rem;
    }
    
    .dialog-content {
      padding: var(--spacing-md);
    }
    
    .dialog-footer {
      padding: var(--spacing-md);
      border-top: 1px solid var(--divider-color);
      display: flex;
      justify-content: flex-end;
      gap: var(--spacing-sm);
    }
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    @keyframes scaleIn {
      from { transform: scale(0.9); }
      to { transform: scale(1); }
    }
  `]
})
export class ConfirmDialogComponent {
  @Input() visible = false;
  @Input() title = 'Confirm';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() confirmText = 'Confirm';
  @Input() cancelText = 'Cancel';
  @Input() isDelete = false;
  
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  
  onConfirm(): void {
    this.confirm.emit();
  }
  
  onCancel(): void {
    this.cancel.emit();
  }
  
  onBackdropClick(event: MouseEvent): void {
    // Only close if the actual backdrop was clicked (not the dialog content)
    if ((event.target as HTMLElement).classList.contains('dialog-backdrop')) {
      this.cancel.emit();
    }
  }
}