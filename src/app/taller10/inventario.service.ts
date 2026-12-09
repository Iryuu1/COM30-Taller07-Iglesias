import { httpResource } from '@angular/common/http';
import { computed, Injectable } from '@angular/core';
import { mensajeDeError } from './mensaje-http';
import { ListaInventario } from './modelos';
import { API_DUMMYJSON } from './sesion.service';

/**
 * Única puerta al inventario protegido. httpResource ejecuta el GET con el
 * interceptor de sesión, que añade Authorization: Bearer.
 */
@Injectable()
export class InventarioService {
  private readonly listado = httpResource<ListaInventario>(
    () => ({
      url: `${API_DUMMYJSON}/auth/products/category/groceries`,
      params: { limit: 0, select: 'title,price,stock' },
    }),
    {
      defaultValue: { products: [], total: 0, skip: 0, limit: 0 } as ListaInventario,
    },
  );

  /** `value()` lanza si el recurso está en error; se lee solo con hasValue(). */
  private readonly lista = computed(() =>
    this.listado.hasValue() ? this.listado.value() : null,
  );

  readonly productos = computed(() => this.lista()?.products ?? []);
  readonly total = computed(() => this.lista()?.total ?? 0);
  readonly reponer = computed(
    () => this.productos().filter((producto) => producto.stock < 10).length,
  );

  readonly cargando = this.listado.isLoading;
  readonly error = computed(() => {
    const fallo = this.listado.error();

    return fallo ? mensajeDeError(fallo) : '';
  });
  readonly vacio = computed(
    () => !this.listado.isLoading() && !this.listado.error() && this.productos().length === 0,
  );

  recargar(): void {
    this.listado.reload();
  }
}
