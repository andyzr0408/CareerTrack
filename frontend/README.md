# CareerTrack: frontend (React + Vite)

Pantallas de inicio de sesión, registro, panel del profesional, panel de la empresa y administración. Todo el contenido llega de la API de Laravel (`backend/`). El único dato de ejemplo en el código es el de la galería de componentes (`/componentes`).

## Puesta en marcha
1. Deja el backend corriendo: `php artisan serve` dentro de `backend/` (puerto 8000).
2. En esta carpeta:
```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:8000/api
npm run dev              # http://localhost:5173
```
Si cambias el puerto o el dominio del frontend, ajusta `FRONTEND_URL` en `backend/.env` (CORS).

## Cómo se conecta con la API
- `src/lib/api.js`: cliente `fetch` con `credentials: 'include'` (el token va en una cookie httpOnly), errores de validación por campo y cierre de sesión si la sesión vence.
- `src/routes.js`: constante `ROUTES` con todas las rutas de React Router.
- `src/components/PieStat.jsx`: gráfico de pastel con Recharts (`npm install recharts`).

Abre la app en `http://localhost:5173` con la API en `http://localhost:8000` (mismo host `localhost`, no `127.0.0.1`) para que la cookie viaje. Sobre el estado global, ver [`docs/estado-global.md`](../docs/estado-global.md).
- `src/hooks/usePaginated.js`: pide cada lista por páginas (`?page=2&per_page=6`), vuelve a la página 1 cuando cambian los filtros y retrocede si la página queda vacía.
- `src/components/Pagination.jsx` y `PagedList.jsx`: controles de página y estados de carga, error y vacío.
- Los filtros, la búsqueda y el orden se mandan al backend como parámetros; la búsqueda espera 350 ms después de la última tecla.

Contrato completo de rutas y respuestas: `docs/api.md` en la raíz del repositorio.

## Cuentas de prueba
Todas con la clave `password`: `profesional@careertrack.test`, `empresa@careertrack.test`, `admin@careertrack.test`.

## Estructura y componentes

Las 5 pantallas (`src/pages`) se arman con piezas pequeñas de `src/components`, que se reutilizan entre ellas:

| Carpeta | Contenido |
|---|---|
| `src/pages` | `Login`, `Register`, `DashboardProfesional`, `DashboardCompania`, `BackofficeAdmin` y la galería `Componentes`. |
| `src/components/ui.jsx` | Piezas básicas: `Button`, `Icon`, `Field`, `Input`, `Select`, `Segmented`, `SkillPicker`, `Pill`, `Avatar`, `Stat`, `EmptyState`, `Modal`, `Toast`, `Skeleton`. |
| `src/components` | Piezas de más contenido: `UploadPill` (subida de archivos con animación, `framer-motion`), `AppShell` (barra y navegación de los paneles), `AuthLayout` (marco de Login y Registro), `OfferCard`, `Match` (`MatchMeter`, `SkillTags`), `PieStat`, `PagedList`, `Pagination`. |
| `src/hooks` | `usePaginated`, `useApi`, `useCountUp`. |
| `src/lib` y `src/store` | Cliente de la API, formatos y estado global (`AppContext`). |

### Reutilización
Cada componente se escribe una vez y se usa en varias pantallas. Por ejemplo, `Button` se usa en 9 archivos, `Icon` en 11, `Input` en 5, y `Modal`, `Stat`, `Pill`, `EmptyState` y `PagedList` aparecen en el panel del profesional, el de la empresa y el de administración. Las listas de las tres pantallas comparten `PagedList` y `Pagination`, y los dos paneles con gráficos comparten `PieStat`.

### Animaciones
Todo el movimiento usa `framer-motion` con ajustes compartidos en `src/components/motion.js` (resortes y variantes de lista), para que la app se mueva igual en todas partes. `MotionConfig reducedMotion="user"` (en `App.jsx`) apaga las animaciones si el sistema pide menos movimiento.
- **Botones:** se elevan al pasar el cursor, se hunden al pulsar y muestran un indicador de carga (`loading`).
- **Menú y selectores:** el indicador de la opción activa se desliza entre opciones (`NavButton`, `Segmented`).
- **Ventanas y avisos:** entran y salen con resorte (`Modal`, `Toast`).
- **Listas:** los elementos entran uno tras otro, se reacomodan y salen encogiéndose (`PagedList` + `itemProps`).
- **Subida del currículum:** `UploadPill`.

### Galería de componentes
La ruta `/componentes` muestra cada componente por separado con datos de ejemplo, sus variantes y dónde se usa. No necesita sesión ni backend. Está en la rama `dev-feature/componentes`; para verla: `npm run dev` y abrir `http://localhost:5173/componentes`.

## React Router
- `src/App.jsx` define las rutas con `react-router-dom` (`BrowserRouter`, `Routes`, `Route`, `Navigate`).
- `src/routes.js` guarda todas las URLs en la constante `ROUTES` (y `HOME_BY_ROLE`). Si una URL cambia, se cambia solo ahí.
- `RequireRole` protege cada panel: sin sesión envía al inicio de sesión y, si el rol no corresponde, al panel del propio usuario. `GuestOnly` evita que quien ya inició sesión vea de nuevo el acceso.
- Cualquier URL desconocida vuelve al inicio de sesión.

| Ruta | Pantalla | Quién entra |
|---|---|---|
| `/` | Iniciar sesión | visitante |
| `/registro` | Registro | visitante |
| `/dashboard` | Panel del profesional | profesional |
| `/empresa` | Panel de la empresa | empresa |
| `/admin` | Administración | administrador |
| `/componentes` | Galería de componentes | cualquiera |
