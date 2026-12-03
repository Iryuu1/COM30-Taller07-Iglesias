import { CurrencyPipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MercadoService } from '../mercado.service';
import { Producto } from '../producto';

@Component({
  selector: 'app-mercado-detalle',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './mercado-detalle.html',
  styleUrl: './mercado-detalle.css',
})
export class MercadoDetalle {
  private readonly mercado = inject(MercadoService);

  /** El parámetro :id llega desde la ruta por withComponentInputBinding(). */
  readonly id = input.required<string>();

  protected readonly producto = signal<Producto | undefined>(undefined);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');

  constructor() {
    effect(() => {
      const id = Number(this.id());

      this.producto.set(undefined);
      this.error.set('');

      if (!Number.isInteger(id) || id <= 0) {
        this.cargando.set(false);
        this.error.set('El código del producto no es válido.');
        return;
      }

      this.cargando.set(true);

      // GET tipado con get y subscribe: el detalle necesita un mensaje propio
      // para el 404, no el estado vacío genérico del listado.
      this.mercado.porId(id).subscribe({
        next: (producto) => {
          this.producto.set(producto);
          this.cargando.set(false);
        },
        error: (error: Error) => {
          this.error.set(error.message);
          this.cargando.set(false);
        },
      });
    });
  }
}
