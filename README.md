# COM30 · Taller 08 · Rutas y navegación

Ampliación del proyecto del **Taller 07** (inventario de equipos) con el enrutador de Angular:
listado, detalle por código, alta, estadísticas con carga diferida y vista 404. Los datos siguen
en el servicio con signals; no se usa `HttpClient` ni guards.

- **Escenario:** inventario de equipos de la Institución Universitaria de Barranquilla.
- **Datos de partida:** 18 equipos (`EQ-001` a `EQ-018`).
- **Framework:** Angular 22 con componentes standalone, signals y control de flujo `@if` / `@for`.
- **Curso:** COM30 · Programación con Frameworks para Web · 2026-III.

## Requisitos

- Node.js 22 o superior
- npm 11 o superior

## Instalación y ejecución

```bash
git clone https://github.com/Iryuu1/COM30-Taller07-Iglesias.git
cd COM30-Taller07-Iglesias
git checkout main
npm install
npx ng serve --open
```

La aplicación se abre en `http://localhost:4200/` y redirige a `/equipos`.

Si el puerto 4200 está ocupado:

```bash
npx ng serve --port 4300
```

## Compilación

```bash
npx ng build
```

El comando termina sin errores y deja el resultado en
`dist/com30-taller07-iglesias/`. La vista de estadísticas aparece como *lazy chunk*:

```text
Lazy chunk files    | Names         |  Raw size
chunk-XXXXXXXX.js   | estadisticas  |   3.21 kB
```

## Tabla A · Rutas del proyecto

Se diligencia en el orden real de `app.routes.ts`.

| Ruta | Vista (componente) | Parámetro o carga |
| --- | --- | --- |
| `/` → `/equipos` | Redirección (`redirectTo`, `pathMatch: 'full'`) | — |
| `/equipos` | `ListadoEquipos` | `?estado=` recibido con `input()` y filtrado con `computed` |
| `/equipos/nueva` | `AltaEquipo` | Formulario reactivo; al guardar usa `router.navigate` |
| `/equipos/:codigo` | `DetalleEquipo` | `:codigo` llega a `input.required<string>()`; `computed` busca el registro |
| `/estadisticas` | `Estadisticas` | Carga diferida con `loadComponent` |
| `/**` | `NoEncontrada` | Comodín al final; muestra la dirección pedida y un enlace de regreso |

Notas de orden:

- `/equipos/nueva` va **antes** de `/equipos/:codigo`; de lo contrario `nueva` se leería como un
  código.
- `/**` va **al final**, después de todas las rutas reales.
- Cada ruta declara su `title`, que Angular aplica al documento.

## Tabla B · Casos de prueba

El resultado esperado se escribió antes de ejecutar; la columna **Obtenido** se verificó en el
navegador sobre esta versión.

| Caso | Acción | Resultado esperado | Obtenido |
| --- | --- | --- | --- |
| C1 | Abrir `/` | Redirige a `/equipos`: 18 registros. Menú «Equipos» activo | Cumple: 18 filas, menú «Equipos» activo |
| C2 | Pulsar el filtro «Activo» | URL `/equipos?estado=Activo` · 11 registros | Cumple: 11 filas y filtro marcado |
| C3 | Recargar con F5 en C2 | Los mismos 11 registros y el filtro «Activo» marcado | Cumple: sigue en `?estado=Activo` con 11 filas |
| C4 | Escribir `/equipos?estado=Cancelada` | Mensaje de `@empty`: 0 equipos con ese estado | Cumple: «0 equipos con el estado «Cancelada»» |
| C5 | Pulsar la fila `EQ-005` | URL `/equipos/EQ-005` · Monitor · Sala 1 · Activo. «Equipos» sigue activo | Cumple: ficha completa y menú activo |
| C6 | Escribir `/equipos/EQ-999` | Mensaje «No existe un equipo con el código EQ-999» dentro del detalle; no es la vista 404 | Cumple: mensaje dentro del detalle |
| C7 | Escribir `/reportes` | Vista 404 con la dirección escrita y un enlace al listado | Cumple: muestra `/reportes` y enlace a `/equipos` |
| C8 | Guardar el alta `Router · Sala 3 · Baja` | Navega a `/equipos/EQ-019`. El listado tiene 19 registros; filtro «Baja»: 4 | Cumple: navegó a `EQ-019`; 19 registros y 4 bajas |
| C9 | Abrir Estadísticas con F12 > Red (JS) | Un archivo `chunk-….js` nuevo la primera vez; ninguno la segunda | Cumple: `chunk-*.js` solo en la primera visita |

Límites comprobados:

- Un filtro sin registros (`C4`) **no** es un error: es el estado vacío del listado.
- Un código inexistente (`C6`) **no** es una ruta inexistente: la ruta existe y falta el registro.
- Solo una dirección que ninguna ruta atiende (`C7`) llega al comodín `/**`.

