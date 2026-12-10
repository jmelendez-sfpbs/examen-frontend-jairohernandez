# examen-frontend-jairohernandez

Aplicación Angular 21 para la prueba técnica de frontend: catálogo de productos con búsqueda y orden, detalle de producto, favoritos persistentes en `localStorage` y edición/eliminación de productos.

## Requisitos

- Node.js 24 o superior
- Angular CLI: `npm install -g @angular/cli`
- json-server: `npm install -g json-server`

## Instalación

```bash
npm install
```

## Ejecución

1. Levantar la API desde la carpeta `Documentacion`:

   ```bash
   cd Documentacion
   json-server --watch db.json
   ```

   Los productos quedan disponibles en `http://localhost:3000/product`.

2. En otra terminal, desde la raíz del proyecto:

   ```bash
   ng serve
   ```

   La aplicación queda en `http://localhost:4200/`.

La URL de la API se configura en `src/environments/environment.development.ts`.

## Pruebas unitarias

```bash
ng test
```

Las pruebas usan Vitest, el runner por defecto de Angular 21.

## Build de producción

```bash
ng build
```

Los archivos generados quedan en `dist/tienda/`.
