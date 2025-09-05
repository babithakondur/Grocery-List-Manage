import { Injectable } from '@angular/core';
import { Observable, of, throwError, BehaviorSubject } from 'rxjs';
import { delay, map, tap } from 'rxjs/operators';
import { GroceryItem, GroceryItemCreate, GroceryItemUpdate } from '../models/grocery-item.model';
import { Category, CategoryCreate, CategoryUpdate } from '../models/category.model';

/**
 * A service that simulates REST API calls for grocery items and categories
 */
@Injectable({
  providedIn: 'root'
})
export class GroceryService {
  private groceryItems: GroceryItem[] = [];
  private categories: Category[] = [];
  
  private itemsSubject = new BehaviorSubject<GroceryItem[]>([]);
  private categoriesSubject = new BehaviorSubject<Category[]>([]);
  
  items$ = this.itemsSubject.asObservable();
  categories$ = this.categoriesSubject.asObservable();

  private readonly GROCERY_ITEMS_KEY = 'grocery_items';
  private readonly CATEGORIES_KEY = 'grocery_categories';

  constructor() {
    // Load data from localStorage or initialize with defaults
    this.loadDataFromStorage();
  }

  private loadDataFromStorage(): void {
    // Load categories from localStorage
    const savedCategories = localStorage.getItem(this.CATEGORIES_KEY);
    if (savedCategories) {
      try {
        this.categories = JSON.parse(savedCategories);
        this.categoriesSubject.next(this.categories);
      } catch (error) {
        console.error('Error loading categories from localStorage:', error);
        this.initializeDefaultCategories();
      }
    } else {
      this.initializeDefaultCategories();
    }

    // Load grocery items from localStorage
    const savedItems = localStorage.getItem(this.GROCERY_ITEMS_KEY);
    if (savedItems) {
      try {
        this.groceryItems = JSON.parse(savedItems);
        // Convert date strings back to Date objects
        this.groceryItems = this.groceryItems.map(item => ({
          ...item,
          createdAt: new Date(item.createdAt),
          updatedAt: new Date(item.updatedAt)
        }));
        this.itemsSubject.next(this.groceryItems);
      } catch (error) {
        console.error('Error loading grocery items from localStorage:', error);
        this.initializeSampleItems();
      }
    } else {
      this.initializeSampleItems();
    }
  }

