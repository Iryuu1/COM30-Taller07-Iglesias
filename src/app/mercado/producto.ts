export interface Producto {
  id: number;
  title: string;
  price: number;
  stock: number;
  category?: string;
  description?: string;
  thumbnail?: string;
}

export interface ListaProductos {
  products: Producto[];
  total: number;
  skip: number;
  limit: number;
}

export interface NuevoProducto {
  title: string;
  price: number;
  stock: number;
  category: string;
}

export interface ProductoEliminado {
  id: number;
  isDeleted: boolean;
  deletedOn?: string;
}
