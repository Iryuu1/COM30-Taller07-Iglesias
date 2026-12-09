import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { map, Observable } from 'rxjs';
import { RespuestaIngreso, SesionGuardada, UsuarioSesion } from './modelos';

export const API_DUMMYJSON = 'https://dummyjson.com';
const CLAVE_SESION = 'com30.taller10.sesion';

/**
 * Sesión de /taller10. El único estado es una signal privada con la sesión
 * completa; el resto del programa lee usuario, token y estaAutenticado como
 * computed. iniciar() guarda en localStorage y cerrar() borra de ambos lugares.
 */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly http = inject(HttpClient);
  private readonly estado = signal<SesionGuardada | null>(this.leerSesion());

  readonly usuario = computed(() => this.estado()?.usuario ?? null);
  readonly token = computed(() => this.estado()?.accessToken ?? '');
  readonly estaAutenticado = computed(() => this.token().length > 0);

  /** POST /auth/login. El interceptor no agrega Authorization a esta ruta. */
  iniciar(usuario: string, clave: string, expiresInMins: number): Observable<UsuarioSesion> {
    return this.http
      .post<RespuestaIngreso>(`${API_DUMMYJSON}/auth/login`, {
        username: usuario,
        password: clave,
        expiresInMins,
      })
      .pipe(
        map((respuesta) => {
          const { accessToken, refreshToken, ...datosUsuario } = respuesta;
          const sesion: SesionGuardada = {
            accessToken,
            refreshToken,
            usuario: datosUsuario,
          };

          this.estado.set(sesion);
          this.guardarEnStorage(sesion);

          return datosUsuario;
        }),
      );
  }

  /** Cierra la sesión en memoria y en localStorage. */
  cerrar(): void {
    this.estado.set(null);

    try {
      localStorage.removeItem(CLAVE_SESION);
    } catch {
      // El navegador puede bloquear localStorage; la signal ya quedó limpia.
    }
  }

  private guardarEnStorage(sesion: SesionGuardada): void {
    try {
      localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    } catch {
      // La sesión sigue activa en memoria aunque el navegador no permita guardar.
    }
  }

  private leerSesion(): SesionGuardada | null {
    try {
      const guardada = localStorage.getItem(CLAVE_SESION);

      if (!guardada) {
        return null;
      }

      const sesion = JSON.parse(guardada) as SesionGuardada;

      if (
        typeof sesion?.accessToken !== 'string' ||
        !sesion.accessToken ||
        !sesion.usuario ||
        typeof sesion.usuario.firstName !== 'string'
      ) {
        localStorage.removeItem(CLAVE_SESION);
        return null;
      }

      return sesion;
    } catch {
      return null;
    }
  }
}
