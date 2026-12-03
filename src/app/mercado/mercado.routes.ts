import { Routes } from '@angular/router';
import { MercadoDetalle } from './detalle/mercado-detalle';
import { MercadoListado } from './listado/mercado-listado';

export const MERCADO_ROUTES: Routes = [
  {
    path: '',
    component: MercadoListado,
    title: 'Mercado · Productos',
  },
  {
    path: ':id',
    component: MercadoDetalle,
    title: 'Mercado · Detalle del producto',
  },
];
