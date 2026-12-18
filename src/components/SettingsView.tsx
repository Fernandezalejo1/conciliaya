import React, { useState, useEffect } from 'react';
import {
  Building2,
  CheckCircle,
  Download,
  Percent,
  RotateCcw,
  Save,
  Settings,
  Shield,
  Sliders,
  Sparkles,
  Trash2,
  DollarSign,
  Mail,
  CreditCard,
  X,
  AlertTriangle
} from 'lucide-react';
import { useConcilia } from '../context/ConciliaContext';

export const SettingsView: React.FC = () => {
  const {
    company,
    setCompany,
    setUsdExchangeRate,
    runMatchingEngine,
    resetToDemo,
    clearAllData,
    validateInvariant,
    bankMovements,
    invoices,
    clients,
    learnedAliases,
    officialReceipts,
    accountingEntries,
    emailReminderLogs
    , exportBackup, restoreBackup
  } = useConcilia();

  const [name, setName] = useState(company.name);
  const [rut, setRut] = useState(company.rut);
  const [email, setEmail] = useState(company.email || '');
  const [phone, setPhone] = useState(company.phone || '');
  const [currencySymbol, setCurrencySymbol] = useState(company.currencySymbol);
  const [usdRate, setUsdRate] = useState(company.usdExchangeRate || 42.5);
  const [autoMatchThreshold, setAutoMatchThreshold] = useState(company.autoMatchThreshold * 100);
  const [bankAccounts, setBankAccounts] = useState(company.bankAccounts || []);
  const [savedMsg, setSavedMsg] = useState(false);
  const [invariantResult, setInvariantResult] = useState<string | null>(null);

  // In-app confirmation modal states
  const [showResetModal, setShowResetModal] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [restoredMsg, setRestoredMsg] = useState(false);

  // Mantiene el formulario en sincronía si la empresa cambia por restaurar un
  // respaldo o iniciar un libro vacío mientras esta vista sigue montada.
  useEffect(() => {
    setName(company.name);
    setRut(company.rut);
    setEmail(company.email || '');
    setPhone(company.phone || '');
    setCurrencySymbol(company.currencySymbol);
    setUsdRate(company.usdExchangeRate || 42.5);
    setAutoMatchThreshold(company.autoMatchThreshold * 100);
    setBankAccounts(company.bankAccounts || []);
  }, [company]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = setCompany(prev => ({
      ...prev,
      name,
      rut,
      email,
      phone,
      currencySymbol,
      usdExchangeRate: usdRate,
      autoMatchThreshold: autoMatchThreshold / 100,
      bankAccounts: bankAccounts.filter(b => b.bank.trim() && b.accountNumber.trim())
    }));
    if (!ok) return;
    setSavedMsg(true);
    setTimeout(() => {
      runMatchingEngine();
      setSavedMsg(false);
    }, 1500);
  };

  const handleExportBackupJSON = () => {
    const jsonStr = exportBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup_conciliaya_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-700 shadow-xs">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Configuración del Sistema</h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Parámetros de la empresa, tipo de cambio bimonetario (USD/UYU), sensibilidad del motor determinístico y copias de seguridad.
        </p>
      </div>

      {savedMsg && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 px-4 py-3 rounded-xl text-xs flex items-center space-x-2">
          <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>¡Configuración guardada exitosamente! Recalculando coincidencias y tasas de cambio...</span>
        </div>
      )}
      {restoredMsg && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 px-4 py-3 rounded-xl text-xs flex items-center justify-between gap-2">
          <span className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Respaldo restaurado correctamente. Se conservó una copia del estado anterior en este navegador.</span>
          </span>
          <button type="button" onClick={() => setRestoredMsg(false)} className="text-emerald-600 hover:text-emerald-800 cursor-pointer" aria-label="Cerrar aviso">×</button>
        </div>
      )}

      <div className="p-4 bg-white dark:bg-slate-800 rounded-xl space-y-3">
        <p className="text-sm">Los datos se guardan en este navegador. Exportá respaldos para conservarlos fuera del equipo. Usá una sola pestaña para operar.</p>
        <label className="block text-sm font-semibold">Restaurar respaldo completo
          <input aria-label="Restaurar respaldo completo" type="file" accept=".json" className="block mt-2" onChange={async e => {
            const file=e.target.files?.[0]; if (!file) return;
            if (window.confirm('Se reemplazarán los datos activos por el respaldo. Se conservará una copia del estado anterior.')) {
              if (restoreBackup(await file.text())) setRestoredMsg(true);
            }
            e.target.value='';
          }} />
        </label>
      </div>
      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-700 shadow-xs space-y-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-700">
            <Building2 className="h-4 w-4 text-blue-600" />
            <span>Datos de la Empresa & Remitente de Correo</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Razón Social *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">RUT / Identificación Tributaria *</label>
              <input
                type="text"
                value={rut}
                onChange={(e) => setRut(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email de Cobranzas / Emisor de Notificaciones</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cobranzas@empresa.com"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Teléfono de Contacto</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+598 2900 0000"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Multi-currency & Exchange Rate */}
        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-700">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center space-x-2">
            <DollarSign className="h-4 w-4 text-emerald-600" />
            <span>Monedas y Tipo de Cambio Oficial (Bimonetario)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Símbolo de Moneda Principal</label>
              <input
                type="text"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                placeholder="$ / UYU"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tipo de Cambio USD / UYU (Cotización)</label>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">1 USD =</span>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  value={usdRate}
                  onChange={(e) => setUsdRate(parseFloat(e.target.value) || 42.5)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">UYU</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
          </p>
        </div>

        {/* Engine Sensitivity Slider */}
        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center space-x-2">
              <Sliders className="h-4 w-4 text-blue-600" />
              <span>Sensibilidad del Motor de Matching</span>
            </h3>
            <span className="text-xs font-bold px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full">
              {autoMatchThreshold}% Umbral Automático
            </span>
          </div>

          <div className="space-y-2">
            <input
              type="range"
              min="75"
              max="99"
              value={autoMatchThreshold}
              onChange={(e) => setAutoMatchThreshold(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>75% (Más permisivo)</span>
              <span>90% (Recomendado - Equilibrio óptimo)</span>
              <span>99% (Solo 100% exactos)</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700">
            Cualquier sugerencia con un porcentaje igual o mayor a este umbral se clasificará como <strong>Alta coincidencia</strong> y podrá ser aprobada en lote con un solo clic.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Cuentas bancarias de cobro</h3>
            <button
              type="button"
              onClick={() => setBankAccounts(prev => [...prev, { bank: '', accountType: 'Cuenta Corriente', accountNumber: '', currency: company.currency }])}
              className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg"
            >
              + Agregar cuenta
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Se incluyen en los mails de estado de cuenta a clientes.</p>
          {bankAccounts.map((b, i) => (
            <div key={i} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_90px_auto] gap-2">
              <input aria-label="Banco" placeholder="Banco" value={b.bank}
                onChange={e => setBankAccounts(prev => prev.map((x, j) => j === i ? { ...x, bank: e.target.value } : x))}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white" />
              <input aria-label="Número de cuenta" placeholder="Número de cuenta" value={b.accountNumber}
                onChange={e => setBankAccounts(prev => prev.map((x, j) => j === i ? { ...x, accountNumber: e.target.value } : x))}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white" />
              <select aria-label="Moneda" value={b.currency}
                onChange={e => setBankAccounts(prev => prev.map((x, j) => j === i ? { ...x, currency: e.target.value as typeof b.currency } : x))}
                className="px-2 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white">
                <option value="UYU">UYU</option>
                <option value="USD">USD</option>
              </select>
              <button type="button" aria-label="Quitar cuenta"
                onClick={() => setBankAccounts(prev => prev.filter((_, j) => j !== i))}
                className="px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg">Quitar</button>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-700">
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-2"
          >
            <Save className="h-4 w-4" />
            <span>Guardar Preferencias</span>
          </button>
        </div>
      </form>

      {/* Backup & Demo Management */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-700 shadow-xs space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 pb-2 border-b border-slate-100 dark:border-slate-700">
          Gestión de Datos & Copia de Seguridad
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportBackupJSON}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl transition-colors flex items-center space-x-1.5"
          >
            <Download className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            <span>Exportar Backup Completo (JSON)</span>
          </button>

          <button
            onClick={() => setShowResetModal(true)}
            className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 text-amber-800 dark:text-amber-300 font-semibold text-xs rounded-xl transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span>Iniciar Libro Vacío</span>
          </button>

          <button
            onClick={() => setShowClearModal(true)}
            className="px-4 py-2 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-700 dark:text-red-400 font-semibold text-xs rounded-xl transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
            <span>Vaciar Base de Datos</span>
          </button>
        </div>

        {/* Invariant Check */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
          <button
            onClick={() => {
              const violations = validateInvariant();
              if (violations.length === 0) {
                setInvariantResult('OK: Todos los clientes cuadran. Créditos bancarios = Abonos a facturas + Saldo a favor.');
              } else {
                const details = violations.map(v =>
                  `${v.clientName}:.bank=${v.bankCredits.toLocaleString()} .applied=${v.appliedPayments.toLocaleString()} .credit=${v.creditBalance.toLocaleString()} diff=${v.diff.toLocaleString()}`
                ).join('\n');
                setInvariantResult(`VIOLATIONS:\n${details}`);
              }
            }}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl transition-colors flex items-center space-x-1.5"
          >
            <Shield className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            <span>Validar Invariante de Conciliación</span>
          </button>
          {invariantResult && (
            <pre className={`mt-2 p-3 rounded-xl text-xs whitespace-pre-wrap font-mono ${invariantResult.startsWith('OK') ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'}`}>
              {invariantResult}
            </pre>
          )}
        </div>
      </div>

      {/* In-app Reset Demo Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <RotateCcw className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">¿Iniciar libro vacío?</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Se borrará el libro completo y la configuración de la empresa volverá a los valores iniciales.</p>
                </div>
              </div>
              <button
                onClick={() => setShowResetModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 my-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3 rounded-xl">
              Esta acción borra todos los datos y restablece los datos de la empresa. Para probar la importación, usá los botones de ejemplo en Carga de Archivos.
            </p>

            <div className="flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  resetToDemo();
                  setShowResetModal(false);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs cursor-pointer"
              >
                Iniciar Libro Vacío
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-app Clear Database Modal */}
      {showClearModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">¿Vaciar base de datos?</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Se borrarán facturas, clientes, movimientos, recibos, asientos, alias y auditoría. Se conserva la configuración de la empresa.</p>
                </div>
              </div>
              <button
                onClick={() => setShowClearModal(false)}
                className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 p-1 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 my-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 rounded-xl">
              ¿Estás completamente seguro? Esta acción eliminará todos los extractos bancarios, facturas, clientes, recibos, asientos, alias y registros de auditoría. La configuración de la empresa se mantiene.
            </p>

            <div className="flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  setShowClearModal(false);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-xs cursor-pointer"
              >
                Vaciar Base de Datos
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
