import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GroceryService } from '../../services/grocery.service';
import { LoadingComponent } from '../shared/loading/loading.component';
import { EmptyStateComponent } from '../shared/empty-state/empty-state.component';
import { Observable } from 'rxjs';
import { GroceryItem } from '../../models/grocery-item.model';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    LoadingComponent,
    EmptyStateComponent
  ],
  template: `
    <div class="dashboard">
      <header class="page-header">
        <h1>Dashboard</h1>
        <a routerLink="/add" class="btn-primary">Add Item</a>
      </header>
      
      <app-loading *ngIf="loading"></app-loading>
      
      <ng-container *ngIf="!loading">
        <!-- Summary Cards -->
        <div class="summary-cards">
          <div class="card summary-card">
            <span class="material-icons summary-icon">shopping_cart</span>
            <div class="summary-content">
              <h3>Total Items</h3>
              <p class="summary-count">{{ stats?.total || 0 }}</p>
            </div>
          </div>
          
          <div class="card summary-card">
            <span class="material-icons summary-icon">pending</span>
            <div class="summary-content">
              <h3>Pending</h3>
              <p class="summary-count">{{ stats?.pending || 0 }}</p>
            </div>
          </div>
          
          <div class="card summary-card">
            <span class="material-icons summary-icon">check_circle</span>
            <div class="summary-content">
              <h3>Purchased</h3>
              <p class="summary-count">{{ stats?.purchased || 0 }}</p>
            </div>
          </div>
          
          <div class="card summary-card" *ngIf="stats?.urgent">
            <span class="material-icons summary-icon urgent">priority_high</span>
            <div class="summary-content">
              <h3>Urgent</h3>
              <p class="summary-count">{{ stats?.urgent || 0 }}</p>
            </div>
          </div>
        </div>
        
        <!-- Urgent Items Section -->
        <section class="section" *ngIf="urgentItems?.length">
          <h2>Urgent Items</h2>
          <div class="urgent-items">
            <div class="card item-card urgent" *ngFor="let item of urgentItems">
              <div class="item-header">
                <h3>{{ item.name }}</h3>
                <span class="badge badge-accent">Urgent</span>
              </div>
              <p class="item-quantity">{{ item.quantity }} {{ item.unit }}</p>
              <div class="item-category" *ngIf="getCategoryName(item.categoryId) as category">
                <span class="badge" [style.background-color]="getCategoryColor(item.categoryId) + '33'"
                      [style.color]="getCategoryColor(item.categoryId)">
                  {{ category }}
                </span>
              </div>
              <div class="item-actions">
                <a [routerLink]="['/edit', item.id]" class="btn-text">Edit</a>
                <button class="btn-primary" (click)="markAsPurchased(item.id)">Purchase</button>
              </div>
            </div>
          </div>
        </section>
        
        <!-- Categories Section -->
        <section class="section" *ngIf="stats?.byCategory?.length">
          <h2>Categories</h2>
          <div class="categories-grid">
            <div class="card category-card" *ngFor="let cat of stats?.byCategory">
              <div class="category-header" [style.background-color]="cat.category.color + '33'">
                <h3>{{ cat.category.name }}</h3>
                <span class="badge" [style.background-color]="cat.category.color + '33'"
                      [style.color]="cat.category.color">
                  {{ cat.total }} items
                </span>
              </div>
              <div class="category-stats">
                <div class="stat">
                  <span class="stat-label">Pending</span>
                  <span class="stat-value">{{ cat.pending }}</span>
                </div>
                <div class="stat">
                  <span class="stat-label">Purchased</span>
                  <span class="stat-value">{{ cat.purchased }}</span>
                </div>
              </div>
              <a [routerLink]="['/list']" [queryParams]="{category: cat.category.id}" class="category-link">
                View Items
              </a>
            </div>
          </div>
        </section>
        
        <!-- Empty State -->
        <app-empty-state 
          *ngIf="!stats?.total"
          icon="shopping_basket"
          title="Your grocery list is empty"
          message="Start by adding items to your grocery list"
          actionLink="/add"
          actionText="Add First Item">
        </app-empty-state>
      </ng-container>
    </div>
  `,
  styles: [`
    .dashboard {
      padding: var(--spacing-md);
    }
    
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--spacing-lg);
    }
    
    .page-header h1 {
      margin: 0;
    }
    
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: var(--spacing-md);
      margin-bottom: var(--spacing-lg);
    }
    
    .summary-card {
      display: flex;
      align-items: center;
      padding: var(--spacing-md);
    }
    
    .summary-icon {
      font-size: 2.5rem;
      margin-right: var(--spacing-md);
      color: var(--primary-color);
    }
    
    .summary-icon.urgent {
      color: var(--accent-color);
    }
    
    .summary-content h3 {
      margin: 0;
      font-size: 1rem;
      color: var(--text-secondary);
    }
    
    .summary-count {
      font-size: 2rem;
      font-weight: 700;
      margin: 0;
    }
    
    .section {
      margin-bottom: var(--spacing-lg);
    }
    
    .section h2 {
      margin-bottom: var(--spacing-md);
      padding-bottom: var(--spacing-xs);
      border-bottom: 1px solid var(--divider-color);
    }
    
    .urgent-items {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: var(--spacing-md);
    }
    
    .item-card {
      display: flex;
      flex-direction: column;
    }
    
    .item-card.urgent {
      border-left: 4px solid var(--accent-color);
    }
    
    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--spacing-sm);
    }
    
    .item-header h3 {
      margin: 0;
      font-size: 1.1rem;
    }
    
    .item-quantity {
      margin-bottom: var(--spacing-sm);
      color: var(--text-secondary);
    }
    
    .item-category {
      margin-bottom: var(--spacing-sm);
    }
    
    .item-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: auto;
      gap: var(--spacing-sm);
    }
    
    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: var(--spacing-md);
    }
    
    .category-card {
      display: flex;
      flex-direction: column;
    }
    
    .category-header {
      padding: var(--spacing-sm);
      border-radius: var(--border-radius-sm);
      margin-bottom: var(--spacing-sm);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .category-header h3 {
      margin: 0;
      font-size: 1.1rem;
    }
    
    .category-stats {
      display: flex;
      justify-content: space-between;
      margin-bottom: var(--spacing-md);
    }
    
    .stat {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    
    .stat-label {
      font-size: 0.875rem;
      color: var(--text-secondary);
    }
    
    .stat-value {
      font-size: 1.25rem;
      font-weight: 700;
    }
    
    .category-link {
      align-self: flex-end;
      color: var(--secondary-color);
    }
    
    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--spacing-sm);
      }
      
      .summary-cards {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    
    @media (max-width: 480px) {
      .summary-cards {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  loading = true;
  stats: any = null;
  urgentItems: GroceryItem[] = [];
  categories: Category[] = [];
  
  constructor(private groceryService: GroceryService) {}
  
  ngOnInit(): void {
    // Load categories
    this.groceryService.getCategories().subscribe(categories => {
      this.categories = categories;
      
      // Load stats
      this.groceryService.getStatistics().subscribe(stats => {
        this.stats = stats;
        this.loading = false;
      });
      
      // Load urgent items
      this.groceryService.getItems().subscribe(items => {
        this.urgentItems = items.filter(item => item.urgent && !item.purchased);
      });
    });
  }
  
  getCategoryName(categoryId: string): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name : '';
  }
  
  getCategoryColor(categoryId: string): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.color : '#999';
  }
  
  markAsPurchased(itemId: string): void {
    this.groceryService.updateItem({ id: itemId, purchased: true }).subscribe(() => {
      // Refresh urgent items
      this.groceryService.getItems().subscribe(items => {
        this.urgentItems = items.filter(item => item.urgent && !item.purchased);
      });
      
      // Refresh stats
      this.groceryService.getStatistics().subscribe(stats => {
        this.stats = stats;
      });
    });
  }
}