## Estructura del proyecto

```text
src/app/
├── app.config.ts                 provideRouter(routes, withComponentInputBinding())
├── app.routes.ts                 mapa de rutas del taller
├── app.ts / app.html / app.css   cabecera, menú y único <router-outlet />
├── data/equipos.ts               semilla de 18 equipos
├── models/equipo.ts              modelo y estados del equipo
├── services/equipo-api.ts        servicio con signal: equipos, total, próximo código y alta
└── features/
    ├── equipos/
    │   ├── listado/              listado + filtro ?estado= con input() y computed
    │   ├── detalle/              detalle /equipos/:codigo con input.required() y computed
    │   └── alta/                 formulario reactivo + router.navigate al detalle
    ├── estadisticas/             vista cargada con loadComponent
    └── no-encontrada/            vista 404
```

## Decisiones técnicas

- `withComponentInputBinding()` conecta los parámetros de ruta y de consulta con los `input()` del
  mismo nombre. Por eso `:codigo` llega a `codigo` y `?estado=` llega a `estado`.
- El detalle usa `input.required<string>()` y un `computed` que busca el registro en el signal del
  servicio. No se usa `ActivatedRoute.snapshot`.
- El filtro vive en la dirección (`?estado=Activo`), no en una signal local. Así sobrevive a F5, se
  puede compartir por enlace y Atrás lo deshace.
- El listado usa `@for` / `@empty` y el detalle `@if`; no hay `*ngIf` ni `NgModule`.
- Los enlaces internos usan `routerLink`; el alta navega desde el código con `router.navigate`.
- La vista de estadísticas se declara con `loadComponent`, por lo que su código se descarga solo
  al entrar a `/estadisticas`.

## Ramas del taller

El trabajo se dividió por etapa; cada rama contiene un commit `T08: …`.

| Rama | Contenido |
| --- | --- |
| `t08/e1-mapa-rutas` | `withComponentInputBinding`, rutas, menú con `routerLinkActive`, listado inicial y 404 |
| `t08/e2-detalle` | Detalle `/equipos/:codigo`, `input.required()`, `computed` y mensaje de inexistente |
| `t08/e3-filtro-url` | Filtro `?estado=` con `input()`, enlaces `queryParams`, `@empty` y F5 |
| `t08/e4-alta-estadisticas` | Alta reactiva con `router.navigate` y estadísticas con `loadComponent` |
| `t08/r8-readme` | README, tablas A y B, título del proyecto y evidencias |

## Evidencias para el informe

1. **C5:** abrir `http://localhost:4200/equipos/EQ-005` y capturar la ventana completa, con la
   barra de dirección visible.
2. **C9:** abrir las herramientas de desarrollo con F12, pestaña **Red**, filtro **JS**, entrar a
   `/estadisticas` y capturar el `chunk-….js`. Recargar la vista y comprobar que no se descarga de
   nuevo.
3. Guardar el documento del taller como `COM30_Taller08_Apellido.pdf` y adjuntar el enlace del
   repositorio.

## Enlace del repositorio

<https://github.com/Iryuu1/COM30-Taller07-Iglesias>

## Taller 09 - Mercado con HttpClient

Ruta /mercado cargada con loadChildren dentro del mismo repositorio del Taller 08. Consume la
categoria groceries de <https://dummyjson.com> con provideHttpClient() y Angular 22.

- src/app/mercado/mercado.service.ts es la unica puerta al servidor: expone el listado con
  httpResource<ListaProductos> y el detalle/alta/cambio/eliminacion con get, post, patch y
  delete tipados. Ningun componente inyecta HttpClient.
- El listado envia q, sortBy, order y limit como parametros y muestra estados de cargando,
  error, vacio y datos. El contador Reponer usa computed (stock < 10).
- El detalle mercado/:id usa input.required<string>() y muestra el 404 como mensaje.
- Las escrituras actualizan el estado local con la respuesta del servidor; dummyjson simula el
  cambio y una recarga devuelve los datos originales.

Endpoints usados:

| Operacion | Peticion |
| --- | --- |
| Listado | GET /products/category/groceries?limit=0&select=title,price,stock |
| Busqueda | GET /products/search?q=pepper |
| Detalle | GET /products/26 |
| Alta | POST /products/add |
| Cambio | PATCH /products/16 |
| Eliminacion | DELETE /products/42 |

Verificacion: 
px ng build termina sin errores y genera el chunk diferido mercado-routes.
Evidencias del taller 09 en el PDF COM30_Taller09_Iglesias.pdf: tabla B, tabla C y capturas de
F12 > Red del POST 201 (C8) y del GET 404 (C7).


## Taller 10 - Inventario con acceso restringido

