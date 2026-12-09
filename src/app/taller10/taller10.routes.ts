import { Routes } from '@angular/router';
import { sesionGuard } from './sesion.guard';

export const TALLER10_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'ingreso' },
  {
    path: 'ingreso',
    loadComponent: () => import('./ingreso/ingreso').then((modulo) => modulo.IngresoTaller10),
    title: 'Ingreso · Taller 10',
  },
  {
    path: 'inventario',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import('./inventario/inventario').then((modulo) => modulo.InventarioTaller10),
    title: 'Inventario protegido · Taller 10',
  },
];
