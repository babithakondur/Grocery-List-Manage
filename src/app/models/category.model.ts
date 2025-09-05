export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface CategoryCreate {
  name: string;
  color: string;
}

export interface CategoryUpdate extends Partial<CategoryCreate> {
  id: string;
}