import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { GroceryService } from '../../services/grocery.service';
import { ToastService } from '../../services/toast.service';
import { LoadingComponent } from '../shared/loading/loading.component';
import { Category } from '../../models/category.model';
import { GroceryItem } from '../../models/grocery-item.model';

@Component({
  selector: 'app-add-edit-item',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    LoadingComponent
  ],
  template: `
    <div class="add-edit-item">
      <header class="page-header">
        <h1>{{ isEditMode ? 'Edit Item' : 'Add New Item' }}</h1>
        <button class="btn-text" routerLink="/list">
          <span class="material-icons">arrow_back</span>
          Back to List
        </button>
      </header>
      
      <app-loading *ngIf="loading"></app-loading>
      
      <div class="card form-card" *ngIf="!loading">
        <form [formGroup]="itemForm" (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <!-- Name -->
            <div class="form-group">
              <label for="name" class="form-label">Item Name *</label>
              <input 
                type="text" 
                id="name" 
                formControlName="name" 
                class="form-control"
                [class.invalid]="isInvalid('name')"
                placeholder="e.g., Milk">
              <div class="error-message" *ngIf="isInvalid('name')">
                <span *ngIf="itemForm.get('name')?.errors?.['required']">
                  Name is required
                </span>
                <span *ngIf="itemForm.get('name')?.errors?.['minlength']">
                  Name must be at least 3 characters
                </span>
              </div>
            </div>
            
            <!-- Quantity -->
            <div class="form-group">
              <label for="quantity" class="form-label">Quantity *</label>
              <input 
                type="number" 
                id="quantity" 
                formControlName="quantity" 
                class="form-control"
                [class.invalid]="isInvalid('quantity')"
                min="0.01" 
                step="0.01">
              <div class="error-message" *ngIf="isInvalid('quantity')">
                <span *ngIf="itemForm.get('quantity')?.errors?.['required']">
                  Quantity is required
                </span>
                <span *ngIf="itemForm.get('quantity')?.errors?.['min']">
                  Quantity must be positive
                </span>
              </div>
            </div>
            
            <!-- Unit -->
            <div class="form-group">
              <label for="unit" class="form-label">Unit</label>
              <select 
                id="unit" 
                formControlName="unit" 
                class="form-control">
                <option value="">Select Unit</option>
                <option value="pcs">Pieces</option>
                <option value="kg">Kilograms</option>
                <option value="g">Grams</option>
                <option value="lb">Pounds</option>
                <option value="oz">Ounces</option>
                <option value="l">Liters</option>
                <option value="ml">Milliliters</option>
                <option value="gal">Gallons</option>
                <option value="qt">Quarts</option>
                <option value="pt">Pints</option>
                <option value="fl oz">Fluid Ounces</option>
                <option value="pkg">Package</option>
                <option value="box">Box</option>
                <option value="can">Can</option>
                <option value="bottle">Bottle</option>
                <option value="bunch">Bunch</option>
                <option value="loaf">Loaf</option>
              </select>
            </div>
            
            <!-- Category -->
            <div class="form-group">
              <label for="categoryId" class="form-label">Category *</label>
              <div class="category-field">
                <select 
                  id="categoryId" 
                  formControlName="categoryId" 
                  class="form-control"
                  [class.invalid]="isInvalid('categoryId')">
                  <option value="">Select Category</option>
                  <option *ngFor="let category of categories" [value]="category.id">
                    {{ category.name }}
                  </option>
                </select>
                <button 
                  type="button" 
                  class="btn-secondary add-category-btn"
                  (click)="showAddCategoryForm = true"
                  *ngIf="!showAddCategoryForm">
                  <span class="material-icons">add</span>
                </button>
              </div>
              <div class="error-message" *ngIf="isInvalid('categoryId')">
                Category is required
              </div>
            </div>
            
            <!-- Add Category Form -->
            <div class="add-category-form" *ngIf="showAddCategoryForm">
              <div class="form-group">
                <label for="newCategoryName" class="form-label">New Category Name</label>
                <input 
                  type="text" 
                  id="newCategoryName" 
                  [(ngModel)]="newCategory.name" 
                  [ngModelOptions]="{standalone: true}"
                  class="form-control"
                  placeholder="e.g., Snacks">
              </div>
              <div class="form-group">
                <label for="newCategoryColor" class="form-label">Category Color</label>
                <input 
                  type="color" 
                  id="newCategoryColor" 
                  [(ngModel)]="newCategory.color" 
                  [ngModelOptions]="{standalone: true}"
                  class="form-control color-input">
              </div>
              <div class="category-form-actions">
                <button 
                  type="button" 
                  class="btn-text" 
                  (click)="showAddCategoryForm = false">
                  Cancel
                </button>
                <button 
                  type="button" 
                  class="btn-primary" 
                  (click)="addNewCategory()"
                  [disabled]="!newCategory.name">
                  Add Category
                </button>
              </div>
            </div>
            
            <!-- Priority -->
            <div class="form-group">
              <label class="form-label">Priority</label>
              <div class="priority-options">
                <label class="priority-option">
                  <input 
                    type="radio" 
                    formControlName="priority" 
                    value="Low">
                  <span class="priority-label priority-low">Low</span>
                </label>
                <label class="priority-option">
                  <input 
                    type="radio" 
                    formControlName="priority" 
                    value="Medium">
                  <span class="priority-label priority-medium">Medium</span>
                </label>
                <label class="priority-option">
                  <input 
                    type="radio" 
                    formControlName="priority" 
                    value="High">
                  <span class="priority-label priority-high">High</span>
                </label>
              </div>
            </div>
            
            <!-- Urgent -->
            <div class="form-group">
              <div class="urgent-checkbox">
                <input 
                  type="checkbox" 
                  id="urgent" 
                  formControlName="urgent">
                <label for="urgent" class="urgent-label">
                  Mark as Urgent
                  <span class="material-icons urgent-icon">priority_high</span>
                </label>
              </div>
            </div>
            
            <!-- Notes -->
            <div class="form-group notes-group">
              <label for="notes" class="form-label">Notes</label>
              <textarea 
                id="notes" 
                formControlName="notes" 
                class="form-control notes-input"
                [class.invalid]="isInvalid('notes')"
                placeholder="Special instructions or details"
                rows="3"></textarea>
              <div class="error-message" *ngIf="isInvalid('notes')">
                Notes cannot exceed 150 characters
              </div>
              <div class="notes-counter" [class.near-limit]="notesLength > 120">
                {{ notesLength }}/150
              </div>
            </div>
          </div>
          
          <div class="form-actions">
            <button 
              type="button" 
              class="btn-text" 
              routerLink="/list">
              Cancel
            </button>
            <button 
              type="submit" 
              class="btn-primary"
              [disabled]="itemForm.invalid || submitting">
              {{ isEditMode ? 'Update Item' : 'Add Item' }}
              <span class="material-icons">{{ isEditMode ? 'update' : 'add_shopping_cart' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .add-edit-item {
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
    
    .form-card {
      max-width: 800px;
      margin: 0 auto;
    }
    
    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--spacing-lg) var(--spacing-xl);
    }
    
    .notes-group {
      grid-column: span 2;
      position: relative;
    }
    
    .notes-input {
      resize: vertical;
      min-height: 80px;
    }
    
    .notes-counter {
      position: absolute;
      bottom: var(--spacing-xs);
      right: var(--spacing-sm);
      font-size: 0.75rem;
      color: var(--text-secondary);
    }
    
    .notes-counter.near-limit {
      color: var(--warning-color);
    }
    
    .category-field {
      display: flex;
      gap: var(--spacing-sm);
    }
    
    .category-field select {
      flex: 1;
    }
    
    .add-category-btn {
      padding: var(--spacing-xs);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .add-category-form {
      grid-column: span 2;
      background-color: var(--background-color);
      padding: var(--spacing-md);
      border-radius: var(--border-radius-sm);
      margin-bottom: var(--spacing-md);
    }
    
    .category-form-actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--spacing-sm);
      margin-top: var(--spacing-sm);
    }
    
    .color-input {
      padding: var(--spacing-xs);
      height: 40px;
    }
    
    .priority-options {
      display: flex;
      gap: var(--spacing-md);
    }
    
    .priority-option {
      display: flex;
      align-items: center;
      cursor: pointer;
    }
    
    .priority-option input {
      position: absolute;
      opacity: 0;
      cursor: pointer;
    }
    
    .priority-label {
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--border-radius-sm);
      font-size: 0.875rem;
      transition: all var(--transition-fast);
    }
    
    .priority-low {
      background-color: var(--primary-light);
      color: var(--primary-dark);
    }
    
    .priority-medium {
      background-color: var(--warning-color);
      color: white;
    }
    
    .priority-high {
      background-color: var(--error-color);
      color: white;
    }
    
    .priority-option input:checked + .priority-label {
      box-shadow: 0 0 0 2px currentColor;
    }
    
    .urgent-checkbox {
      display: flex;
      align-items: center;
      cursor: pointer;
    }
    
    .urgent-checkbox input {
      margin-right: var(--spacing-sm);
      transform: scale(1.2);
    }
    
    .urgent-label {
      display: flex;
      align-items: center;
      cursor: pointer;
    }
    
    .urgent-icon {
      color: var(--accent-color);
      margin-left: var(--spacing-xs);
    }
    
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--spacing-md);
      margin-top: var(--spacing-xl);
    }
    
    .form-actions button {
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
    }
    
    @media (max-width: 768px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
      
      .notes-group {
        grid-column: span 1;
      }
      
      .add-category-form {
        grid-column: span 1;
      }
    }
  `]
})
export class AddEditItemComponent implements OnInit {
  loading = true;
  submitting = false;
  isEditMode = false;
  itemId: string | null = null;
  
