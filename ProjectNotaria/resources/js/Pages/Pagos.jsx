import React, { useEffect, useMemo, useState } from 'react';
import AuthenticatedLayout from '../Layouts/AuthenticatedLayout';
import Modal from '@/Components/Modal';
import PaymentModal from '@/Components/Pagos/PaymentModal';
import { Head, Link, usePage } from '@inertiajs/react';

// Datos iniciales de demostración mientras se conectan las migraciones de la base de datos.
// Cuando exista el backend, bastará con pasar `historialPagos` y `pagosPendientes` como props desde Laravel.
const DEFAULT_HISTORIAL = [
    {
        id: 'hist-12345',
        folio: 'Pago #12345',
        concepto: 'Certificación de Acta Notarial',
        fecha: '10/04/2025',
        metodo: 'Tarjeta de Crédito VISA •••• 4242',
        referencia: 'AUTH-849201',
        estatus: 'Pagado',
        monto: 500.0,
    },
    {
        id: 'hist-12344',
        folio: 'Pago #12344',
        concepto: 'Copia Certificada de Escritura',
        fecha: '28/03/2025',
        metodo: 'PayPal',
        referencia: 'PAYID-9K3LM28P',
        estatus: 'Pagado',
        monto: 300.0,
    },
    {
        id: 'hist-12343',
        folio: 'Pago #12343',
        concepto: 'Trámite de Ratificación de Firma',
        fecha: '14/03/2025',
        metodo: 'Tienda (OXXO)',
        referencia: '9304112840924821',
        estatus: 'Pagado',
        monto: 150.0,
    },
];

const DEFAULT_PENDIENTES = [
    {
        id: 'pend-56789',
        folio: 'Factura #56789',
        concepto: 'Escrituración de Compraventa',
        vencimiento: '25/12/2026',
        monto: 250.0,
    },
    {
        id: 'pend-56788',
        folio: 'Factura #56788',
        concepto: 'Registro Público de la Propiedad',
        vencimiento: '30/12/2026',
        monto: 100.0,
    },
    {
        id: 'pend-56787',
        folio: 'Factura #56787',
        concepto: 'Poder Notarial General',
        vencimiento: '05/01/2027',
        monto: 450.0,
    },
];

