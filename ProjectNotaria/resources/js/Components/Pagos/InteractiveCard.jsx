import React, { useState } from 'react';

function detectBrand(rawDigits) {
    if (/^4/.test(rawDigits)) return 'VISA';
    if (/^(5[1-5]|2[2-7])/.test(rawDigits)) return 'MASTERCARD';
    if (/^3[47]/.test(rawDigits)) return 'AMEX';
    return 'CARD';
}

function CardBrandLogo({ brand }) {
    if (brand === 'VISA') {
        return (
            <span className="font-black italic tracking-tighter text-xl text-white drop-shadow">
                VISA
            </span>
        );
    }
    if (brand === 'MASTERCARD') {
        return (
            <div className="flex items-center">
                <span className="w-6 h-6 rounded-full bg-red-500/90 inline-block" />
                <span className="w-6 h-6 rounded-full bg-amber-400/90 -ml-2.5 inline-block" />
            </div>
        );
    }
    if (brand === 'AMEX') {
        return (
            <span className="px-2 py-0.5 rounded bg-sky-500/80 text-white font-extrabold text-xs tracking-widest">
                AMEX
            </span>
        );
    }
    return (
        <svg className="w-7 h-7 text-white/75" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <line x1="2" y1="10" x2="22" y2="10" />
        </svg>
    );
}

