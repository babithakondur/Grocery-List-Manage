import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { GroceryListComponent } from './components/grocery-list/grocery-list.component';
import { AddEditItemComponent } from './components/add-edit-item/add-edit-item.component';
import { CategoryManagementComponent } from './components/category-management/category-management.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'list', component: GroceryListComponent },
  { path: 'add', component: AddEditItemComponent },
  { path: 'edit/:id', component: AddEditItemComponent },
  { path: 'categories', component: CategoryManagementComponent },
  { path: '**', redirectTo: '' }
];