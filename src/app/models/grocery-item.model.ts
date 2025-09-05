export interface GroceryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  categoryId: string;
  priority: 'High' | 'Medium' | 'Low';
  notes: string;
  purchased: boolean;
  urgent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface GroceryItemCreate {
  name: string;
  quantity: number;
  unit: string;
  categoryId: string;
  priority: 'High' | 'Medium' | 'Low';
  notes: string;
  urgent: boolean;
}

export interface GroceryItemUpdate extends Partial<GroceryItemCreate> {
  id: string;
  purchased?: boolean;
}