export default function InteractiveCardForm({
    cardType = 'credito',
    amount = 0,
    userName = '',
    onSuccess,
    onBack,
}) {
    const isCredit = cardType === 'credito';
    const [cardNumber, setCardNumber] = useState('');
    const [cardHolder, setCardHolder] = useState(userName || '');
    const [expiry, setExpiry] = useState('');
    const [cvv, setCvv] = useState('');
    const [installments, setInstallments] = useState('1');
    const [focusedField, setFocusedField] = useState(null);
    const [isFlipped, setIsFlipped] = useState(false);
    const [error, setError] = useState('');
    const [processing, setProcessing] = useState(false);

    const rawDigits = cardNumber.replace(/\D/g, '').slice(0, 16);
    const brand = detectBrand(rawDigits);
    const maxCvv = brand === 'AMEX' ? 4 : 3;

    const handleCardNumberChange = (e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
        const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
        setCardNumber(formatted);
        setError('');
    };

    const handleExpiryChange = (e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
        let formatted = digits;
        if (digits.length >= 3) {
            formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        }
        setExpiry(formatted);
        setError('');
    };

    const handleCvvChange = (e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, maxCvv);
        setCvv(digits);
        setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (rawDigits.length < 15) {
            setError('Ingresa un número de tarjeta válido (15 a 16 dígitos).');
            return;
        }
        if (!cardHolder.trim()) {
            setError('Ingresa el nombre del titular de la tarjeta.');
            return;
        }
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
            setError('Ingresa una fecha de vencimiento válida en formato MM/AA.');
            return;
        }
        if (cvv.length < 3) {
            setError('Ingresa un código de seguridad (CVV) válido.');
            return;
        }

        setProcessing(true);
        setIsFlipped(false);
        setTimeout(() => {
            setProcessing(false);
            const last4 = rawDigits.slice(-4);
            const label = isCredit
                ? `Tarjeta de Crédito ${brand !== 'CARD' ? brand : ''} •••• ${last4}${installments !== '1' ? ` (${installments} MSI)` : ''}`.trim()
                : `Tarjeta de Débito ${brand !== 'CARD' ? brand : ''} •••• ${last4}`.trim();
            onSuccess({
                metodo: label,
                referencia: `AUTH-${Math.floor(100000 + Math.random() * 900000)}`,
            });
        }, 1200);
    };

    // Construir 16 slots para animar cada dígito conforme se escribe
    const numberSlots = Array.from({ length: 16 }, (_, idx) => rawDigits[idx] || null);
    const expiryDigits = expiry.replace(/\D/g, '');
    const mmSlots = [expiryDigits[0] || null, expiryDigits[1] || null];
    const yySlots = [expiryDigits[2] || null, expiryDigits[3] || null];

    const frontGradient = isCredit
        ? 'from-slate-900 via-indigo-950 to-indigo-800'
        : 'from-emerald-900 via-teal-800 to-cyan-700';

    const backGradient = isCredit
        ? 'from-indigo-950 via-slate-900 to-slate-800'
        : 'from-teal-950 via-emerald-900 to-teal-800';

    const accentRing = isCredit ? 'ring-amber-300/70' : 'ring-emerald-200/80';

    return (
        <div className="space-y-5">
            {/* Encabezado */}
            <div className="flex items-center justify-between">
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
                <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                        isCredit ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'
                    }`}
                >
                    {isCredit ? 'Tarjeta de Crédito' : 'Tarjeta de Débito'}
                </span>
            </div>

            {/* Tarjeta 3D Interactiva */}
            <div className="flex justify-center">
                <div className="w-full max-w-[370px] h-[220px] perspective-1000">
                    <div
                        className={`relative w-full h-full transition-transform duration-700 preserve-3d ${
                            isFlipped ? 'rotate-y-180' : ''
                        }`}
                    >
                        {/* FRENTE DE LA TARJETA */}
                        <div
                            className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${frontGradient} text-white p-6 shadow-2xl backface-hidden overflow-hidden flex flex-col justify-between border border-white/15`}
                        >
                            {/* Destellos decorativos */}
                            <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
                            <div className="pointer-events-none absolute -bottom-16 -left-16 w-44 h-44 rounded-full bg-white/10 blur-2xl" />

                            {/* Fila superior: Chip + Tipo + Marca */}
                            <div className="relative flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    {/* Chip metálico */}
                                    <div className="w-11 h-8 rounded-md bg-gradient-to-br from-amber-200 via-yellow-300 to-amber-500 border border-amber-600/40 shadow-inner flex items-center justify-center">
                                        <div className="w-7 h-5 border border-amber-700/40 rounded-sm grid grid-cols-2 gap-px p-0.5">
                                            <div className="border-r border-amber-700/30" />
                                            <div />
                                        </div>
                                    </div>
                                    <span className="text-[10px] uppercase tracking-[0.2em] px-2 py-0.5 rounded bg-white/15 font-semibold">
                                        {isCredit ? 'CRÉDITO' : 'DÉBITO'}
                                    </span>
                                </div>
                                <CardBrandLogo brand={brand} />
                            </div>

                            {/* Número de tarjeta animado */}
                            <div
                                className={`relative px-2 py-1.5 rounded-lg transition-all duration-200 ${
                                    focusedField === 'number' ? `ring-2 ${accentRing} bg-white/10` : ''
                                }`}
                            >
                                <div className="font-mono text-lg sm:text-xl tracking-widest flex items-center justify-between">
                                    {[0, 4, 8, 12].map((groupStart) => (
                                        <div key={groupStart} className="flex space-x-0.5">
                                            {numberSlots.slice(groupStart, groupStart + 4).map((digit, i) => {
                                                const pos = groupStart + i;
                                                return (
                                                    <span
                                                        key={`${pos}-${digit ?? 'empty'}`}
                                                        className={`w-3.5 text-center ${
                                                            digit ? 'animate-digit-pop text-white font-semibold' : 'text-white/40'
                                                        }`}
                                                    >
                                                        {digit ?? '#'}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Fila inferior: Titular y Vencimiento */}
                            <div className="relative flex items-end justify-between gap-4">
                                <div
                                    className={`flex-1 min-w-0 px-2 py-1 rounded-lg transition-all duration-200 ${
                                        focusedField === 'holder' ? `ring-2 ${accentRing} bg-white/10` : ''
                                    }`}
                                >
                                    <div className="text-[10px] uppercase tracking-wider text-white/60">
                                        Titular de la tarjeta
                                    </div>
                                    <div className="text-sm font-semibold uppercase tracking-wide truncate mt-0.5">
                                        {cardHolder.trim() ? (
                                            <span key={cardHolder} className="animate-digit-pop">
                                                {cardHolder}
                                            </span>
                                        ) : (
                                            <span className="text-white/45">NOMBRE COMPLETO</span>
                                        )}
                                    </div>
                                </div>

                                <div
                                    className={`px-2 py-1 rounded-lg text-right transition-all duration-200 ${
                                        focusedField === 'expiry' ? `ring-2 ${accentRing} bg-white/10` : ''
                                    }`}
                                >
                                    <div className="text-[10px] uppercase tracking-wider text-white/60">
                                        Vence
                                    </div>
                                    <div className="font-mono text-sm font-semibold tracking-wider mt-0.5 flex items-center justify-end">
                                        {mmSlots.map((d, idx) => (
                                            <span
                                                key={`mm-${idx}-${d ?? 'm'}`}
                                                className={d ? 'animate-digit-pop text-white' : 'text-white/45'}
                                            >
                                                {d ?? 'M'}
                                            </span>
                                        ))}
                                        <span className="mx-0.5 text-white/70">/</span>
                                        {yySlots.map((d, idx) => (
                                            <span
                                                key={`yy-${idx}-${d ?? 'y'}`}
                                                className={d ? 'animate-digit-pop text-white' : 'text-white/45'}
                                            >
                                                {d ?? 'A'}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* REVERSO DE LA TARJETA (CVV EN ASTERISCOS) */}
                        <div
                            className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${backGradient} text-white shadow-2xl backface-hidden rotate-y-180 overflow-hidden flex flex-col justify-between border border-white/15 py-5`}
                        >
                            {/* Banda magnética */}
                            <div className="w-full h-11 bg-black/85 mt-1" />

                            {/* Firma + CVV con asteriscos */}
                            <div className="px-6">
                                <div className="text-[10px] uppercase tracking-wider text-white/70 text-right mb-1">
                                    Código de seguridad (CVV)
                                </div>
                                <div className="flex items-center bg-white rounded-md overflow-hidden h-10 shadow-inner">
                                    <div className="flex-1 h-full bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 flex items-center px-3">
                                        <span className="text-xs italic text-gray-400 select-none truncate">
                                            {cardHolder || 'Firma autorizada'}
                                        </span>
                                    </div>
                                    <div
                                        className={`w-24 h-full bg-white border-l border-gray-200 flex items-center justify-center font-mono text-xl font-black tracking-[0.25em] text-gray-900 ${
                                            focusedField === 'cvv' ? 'ring-2 ring-inset ring-amber-400' : ''
                                        }`}
                                    >
                                        {cvv.length > 0 ? (
                                            cvv.split('').map((_, idx) => (
                                                <span key={`cvv-star-${idx}`} className="animate-digit-pop">
                                                    *
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-gray-300 text-base tracking-widest">
                                                {'*'.repeat(maxCvv)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <p className="text-[10px] text-white/60 mt-2 text-right">
                                    Por seguridad, el CVV siempre se muestra oculto con asteriscos.
                                </p>
                            </div>

                            {/* Pie del reverso */}
                            <div className="px-6 flex items-center justify-between text-xs text-white/70">
                                <span>Notaría Digital • Pago cifrado SSL</span>
                                <CardBrandLogo brand={brand} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Número de tarjeta
                    </label>
                    <input
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        onFocus={() => {
                            setFocusedField('number');
                            setIsFlipped(false);
                        }}
                        onBlur={() => setFocusedField(null)}
                        placeholder="4532 1234 5678 9012"
                        className="w-full rounded-lg border-gray-300 font-mono tracking-wider shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nombre del titular
                    </label>
                    <input
                        type="text"
                        value={cardHolder}
                        onChange={(e) => {
                            setCardHolder(e.target.value.slice(0, 36));
                            setError('');
                        }}
                        onFocus={() => {
                            setFocusedField('holder');
                            setIsFlipped(false);
                        }}
                        onBlur={() => setFocusedField(null)}
                        placeholder="Como aparece en la tarjeta"
                        className="w-full rounded-lg border-gray-300 uppercase shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Vencimiento (MM/AA)
                        </label>
                        <input
                            type="text"
                            inputMode="numeric"
                            value={expiry}
                            onChange={handleExpiryChange}
                            onFocus={() => {
                                setFocusedField('expiry');
                                setIsFlipped(false);
                            }}
                            onBlur={() => setFocusedField(null)}
                            placeholder="08/29"
                            className="w-full rounded-lg border-gray-300 font-mono shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            CVV
                        </label>
                        <input
                            type="password"
                            inputMode="numeric"
                            maxLength={maxCvv}
                            value={cvv}
                            onChange={handleCvvChange}
                            onFocus={() => {
                                setFocusedField('cvv');
                                setIsFlipped(true);
                            }}
                            onBlur={() => {
                                setFocusedField(null);
                                setIsFlipped(false);
                            }}
                            placeholder={'*'.repeat(maxCvv)}
                            className="w-full rounded-lg border-gray-300 font-mono tracking-widest shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                {isCredit && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Plan de mensualidades
                        </label>
                        <select
                            value={installments}
                            onChange={(e) => setInstallments(e.target.value)}
                            onFocus={() => setIsFlipped(false)}
                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                        >
                            <option value="1">1 pago de ${amount.toFixed(2)} MXN (Contado)</option>
                            <option value="3">3 meses sin intereses de ${(amount / 3).toFixed(2)} MXN</option>
                            <option value="6">6 meses sin intereses de ${(amount / 6).toFixed(2)} MXN</option>
                            <option value="12">12 meses sin intereses de ${(amount / 12).toFixed(2)} MXN</option>
                        </select>
                    </div>
                )}

                {error && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={processing}
                    className={`w-full py-3 px-4 rounded-xl text-white font-semibold shadow-md transition flex items-center justify-center ${
                        isCredit
                            ? 'bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400'
                            : 'bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400'
                    }`}
                >
                    {processing ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                            </svg>
                            Procesando pago seguro...
                        </>
                    ) : (
                        `Pagar $${amount.toFixed(2)} MXN`
                    )}
                </button>
            </form>
        </div>
    );
}
