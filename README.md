<div align="center">

# ConciliaYA

### Plataforma de Conciliación de Cuentas por Cobrar

[![Vercel](https://img.shields.io/badge/Desplegado_en-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://conciliaya.vercel.app)
[![CI](https://github.com/Fernandezalejo1/conciliaya/actions/workflows/ci.yml/badge.svg)](https://github.com/Fernandezalejo1/conciliaya/actions/workflows/ci.yml)
[![GitHub](https://img.shields.io/badge/Código-Fuente-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Fernandezalejo1/conciliaya)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)

**[Probar la App en Vivo](https://conciliaya.vercel.app)**

</div>

---

## Qué es

ConciliaYA es una herramienta web para empresas distribuidoras e importadoras que automatiza la conciliación de pagos bancarios con facturas pendientes. El cruce lo resuelve un **motor local determinista** (reglas, número de factura, monto, similitud de texto y alias aprendidos). No llama a servicios externos de IA ni depende de una API key para funcionar: todo el cálculo ocurre en tu navegador y con los datos que vos cargás.

## Qué problema resuelve

Conciliar a mano el extracto del banco contra las facturas pendientes es lento y propenso a errores, sobre todo porque el banco describe los pagos de forma críptica (`TRF SPI EL SOL S.A.`, `PAGO FARM ROQUE`). ConciliaYA identifica quién pagó, aplica el pago a las facturas correctas y deja el asiento contable y el recibo listos, con trazabilidad completa.

## Cómo funciona

1. **Cargar** — Subís (o pegás desde Excel) las facturas pendientes y el extracto bancario en CSV/XLSX. Una capa de validación revisa encabezados, importes, fechas y duplicados antes de aceptar nada.
2. **Conciliar** — El motor determinista cruza cada movimiento con una factura o cliente usando, en orden: referencia explícita de factura, monto, similitud del texto (Levenshtein) y alias aprendidos. Cada sugerencia trae su nivel de confianza (referencia exacta, alta coincidencia, sugerido, sin identificar).
3. **Aprobar** — Las coincidencias de alta confianza se aprueban en lote; el resto lo revisa una persona. Lo que se confirma queda aprendido como alias para la próxima vez.
4. **Contabilizar** — Cada conciliación genera un asiento de partida doble balanceado (Banco / Deudores) y un recibo numerado. Maneja pagos parciales, sobrepagos (saldo a favor), UYU y USD en centavos enteros.
5. **Auditar y revertir** — Toda acción queda registrada con el nombre del operador. Cualquier conciliación se puede revertir con un asiento compensatorio, y el botón "Validar Invariante" comprueba que créditos bancarios = abonos a facturas + saldo a favor.

## Cómo probarlo

```bash
npm install
APP_PASSWORD=una-clave npm run dev   # http://localhost:3000
npm run check                        # tsc + tests + build
```

Los botones "Facturas Demo" y "Extracto Demo" en *Carga de Archivos* cargan datos de ejemplo. En *Configuración* se cargan los datos de la empresa y las cuentas bancarias que se incluyen en los mails de estado de cuenta.

> **Alcance actual:** los datos se guardan en el `localStorage` del navegador y el acceso usa una contraseña única. Está pensado como herramienta de un operador; la persistencia en servidor, multiusuario y multiempresa están pendientes (ver `PENDIENTES.md`).

## Características principales

- **Conciliación automática** — Motor de matching con Levenshtein, aliases aprendidos y búsqueda por RUT/CI
- **Cruce por número de factura** — Resuelve referencias explícitas y combinaciones de facturas
- **Multi-moneda** — UYU/USD con tipo de cambio configurable; ninguna moneda se trata como equivalente a otra
- **Retenciones fiscales** — Aplicación manual de retenciones (1/2/3%) y comisiones bancarias al conciliar; la detección automática de retenciones DGI está pendiente de validación con un contador
- **Recibos oficiales** — Generación automática de recibos de cobro (REC-YYYY-NNNNN)
- **Asientos contables** — Partida doble con planes de cuentas configurables, validación de balance
- **Reversión segura** — Revertir cualquier conciliación con traza de auditoría completa
- **Saldos a favor** — Gestión de créditos y sobrepagos de clientes
- **Aging de cartera** — Análisis de antigüedad de deudas (al día, 1-30, 31-60, 61-90, +90 días)
- **Importación Excel/CSV** — Carga masiva de facturas y extractos bancarios, con rechazo de duplicados
- **Exportación** — CSV de asientos contables y estados de cuenta
- **Trazabilidad del operador** — El nombre ingresado al iniciar sesión queda registrado en auditoría, recibos y asientos

## Capturas de pantalla

Cada imagen se abre a tamaño completo al hacer clic.

| Dashboard | Subir datos |
|:---------:|:-----------:|
| [![Dashboard](assets/01-dashboard.png)](assets/01-dashboard.png) | [![Subir datos](assets/02-upload.png)](assets/02-upload.png) |

| Conciliación | Cruce |
|:------------:|:-----:|
| [![Conciliación](assets/03-reconciliacion.png)](assets/03-reconciliacion.png) | [![Cruce](assets/04-matching.png)](assets/04-matching.png) |

| Estados de cuenta | Contabilidad |
|:-----------------:|:------------:|
| [![Estados de cuenta](assets/05-estados-cuenta.png)](assets/05-estados-cuenta.png) | [![Contabilidad](assets/06-contabilidad.png)](assets/06-contabilidad.png) |

| Auditoría | Ajustes |
|:---------:|:-------:|
| [![Auditoría](assets/07-auditoria.png)](assets/07-auditoria.png) | [![Ajustes](assets/08-ajustes.png)](assets/08-ajustes.png) |

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19, TypeScript, TailwindCSS v4 |
| Backend | Vercel Serverless Functions + Express (local) |
| Motor | Reglas deterministas, similitud de texto y alias aprendidos (sin servicios externos) |
| Build | Vite |
| Despliegue | Vercel |

## Cómo funciona el flujo

```
1. Subir facturas (CSV)          → Se cargan las facturas pendientes
2. Subir extracto bancario (CSV) → Se importan los movimientos del banco
3. Motor de matching automático  → Cruza pagos vs facturas por:
                                   - Número de factura
                                   - Moneda y tipo de cambio
                                   - Monto exacto o combinación de facturas
                                   - Similitud de texto (nombre/RUT)
                                   - Aliases aprendidos
4. Revisar y confirmar           → El operador aprueba o ajusta
5. Generar recibo + asiento      → Automático al confirmar, en una sola operación
```

Los casos ambiguos quedan marcados para revisión humana: el motor no los resuelve por orden ni por proximidad.

## Arranque rápido

### Requisitos

- Node.js 18+

### Instalación local

```bash
# Clonar el repo
git clone https://github.com/Fernandezalejo1/conciliaya.git
cd conciliaya

# Instalar dependencias
npm install

# Crear archivo de entorno con la contraseña de acceso
echo "APP_PASSWORD=tu_contraseña" > .env.local

# Ejecutar en desarrollo
npm run dev
```

La app se abre en `http://localhost:3000`

### Comandos

```bash
npm run dev      # Servidor de desarrollo
npm run lint     # Chequeo de tipos
npm test         # Pruebas del motor, importación y sesión
npm run build    # Compila interfaz y servidor
npm run check    # lint + test + build, todo junto
npm start        # Arranca el build de producción
```

### Variables de entorno

| Variable | Requerida | Descripción |
|----------|-----------|-------------|
| `APP_PASSWORD` | Sí | Contraseña de acceso al panel. Sin ella el login responde 503 |
| `SESSION_SECRET` | No | Firma de las cookies de sesión (usa `APP_PASSWORD` si no se define) |
| `PORT` | No | Puerto del servidor (default: 3000) |

## Despliegue

### Vercel (recomendado)

1. Fork o cloná el repo
2. Conectá el repo en [vercel.com](https://vercel.com)
3. Agregá `APP_PASSWORD` (y `SESSION_SECRET`) en Settings → Environment Variables
4. Deploy automático

### Docker

```bash
docker build -t conciliaya .
docker run -p 3000 -e APP_PASSWORD=tu_contraseña conciliaya
```

## Estructura del proyecto

```
conciliaya/
├── api/
│   ├── auth.ts                  # Sesión firmada y cookie HttpOnly (Vercel y Express local)
│   ├── health.ts                # Chequeo de salud (/api/health)
│   └── analyze-cryptic.ts       # Responde 410: el análisis externo se eliminó
├── src/
│   ├── components/              # Vistas de la aplicación
│   │   ├── DashboardView.tsx
│   │   ├── ReconciliationView.tsx
│   │   ├── UploadView.tsx
│   │   ├── AccountStatementView.tsx
│   │   ├── AccountingView.tsx
│   │   ├── ClientsView.tsx
│   │   ├── LearnedAliasesView.tsx
│   │   ├── AuditView.tsx
│   │   └── SettingsView.tsx
│   ├── context/
│   │   └── ConciliaContext.tsx  # Estado global de la app
│   ├── types/
│   │   └── index.ts             # Interfaces TypeScript
│   └── utils/
│       ├── ledger.ts            # Núcleo contable: confirmar, revertir, importar
│       ├── money.ts             # Monedas, conversión y redondeo
│       ├── storage.ts           # Validación y respaldo del libro
│       ├── matchingEngine.ts    # Algoritmo de conciliación
│       └── fileValidation.ts    # Parseo y validación de archivos
├── public/
│   ├── privacidad.html          # Política de privacidad (borrador a revisar)
│   └── terminos.html            # Términos y condiciones (borrador a revisar)
├── server.ts                    # Express server (desarrollo y producción local)
├── tests/                       # Pruebas del motor real
├── vercel.json                  # Configuración de Vercel
└── package.json
```

## Pruebas

```bash
npm test
```

Cubren pagos exactos, parciales y sobrepagos; conversión UYU↔USD en ambas direcciones; retenciones y comisiones; confirmaciones repetidas; reversión con IVA; reimportaciones; deduplicación de movimientos y firma de sesiones. `npm run check` ejecuta tipos, pruebas y build en una sola tanda.

### Formatos de importación

La importación de extractos bancarios es por **Excel (.xlsx/.xls) o CSV**, más pegado directo desde Excel. La importación de PDF está pospuesta: si un banco sólo entrega PDF, exportalo a Excel/CSV desde el home banking o pedilo en ese formato.

## Contribuir

1. Fork el repo
2. Creá una rama (`git checkout -b feature/nueva-funcionalidad`)   
3. Hagan commit (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abrí un Pull Request

## Licencia

MIT

---

<div align="center">
Hecho en Uruguay 🇺🇾
</div>