export default function Pagos({ historialPagos: initialHistorial, pagosPendientes: initialPendientes }) {
    const { auth } = usePage().props;
    const user = auth?.user || null;
    const isAuthenticated = Boolean(user);

    // Ventana obligatoria de inicio de sesión cuando entra un invitado
    const [showGuestModal, setShowGuestModal] = useState(!isAuthenticated);

    const storageKey = user ? `notaria_pagos_user_${user.id}` : null;

    const [historial, setHistorial] = useState(() => {
        if (Array.isArray(initialHistorial)) return initialHistorial;
        return DEFAULT_HISTORIAL;
    });

    const [pendientes, setPendientes] = useState(() => {
        if (Array.isArray(initialPendientes)) return initialPendientes;
        return DEFAULT_PENDIENTES;
    });

    const [selectedIds, setSelectedIds] = useState([]);
    const [itemsToPay, setItemsToPay] = useState([]);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [selectedReceipt, setSelectedReceipt] = useState(null);

    // Cargar estado guardado temporalmente por usuario mientras se conectan las migraciones
    useEffect(() => {
        if (!isAuthenticated) {
            setShowGuestModal(true);
            return;
        }
        setShowGuestModal(false);

        if (!Array.isArray(initialHistorial) && !Array.isArray(initialPendientes) && storageKey) {
            try {
                const saved = localStorage.getItem(storageKey);
                if (saved) {
                    const parsed = JSON.parse(saved);
                    if (Array.isArray(parsed.historial)) setHistorial(parsed.historial);
                    if (Array.isArray(parsed.pendientes)) setPendientes(parsed.pendientes);
                }
            } catch {
                // Ignorar errores de almacenamiento local
            }
        }
    }, [isAuthenticated, storageKey, initialHistorial, initialPendientes]);

    // Persistir cambios temporales por usuario
    useEffect(() => {
        if (isAuthenticated && storageKey && !Array.isArray(initialHistorial)) {
            try {
                localStorage.setItem(storageKey, JSON.stringify({ historial, pendientes }));
            } catch {
                // Ignorar errores de cuota
            }
        }
    }, [historial, pendientes, isAuthenticated, storageKey, initialHistorial]);

    const totalPagado = useMemo(
        () => historial.reduce((acc, item) => acc + Number(item.monto || 0), 0),
        [historial]
    );

    const totalPendiente = useMemo(
        () => pendientes.reduce((acc, item) => acc + Number(item.monto || 0), 0),
        [pendientes]
    );

    const toggleSelect = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const openPaymentForItems = (targetItems) => {
        if (!isAuthenticated) {
            setShowGuestModal(true);
            return;
        }
        if (!targetItems.length) return;
        setItemsToPay(targetItems);
        setShowPaymentModal(true);
    };

    const handlePaySelectedOrAll = () => {
        if (!isAuthenticated) {
            setShowGuestModal(true);
            return;
        }
        const chosen =
            selectedIds.length > 0
                ? pendientes.filter((p) => selectedIds.includes(p.id))
                : pendientes;
        openPaymentForItems(chosen);
    };

    const handlePaymentCompleted = (paidItems, paymentMeta) => {
        const paidIds = new Set(paidItems.map((i) => i.id));
        const today = new Date().toLocaleDateString('es-MX', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });

        const newHistoryEntries = paidItems.map((item) => ({
            id: `hist-${Date.now()}-${item.id}`,
            folio: item.folio.replace('Factura', 'Pago'),
            concepto: item.concepto,
            fecha: today,
            metodo: paymentMeta.metodo,
            referencia: paymentMeta.referencia,
            estatus: paymentMeta.estatus || 'Pagado',
            monto: Number(item.monto),
        }));

        setHistorial((prev) => [...newHistoryEntries, ...prev]);
        setPendientes((prev) => prev.filter((p) => !paidIds.has(p.id)));
        setSelectedIds((prev) => prev.filter((id) => !paidIds.has(id)));

        const actionLabel =
            paymentMeta.estatus === 'Referencia generada'
                ? `Orden de pago generada (${paymentMeta.metodo}) y reflejada en el historial.`
                : `Pago registrado exitosamente con ${paymentMeta.metodo}.`;
        setToastMessage(actionLabel);
        setTimeout(() => setToastMessage(''), 5000);
    };

    const handleResetDemo = () => {
        setHistorial(DEFAULT_HISTORIAL);
        setPendientes(DEFAULT_PENDIENTES);
        setSelectedIds([]);
        setToastMessage('Se restauraron los datos de ejemplo.');
        setTimeout(() => setToastMessage(''), 3000);
    };

    return (
        <AuthenticatedLayout user={user}>
            <Head title="Mis Pagos" />

            <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
                {/* Encabezado de sección */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                            Mis Pagos
                        </h1>
                        <p className="text-sm text-gray-600 mt-1">
                            {isAuthenticated
                                ? `Bienvenido, ${user.name}. Consulta tu historial y liquida tus trámites pendientes.`
                                : 'Inicia sesión para consultar y liquidar tus pagos notariales pendientes.'}
                        </p>
                    </div>

                    {isAuthenticated && pendientes.length === 0 && !Array.isArray(initialPendientes) && (
                        <button
                            type="button"
                            onClick={handleResetDemo}
                            className="self-start sm:self-auto text-xs font-semibold px-3 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 transition"
                        >
                            Restaurar facturas de prueba
                        </button>
                    )}
                </div>

                {/* Notificación de pago completado */}
                {toastMessage && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-2.5">
                            <svg className="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium">{toastMessage}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setToastMessage('')}
                            className="text-emerald-600 hover:text-emerald-900 font-bold ml-4"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Vista para INVITADO (aviso bloqueado en pantalla + modal obligatorio) */}
                {!isAuthenticated ? (
                    <div className="relative rounded-2xl border border-gray-200 bg-white shadow-lg overflow-hidden">
                        {/* Fondo decorativo difuminado */}
                        <div className="grid grid-cols-1 md:grid-cols-2 opacity-25 blur-[2px] pointer-events-none select-none">
                            <div className="p-8 bg-white border-r border-gray-200 space-y-4">
                                <h2 className="text-2xl font-bold">Historial de Pagos</h2>
                                <div className="h-10 bg-gray-200 rounded-lg" />
                                <div className="h-10 bg-gray-200 rounded-lg" />
                                <div className="h-10 bg-gray-200 rounded-lg" />
                            </div>
                            <div className="p-8 bg-gray-50 space-y-4">
                                <h2 className="text-2xl font-bold">Pagos Pendientes</h2>
                                <div className="h-12 bg-gray-200 rounded-lg" />
                                <div className="h-12 bg-gray-200 rounded-lg" />
                                <div className="h-10 w-40 mx-auto bg-blue-300 rounded-lg" />
                            </div>
                        </div>

                        {/* Tarjeta central de acceso restringido */}
                        <div className="absolute inset-0 flex items-center justify-center p-6 bg-white/75 backdrop-blur-sm">
                            <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl shadow-xl p-7 text-center space-y-4">
                                <div className="w-14 h-14 mx-auto rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-xl font-extrabold text-gray-900">
                                        Inicio de sesión obligatorio
                                    </h2>
                                    <p className="text-sm text-gray-600 mt-1.5">
                                        Para acceder al apartado de <strong>Pagos Pendientes</strong> y consultar tu{' '}
                                        <strong>Historial de Pagos</strong>, debes iniciar sesión con tu cuenta.
                                    </p>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                                    <Link
                                        href={route('login')}
                                        className="flex-1 py-2.5 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-semibold text-sm transition text-center"
                                    >
                                        Iniciar Sesión
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="flex-1 py-2.5 px-4 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-900 font-semibold text-sm transition text-center"
                                    >
                                        Crear Cuenta
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* VISTA AUTENTICADA */
                    <>
                        {/* Tarjetas resumen */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    Total en Historial
                                </span>
                                <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                                    ${totalPagado.toFixed(2)} <span className="text-xs font-semibold text-gray-400">MXN</span>
                                </p>
                                <span className="text-xs text-gray-500">{historial.length} movimientos registrados</span>
                            </div>

                            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    Saldo Pendiente
                                </span>
                                <p className="text-2xl font-extrabold text-rose-600 mt-1">
                                    ${totalPendiente.toFixed(2)} <span className="text-xs font-semibold text-gray-400">MXN</span>
                                </p>
                                <span className="text-xs text-gray-500">
                                    {pendientes.length === 0
                                        ? 'Sin adeudos pendientes'
                                        : `${pendientes.length} factura(s) por pagar`}
                                </span>
                            </div>

                            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    Cuenta Autenticada
                                </span>
                                <p className="text-lg font-bold text-gray-900 mt-1 truncate">{user.name}</p>
                                <span className="text-xs text-gray-500 truncate block">{user.email}</span>
                            </div>
                        </div>

                        {/* Panel principal de 2 columnas */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                            {/* HISTORIAL DE PAGOS */}
                            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                                <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">Historial de Pagos</h2>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            Pagos registrados y comprobantes recientes.
                                        </p>
                                    </div>
                                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                                        {historial.length}
                                    </span>
                                </div>

                                <div className="divide-y divide-gray-100">
                                    {historial.length === 0 ? (
                                        <div className="p-8 text-center text-sm text-gray-500">
                                            Aún no tienes pagos registrados en tu historial.
                                        </div>
                                    ) : (
                                        historial.map((pago) => (
                                            <div
                                                key={pago.id}
                                                onClick={() => setSelectedReceipt(pago)}
                                                className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-gray-50 transition cursor-pointer"
                                            >
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="font-bold text-gray-900 text-sm">
                                                            {pago.folio}
                                                        </span>
                                                        <span
                                                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                                                pago.estatus === 'Referencia generada'
                                                                    ? 'bg-amber-100 text-amber-800'
                                                                    : 'bg-emerald-100 text-emerald-700'
                                                            }`}
                                                        >
                                                            {pago.estatus || 'Pagado'}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-600 truncate mt-0.5">
                                                        {pago.concepto}
                                                    </p>
                                                    <p className="text-[11px] text-gray-400 mt-0.5">
                                                        {pago.fecha} • {pago.metodo}
                                                    </p>
                                                </div>

                                                <div className="text-right shrink-0">
                                                    <span className="text-emerald-600 font-extrabold text-base block">
                                                        ${Number(pago.monto).toFixed(2)}
                                                    </span>
                                                    <span className="text-[11px] text-indigo-600 hover:underline">
                                                        Ver detalle
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* PAGOS PENDIENTES */}
                            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                                <div className="px-6 py-5 border-b border-gray-100 bg-slate-50/70 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">Pagos Pendientes</h2>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            Selecciona una o varias facturas para completar tu pago.
                                        </p>
                                    </div>
                                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
                                        {pendientes.length}
                                    </span>
                                </div>

                                <div className="divide-y divide-gray-100">
                                    {pendientes.length === 0 ? (
                                        <div className="p-10 text-center space-y-2">
                                            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                            <p className="font-bold text-gray-900">¡Estás al corriente!</p>
                                            <p className="text-xs text-gray-500">
                                                No tienes pagos pendientes por realizar en este momento.
                                            </p>
                                        </div>
                                    ) : (
                                        pendientes.map((factura) => {
                                            const checked = selectedIds.includes(factura.id);
                                            return (
                                                <div
                                                    key={factura.id}
                                                    className={`px-6 py-4 flex items-center justify-between gap-4 transition ${
                                                        checked ? 'bg-indigo-50/50' : 'hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <label className="flex items-start gap-3 min-w-0 cursor-pointer flex-1">
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() => toggleSelect(factura.id)}
                                                            className="mt-1 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                        />
                                                        <div className="min-w-0">
                                                            <span className="font-bold text-gray-900 text-sm block">
                                                                {factura.folio}
                                                            </span>
                                                            <span className="text-xs text-gray-600 block truncate">
                                                                {factura.concepto}
                                                            </span>
                                                            <span className="text-[11px] text-gray-400 block mt-0.5">
                                                                Vence: {factura.vencimiento}
                                                            </span>
                                                        </div>
                                                    </label>

                                                    <div className="flex items-center gap-3 shrink-0">
                                                        <span className="text-rose-600 font-extrabold text-base">
                                                            ${Number(factura.monto).toFixed(2)}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => openPaymentForItems([factura])}
                                                            className="px-3.5 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold shadow-sm transition"
                                                        >
                                                            Pagar
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                {pendientes.length > 0 && (
                                    <div className="px-6 py-5 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                                        <div className="text-sm text-gray-600">
                                            {selectedIds.length > 0 ? (
                                                <>
                                                    Seleccionadas ({selectedIds.length}):{' '}
                                                    <strong className="text-gray-900">
                                                        $
                                                        {pendientes
                                                            .filter((p) => selectedIds.includes(p.id))
                                                            .reduce((s, p) => s + Number(p.monto), 0)
                                                            .toFixed(2)}{' '}
                                                        MXN
                                                    </strong>
                                                </>
                                            ) : (
                                                <>
                                                    Total pendiente:{' '}
                                                    <strong className="text-gray-900">
                                                        ${totalPendiente.toFixed(2)} MXN
                                                    </strong>
                                                </>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handlePaySelectedOrAll}
                                            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md transition inline-flex items-center justify-center gap-2"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                            </svg>
                                            {selectedIds.length > 0
                                                ? `Realizar Pago (${selectedIds.length})`
                                                : 'Realizar Pago'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* MODAL OBLIGATORIO DE INICIO DE SESIÓN PARA INVITADOS */}
            <Modal
                show={!isAuthenticated && showGuestModal}
                onClose={() => setShowGuestModal(false)}
                maxWidth="md"
            >
                <div className="p-6 sm:p-7 text-center space-y-5 animate-modal-in">
                    <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shadow-inner">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>

                    <div>
                        <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 mb-2">
                            Acceso Restringido
                        </span>
                        <h2 className="text-2xl font-extrabold text-gray-900">
                            Debes iniciar sesión
                        </h2>
                        <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                            Para acceder a <strong>Pagos Pendientes</strong> y realizar tus pagos notariales de forma
                            segura, es obligatorio iniciar sesión con tu cuenta registrada.
                        </p>
                    </div>

                    <div className="flex flex-col gap-2.5 pt-1">
                        <Link
                            href={route('login')}
                            className="w-full py-3 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-semibold text-sm shadow transition"
                        >
                            Iniciar Sesión ahora
                        </Link>
                        <Link
                            href={route('register')}
                            className="w-full py-2.5 px-4 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 font-semibold text-sm transition"
                        >
                            ¿No tienes cuenta? Regístrate
                        </Link>
                        <Link
                            href={route('home')}
                            className="text-xs font-medium text-gray-500 hover:text-gray-800 pt-1"
                        >
                            Volver a la página de bienvenida
                        </Link>
                    </div>
                </div>
            </Modal>

            {/* MODAL DE SELECCIÓN Y EJECUCIÓN DE PAGO (4 OPCIONES) */}
            <PaymentModal
                show={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                items={itemsToPay}
                user={user}
                onPaymentCompleted={handlePaymentCompleted}
            />

            {/* MODAL DE DETALLE DE COMPROBANTE DEL HISTORIAL */}
            <Modal show={Boolean(selectedReceipt)} onClose={() => setSelectedReceipt(null)} maxWidth="md">
                {selectedReceipt && (
                    <div className="p-6 space-y-4">
                        <div className="flex items-start justify-between border-b border-gray-200 pb-3">
                            <div>
                                <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold">
                                    Comprobante de Pago
                                </p>
                                <h3 className="text-lg font-bold text-gray-900">{selectedReceipt.folio}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedReceipt(null)}
                                className="text-gray-400 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Concepto:</span>
                                <span className="font-semibold text-gray-900 text-right">{selectedReceipt.concepto}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Fecha:</span>
                                <span className="font-medium text-gray-900">{selectedReceipt.fecha}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Método:</span>
                                <span className="font-medium text-gray-900 text-right">{selectedReceipt.metodo}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Referencia:</span>
                                <span className="font-mono font-semibold text-gray-900">{selectedReceipt.referencia}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Estatus:</span>
                                <span className="font-semibold text-emerald-700">{selectedReceipt.estatus}</span>
                            </div>
                            <div className="flex justify-between border-t border-gray-200 pt-2.5 text-base">
                                <span className="font-bold text-gray-900">Monto:</span>
                                <span className="font-extrabold text-emerald-600">
                                    ${Number(selectedReceipt.monto).toFixed(2)} MXN
                                </span>
                            </div>
                        </div>

                        <div className="pt-2 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setSelectedReceipt(null)}
                                className="px-4 py-2 rounded-lg bg-gray-900 text-white text-xs font-semibold hover:bg-gray-800 transition"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
