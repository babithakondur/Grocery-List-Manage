import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ToastService, ToastMessage } from '../../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="visible" 
         [@fadeInOut]
         class="toast toast-{{ toast.type }}"
         role="alert">
      <div class="toast-content">
        <span class="material-icons toast-icon">
          {{ getIconForType(toast.type) }}
        </span>
        <span class="toast-message">{{ toast.message }}</span>
      </div>
    </div>
  `,
  styles: [`
    .toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      padding: 12px 16px;
      min-width: 280px;
      max-width: 350px;
      background-color: white;
      border-radius: var(--border-radius-sm);
      box-shadow: var(--shadow-md);
      z-index: 1000;
      display: flex;
      flex-direction: column;
    }
    
    .toast-content {
      display: flex;
      align-items: center;
    }
    
    .toast-icon {
      margin-right: 12px;
    }
    
    .toast-success {
      border-left: 4px solid var(--success-color);
    }
    .toast-success .toast-icon {
      color: var(--success-color);
    }
    
    .toast-error {
      border-left: 4px solid var(--error-color);
    }
    .toast-error .toast-icon {
      color: var(--error-color);
    }
    
    .toast-warning {
      border-left: 4px solid var(--warning-color);
    }
    .toast-warning .toast-icon {
      color: var(--warning-color);
    }
    
    .toast-info {
      border-left: 4px solid var(--secondary-color);
    }
    .toast-info .toast-icon {
      color: var(--secondary-color);
    }
    
    .toast-message {
      font-size: 0.9rem;
    }
  `],
  animations: [
    // Define animations here using Angular animations
  ]
})
export class ToastComponent implements OnInit, OnDestroy {
  visible = false;
  toast: ToastMessage = { type: 'info', message: '' };
  private subscription: Subscription | null = null;
  private timeout: any;

  constructor(private toastService: ToastService) {}

  ngOnInit(): void {
    this.subscription = this.toastService.toasts$.subscribe(toast => {
      this.showToast(toast);
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.timeout) {
      clearTimeout(this.timeout);
    }
  }

  private showToast(toast: ToastMessage): void {
    // Clear any existing timeout
    if (this.timeout) {
      clearTimeout(this.timeout);
    }

    // Set the new toast and make it visible
    this.toast = toast;
    this.visible = true;

    // Auto-hide after the specified duration
    const duration = toast.duration || 3000;
    this.timeout = setTimeout(() => {
      this.visible = false;
    }, duration);
  }

  getIconForType(type: string): string {
    switch (type) {
      case 'success':
        return 'check_circle';
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      case 'info':
      default:
        return 'info';
    }
  }
}