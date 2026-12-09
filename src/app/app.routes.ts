import { Routes } from '@angular/router';
import { AltaEquipo } from './features/equipos/alta/alta';
import { DetalleEquipo } from './features/equipos/detalle/detalle';
import { ListadoEquipos } from './features/equipos/listado/listado';
import { NoEncontrada } from './features/no-encontrada/no-encontrada';

export const routes: Routes = [
  { path: '', redirectTo: 'equipos', pathMatch: 'full' },
  {
    path: 'equipos',
    component: ListadoEquipos,
    title: 'Equipos · Inventario',
  },
  {
    path: 'equipos/nueva',
    component: AltaEquipo,
    title: 'Nuevo equipo · Inventario',
  },
  {
    path: 'equipos/:codigo',
    component: DetalleEquipo,
    title: 'Detalle del equipo · Inventario',
  },
  {
    path: 'estadisticas',
    loadComponent: () =>
      import('./features/estadisticas/estadisticas').then((modulo) => modulo.Estadisticas),
    title: 'Estadísticas · Inventario',
  },
  {
    path: 'parcial2',
    loadChildren: () =>
      import('./parcial2/parcial2.routes').then((modulo) => modulo.PARCIAL2_ROUTES),
    title: 'Parcial 2 · Solicitud validada',
  },
  {
    path: 'mercado',
    loadChildren: () =>
      import('./mercado/mercado.routes').then((modulo) => modulo.MERCADO_ROUTES),
    title: 'Mercado · Productos',
  },
  {
    path: 'taller10',
    loadChildren: () =>
      import('./taller10/taller10.routes').then((modulo) => modulo.TALLER10_ROUTES),
    title: 'Taller 10 · Sesión protegida',
  },
  {
    path: '**',
    component: NoEncontrada,
    title: 'Página no encontrada · Inventario',
  },
];
