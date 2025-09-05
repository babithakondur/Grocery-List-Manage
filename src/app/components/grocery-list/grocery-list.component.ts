import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { GroceryService } from '../../services/grocery.service';
import { ToastService } from '../../services/toast.service';
import { LoadingComponent } from '../shared/loading/loading.component';
import { EmptyStateComponent } from '../shared/empty-state/empty-state.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';
import { GroceryItem } from '../../models/grocery-item.model';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-grocery-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    LoadingComponent,
    EmptyStateComponent,
    ConfirmDialogComponent
  ],
  template: `
    <div class="grocery-list">
      <header class="page-header">
        <div class="page-title">
          <h1>Grocery List</h1>
          <p *ngIf="filteredItems.length">{{ filteredItems.length }} items</p>
        </div>
        <a routerLink="/add" class="btn-primary">Add Item</a>
      </header>
      
      <div class="filters">
        <div class="search-container">
          <span class="material-icons search-icon">search</span>
          <input 
            type="text" 
            class="search-input" 
            placeholder="Search items..." 
            [(ngModel)]="searchQuery"
            (input)="applyFilters()">
          <button 
            *ngIf="searchQuery" 
            class="clear-search" 
            (click)="clearSearch()">
            <span class="material-icons">close</span>
          </button>
        </div>
        
        <div class="filter-options">
          <select 
            class="filter-select" 
            [(ngModel)]="categoryFilter" 
            (change)="applyFilters()">
            <option value="">All Categories</option>
            <option *ngFor="let category of categories" [value]="category.id">
              {{ category.name }}
            </option>
          </select>
          
          <select 
            class="filter-select" 
            [(ngModel)]="statusFilter" 
            (change)="applyFilters()">
            <option value="">All Items</option>
            <option value="pending">Pending</option>
            <option value="purchased">Purchased</option>
          </select>
          
          <select 
            class="filter-select" 
            [(ngModel)]="sortOption" 
            (change)="applyFilters()">
            <option value="name">Sort by Name</option>
            <option value="priority">Sort by Priority</option>
            <option value="category">Sort by Category</option>
          </select>
        </div>
      </div>
      
      <app-loading *ngIf="loading"></app-loading>
      
      <ng-container *ngIf="!loading">
        <div class="items-grid" *ngIf="filteredItems.length > 0">
          <div 
            class="card item-card" 
            *ngFor="let item of filteredItems"
            [class.purchased]="item.purchased">
            <div class="item-header">
              <div class="item-title-row">
                <h3 [class.purchased-text]="item.purchased">{{ item.name }}</h3>
                <span class="badge" [ngClass]="'badge-' + getPriorityClass(item.priority)">
                  {{ item.priority }}
                </span>
              </div>
              <span class="badge urgent-badge" *ngIf="item.urgent && !item.purchased">Urgent</span>
            </div>
            
            <p class="item-quantity">{{ item.quantity }} {{ item.unit }}</p>
            
            <div class="item-category" *ngIf="getCategoryName(item.categoryId) as category">
              <span class="badge" [style.background-color]="getCategoryColor(item.categoryId) + '33'"
                    [style.color]="getCategoryColor(item.categoryId)">
                {{ category }}
              </span>
            </div>
            
            <p class="item-notes" *ngIf="item.notes">{{ item.notes }}</p>
            
            <div class="item-actions">
              <button 
                class="btn-text" 
                [class.btn-success]="!item.purchased"
                [class.btn-text]="item.purchased"
                (click)="togglePurchased(item)">
                <span class="material-icons">
                  {{ item.purchased ? 'remove_shopping_cart' : 'shopping_cart' }}
                </span>
                {{ item.purchased ? 'Unpurchase' : 'Purchase' }}
              </button>
              
              <button class="btn-text" [routerLink]="['/edit', item.id]">
                <span class="material-icons">edit</span>
                Edit
              </button>
              
              <button class="btn-text" (click)="confirmDelete(item)">
                <span class="material-icons">delete</span>
                Delete
              </button>
            </div>
          </div>
        </div>
        
        <app-empty-state 
          *ngIf="items.length === 0"
          icon="shopping_basket"
          title="Your grocery list is empty"
          message="Start by adding items to your grocery list"
          actionLink="/add"
          actionText="Add First Item">
        </app-empty-state>
        
        <app-empty-state 
          *ngIf="items.length > 0 && filteredItems.length === 0"
          icon="filter_list"
          title="No items match your filters"
          message="Try changing your search or filter criteria"
          actionText="Clear Filters"
          [actionLink]="null"
          (click)="clearFilters()">
        </app-empty-state>
      </ng-container>
    </div>
    
    <app-confirm-dialog
      [visible]="showDeleteDialog"
      title="Confirm Deletion"
      [message]="'Are you sure you want to delete ' + (itemToDelete?.name || 'this item') + '?'"
      confirmText="Delete"
      [isDelete]="true"
      (confirm)="deleteItem()"
      (cancel)="cancelDelete()">
    </app-confirm-dialog>
  `,
  styles: [`
    .grocery-list {
      padding: var(--spacing-md);
    }
    
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--spacing-lg);
    }
    
    .page-title {
      display: flex;
      flex-direction: column;
    }
    
    .page-title h1 {
      margin: 0;
    }
    
    .page-title p {
      margin: var(--spacing-xs) 0 0;
      color: var(--text-secondary);
    }
    
    .filters {
      margin-bottom: var(--spacing-lg);
    }
    
    .search-container {
      position: relative;
      margin-bottom: var(--spacing-md);
    }
    
    .search-icon {
      position: absolute;
      left: var(--spacing-sm);
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-secondary);
    }
    
    .search-input {
      width: 100%;
      padding: var(--spacing-sm) var(--spacing-md) var(--spacing-sm) var(--spacing-xl);
      border: 1px solid var(--divider-color);
      border-radius: var(--border-radius-sm);
      font-size: 1rem;
    }
    
    .clear-search {
      position: absolute;
      right: var(--spacing-sm);
      top: 50%;
      transform: translateY(-50%);
      background: transparent;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      padding: 0;
    }
    
    .filter-options {
      display: flex;
      gap: var(--spacing-md);
      flex-wrap: wrap;
    }
    
    .filter-select {
      flex: 1;
      min-width: 150px;
      padding: var(--spacing-sm);
      border: 1px solid var(--divider-color);
      border-radius: var(--border-radius-sm);
      background-color: white;
    }
    
    .items-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: var(--spacing-md);
    }
    
    .item-card {
      display: flex;
      flex-direction: column;
      transition: all var(--transition-normal);
    }
    
    .item-card.purchased {
      background-color: var(--background-color);
      border: 1px solid var(--divider-color);
      box-shadow: none;
    }
    
    .item-header {
      margin-bottom: var(--spacing-sm);
    }
    
    .item-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .item-title-row h3 {
      margin: 0;
      font-size: 1.1rem;
    }
    
    .purchased-text {
      color: var(--text-disabled);
      text-decoration: line-through;
    }
    
    .urgent-badge {
      background-color: var(--accent-light);
      color: var(--accent-dark);
      margin-top: var(--spacing-xs);
    }
    
    .item-quantity {
      margin-bottom: var(--spacing-sm);
      color: var(--text-secondary);
    }
    
    .item-category {
      margin-bottom: var(--spacing-sm);
    }
    
    .item-notes {
      margin-bottom: var(--spacing-md);
      color: var(--text-secondary);
      font-size: 0.9rem;
      font-style: italic;
    }
    
    .item-actions {
      display: flex;
      justify-content: space-between;
      margin-top: auto;
    }
    
    .item-actions button {
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
      padding: var(--spacing-xs);
    }
    
    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--spacing-sm);
      }
      
      .filter-options {
        flex-direction: column;
        gap: var(--spacing-sm);
      }
      
      .filter-select {
        width: 100%;
      }
    }
  `]
})
export class GroceryListComponent implements OnInit {
  loading = true;
  items: GroceryItem[] = [];
  filteredItems: GroceryItem[] = [];
  categories: Category[] = [];
  
