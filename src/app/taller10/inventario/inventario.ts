import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { InventarioService } from '../inventario.service';
import { SesionService } from '../sesion.service';

@Component({
  selector: 'app-taller10-inventario',
  imports: [CurrencyPipe],
  templateUrl: './inventario.html',
  styleUrl: './inventario.css',
  providers: [InventarioService],
})
export class InventarioTaller10 {
  private readonly inventario = inject(InventarioService);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  protected readonly usuario = this.sesion.usuario;
  protected readonly productos = this.inventario.productos;
  protected readonly total = this.inventario.total;
  protected readonly reponer = this.inventario.reponer;
  protected readonly cargando = this.inventario.cargando;
  protected readonly error = this.inventario.error;
  protected readonly vacio = this.inventario.vacio;

  protected recargar(): void {
    this.inventario.recargar();
  }

  protected salir(): void {
    this.sesion.cerrar();
    void this.router.navigate(['/taller10/ingreso']);
  }
}
