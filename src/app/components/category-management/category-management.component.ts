import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GroceryService } from '../../services/grocery.service';
import { ToastService } from '../../services/toast.service';
import { LoadingComponent } from '../shared/loading/loading.component';
import { EmptyStateComponent } from '../shared/empty-state/empty-state.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-category-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LoadingComponent,
    EmptyStateComponent,
    ConfirmDialogComponent
  ],
  template: `
    <div class="category-management">
      <header class="page-header">
        <h1>Manage Categories</h1>
      </header>
      
      <div class="card add-category-card">
        <h2>Add New Category</h2>
        <div class="add-category-form">
          <div class="form-group">
            <label for="categoryName" class="form-label">Category Name</label>
            <input 
              type="text" 
              id="categoryName" 
              [(ngModel)]="newCategory.name" 
              class="form-control"
              placeholder="e.g., Snacks">
          </div>
          
          <div class="form-group">
            <label for="categoryColor" class="form-label">Category Color</label>
            <input 
              type="color" 
              id="categoryColor" 
              [(ngModel)]="newCategory.color" 
              class="form-control color-input">
            <div class="color-preview" [style.background-color]="newCategory.color"></div>
          </div>
          
          <button 
            class="btn-primary" 
            (click)="addCategory()"
            [disabled]="!newCategory.name">
            Add Category
          </button>
        </div>
      </div>
      
      <app-loading *ngIf="loading"></app-loading>
      
      <ng-container *ngIf="!loading">
        <div class="categories-list" *ngIf="categories.length > 0">
          <h2>Your Categories</h2>
          
          <div class="categories-grid">
            <div class="card category-card" *ngFor="let category of categories">
              <div class="category-header" [style.background-color]="category.color + '33'">
                <div class="color-dot" [style.background-color]="category.color"></div>
                
                <ng-container *ngIf="!isEditing(category.id)">
                  <h3>{{ category.name }}</h3>
                </ng-container>
                
                <ng-container *ngIf="isEditing(category.id)">
                  <input 
                    type="text" 
                    [(ngModel)]="editingCategory.name" 
                    class="form-control edit-name-input">
                </ng-container>
              </div>
              
              <div class="category-actions">
                <ng-container *ngIf="!isEditing(category.id)">
                  <button class="btn-text" (click)="startEditing(category)">
                    <span class="material-icons">edit</span>
                    Edit
                  </button>
                  <button class="btn-text" (click)="confirmDelete(category)">
                    <span class="material-icons">delete</span>
                    Delete
                  </button>
                </ng-container>
                
                <ng-container *ngIf="isEditing(category.id)">
                  <input 
                    type="color" 
                    [(ngModel)]="editingCategory.color" 
                    class="color-input">
                  <button class="btn-text" (click)="cancelEditing()">
                    <span class="material-icons">close</span>
                    Cancel
                  </button>
                  <button class="btn-primary" (click)="updateCategory()">
                    <span class="material-icons">check</span>
                    Save
                  </button>
                </ng-container>
              </div>
            </div>
          </div>
        </div>
        
        <app-empty-state 
          *ngIf="categories.length === 0"
          icon="category"
          title="No categories yet"
          message="Create categories to organize your grocery items"
          [actionLink]="null">
        </app-empty-state>
      </ng-container>
    </div>
    
    <app-confirm-dialog
      [visible]="showDeleteDialog"
      title="Confirm Deletion"
      [message]="'Are you sure you want to delete the category ' + (categoryToDelete?.name || '') + '?'"
      [confirmText]="'Delete'"
      [isDelete]="true"
      (confirm)="deleteCategory()"
      (cancel)="cancelDelete()">
    </app-confirm-dialog>
  `,
  styles: [`
    .category-management {
      padding: var(--spacing-md);
    }
    
    .page-header {
      margin-bottom: var(--spacing-lg);
    }
    
    .add-category-card {
      margin-bottom: var(--spacing-xl);
    }
    
    .add-category-card h2 {
      margin-bottom: var(--spacing-md);
    }
    
    .add-category-form {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacing-md);
      align-items: flex-end;
    }
    
    .form-group {
      flex: 1;
      min-width: 200px;
    }
    
    .color-input {
      padding: var(--spacing-xs);
      height: 40px;
      width: 80px;
    }
    
    .color-preview {
      display: inline-block;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      margin-left: var(--spacing-sm);
      border: 1px solid var(--divider-color);
    }
    
    .categories-list h2 {
      margin-bottom: var(--spacing-md);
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
      margin-bottom: var(--spacing-md);
      display: flex;
      align-items: center;
    }
    
    .color-dot {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      margin-right: var(--spacing-sm);
    }
    
    .category-header h3 {
      margin: 0;
    }
    
    .edit-name-input {
      flex: 1;
    }
    
    .category-actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--spacing-sm);
      margin-top: auto;
    }
    
    @media (max-width: 768px) {
      .add-category-form {
        flex-direction: column;
        align-items: stretch;
      }
      
      .add-category-form button {
        align-self: flex-end;
      }
    }
  `]
})
export class CategoryManagementComponent implements OnInit {
  loading = true;
  categories: Category[] = [];
  