  // Filters
  searchQuery = '';
  categoryFilter = '';
  statusFilter = '';
  sortOption = 'name';
  
  // Delete confirmation
  showDeleteDialog = false;
  itemToDelete: GroceryItem | null = null;
  
  constructor(
    private groceryService: GroceryService,
    private toastService: ToastService,
    private route: ActivatedRoute
  ) {}
  
  ngOnInit(): void {
    // Check for query parameters
    this.route.queryParams.subscribe(params => {
      if (params['category']) {
        this.categoryFilter = params['category'];
      }
      
      if (params['status']) {
        this.statusFilter = params['status'];
      }
      
      // Load data
      this.loadData();
    });
  }
  
  loadData(): void {
    this.loading = true;
    
    // Load categories
    this.groceryService.getCategories().subscribe(categories => {
      this.categories = categories;
      
      // Load items
      this.groceryService.getItems().subscribe(items => {
        this.items = items;
        this.applyFilters();
        this.loading = false;
      });
    });
  }
  
  applyFilters(): void {
    let filtered = [...this.items];
    
    // Apply search filter
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(query) || 
        (item.notes && item.notes.toLowerCase().includes(query))
      );
    }
    
    // Apply category filter
    if (this.categoryFilter) {
      filtered = filtered.filter(item => item.categoryId === this.categoryFilter);
    }
    
    // Apply status filter
    if (this.statusFilter) {
      if (this.statusFilter === 'pending') {
        filtered = filtered.filter(item => !item.purchased);
      } else if (this.statusFilter === 'purchased') {
        filtered = filtered.filter(item => item.purchased);
      }
    }
    
    // Apply sorting
    filtered = this.sortItems(filtered, this.sortOption);
    
    this.filteredItems = filtered;
  }
  
  sortItems(items: GroceryItem[], sortBy: string): GroceryItem[] {
    switch (sortBy) {
      case 'name':
        return [...items].sort((a, b) => a.name.localeCompare(b.name));
      
      case 'priority':
        // Sort by priority (High -> Medium -> Low)
        return [...items].sort((a, b) => {
          const priorityOrder: {[key: string]: number} = {
            'High': 1,
            'Medium': 2,
            'Low': 3
          };
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        });
      
      case 'category':
        return [...items].sort((a, b) => {
          const catA = this.getCategoryName(a.categoryId);
          const catB = this.getCategoryName(b.categoryId);
          return catA.localeCompare(catB);
        });
      
      default:
        return items;
    }
  }
  
  clearSearch(): void {
    this.searchQuery = '';
    this.applyFilters();
  }
  
  clearFilters(): void {
    this.searchQuery = '';
    this.categoryFilter = '';
    this.statusFilter = '';
    this.sortOption = 'name';
    this.applyFilters();
  }
  
  getCategoryName(categoryId: string): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name : '';
  }
  
  getCategoryColor(categoryId: string): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.color : '#999';
  }
  
  getPriorityClass(priority: string): string {
    switch (priority) {
      case 'High': return 'error';
      case 'Medium': return 'warning';
      case 'Low': return 'primary';
      default: return 'primary';
    }
  }
  
  togglePurchased(item: GroceryItem): void {
    const updatedItem = { 
      id: item.id, 
      purchased: !item.purchased 
    };
    
    this.groceryService.updateItem(updatedItem).subscribe({
      next: () => {
        // Update item in the local array
        const index = this.items.findIndex(i => i.id === item.id);
        if (index !== -1) {
          this.items[index].purchased = !item.purchased;
          this.applyFilters();
        }
        
        this.toastService.success(
          item.purchased ? 
            `Marked "${item.name}" as not purchased` : 
            `Marked "${item.name}" as purchased`
        );
      },
      error: (err) => {
        this.toastService.error(`Failed to update item: ${err.message}`);
      }
    });
  }
  
  confirmDelete(item: GroceryItem): void {
    this.itemToDelete = item;
    this.showDeleteDialog = true;
  }
  
  deleteItem(): void {
    if (!this.itemToDelete) return;
    
    this.groceryService.deleteItem(this.itemToDelete.id).subscribe({
      next: () => {
        this.toastService.success(`Deleted "${this.itemToDelete!.name}"`);
        
        // Remove from the local array
        this.items = this.items.filter(i => i.id !== this.itemToDelete!.id);
        this.applyFilters();
        
        // Close the dialog
        this.cancelDelete();
      },
      error: (err) => {
        this.toastService.error(`Failed to delete item: ${err.message}`);
        this.cancelDelete();
      }
    });
  }
  
  cancelDelete(): void {
    this.showDeleteDialog = false;
    this.itemToDelete = null;
  }
}