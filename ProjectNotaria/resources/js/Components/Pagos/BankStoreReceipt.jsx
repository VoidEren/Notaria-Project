import React, { useMemo, useState } from 'react';

const STORES = [
    { id: 'oxxo', name: 'OXXO', badge: 'OXXO PAY', color: 'bg-red-600', convenio: '9300-OXXO', commission: '$15.00 MXN en caja' },
    { id: 'seven', name: '7-Eleven', badge: '7-ELEVEN', color: 'bg-emerald-600', convenio: '7110-PAY', commission: '$12.00 MXN en caja' },
    { id: 'farmacias', name: 'Farmacias del Ahorro', badge: 'F. AHORRO', color: 'bg-blue-700', convenio: '4420-FAH', commission: '$10.00 MXN en caja' },
    { id: 'walmart', name: 'Walmart / Bodega Aurrera', badge: 'WALMART', color: 'bg-sky-600', convenio: '8820-WMT', commission: '$10.00 MXN en caja' },
];

const BANKS = [
    { id: 'bbva', name: 'BBVA Bancomer', badge: 'BBVA', color: 'bg-blue-900', convenio: 'CIE 1845290', clabe: '0121 8001 5489 2301 44' },
    { id: 'banamex', name: 'Citibanamex', badge: 'BANAMEX', color: 'bg-sky-800', convenio: 'PA 449102', clabe: '0021 8000 9482 1190 52' },
    { id: 'santander', name: 'Santander', badge: 'SANTANDER', color: 'bg-red-700', convenio: 'CONV 7721', clabe: '0141 8065 5042 8871 09' },
    { id: 'banorte', name: 'Banorte', badge: 'BANORTE', color: 'bg-rose-700', convenio: 'EMIS 09142', clabe: '0721 8000 3218 7765 18' },
];

function BarcodeSvg({ code }) {
    const bars = useMemo(() => {
        const result = [];
        let x = 6;
        for (let i = 0; i < code.length; i++) {
            const val = code.charCodeAt(i);
            const w1 = (val % 3) + 1.5;
            const gap1 = ((val >> 1) % 2) + 1.5;
            const w2 = ((val >> 2) % 3) + 1;
            const gap2 = ((val >> 3) % 2) + 1.5;
            result.push({ x, w: w1 });
            x += w1 + gap1;
            result.push({ x, w: w2 });
            x += w2 + gap2;
        }
        return { list: result, totalWidth: x + 6 };
    }, [code]);

    return (
        <svg
            viewBox={`0 0 ${bars.totalWidth} 56`}
            className="w-full max-w-xs h-14 mx-auto"
            aria-label={`Código de barras ${code}`}
        >
            <rect width={bars.totalWidth} height="56" fill="#ffffff" />
            {bars.list.map((b, idx) => (
                <rect key={idx} x={b.x} y="4" width={b.w} height="48" fill="#111827" />
            ))}
        </svg>
    );
}

