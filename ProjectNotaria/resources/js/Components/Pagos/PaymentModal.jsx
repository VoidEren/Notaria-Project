import React, { useEffect, useState } from 'react';
import Modal from '@/Components/Modal';
import InteractiveCardForm from './InteractiveCard';
import BankStoreReceipt from './BankStoreReceipt';
import PayPalCheckout from './PayPalCheckout';

const PAYMENT_OPTIONS = [
    {
        id: 'tienda_banco',
        title: 'Tienda Departamental o Banco',
        subtitle: 'OXXO, 7-Eleven, BBVA, Banamex y más con referencia imprimible',
        badge: 'Imprimible',
        badgeColor: 'bg-amber-100 text-amber-800',
        borderHover: 'hover:border-amber-400 hover:bg-amber-50/40',
        iconBg: 'bg-amber-100 text-amber-700',
        icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M4 18h16M6 18V9m4 9V9m4 9V9m4 9V9M3 9l9-5 9 5H3z" />
            </svg>
        ),
    },
    {
        id: 'credito',
        title: 'Tarjeta de Crédito',
        subtitle: 'Visa, Mastercard o Amex con opción a meses sin intereses',
        badge: 'Hasta 12 MSI',
        badgeColor: 'bg-indigo-100 text-indigo-800',
        borderHover: 'hover:border-indigo-400 hover:bg-indigo-50/40',
        iconBg: 'bg-indigo-100 text-indigo-700',
        icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
                <line x1="6" y1="15" x2="10" y2="15" />
            </svg>
        ),
    },
    {
        id: 'debito',
        title: 'Tarjeta de Débito',
        subtitle: 'Cargo directo inmediato y protegido desde tu cuenta bancaria',
        badge: 'Inmediato',
        badgeColor: 'bg-emerald-100 text-emerald-800',
        borderHover: 'hover:border-emerald-400 hover:bg-emerald-50/40',
        iconBg: 'bg-emerald-100 text-emerald-700',
        icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
                <circle cx="17" cy="15" r="1.5" />
            </svg>
        ),
    },
    {
        id: 'paypal',
        title: 'PayPal',
        subtitle: 'Paga de forma rápida y segura con tu cuenta PayPal',
        badge: 'Protegido',
        badgeColor: 'bg-sky-100 text-sky-800',
        borderHover: 'hover:border-sky-400 hover:bg-sky-50/40',
        iconBg: 'bg-sky-100 text-[#003087]',
        icon: (
            <svg className="w-6 h-6" viewBox="0 0 32 32" fill="none">
                <path
                    d="M11.6 6.2H19.8C23.5 6.2 25.7 8 25.1 11.7C24.5 15.8 21.5 17.8 17.5 17.8H14.5L13.3 25.4H8.6L11.6 6.2Z"
                    fill="#003087"
                />
                <path
                    d="M14.2 10.6H21.2C24.3 10.6 26.2 12.1 25.7 15.2C25.2 18.6 22.6 20.3 19.3 20.3H16.8L15.8 26.6H11.8L14.2 10.6Z"
                    fill="#009CDE"
                    fillOpacity="0.9"
                />
            </svg>
        ),
    },
];