  // For adding new category
  newCategory = { name: '', color: '#4CAF50' };
  
  // For editing category
  editingCategoryId: string | null = null;
  editingCategory = { name: '', color: '' };
  
  // For deleting category
  showDeleteDialog = false;
  categoryToDelete: Category | null = null;
  
  constructor(
    private groceryService: GroceryService,
    private toastService: ToastService
  ) {}
  
  ngOnInit(): void {
    this.loadCategories();
  }
  
  loadCategories(): void {
    this.loading = true;
    this.groceryService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.loading = false;
      },
      error: (err) => {
        this.toastService.error(`Failed to load categories: ${err.message}`);
        this.loading = false;
      }
    });
  }
  
  addCategory(): void {
    if (!this.newCategory.name) {
      this.toastService.error('Category name is required');
      return;
    }
    
    this.groceryService.addCategory(this.newCategory).subscribe({
      next: (category) => {
        this.categories.push(category);
        this.toastService.success(`Added category "${category.name}"`);
        this.newCategory = { name: '', color: '#4CAF50' };
      },
      error: (err) => {
        this.toastService.error(`Failed to add category: ${err.message}`);
      }
    });
  }
  
  isEditing(categoryId: string): boolean {
    return this.editingCategoryId === categoryId;
  }
  
  startEditing(category: Category): void {
    this.editingCategoryId = category.id;
    this.editingCategory = { 
      name: category.name, 
      color: category.color 
    };
  }
  
  cancelEditing(): void {
    this.editingCategoryId = null;
  }
  
  updateCategory(): void {
    if (!this.editingCategoryId) return;
    
    if (!this.editingCategory.name) {
      this.toastService.error('Category name is required');
      return;
    }
    
    const updatedCategory = {
      id: this.editingCategoryId,
      ...this.editingCategory
    };
    
    this.groceryService.updateCategory(updatedCategory).subscribe({
      next: (category) => {
        // Update in local array
        const index = this.categories.findIndex(c => c.id === category.id);
        if (index !== -1) {
          this.categories[index] = category;
        }
        
        this.toastService.success(`Updated category "${category.name}"`);
        this.cancelEditing();
      },
      error: (err) => {
        this.toastService.error(`Failed to update category: ${err.message}`);
      }
    });
  }
  
  confirmDelete(category: Category): void {
    this.categoryToDelete = category;
    this.showDeleteDialog = true;
  }
  
  deleteCategory(): void {
    if (!this.categoryToDelete) return;
    
    this.groceryService.deleteCategory(this.categoryToDelete.id).subscribe({
      next: () => {
        // Remove from local array
        this.categories = this.categories.filter(c => c.id !== this.categoryToDelete!.id);
        
        this.toastService.success(`Deleted category "${this.categoryToDelete!.name}"`);
        this.cancelDelete();
      },
      error: (err) => {
        if (err.message.includes('being used')) {
          this.toastService.error(`Cannot delete category "${this.categoryToDelete!.name}" as it's being used by grocery items`);
        } else {
          this.toastService.error(`Failed to delete category: ${err.message}`);
        }
        this.cancelDelete();
      }
    });
  }
  
  cancelDelete(): void {
    this.showDeleteDialog = false;
    this.categoryToDelete = null;
  }
}