Ruta /taller10 cargada con loadChildren y dos rutas hijas: /taller10/ingreso y
/taller10/inventario. El inventario de groceries solo se muestra con una sesion iniciada en
https://dummyjson.com/auth. Angular 22, componentes standalone, signals, Reactive Forms,
HttpInterceptorFn, CanActivateFn y httpResource.

### Arquitectura

- src/app/taller10/sesion.service.ts tiene una signal privada con la sesion completa y expone
  usuario, token y estaAutenticado como computed. iniciar() hace POST /auth/login y guarda en
  localStorage; cerrar() borra la signal y la entrada de localStorage.
- src/app/taller10/sesion.interceptor.ts agrega Authorization: Bearer solo a las peticiones
  /auth/ distintas de /auth/login. Si una ruta protegida responde 401, cierra la sesion y navega
  a /taller10/ingreso con el mensaje del servidor.
- src/app/taller10/sesion.guard.ts es un CanActivateFn: sin sesion devuelve un UrlTree a
  /taller10/ingreso con ?volver=. Con sesion devuelve true.
- src/app/taller10/inventario.service.ts usa httpResource<ListaInventario> con la URL
  /auth/products/category/groceries?limit=0&select=title,price,stock. total y reponer
  (stock < 10) son computed. El servicio se provee en el componente para que cada entrada al
  inventario haga una peticion nueva.
- src/app/taller10/ingreso usa Reactive Forms: usuario obligatorio, clave obligatoria de 6 o
  mas caracteres y boton deshabilitado mientras el formulario es invalido. El 400 muestra el
  mensaje del servidor y el 200 navega a ?volver= o a /taller10/inventario.
- src/app/taller10/inventario muestra el nombre del usuario, el boton Salir, los estados de
  carga/error/vacio/datos, 27 productos y el contador Reponer.

### Endpoints verificados

| Operacion | Peticion | Respuesta |
| --- | --- | --- |
| Ingreso | POST https://dummyjson.com/auth/login {username,password,expiresInMins} | 200 con usuario y tokens; 400 {"message":"Invalid credentials"} |
| Inventario | GET https://dummyjson.com/auth/products/category/groceries?limit=0&select=title,price,stock con Authorization | 200 con 27 productos |
| Sin token | La misma sin Authorization | 401 {"message":"Access Token is required"} |
| Token vencido | La misma con un token expirado | 401 {"message":"Token Expired!"} |

### Tabla B - Resultados obtenidos

| Caso | Accion | Obtenido |
| --- | --- | --- |
| C1 | Sin sesion, abrir /taller10/inventario | Redirige a /taller10/ingreso?volver=%2Ftaller10%2Finventario; 0 peticiones a /auth/products |
| C2 | emilys con 12345 y luego 123456 | Con 5 caracteres el boton sigue disabled y no sale POST; con 6 se habilita y el formulario queda valido |
| C3 | emilys / 123456 | POST /auth/login 400; cuerpo {"message":"Invalid credentials"}; mensaje visible y sigue en ingreso |
| C4 | emilys / emilyspass | 200; cabecera con Emily Johnson; navega a /taller10/inventario |
| C5 | Inventario | GET 200 con Authorization: Bearer eyJhbGciOiJIU...; 27 productos; Reponer 3: Apple (8), Eggs (9), Green Chili Pepper (3); Cooking Oil (10) no entra |
| C6 | F5 en /taller10/inventario | La sesion sigue en localStorage; 27 productos sin volver a ingresar |
| C7 | Encabezados del POST /auth/login | Sin Authorization; solo content-type, accept, origin y referer |
| C8 | Salir y abrir /taller10/inventario | localStorage queda null; redirige a ingreso con ?volver= como C1 |
| C9 | expiresInMins: 1 y recargar despues del minuto | GET 401 {"message":"Token Expired!"}; sesion cerrada; ingreso con el mensaje visible |
| C10 | michaelw / michaelwpass | Cabecera Michael Williams; 27 productos; Reponer 3 con los mismos productos |

### Compilacion de produccion

npx ng build termina sin errores. Salida: dist/com30-taller07-iglesias/browser/.
Initial total: 373.75 kB raw (97.41 kB estimados de transferencia).
Los chunks diferidos incluyen ingreso (6.16 kB), inventario (6.66 kB) y taller10-routes.

### Evidencias

- evidencias/C5_red_200.png: GET 200, Authorization Bearer y los 27 productos con Reponer 3.
- evidencias/C9_red_401.png: GET 401 Token Expired! y el mensaje visible en el ingreso.
- evidencias/C5_inventario_200.png y evidencias/C9_ingreso_401.png: capturas completas.

### Enlace del repositorio

https://github.com/Iryuu1/COM30-Taller07-Iglesias