  private saveToLocalStorage(): void {
    try {
      localStorage.setItem(this.GROCERY_ITEMS_KEY, JSON.stringify(this.groceryItems));
      localStorage.setItem(this.CATEGORIES_KEY, JSON.stringify(this.categories));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  private initializeDefaultCategories(): void {
    // Add default categories
    const defaultCategories: Category[] = [
      { id: this.generateId(), name: 'Fruits & Vegetables', color: '#4CAF50' },
      { id: this.generateId(), name: 'Dairy & Eggs', color: '#2196F3' },
      { id: this.generateId(), name: 'Meat & Seafood', color: '#F44336' },
      { id: this.generateId(), name: 'Bakery', color: '#FF9800' },
      { id: this.generateId(), name: 'Pantry', color: '#9C27B0' },
      { id: this.generateId(), name: 'Frozen Foods', color: '#00BCD4' },
      { id: this.generateId(), name: 'Beverages', color: '#795548' },
      { id: this.generateId(), name: 'Household', color: '#607D8B' }
    ];
    
    this.categories = defaultCategories;
    this.categoriesSubject.next(this.categories);
    this.saveToLocalStorage();
  }

  private initializeSampleItems(): void {
    // Add sample grocery items only if no items exist
    if (this.groceryItems.length === 0) {
      const sampleItems: GroceryItem[] = [
        {
          id: this.generateId(),
          name: 'Milk',
          quantity: 1,
          unit: 'gallon',
          categoryId: this.categories[1]?.id || this.generateId(), // Dairy
          priority: 'Medium',
          notes: 'Whole milk preferred',
          purchased: false,
          urgent: false,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: this.generateId(),
          name: 'Apples',
          quantity: 6,
          unit: 'pcs',
          categoryId: this.categories[0]?.id || this.generateId(), // Fruits & Vegetables
          priority: 'Low',
          notes: 'Honeycrisp if available',
          purchased: false,
          urgent: false,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: this.generateId(),
          name: 'Bread',
          quantity: 1,
          unit: 'loaf',
          categoryId: this.categories[3]?.id || this.generateId(), // Bakery
          priority: 'High',
          notes: 'Whole grain',
          purchased: false,
          urgent: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      
      this.groceryItems = sampleItems;
      this.itemsSubject.next(this.groceryItems);
      this.saveToLocalStorage();
    }
  }

  /**
   * Generates a random ID
   */
  private generateId(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }

  /**
   * Simulates API latency
   */
  private simulateNetworkDelay<T>(data: T): Observable<T> {
    return of(data).pipe(delay(300));
  }

  // Grocery Items CRUD Operations
  
  getItems(): Observable<GroceryItem[]> {
    return this.simulateNetworkDelay([...this.groceryItems]);
  }
  
  getItemById(id: string): Observable<GroceryItem> {
    const item = this.groceryItems.find(item => item.id === id);
    if (item) {
      return this.simulateNetworkDelay({...item});
    }
    return throwError(() => new Error(`Item with id ${id} not found`));
  }
  
  addItem(newItem: GroceryItemCreate): Observable<GroceryItem> {
    const item: GroceryItem = {
      ...newItem,
      id: this.generateId(),
      purchased: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.groceryItems.push(item);
    this.itemsSubject.next([...this.groceryItems]);
    this.saveToLocalStorage();
    
    return this.simulateNetworkDelay({...item});
  }
  
  updateItem(itemUpdate: GroceryItemUpdate): Observable<GroceryItem> {
    const index = this.groceryItems.findIndex(item => item.id === itemUpdate.id);
    
    if (index === -1) {
      return throwError(() => new Error(`Item with id ${itemUpdate.id} not found`));
    }
    
    const updatedItem: GroceryItem = {
      ...this.groceryItems[index],
      ...itemUpdate,
      updatedAt: new Date()
    };
    
    this.groceryItems[index] = updatedItem;
    this.itemsSubject.next([...this.groceryItems]);
    this.saveToLocalStorage();
    
    return this.simulateNetworkDelay({...updatedItem});
  }
  
  deleteItem(id: string): Observable<boolean> {
    const index = this.groceryItems.findIndex(item => item.id === id);
    
    if (index === -1) {
      return throwError(() => new Error(`Item with id ${id} not found`));
    }
    
    this.groceryItems.splice(index, 1);
    this.itemsSubject.next([...this.groceryItems]);
    this.saveToLocalStorage();
    
    return this.simulateNetworkDelay(true);
  }
  
  // Category CRUD Operations
  
  getCategories(): Observable<Category[]> {
    return this.simulateNetworkDelay([...this.categories]);
  }
  
  getCategoryById(id: string): Observable<Category> {
    const category = this.categories.find(category => category.id === id);
    if (category) {
      return this.simulateNetworkDelay({...category});
    }
    return throwError(() => new Error(`Category with id ${id} not found`));
  }
  
  addCategory(newCategory: CategoryCreate): Observable<Category> {
    const category: Category = {
      ...newCategory,
      id: this.generateId()
    };
    
    this.categories.push(category);
    this.categoriesSubject.next([...this.categories]);
    this.saveToLocalStorage();
    
    return this.simulateNetworkDelay({...category});
  }
  
  updateCategory(categoryUpdate: CategoryUpdate): Observable<Category> {
    const index = this.categories.findIndex(category => category.id === categoryUpdate.id);
    
    if (index === -1) {
      return throwError(() => new Error(`Category with id ${categoryUpdate.id} not found`));
    }
    
    const updatedCategory: Category = {
      ...this.categories[index],
      ...categoryUpdate
    };
    
    this.categories[index] = updatedCategory;
    this.categoriesSubject.next([...this.categories]);
    this.saveToLocalStorage();
    
    return this.simulateNetworkDelay({...updatedCategory});
  }
  
  deleteCategory(id: string): Observable<boolean> {
    const index = this.categories.findIndex(category => category.id === id);
    
    if (index === -1) {
      return throwError(() => new Error(`Category with id ${id} not found`));
    }
    
    // Check if category is being used by items
    const itemsUsingCategory = this.groceryItems.some(item => item.categoryId === id);
    if (itemsUsingCategory) {
      return throwError(() => new Error(`Cannot delete category as it's being used by grocery items`));
    }
    
    this.categories.splice(index, 1);
    this.categoriesSubject.next([...this.categories]);
    this.saveToLocalStorage();
    
    return this.simulateNetworkDelay(true);
  }
  
  // Statistics and Aggregation
  
  getStatistics(): Observable<any> {
    return this.items$.pipe(
      map(items => {
        const total = items.length;
        const purchased = items.filter(item => item.purchased).length;
        const pending = total - purchased;
        const urgent = items.filter(item => item.urgent && !item.purchased).length;
        
        const byCategory = this.categories.map(category => {
          const categoryItems = items.filter(item => item.categoryId === category.id);
          return {
            category,
            total: categoryItems.length,
            purchased: categoryItems.filter(item => item.purchased).length,
            pending: categoryItems.filter(item => !item.purchased).length
          };
        }).filter(cat => cat.total > 0);
        
        const byPriority = {
          high: items.filter(item => item.priority === 'High').length,
          medium: items.filter(item => item.priority === 'Medium').length,
          low: items.filter(item => item.priority === 'Low').length
        };
        
        return {
          total,
          purchased,
          pending,
          urgent,
          byCategory,
          byPriority
        };
      })
    );
  }
}