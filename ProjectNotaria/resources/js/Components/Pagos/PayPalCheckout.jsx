import React, { useState } from 'react';

function PayPalWordmark({ light = false }) {
    return (
        <div className="inline-flex items-center space-x-1.5 select-none">
            <svg className="w-7 h-7" viewBox="0 0 32 32" fill="none">
                <path
                    d="M11.6 6.2H19.8C23.5 6.2 25.7 8 25.1 11.7C24.5 15.8 21.5 17.8 17.5 17.8H14.5L13.3 25.4H8.6L11.6 6.2Z"
                    fill={light ? '#FFFFFF' : '#003087'}
                />
                <path
                    d="M14.2 10.6H21.2C24.3 10.6 26.2 12.1 25.7 15.2C25.2 18.6 22.6 20.3 19.3 20.3H16.8L15.8 26.6H11.8L14.2 10.6Z"
                    fill={light ? '#7DD3FC' : '#009CDE'}
                    fillOpacity="0.92"
                />
            </svg>
            <span className="text-2xl font-black italic tracking-tight">
                <span className={light ? 'text-white' : 'text-[#003087]'}>Pay</span>
                <span className={light ? 'text-sky-300' : 'text-[#009CDE]'}>Pal</span>
            </span>
        </div>
    );
}

export default function PayPalCheckout({
    items = [],
    amount = 0,
    userEmail = '',
    userName = '',
    onSuccess,
    onBack,
}) {
    const [step, setStep] = useState('login'); // 'login' | 'review' | 'processing' | 'done'
    const [email, setEmail] = useState(userEmail || '');
    const [password, setPassword] = useState('');
    const [fundingSource, setFundingSource] = useState('balance');
    const [error, setError] = useState('');
    const [transactionId, setTransactionId] = useState('');

    const handleLoginSubmit = (e) => {
        e.preventDefault();
        if (!email.trim() || !email.includes('@')) {
            setError('Ingresa un correo electrónico válido de PayPal.');
            return;
        }
        if (password.length < 4) {
            setError('Ingresa tu contraseña de PayPal (mínimo 4 caracteres).');
            return;
        }
        setError('');
        setStep('review');
    };

    const handlePayNow = () => {
        setStep('processing');
        const tx = `PAYID-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
        setTransactionId(tx);
        setTimeout(() => {
            setStep('done');
        }, 1200);
    };

    const handleFinish = () => {
        onSuccess({
            metodo: `PayPal (${email})`,
            referencia: transactionId,
        });
    };

    return (
        <div className="space-y-4">
            {/* Barra superior */}
            <div className="flex items-center justify-between">
                <button
                    type="button"
                    onClick={onBack}
                    disabled={step === 'processing'}
                    className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 transition disabled:opacity-50"
                >
                    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                    Cambiar método
                </button>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#003087] bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                    Conexión cifrada PayPal
                </span>
            </div>

            {/* Contenedor principal estilo PayPal Checkout */}
            <div className="rounded-2xl overflow-hidden border border-sky-100 shadow-lg bg-white">
                {/* Banner superior PayPal */}
                <div className="bg-gradient-to-r from-[#003087] via-[#005ea6] to-[#0070BA] px-6 py-4 flex items-center justify-between text-white">
                    <PayPalWordmark light />
                    <div className="text-right">
                        <span className="text-[11px] uppercase tracking-wider text-sky-200 block">
                            Total a pagar
                        </span>
                        <span className="text-xl font-extrabold">
                            ${amount.toFixed(2)} <span className="text-xs font-medium text-sky-200">MXN</span>
                        </span>
                    </div>
                </div>

                {/* PASO 1: Login de PayPal */}
                {step === 'login' && (
                    <div className="grid grid-cols-1 md:grid-cols-5">
                        {/* Formulario login */}
                        <form onSubmit={handleLoginSubmit} className="md:col-span-3 p-6 space-y-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Paga con PayPal</h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Inicia sesión en tu cuenta PayPal para autorizar el pago a <strong>Notaría Digital</strong>.
                                </p>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                                        Correo electrónico o número celular
                                    </label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            setError('');
                                        }}
                                        placeholder="correo@ejemplo.com"
                                        className="w-full rounded-xl border-gray-300 text-sm focus:border-[#0070BA] focus:ring-[#0070BA]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                                        Contraseña
                                    </label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            setError('');
                                        }}
                                        placeholder="••••••••"
                                        className="w-full rounded-xl border-gray-300 text-sm focus:border-[#0070BA] focus:ring-[#0070BA]"
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="w-full py-2.5 px-4 rounded-full bg-[#0070BA] hover:bg-[#005ea6] text-white font-bold text-sm shadow transition"
                            >
                                Iniciar sesión en PayPal
                            </button>

                            <div className="flex items-center justify-center gap-2 text-[11px] text-gray-400 pt-1">
                                <span>Protección al Comprador</span>
                                <span>•</span>
                                <span>Sin compartir datos bancarios</span>
                            </div>
                        </form>

                        {/* Resumen del pedido */}
                        <div className="md:col-span-2 bg-slate-50 border-t md:border-t-0 md:border-l border-gray-200 p-6 flex flex-col justify-between">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                                    Resumen de tu orden
                                </p>
                                <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
                                    {items.map((item) => (
                                        <div key={item.id} className="flex justify-between text-xs gap-2">
                                            <span className="text-gray-700">
                                                <strong className="block text-gray-900">{item.folio}</strong>
                                                {item.concepto}
                                            </span>
                                            <span className="font-semibold text-gray-900 whitespace-nowrap">
                                                ${Number(item.monto).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-3 mt-4 flex justify-between items-center text-sm font-bold text-gray-900">
                                <span>Total</span>
                                <span className="text-[#003087]">${amount.toFixed(2)} MXN</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* PASO 2: Revisar y confirmar pago */}
                {step === 'review' && (
                    <div className="p-6 space-y-5">
                        <div className="flex items-center justify-between bg-sky-50 border border-sky-100 rounded-xl p-3.5">
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 rounded-full bg-[#003087] text-white font-bold flex items-center justify-center text-sm">
                                    {(userName || email || 'U').slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900">Hola, {userName || 'Usuario PayPal'}</p>
                                    <p className="text-xs text-gray-500">{email}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setStep('login')}
                                className="text-xs font-semibold text-[#0070BA] hover:underline"
                            >
                                Cambiar cuenta
                            </button>
                        </div>

                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
                                Selecciona cómo deseas pagar
                            </p>
                            <div className="space-y-2">
                                <label
                                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
                                        fundingSource === 'balance'
                                            ? 'border-[#0070BA] bg-sky-50/70 ring-1 ring-[#0070BA]'
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <div className="flex items-center space-x-3">
                                        <input
                                            type="radio"
                                            name="paypalSource"
                                            checked={fundingSource === 'balance'}
                                            onChange={() => setFundingSource('balance')}
                                            className="text-[#0070BA] focus:ring-[#0070BA]"
                                        />
                                        <div>
                                            <span className="text-sm font-semibold text-gray-900 block">
                                                Saldo de PayPal
                                            </span>
                                            <span className="text-xs text-gray-500">Disponible: $12,450.00 MXN</span>
                                        </div>
                                    </div>
                                    <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                                        Inmediato
                                    </span>
                                </label>

                                <label
                                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
                                        fundingSource === 'linked'
                                            ? 'border-[#0070BA] bg-sky-50/70 ring-1 ring-[#0070BA]'
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <div className="flex items-center space-x-3">
                                        <input
                                            type="radio"
                                            name="paypalSource"
                                            checked={fundingSource === 'linked'}
                                            onChange={() => setFundingSource('linked')}
                                            className="text-[#0070BA] focus:ring-[#0070BA]"
                                        />
                                        <div>
                                            <span className="text-sm font-semibold text-gray-900 block">
                                                Tarjeta vinculada VISA •••• 8842
                                            </span>
                                            <span className="text-xs text-gray-500">Cargo directo protegido por PayPal</span>
                                        </div>
                                    </div>
                                    <span className="font-black italic text-xs text-[#003087]">VISA</span>
                                </label>
                            </div>
                        </div>

                        <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 flex items-center justify-between">
                            <div>
                                <span className="text-xs text-gray-500 block">Comercio</span>
                                <span className="text-sm font-bold text-gray-900">Notaría Digital — Trámites</span>
                            </div>
                            <div className="text-right">
                                <span className="text-xs text-gray-500 block">Total</span>
                                <span className="text-lg font-extrabold text-[#003087]">${amount.toFixed(2)} MXN</span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handlePayNow}
                            className="w-full py-3 px-6 rounded-full bg-[#FFC439] hover:bg-[#f5b827] text-[#003087] font-extrabold text-sm shadow-md transition flex items-center justify-center gap-2"
                        >
                            <span>Completar pago con</span>
                            <span className="italic font-black">PayPal</span>
                        </button>
                    </div>
                )}

                {/* PASO 3: Procesando */}
                {step === 'processing' && (
                    <div className="p-10 text-center space-y-4">
                        <div className="w-14 h-14 mx-auto rounded-full border-4 border-sky-100 border-t-[#0070BA] animate-spin" />
                        <div>
                            <h4 className="text-base font-bold text-gray-900">Autorizando tu pago en PayPal...</h4>
                            <p className="text-xs text-gray-500 mt-1">No cierres esta ventana, estamos confirmando la transacción.</p>
                        </div>
                    </div>
                )}

                {/* PASO 4: Confirmado */}
                {step === 'done' && (
                    <div className="p-8 text-center space-y-4">
                        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                            <svg className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <div>
                            <h4 className="text-xl font-extrabold text-gray-900">¡Pago aprobado con PayPal!</h4>
                            <p className="text-sm text-gray-600 mt-1">
                                Se han pagado <strong>${amount.toFixed(2)} MXN</strong> a Notaría Digital.
                            </p>
                            <p className="text-xs font-mono text-gray-500 mt-2 bg-gray-100 inline-block px-3 py-1 rounded-full">
                                ID de transacción: {transactionId}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleFinish}
                            className="mt-2 py-2.5 px-8 rounded-full bg-[#003087] hover:bg-[#002366] text-white font-bold text-sm shadow transition"
                        >
                            Volver a Mis Pagos
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