export default function BankStoreReceipt({
    items = [],
    amount = 0,
    userName = 'Cliente Notaría',
    userEmail = '',
    onConfirmReference,
    onBack,
}) {
    const [channel, setChannel] = useState('tienda'); // 'tienda' | 'banco'
    const [selectedStore, setSelectedStore] = useState(STORES[0].id);
    const [selectedBank, setSelectedBank] = useState(BANKS[0].id);
    const [copied, setCopied] = useState(false);

    const activeProvider =
        channel === 'tienda'
            ? STORES.find((s) => s.id === selectedStore) || STORES[0]
            : BANKS.find((b) => b.id === selectedBank) || BANKS[0];

    const referenceNumber = useMemo(() => {
        const seed = items.map((i) => i.id).join('') || '1001';
        const prefix = channel === 'tienda' ? '9304' : '1802';
        const middle = String(Math.abs(seed.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % 100000000).padStart(8, '0');
        return `${prefix} ${middle.slice(0, 4)} ${middle.slice(4, 8)} 4821`;
    }, [items, channel]);

    const expiryDate = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() + 3);
        return d.toLocaleDateString('es-MX', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    }, []);

    const conceptSummary =
        items.length === 1
            ? `${items[0].folio} — ${items[0].concepto}`
            : `${items.length} trámites notariales (${items.map((i) => i.folio).join(', ')})`;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(referenceNumber.replace(/\s+/g, ''));
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-4">
            {/* Barra superior (no se imprime) */}
            <div className="flex items-center justify-between no-print">
                <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 transition"
                >
                    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                    Cambiar método
                </button>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                    Pago con Referencia
                </span>
            </div>

            {/* Selector Tienda vs Banco (no se imprime) */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl no-print">
                <button
                    type="button"
                    onClick={() => setChannel('tienda')}
                    className={`py-2 px-3 rounded-lg text-sm font-semibold transition ${
                        channel === 'tienda'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                    🏪 Tienda departamental (OXXO)
                </button>
                <button
                    type="button"
                    onClick={() => setChannel('banco')}
                    className={`py-2 px-3 rounded-lg text-sm font-semibold transition ${
                        channel === 'banco'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                    🏦 Directo en Banco
                </button>
            </div>

            {/* Selector de comercio o banco específico (no se imprime) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 no-print">
                {(channel === 'tienda' ? STORES : BANKS).map((item) => {
                    const isSelected = (channel === 'tienda' ? selectedStore : selectedBank) === item.id;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                                channel === 'tienda' ? setSelectedStore(item.id) : setSelectedBank(item.id)
                            }
                            className={`px-3 py-2 rounded-lg border text-xs font-semibold transition text-center ${
                                isSelected
                                    ? 'border-gray-900 bg-gray-900 text-white shadow-sm'
                                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400'
                            }`}
                        >
                            {item.name}
                        </button>
                    );
                })}
            </div>

            {/* FICHA DE PAGO IMPRIMIBLE */}
            <div
                id="printable-payment-voucher"
                className="rounded-2xl border-2 border-dashed border-gray-300 bg-white p-5 sm:p-6 space-y-4 shadow-sm"
            >
                {/* Encabezado de la ficha */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4">
                    <div>
                        <p className="text-xs uppercase tracking-widest text-gray-500 font-semibold">
                            Notaría Digital • Ficha de Pago Referenciada
                        </p>
                        <h3 className="text-lg font-bold text-gray-900 mt-0.5">
                            {channel === 'tienda' ? `Pago en efectivo — ${activeProvider.name}` : `Depósito en ventanilla / SPEI — ${activeProvider.name}`}
                        </h3>
                    </div>
                    <span className={`${activeProvider.color} text-white text-xs font-extrabold px-3 py-1.5 rounded-lg tracking-wider`}>
                        {activeProvider.badge}
                    </span>
                </div>

                {/* Datos principales */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                        <span className="text-xs text-gray-500 block">Titular / Solicitante</span>
                        <span className="font-semibold text-gray-900">{userName}</span>
                        {userEmail && <span className="text-xs text-gray-500 block">{userEmail}</span>}
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                        <span className="text-xs text-gray-500 block">Monto exacto a pagar</span>
                        <span className="text-2xl font-extrabold text-gray-900">
                            ${amount.toFixed(2)} <span className="text-sm font-semibold text-gray-500">MXN</span>
                        </span>
                    </div>
                </div>

                {/* Número de referencia destacado */}
                <div className="rounded-xl bg-slate-900 text-white p-4 text-center space-y-1.5">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-slate-300">
                        Número de Referencia
                    </span>
                    <div className="font-mono text-xl sm:text-2xl font-bold tracking-widest">
                        {referenceNumber}
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1">
                        <span>Convenio: <strong className="text-white">{activeProvider.convenio}</strong></span>
                        {activeProvider.clabe && (
                            <span>CLABE: <strong className="text-white font-mono">{activeProvider.clabe}</strong></span>
                        )}
                        <span>Vigencia: <strong className="text-amber-300">{expiryDate}</strong></span>
                    </div>
                </div>

                {/* Código de barras */}
                <div className="pt-1 text-center">
                    <BarcodeSvg code={referenceNumber.replace(/\s+/g, '')} />
                    <p className="font-mono text-xs text-gray-500 mt-1 tracking-widest">
                        {referenceNumber.replace(/\s+/g, '')}
                    </p>
                </div>

                {/* Concepto e instrucciones */}
                <div className="border-t border-gray-200 pt-3 space-y-2 text-xs text-gray-600">
                    <div>
                        <span className="font-semibold text-gray-800">Concepto: </span>
                        {conceptSummary}
                    </div>
                    <div>
                        <span className="font-semibold text-gray-800">Instrucciones:</span>
                        <ol className="list-decimal list-inside mt-1 space-y-0.5">
                            {channel === 'tienda' ? (
                                <>
                                    <li>Acude a cualquier sucursal de <strong>{activeProvider.name}</strong> antes del <strong>{expiryDate}</strong>.</li>
                                    <li>Indica al cajero que realizarás un pago de servicio con el convenio <strong>{activeProvider.convenio}</strong> y proporciona el número de referencia o muestra el código de barras.</li>
                                    <li>Conserva tu ticket de pago como comprobante ({activeProvider.commission}).</li>
                                </>
                            ) : (
                                <>
                                    <li>Presenta esta ficha en ventanilla de <strong>{activeProvider.name}</strong> o realiza una transferencia SPEI a la CLABE indicada.</li>
                                    <li>Captura exactamente el convenio <strong>{activeProvider.convenio}</strong> y la referencia mostrada.</li>
                                    <li>Tu pago se verá reflejado automáticamente en tu Historial de Pagos al acreditarse.</li>
                                </>
                            )}
                        </ol>
                    </div>
                </div>
            </div>

            {/* Acciones (no se imprimen) */}
            <div className="flex flex-col sm:flex-row gap-2.5 no-print">
                <button
                    type="button"
                    onClick={handlePrint}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-semibold text-sm shadow-sm transition inline-flex items-center justify-center"
                >
                    <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    Imprimir ficha de pago
                </button>

                <button
                    type="button"
                    onClick={handleCopy}
                    className="py-2.5 px-4 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 font-semibold text-sm transition inline-flex items-center justify-center"
                >
                    {copied ? '✓ Referencia copiada' : 'Copiar referencia'}
                </button>

                <button
                    type="button"
                    onClick={() =>
                        onConfirmReference({
                            metodo: `${channel === 'tienda' ? 'Tienda' : 'Banco'} (${activeProvider.name})`,
                            referencia: referenceNumber.replace(/\s+/g, ''),
                            estatus: 'Referencia generada',
                        })
                    }
                    className="py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm shadow-sm transition inline-flex items-center justify-center"
                >
                    Guardar orden
                </button>
            </div>
        </div>
    );
}
