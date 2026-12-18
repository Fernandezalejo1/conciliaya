# ConciliaYA — contexto de la aplicación

Este archivo se carga solo en cada sesión (también después de `/clear`). Mantenerlo corto y al día: al terminar una tarea que cambie algo de acá, actualizarlo.

@PENDIENTES.md

## Qué es
Conciliación de cuentas por cobrar para pymes de Uruguay: cruza el extracto bancario con facturas pendientes, genera asientos de partida doble y recibos. **Son facturas y plata: la corrección contable manda sobre cualquier otra cosa.** El usuario necesita que funcione sin errores antes de mostrarlo o venderlo.

Motor 100% local y determinista (reglas, referencia de factura, monto, Levenshtein, alias aprendidos). Sin IA externa.

## Comandos
- `npm run check` = tsc + tests (node:test) + build. Correr siempre antes de commitear.
- Servidor local: `APP_PASSWORD=<clave> SESSION_SECRET=<x> PORT=3199 npx tsx server.ts` (sin `APP_PASSWORD` el login responde 503 a propósito).
- Clave de prueba local usada en sesiones: `test-local-123` (solo local, nunca producción).

## Arquitectura (src/)
- `utils/ledger.ts` — núcleo puro y transaccional: `importInvoices`, `importMovements`, `confirmPayment`, `reverseOperation`, `applyCredit`, `recalculate`. No tocar sin tests.
- `utils/matchingEngine.ts` — `matchBankMovement`, FIFO, aging, invariante de conciliación.
- `utils/fileValidation.ts` — validación de CSV/XLSX antes de importar (filas `valid|warning|error|skipped`).
- `utils/money.ts` — importes en **centavos enteros** (`cents`, `roundMoney`); UYU y USD nunca se tratan como equivalentes.
- `utils/storage.ts` — persistencia en `localStorage` (`conciliaya_state_v4`, con respaldo `_previous`).
- `context/ConciliaContext.tsx` — estado de React; toda mutación pasa por `transact`.
- `components/*View.tsx` — pantallas. `api/auth.ts` + `server.ts` — login por contraseña única con cookie HMAC.
- `tests/` — ledger, import, auth. Hay un invariante: créditos bancarios = abonos a facturas + saldo a favor.

## Reglas de negocio ya decididas (no revertir sin hablar)
- Una factura puede venir en varias líneas (mercadería + flete): se **suman**. Una fila idéntica repetida se omite, no se suma.
- Egresos/débitos del extracto: son filas **omitidas** informativas, no errores.
- **Solo un pago exacto puede ser "automático".** Sobrepago, pago parcial y bimonetario quedan siempre en revisión humana (confianza por debajo del umbral). Si el monto coincide con una factura ya cobrada, el motivo lo avisa.
- Retenciones DGI: hoy manuales (1/2/3%); no hay detección automática.
- Reversión siempre con asiento compensatorio y auditoría con nombre del operador.

## Trampas conocidas
- **`api/auth.ts` debe ser autónomo y tener `export default`**: Vercel compila cada función aislada; sin default export da `FUNCTION_INVOCATION_FAILED` (hay test que lo cubre). `server.ts` usa el export con nombre `authHandler`.
- Archivos con **CRLF** (Windows): al editar por script, normalizar saltos de línea o fallan los reemplazos.
- No hay Python en la máquina; usar node/bash.
- `preview_start` del Browser pane agarra otro proyecto (sitio VEKTRIA); para probar la app levantar el servidor local y navegar a su URL.
- El selector de archivos del navegador no es automatizable; probar importaciones con el modo "Pegar directo de Excel" o con scripts tsx.
- No commitear `demo/`, `ConciliaYA-demo.mp4` ni la portada (cientos de MB).

## Repos y despliegue
- `casajorge` → https://github.com/Casa-Jorge/conciliaya (privado).
- `origin` → https://github.com/Fernandezalejo1/conciliaya → Vercel `conciliaya.vercel.app` (auto-deploy al pushear `master`).
- El CLI de Vercel de esta máquina está logueado en otro equipo (`sebaafischels-projects`): **no desplegar desde ahí**. Variables `APP_PASSWORD` y `SESSION_SECRET` deben cargarse en el proyecto Vercel correcto.
- Commit/push solo cuando el usuario lo pide; subir a ambos remotos.

## Datos de prueba reales (Descargas del usuario)
`Facturas_Prueba.xlsx` (18 líneas → 17 facturas, total USD 49.220,90, pendiente 27.907,50) y `Movimientos_Bancarios_Prueba(1).xlsx` (8 créditos, 11 débitos omitidos). Sus hojas "Resumen esperado (QA)" son la referencia de control.

## Estado (dic 2026)
Demo guiada local: lista. **Vender: no.** Falta persistencia en servidor, usuarios/roles/multiempresa, validación de un contador (retenciones, notas de crédito, IVA, asientos ERP) y textos legales. Ver `PENDIENTES.md`.

## Cómo trabajar con el usuario
Habla español rioplatense. Quiere verificación real (probar en pantalla o con sus archivos) antes de afirmar que algo funciona, y respuestas cortas con el veredicto primero.
