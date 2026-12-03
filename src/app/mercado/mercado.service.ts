import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { ListaProductos, NuevoProducto, Producto, ProductoEliminado } from './producto';

/** Única URL base usada por la sección /mercado. */
export const API_MERCADO = 'https://dummyjson.com';

/**
 * MercadoService es la única puerta al servidor: los componentes nunca inyectan
 * HttpClient. El listado se expone como httpResource y las escrituras como
 * observables tipados que actualizan el estado local con la respuesta recibida.
 */
@Injectable({ providedIn: 'root' })
export class MercadoService {
  private readonly http = inject(HttpClient);

  // Parámetros reactivos del listado.
  private readonly termino = signal('');
  private readonly campoOrden = signal('');
  private readonly direccion = signal<'asc' | 'desc'>('asc');
  private readonly cantidad = signal(0);

  /**
   * Listado con httpResource. Si hay búsqueda usa /products/search; si no,
   * /products/category/groceries. Los parámetros q, sortBy, order y limit se
   * envían al servidor, no se ordena en el cliente.
   */
  readonly listado = httpResource<ListaProductos>(
    () => {
      const q = this.termino().trim();
      const url = q
        ? `${API_MERCADO}/products/search`
        : `${API_MERCADO}/products/category/groceries`;

      const params: Record<string, string | number> = {
        limit: this.cantidad(),
        select: 'title,price,stock',
      };

      if (q) {
        params['q'] = q;
      }

      if (this.campoOrden()) {
        params['sortBy'] = this.campoOrden();
        params['order'] = this.direccion();
      }

      return { url, params };
    },
    {
      defaultValue: { products: [], total: 0, skip: 0, limit: 0 } as ListaProductos,
    },
  );

  // Estado local que se actualiza con la respuesta del servidor.
  private readonly agregados = signal<Producto[]>([]);
  private readonly modificados = signal<ReadonlyMap<number, Producto>>(new Map());
  private readonly eliminados = signal<ReadonlySet<number>>(new Set());

  private readonly agregadosVisibles = computed(() => {
    const q = this.termino().trim().toLowerCase();

    return this.agregados().filter(
      (producto) => !q || producto.title.toLowerCase().includes(q),
    );
  });

  /**
   * `value()` lanza si el recurso está en error. Se lee solo cuando hay valor
   * para que un fallo de red no rompa los computed ni deje la vista en "Cargando".
   */
  private readonly lista = computed(() =>
    this.listado.hasValue() ? this.listado.value() : null,
  );

  readonly productos = computed(() => {
    const base = this.lista()?.products ?? [];
    const cambios = this.modificados();
    const borrados = this.eliminados();

    return [
      ...base
        .filter((producto) => !borrados.has(producto.id))
        .map((producto) => cambios.get(producto.id) ?? producto),
      ...this.agregadosVisibles(),
    ];
  });

  readonly total = computed(() => {
    const lista = this.lista();
    const base = lista?.total ?? 0;
    const borrados = this.eliminados();
    const enBase = (lista?.products ?? []).filter((producto) =>
      borrados.has(producto.id),
    ).length;

    return Math.max(0, base - enBase + this.agregadosVisibles().length);
  });

  readonly reponer = computed(
    () => this.productos().filter((producto) => producto.stock < 10).length,
  );

  readonly cargando = this.listado.isLoading;
  readonly errorListado = computed(() => {
    const error = this.listado.error();

    return error ? this.mensajeDe(error) : '';
  });
  readonly vacio = computed(
    () => !this.listado.isLoading() && !this.listado.error() && this.productos().length === 0,
  );

  buscar(q: string): void {
    this.termino.set(q);
    this.cantidad.set(0);
  }

  ordenar(campo: string, direccion: 'asc' | 'desc', cantidad: number): void {
    this.campoOrden.set(campo);
    this.direccion.set(direccion);
    this.cantidad.set(cantidad);
  }

  recargar(): void {
    this.listado.reload();
  }

  limpiar(): void {
    this.termino.set('');
    this.campoOrden.set('');
    this.direccion.set('asc');
    this.cantidad.set(0);
  }

  /** GET tipado del detalle. El error viaja con el mensaje legible del servicio. */
  porId(id: number): Observable<Producto> {
    return this.http
      .get<Producto>(`${API_MERCADO}/products/${id}`)
      .pipe(catchError((error: unknown) => this.fallo(error)));
  }

  /** POST: la API responde 201 y el componente actualiza su estado local. */
  crear(datos: NuevoProducto): Observable<Producto> {
    return this.http
      .post<Producto>(`${API_MERCADO}/products/add`, datos)
      .pipe(catchError((error: unknown) => this.fallo(error)));
  }

  /** PATCH: devuelve el registro con el cambio aplicado. */
  cambiar(id: number, cambios: Partial<Pick<Producto, 'price' | 'stock'>>): Observable<Producto> {
    return this.http
      .patch<Producto>(`${API_MERCADO}/products/${id}`, cambios)
      .pipe(catchError((error: unknown) => this.fallo(error)));
  }

  /** DELETE: devuelve isDeleted y el id eliminado. */
  eliminar(id: number): Observable<ProductoEliminado> {
    return this.http
      .delete<ProductoEliminado>(`${API_MERCADO}/products/${id}`)
      .pipe(catchError((error: unknown) => this.fallo(error)));
  }

  registrarCreado(producto: Producto): void {
    this.agregados.update((productos) => [...productos, producto]);
  }

  registrarCambio(producto: Producto): void {
    this.modificados.update((cambios) => new Map(cambios).set(producto.id, producto));
  }

  registrarEliminado(id: number): void {
    this.eliminados.update((ids) => new Set(ids).add(id));
  }

  /**
   * Traduce los errores del servidor a mensajes que el usuario puede entender:
   * status 0 (sin conexión), 404 (no existe) y 500 o superior (falla del servidor).
   */
  mensajeDe(error: unknown): string {
    if (this.esHttp(error)) {
      const cuerpo = error.error as { message?: string } | null;
      const detalle = cuerpo?.message;

      if (error.status === 0) {
        return 'Sin conexión con el servidor (status 0). Revise su red e intente de nuevo.';
      }

      if (error.status === 404) {
        return `No encontrado (404): ${detalle ?? 'el recurso solicitado no existe.'}`;
      }

      if (error.status >= 500) {
        return `Error del servidor (${error.status}): ${detalle ?? 'intente más tarde.'}`;
      }

      return `La solicitud falló (${error.status}): ${detalle ?? error.statusText}`;
    }

    return error instanceof Error
      ? error.message
      : 'Ocurrió un error inesperado. Intente de nuevo.';
  }

  private fallo(error: unknown) {
    return throwError(() => new Error(this.mensajeDe(error)));
  }

  private esHttp(error: unknown): error is HttpErrorResponse {
    return (
      error instanceof HttpErrorResponse ||
      (typeof error === 'object' && error !== null && 'status' in error)
    );
  }
}
