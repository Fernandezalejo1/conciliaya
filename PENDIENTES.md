# ConciliaYA — Estado y pendientes para comercialización

Actualizado: diciembre de 2026.

## Hecho en esta etapa

- **Trazabilidad del operador**: nombre opcional al iniciar sesión; queda en `usuario` de auditoría, `confirmado_por`, `emitido_por`, `creado_por` y `conciliado_por`; se muestra en la barra superior.
- **Páginas legales** (`public/privacidad.html`, `public/terminos.html`) enlazadas desde login y pie de página. Son borradores: completar razón social, RUT, domicilio y email de contacto y hacer revisar por profesional.
- **Deploy/auth**: `api/auth.ts` autónomo (evita `FUNCTION_INVOCATION_FAILED` en Vercel), `api/health.ts`, `dist/server.mjs` ya no se expone como estático, error JSON para body inválido.
- **Motor**: referencias explícitas de factura y alias alternativos importados; fixes de UI/contabilidad ya detallados en el commit/PR.
- **Dependencias**: `npm audit` en 0 en esta copia (el repo `Fernandezalejo1/conciliaya` tenía 1 aviso moderado antes de esta etapa; revisar).
- **Importación**: facturas en varias líneas se suman en una sola; los egresos del extracto se omiten como informativos (ya no son errores).
- **Motor**: solo un pago exacto puede ser automático; sobrepago/parcial exigen revisión y avisan si el monto coincide con una factura ya cobrada.
- **Ajustes**: cuentas bancarias de cobro editables; se quitó la cuenta BROU inventada del mail de cobranza.
- **Deploy**: la causa del 500 en `/api/auth` era la falta de `export default`; corregido en `6bd41bc` y verificado en producción (`/api/auth` responde 401 con clave incorrecta).
- **PDF**: importación de extractos por PDF pospuesta y retirada del código en esta etapa (se retomará más adelante si se valida con extractos reales de bancos).

## Pendiente crítico para vender como SaaS

1. **Persistencia en la nube + multiusuario/multiempresa + roles**: hoy el libro vive en `localStorage` del navegador con una contraseña compartida. Hace falta definir proveedor (Postgres/Neon/Supabase u otro), modelar empresas/usuarios/roles, migrar el estado del cliente a API autenticada y configurar backups/exportación automática. Requiere credenciales/cuenta del proveedor elegido.
2. **Producción**: el deploy ya funciona. Falta confirmar con un login real y verificar que `SESSION_SECRET` esté cargado en el proyecto Vercel (no hay acceso al dashboard desde esta máquina).
3. **Validación legal**: completar y revisar `public/privacidad.html` y `public/terminos.html`, contrato de tratamiento de datos y responsabilidad profesional.
4. **Validación contable uruguaya**: revisar con contador retenciones DGI/IRAE/IRPF, plan de cuentas, tratamiento de notas de crédito/anulaciones y asientos exportables a ERP locales.

## Pendiente conveniente

- Importación PDF de extractos bancarios (evaluar con PDFs reales de BROU, Santander, Itaú, BBVA y Scotiabank; PDFs escaneados requerirían OCR).
- Exportadores específicos por banco/ERP y conciliación bancaria contable completa (mayor vs extracto).
- Integración con facturación electrónica/CFE o importación desde sistemas locales.
- Onboarding, facturación, soporte y monitoreo de errores en producción.
- Tests E2E automatizados del flujo UI en CI.
