import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="header">
      <div class="container header-container">
        <div class="logo">
          <a routerLink="/">
            <span class="material-icons logo-icon">shopping_cart</span>
            <span class="logo-text">Grocery List Manager</span>
          </a>
        </div>
        <nav class="nav">
          <ul class="nav-list">
            <li class="nav-item">
              <a routerLink="/" 
                 routerLinkActive="active" 
                 [routerLinkActiveOptions]="{exact: true}">
                <span class="material-icons">dashboard</span>
                <span>Dashboard</span>
              </a>
            </li>
            <li class="nav-item">
              <a routerLink="/list" 
                 routerLinkActive="active">
                <span class="material-icons">list</span>
                <span>Grocery List</span>
              </a>
            </li>
            <li class="nav-item">
              <a routerLink="/add" 
                 routerLinkActive="active">
                <span class="material-icons">add_circle</span>
                <span>Add Item</span>
              </a>
            </li>
            <li class="nav-item">
              <a routerLink="/categories" 
                 routerLinkActive="active">
                <span class="material-icons">category</span>
                <span>Categories</span>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .header {
      background-color: var(--primary-color);
      color: white;
      box-shadow: var(--shadow-sm);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    
    .header-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--spacing-md) var(--spacing-md);
    }
    
    .logo a {
      display: flex;
      align-items: center;
      color: white;
      text-decoration: none;
    }
    
    .logo-icon {
      font-size: 1.8rem;
      margin-right: var(--spacing-xs);
    }
    
    .logo-text {
      font-size: 1.2rem;
      font-weight: 700;
    }
    
    .nav-list {
      display: flex;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    
    .nav-item {
      margin-left: var(--spacing-md);
    }
    
    .nav-item a {
      display: flex;
      flex-direction: column;
      align-items: center;
      color: rgba(255, 255, 255, 0.9);
      text-decoration: none;
      padding: var(--spacing-xs);
      border-radius: var(--border-radius-sm);
      transition: background-color var(--transition-fast);
    }
    
    .nav-item a:hover,
    .nav-item a.active {
      background-color: rgba(255, 255, 255, 0.1);
      color: white;
    }
    
    .nav-item span {
      font-size: 0.8rem;
    }
    
    .nav-item .material-icons {
      font-size: 1.2rem;
    }
    
    @media (max-width: 768px) {
      .header-container {
        flex-direction: column;
      }
      
      .logo {
        margin-bottom: var(--spacing-sm);
      }
      
      .nav-list {
        width: 100%;
        justify-content: space-around;
      }
      
      .nav-item {
        margin: 0;
      }
      
      .nav-item span:not(.material-icons) {
        display: none;
      }
    }
  `]
})
export class HeaderComponent {}