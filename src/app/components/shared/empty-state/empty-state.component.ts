import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="empty-state">
      <span class="material-icons empty-icon">{{ icon }}</span>
      <h3 class="empty-title">{{ title }}</h3>
      <p class="empty-message">{{ message }}</p>
      <a *ngIf="actionLink" [routerLink]="actionLink" class="btn-primary">{{ actionText }}</a>
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: var(--spacing-xl);
      background-color: var(--card-color);
      border-radius: var(--border-radius-md);
      box-shadow: var(--shadow-sm);
    }
    
    .empty-icon {
      font-size: 4rem;
      color: var(--text-disabled);
      margin-bottom: var(--spacing-md);
    }
    
    .empty-title {
      font-size: 1.5rem;
      margin-bottom: var(--spacing-sm);
      color: var(--text-primary);
    }
    
    .empty-message {
      color: var(--text-secondary);
      margin-bottom: var(--spacing-lg);
      max-width: 400px;
    }
    
    .btn-primary {
      padding: var(--spacing-sm) var(--spacing-md);
    }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'info';
  @Input() title = 'No data available';
  @Input() message = 'There are no items to display at the moment.';
  @Input() actionLink: string | null = null;
  @Input() actionText = 'Add Item';
}