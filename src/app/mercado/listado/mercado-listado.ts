import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MercadoService } from '../mercado.service';

@Component({
  selector: 'app-mercado-listado',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './mercado-listado.html',
  styleUrl: './mercado-listado.css',
})
export class MercadoListado {
  private readonly mercado = inject(MercadoService);

  protected readonly productos = this.mercado.productos;
  protected readonly total = this.mercado.total;
  protected readonly reponer = this.mercado.reponer;
  protected readonly cargando = this.mercado.cargando;
  protected readonly error = this.mercado.errorListado;
  protected readonly vacio = this.mercado.vacio;

  protected termino = '';
  protected campo = '';
  protected direccion: 'asc' | 'desc' = 'asc';
  protected cantidad = 0;

  protected nuevo = { title: '', price: 0, stock: 0 };
  protected readonly guardando = signal(false);
  protected readonly aviso = signal('');
  protected readonly avisoError = signal('');

  protected buscar(q: string): void {
    this.mercado.buscar(q);
  }

  protected aplicarOrden(): void {
    this.mercado.ordenar(this.campo, this.direccion, Number(this.cantidad));
  }

  protected limpiarFiltros(): void {
    this.termino = '';
    this.campo = '';
    this.direccion = 'asc';
    this.cantidad = 0;
    this.mercado.limpiar();
  }

  protected recargar(): void {
    this.mercado.recargar();
  }

  protected crear(): void {
    const title = this.nuevo.title.trim();

    if (!title || this.nuevo.price <= 0 || this.nuevo.stock < 0) {
      this.avisoError.set('Escriba un nombre, un precio mayor que cero y un stock válido.');
      return;
    }

    this.guardando.set(true);
    this.aviso.set('');
    this.avisoError.set('');

    this.mercado
      .crear({
        title,
        price: Number(this.nuevo.price),
        stock: Number(this.nuevo.stock),
        category: 'groceries',
      })
      .subscribe({
        next: (producto) => {
          this.mercado.registrarCreado(producto);
          this.nuevo = { title: '', price: 0, stock: 0 };
          this.guardando.set(false);
          this.aviso.set(
            `Alta correcta: ${producto.title} (id ${producto.id}). El listado tiene ${this.total()} productos.`,
          );
        },
        error: (error: Error) => {
          this.guardando.set(false);
          this.avisoError.set(error.message);
        },
      });
  }

  protected cambiarStock(producto: { id: number; title: string }, valor: string): void {
    const stock = Number(valor);

    if (!Number.isFinite(stock) || stock < 0) {
      this.avisoError.set('El stock debe ser un número mayor o igual a cero.');
      return;
    }

    this.aviso.set('');
    this.avisoError.set('');

    this.mercado.cambiar(producto.id, { stock }).subscribe({
      next: (actualizado) => {
        this.mercado.registrarCambio(actualizado);
        this.aviso.set(
          `Cambio correcto: ${actualizado.title} (id ${actualizado.id}) quedó con stock ${actualizado.stock}. Reponer: ${this.reponer()}.`,
        );
      },
      error: (error: Error) => {
        this.avisoError.set(error.message);
      },
    });
  }

  protected eliminar(producto: { id: number; title: string }): void {
    this.aviso.set('');
    this.avisoError.set('');

    this.mercado.eliminar(producto.id).subscribe({
      next: (respuesta) => {
        this.mercado.registrarEliminado(producto.id);
        this.aviso.set(
          `Eliminación correcta: ${producto.title} (id ${producto.id}) · isDeleted: ${respuesta.isDeleted}. El listado tiene ${this.total()} productos.`,
        );
      },
      error: (error: Error) => {
        this.avisoError.set(error.message);
      },
    });
  }
}
