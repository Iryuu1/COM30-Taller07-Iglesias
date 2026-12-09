/** Datos del usuario que devuelve POST /auth/login. */
export interface UsuarioSesion {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender?: string;
  image?: string;
}

/** Respuesta completa de POST /auth/login. */
export interface RespuestaIngreso extends UsuarioSesion {
  accessToken: string;
  refreshToken: string;
}

/** Lo que se conserva en localStorage para sobrevivir a F5. */
export interface SesionGuardada {
  usuario: UsuarioSesion;
  accessToken: string;
  refreshToken: string;
}

/** Producto tal como lo devuelve /auth/products/category/groceries. */
export interface ProductoInventario {
  id: number;
  title: string;
  price: number;
  stock: number;
}

export interface ListaInventario {
  products: ProductoInventario[];
  total: number;
  skip: number;
  limit: number;
}
