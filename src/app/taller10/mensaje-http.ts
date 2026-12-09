import { HttpErrorResponse } from '@angular/common/http';

/**
 * Extrae el mensaje legible de una respuesta HTTP.
 * dummyjson responde, por ejemplo, {"message":"Invalid credentials"} o
 * {"message":"Token Expired!"}; ese texto es el que se muestra al usuario.
 */
export function mensajeDeError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const cuerpo = error.error;

    if (typeof cuerpo === 'string' && cuerpo.trim()) {
      return cuerpo;
    }

    if (
      cuerpo !== null &&
      typeof cuerpo === 'object' &&
      'message' in cuerpo &&
      typeof cuerpo.message === 'string' &&
      cuerpo.message.trim()
    ) {
      return cuerpo.message;
    }

    if (error.status === 0) {
      return 'Sin conexión con el servidor (status 0). Revise su red e intente de nuevo.';
    }

    if (error.status === 401) {
      return 'La sesión no es válida o venció. Ingrese de nuevo.';
    }

    return `La solicitud falló (${error.status}): ${error.statusText || 'error del servidor'}`;
  }

  return error instanceof Error
    ? error.message
    : 'Ocurrió un error inesperado. Intente de nuevo.';
}
