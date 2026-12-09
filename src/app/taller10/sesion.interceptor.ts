import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { mensajeDeError } from './mensaje-http';
import { SesionService } from './sesion.service';

/**
 * Agrega Authorization: Bearer solo a las peticiones /auth/ distintas de
 * /auth/login. Si una petición protegida responde 401, cierra la sesión y
 * vuelve al ingreso con el mensaje del servidor.
 */
export const sesionInterceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(SesionService);
  const router = inject(Router);

  const esRutaAuth = req.url.includes('/auth/');
  const esIngreso = req.url.split('?')[0].endsWith('/auth/login');
  const token = sesion.token();

  const peticion =
    esRutaAuth && !esIngreso && token
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(peticion).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && esRutaAuth && !esIngreso) {
        const mensaje = mensajeDeError(error);

        sesion.cerrar();

        if (!router.url.startsWith('/taller10/ingreso')) {
          void router.navigate(['/taller10/ingreso'], { queryParams: { mensaje } });
        }
      }

      return throwError(() => error);
    }),
  );
};