  itemForm: FormGroup;
  categories: Category[] = [];
  
  showAddCategoryForm = false;
  newCategory = { name: '', color: '#4CAF50' };
  
  get notesLength(): number {
    return this.itemForm.get('notes')?.value?.length || 0;
  }
  
  constructor(
    private fb: FormBuilder,
    private groceryService: GroceryService,
    private toastService: ToastService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    // Initialize form
    this.itemForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      quantity: [1, [Validators.required, Validators.min(0.01)]],
      unit: ['pcs'],
      categoryId: ['', [Validators.required]],
      priority: ['Medium'],
      notes: ['', [Validators.maxLength(150)]],
      urgent: [false]
    });
  }
  
  ngOnInit(): void {
    // Check if we're in edit mode
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      this.isEditMode = !!id;
      this.itemId = id;
      
      // Load categories first
      this.groceryService.getCategories().subscribe({
        next: (categories) => {
          this.categories = categories;
          
          // If in edit mode, load item details
          if (this.isEditMode && this.itemId) {
            this.loadItemDetails(this.itemId);
          } else {
            this.loading = false;
          }
        },
        error: (err) => {
          this.toastService.error(`Failed to load categories: ${err.message}`);
          this.loading = false;
        }
      });
    });
  }
  
  loadItemDetails(id: string): void {
    this.groceryService.getItemById(id).subscribe({
      next: (item) => {
        // Patch form with item details
        this.itemForm.patchValue({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          categoryId: item.categoryId,
          priority: item.priority,
          notes: item.notes,
          urgent: item.urgent
        });
        this.loading = false;
      },
      error: (err) => {
        this.toastService.error(`Failed to load item: ${err.message}`);
        this.router.navigate(['/list']);
      }
    });
  }
  
  isInvalid(controlName: string): boolean {
    const control = this.itemForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
  
  addNewCategory(): void {
    if (!this.newCategory.name) {
      this.toastService.error('Category name is required');
      return;
    }
    
    this.groceryService.addCategory({
      name: this.newCategory.name,
      color: this.newCategory.color
    }).subscribe({
      next: (category) => {
        this.categories.push(category);
        this.itemForm.patchValue({ categoryId: category.id });
        this.showAddCategoryForm = false;
        this.newCategory = { name: '', color: '#4CAF50' };
        this.toastService.success(`Added category "${category.name}"`);
      },
      error: (err) => {
        this.toastService.error(`Failed to add category: ${err.message}`);
      }
    });
  }
  
  onSubmit(): void {
    if (this.itemForm.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(this.itemForm.controls).forEach(key => {
        this.itemForm.get(key)?.markAsTouched();
      });
      return;
    }
    
    this.submitting = true;
    
    if (this.isEditMode && this.itemId) {
      this.updateItem();
    } else {
      this.addItem();
    }
  }
  
  addItem(): void {
    const newItem = this.itemForm.value;
    
    this.groceryService.addItem(newItem).subscribe({
      next: (item) => {
        this.toastService.success(`Added "${item.name}" to your grocery list`);
        this.router.navigate(['/list']);
      },
      error: (err) => {
        this.toastService.error(`Failed to add item: ${err.message}`);
        this.submitting = false;
      }
    });
  }
  
  updateItem(): void {
    if (!this.itemId) return;
    
    const updatedItem = {
      id: this.itemId,
      ...this.itemForm.value
    };
    
    this.groceryService.updateItem(updatedItem).subscribe({
      next: (item) => {
        this.toastService.success(`Updated "${item.name}"`);
        this.router.navigate(['/list']);
      },
      error: (err) => {
        this.toastService.error(`Failed to update item: ${err.message}`);
        this.submitting = false;
      }
    });
  }
}