export default function PaymentModal({
    show,
    onClose,
    items = [],
    user,
    onPaymentCompleted,
}) {
    const [selectedMethod, setSelectedMethod] = useState(null);
    const [receiptInfo, setReceiptInfo] = useState(null);

    useEffect(() => {
        if (!show) {
            const t = setTimeout(() => {
                setSelectedMethod(null);
                setReceiptInfo(null);
            }, 200);
            return () => clearTimeout(t);
        }
    }, [show]);

    const totalAmount = items.reduce((sum, item) => sum + Number(item.monto || 0), 0);

    const handleCardSuccess = (details) => {
        setReceiptInfo(details);
        onPaymentCompleted(items, { ...details, estatus: 'Pagado' });
    };

    const handlePayPalSuccess = (details) => {
        onPaymentCompleted(items, { ...details, estatus: 'Pagado' });
        onClose();
    };

    const handleReferenceConfirm = (details) => {
        onPaymentCompleted(items, details);
        onClose();
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <div className="p-6 sm:p-7 animate-modal-in">
                {/* Header del modal */}
                <div className="flex items-start justify-between gap-4 border-b border-gray-200 pb-4 mb-5 no-print">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            {receiptInfo
                                ? 'Pago Confirmado'
                                : selectedMethod
                                ? 'Completa tu pago'
                                : 'Selecciona un método de pago'}
                        </h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                            {items.length === 1
                                ? `${items[0].folio} — ${items[0].concepto}`
                                : `${items.length} facturas seleccionadas`}{' '}
                            • <strong className="text-gray-900">${totalAmount.toFixed(2)} MXN</strong>
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
                        aria-label="Cerrar ventana"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Comprobante rápido tras pagar con tarjeta */}
                {receiptInfo ? (
                    <div className="py-6 text-center space-y-4">
                        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                            <svg className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-xl font-extrabold text-gray-900">¡Pago realizado con éxito!</h3>
                            <p className="text-sm text-gray-600 mt-1">
                                Tu pago de <strong>${totalAmount.toFixed(2)} MXN</strong> se ha registrado en tu{' '}
                                <strong>Historial de Pagos</strong>.
                            </p>
                        </div>
                        <div className="max-w-sm mx-auto bg-gray-50 border border-gray-200 rounded-xl p-4 text-left text-xs space-y-1.5">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Método:</span>
                                <span className="font-semibold text-gray-900">{receiptInfo.metodo}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Autorización:</span>
                                <span className="font-mono font-semibold text-gray-900">{receiptInfo.referencia}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Monto pagado:</span>
                                <span className="font-semibold text-emerald-600">${totalAmount.toFixed(2)} MXN</span>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="mt-2 px-6 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold transition"
                        >
                            Aceptar y ver Historial
                        </button>
                    </div>
                ) : !selectedMethod ? (
                    /* PANTALLA DE SELECCIÓN DE LOS 4 MÉTODOS */
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            {PAYMENT_OPTIONS.map((option) => (
                                <button
                                    key={option.id}
                                    type="button"
                                    onClick={() => setSelectedMethod(option.id)}
                                    className={`group text-left p-4 rounded-2xl border-2 border-gray-200 bg-white transition-all duration-200 shadow-sm hover:shadow-md ${option.borderHover}`}
                                >
                                    <div className="flex items-start justify-between gap-2 mb-3">
                                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${option.iconBg}`}>
                                            {option.icon}
                                        </div>
                                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${option.badgeColor}`}>
                                            {option.badge}
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-gray-900 text-base group-hover:text-black">
                                        {option.title}
                                    </h3>
                                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                                        {option.subtitle}
                                    </p>
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center justify-between pt-2 text-xs text-gray-400">
                            <span className="inline-flex items-center gap-1.5">
                                <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                Transacciones protegidas • Notaría Digital
                            </span>
                            <button
                                type="button"
                                onClick={onClose}
                                className="text-gray-500 hover:text-gray-800 font-medium"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                ) : selectedMethod === 'tienda_banco' ? (
                    <BankStoreReceipt
                        items={items}
                        amount={totalAmount}
                        userName={user?.name}
                        userEmail={user?.email}
                        onConfirmReference={handleReferenceConfirm}
                        onBack={() => setSelectedMethod(null)}
                    />
                ) : selectedMethod === 'credito' || selectedMethod === 'debito' ? (
                    <InteractiveCardForm
                        cardType={selectedMethod}
                        amount={totalAmount}
                        userName={user?.name}
                        onSuccess={handleCardSuccess}
                        onBack={() => setSelectedMethod(null)}
                    />
                ) : (
                    <PayPalCheckout
                        items={items}
                        amount={totalAmount}
                        userEmail={user?.email}
                        userName={user?.name}
                        onSuccess={handlePayPalSuccess}
                        onBack={() => setSelectedMethod(null)}
                    />
                )}
            </div>
        </Modal>
    );
}
