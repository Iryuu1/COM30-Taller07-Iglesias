import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { mensajeDeError } from '../mensaje-http';
import { SesionService } from '../sesion.service';

@Component({
  selector: 'app-taller10-ingreso',
  imports: [ReactiveFormsModule],
  templateUrl: './ingreso.html',
  styleUrl: './ingreso.css',
})
export class IngresoTaller10 {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

  protected readonly formulario = this.fb.group({
    username: this.fb.control('', [Validators.required]),
    password: this.fb.control('', [Validators.required, Validators.minLength(6)]),
    expiresInMins: this.fb.control(30, [Validators.required]),
  });

  protected readonly enviando = signal(false);
  protected readonly error = signal('');
  protected readonly mensaje = this.ruta.snapshot.queryParamMap.get('mensaje') ?? '';
  protected readonly volver = this.ruta.snapshot.queryParamMap.get('volver') ?? '';

  protected mostrarError(campo: 'username' | 'password'): boolean {
    const control = this.formulario.controls[campo];

    return control.invalid && (control.touched || control.dirty);
  }

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { username, password, expiresInMins } = this.formulario.getRawValue();

    this.enviando.set(true);
    this.error.set('');

    this.sesion.iniciar(username, password, Number(expiresInMins)).subscribe({
      next: () => {
        this.enviando.set(false);
        const destino = this.volver.startsWith('/taller10/')
          ? this.volver
          : '/taller10/inventario';

        void this.router.navigateByUrl(destino);
      },
      error: (fallo: unknown) => {
        this.enviando.set(false);
        this.error.set(mensajeDeError(fallo));
      },
    });
  }
}
