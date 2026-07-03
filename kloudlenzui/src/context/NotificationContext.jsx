import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { client } from '../actions';
import { normalizeInvoiceData } from '../utils/invoiceMapper';
import { normalizeSubscriptionData } from '../utils/subscriptionMapper';
import { useClient } from '../context/ClientContext';

const NotificationContext = createContext();

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const { activeClient, getAccountId } = useClient();
    const accountId = getAccountId(activeClient);

    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [hasMethods, setHasMethods] = useState(false);
    const [popupShown, setPopupShown] = useState(() => {
        return sessionStorage.getItem('loginAlertsPopupShown') === 'true';
    });
    const [dismissedAlertIds, setDismissedAlertIds] = useState(() => {
        try {
            const stored = sessionStorage.getItem('dismissedAlertIds');
            return stored ? JSON.parse(stored) : [];
        } catch {
            return [];
        }
    });

    const markPopupAsShown = () => {
        console.log("[NotificationContext] Marking popup as shown");
        setPopupShown(true);
        sessionStorage.setItem('loginAlertsPopupShown', 'true');
    };

    const resetPopupFlag = () => {
        if (sessionStorage.getItem('loginAlertsPopupShown') === 'true') {
            console.log("[NotificationContext] Resetting popup flag for new session");
            setPopupShown(false);
            sessionStorage.removeItem('loginAlertsPopupShown');
        }
        if (sessionStorage.getItem('dismissedAlertIds')) {
            sessionStorage.removeItem('dismissedAlertIds');
            setDismissedAlertIds([]);
        }
    };

    const fetchAlerts = useCallback(async (clientType, id) => {
        const isAdmin = localStorage.getItem('isAdmin') === 'true';
        if (isAdmin) {
            setAlerts([]);
            setLoading(false);
            return;
        }
        if (!clientType || !id) {
            console.log("[NotificationContext] Skip fetch: missing clientType or id", { clientType, id });
            return;
        }

        console.log(`[NotificationContext] Fetching alerts for ${clientType} (${id})...`);
        setLoading(true);

        try {
            const foundAlerts = [];
            const platform = clientType.toLowerCase();

            // 1. Check for Payment Methods
            try {
                const pmRes = await client.get(`/api/v1/${clientType}/payment/getPaymentMethod/${id}`);
                const pmData = pmRes.data?.data || {};

                let allMethods = [];
                if (platform === 'zuora') {
                    allMethods = [
                        ...(pmData.creditcard || []),
                        ...(pmData.creditCards || []),
                        ...(pmData.ach || []),
                        ...(pmData.paypal || [])
                    ];
                } else if (platform === 'maxio') {
                    allMethods = Array.isArray(pmData) ? pmData : (pmData.payment_profiles || pmData.paymentProfiles || []);
                }

                const methodExists = allMethods.length > 0;
                setHasMethods(methodExists);

                if (!methodExists) {
                    foundAlerts.push({
                        id: 'MISSING_PAYMENT_METHOD',
                        message: "Finalize your setup: Add a payment method now to ensure your services continue without interruption.",
                        type: 'PAYMENT_METHOD_MISSING',
                        actionLabel: 'Add Method',
                        actionPath: '/kloudLenz/paymentMethod',
                        severity: 'warning',
                        severityLevel: 2
                    });
                }

                if (methodExists) {
                    const today = new Date();
                    const currentMonth = today.getMonth() + 1;
                    const currentYear = today.getFullYear();

                    allMethods.forEach((m, index) => {
                        const month = m.expirationMonth || m.expiration_month;
                        const year = m.expirationYear || m.expiration_year;
                        if (!month || !year) return;
                        const expMonth = parseInt(month);
                        const expYear = parseInt(year);

                        let isCritical = false;
                        let isWarning = false;

                        if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
                            isCritical = true;
                        } else if (expYear === currentYear && expMonth <= currentMonth + 2) {
                            isWarning = true;
                        }

                        if (isCritical || isWarning) {
                            const last4 = m.cardNumber?.slice(-4) || m.masked_card_number?.slice(-4) || '****';
                            foundAlerts.push({
                                id: `CARD_EXPIRING_${m.id || index}`,
                                message: `Card ${isCritical ? 'Expired' : 'Expiring'}: Your card ending in ${last4} ${isCritical ? 'has expired' : 'expires soon'}.`,
                                type: 'CARD_EXPIRING',
                                actionLabel: 'Update Card',
                                actionPath: '/kloudLenz/paymentMethod',
                                severity: isCritical ? 'error' : 'warning',
                                severityLevel: isCritical ? 3 : 2
                            });
                        }
                    });
                }
            } catch (e) { console.error("PM Fetch Err:", e); }

            // 2. Check for Open Invoices
            try {
                const invoiceRes = await client.get(`/api/v1/${clientType}/invoice/getInvoice/${id}`);
                const allInvoices = normalizeInvoiceData(invoiceRes.data, clientType);
                const openInvoices = allInvoices.filter(inv => parseFloat(inv.balance || inv.dueAmount || 0) > 0);

                if (openInvoices.length > 0) {
                    if (platform === 'maxio') {
                        openInvoices.forEach(inv => {
                            foundAlerts.push({
                                id: `INVOICE_DUE_${inv.id}`,
                                message: `Invoice #${inv.invoiceNumber} is outstanding with a balance of $${parseFloat(inv.balance || inv.dueAmount).toFixed(2)}.`,
                                type: 'INVOICE',
                                invoiceId: inv.id,
                                actionLabel: 'Pay Now',
                                actionPath: '/kloudLenz/transactionHistory',
                                severity: 'error',
                                severityLevel: 3
                            });
                        });
                    } else {
                        const totalAmount = openInvoices.reduce((sum, inv) => sum + parseFloat(inv.balance || inv.dueAmount || 0), 0);
                        foundAlerts.push({
                            id: 'INVOICE_DUE',
                            message: `You have ${openInvoices.length} outstanding invoice(s) with a total balance of $${totalAmount.toFixed(2)}.`,
                            type: 'INVOICE',
                            actionLabel: 'Pay Now',
                            actionPath: '/kloudLenz/paymentDetails',
                            severity: 'error',
                            severityLevel: 3
                        });
                    }
                }
            } catch (e) { console.error("Invoice Fetch Err:", e); }

            // 4. Subscriptions
            try {
                const subPath = platform === 'zuora'
                    ? `/api/v1/zuora/subscription/getCurrentPlan/${id}`
                    : `/api/v1/maxio/subscription/getCurrentPlan/${id}`;

                const subRes = await client.get(subPath);

                if (platform === 'zuora') {
                    const allSubs = subRes.data?.data?.subscriptions || subRes.data?.subscriptions || [];
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);

                    allSubs.forEach(sub => {
                        if (sub.status === 'Cancelled' || sub.status === 'Expired') return;
                        if (!sub.termEndDate) return;
                        const endDate = new Date(sub.termEndDate);
                        endDate.setHours(0, 0, 0, 0);
                        const diffDays = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

                        if (diffDays >= 0 && diffDays <= 10) {
                            const isAutoRenew = sub.autoRenew === true || sub.autoRenew === 'true';
                            foundAlerts.push({
                                id: `SUB_EXPIRING_${sub.subscriptionNumber}`,
                                message: `Subscription #${sub.subscriptionNumber} ${isAutoRenew ? 'auto-renews' : 'expires'} on ${sub.termEndDate}.`,
                                type: isAutoRenew ? 'SUB_AUTO_RENEW' : 'SUB_EXPIRING_ACTION',
                                actionLabel: isAutoRenew ? 'Cancel Subscription' : 'Renew / Update',
                                actionPath: '/kloudLenz/currentPlan',
                                subscriptionNumber: sub.subscriptionNumber, // Added for deep-link
                                autoAction: isAutoRenew ? 'cancel' : 'renew', // Added for deep-link
                                severity: isAutoRenew ? 'warning' : 'error',
                                severityLevel: isAutoRenew ? 2 : 3
                            });
                        }
                    });
                } else {
                    const subs = normalizeSubscriptionData(subRes, 'maxio');
                    const today = new Date();
                    subs.forEach(sub => {
                        if (sub.status === 'canceled' || sub.status === 'expired') return;
                        if (!sub.termEndDate) return;
                        const endDate = new Date(sub.termEndDate);
                        const diffDays = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                        if (diffDays >= 0 && diffDays <= 10) {
                            foundAlerts.push({
                                id: `MAXIO_SUB_${sub.subscriptionId}`,
                                message: `Subscription #${sub.subscriptionNumber} expires in ${diffDays} days (${sub.termEndDate}).`,
                                type: 'MAXIO_EXPIRING',
                                actionLabel: 'Manage',
                                actionPath: '/kloudLenz/currentPlan',
                                subscriptionId: sub.subscriptionId, // Added for deep-link
                                autoAction: 'amend', // Added for deep-link
                                showMaxioAmend: true, // Show Action Control Center (Manage + Terminate)
                                severity: 'warning',
                                severityLevel: 2
                            });
                        }
                    });
                }
            } catch (e) { console.error("Sub Fetch Err:", e); }

            const filteredAlerts = dismissedAlertIds.length
                ? foundAlerts.filter((alert) => !dismissedAlertIds.includes(alert.id))
                : foundAlerts;

            console.log(`[NotificationContext] Found ${filteredAlerts.length} alerts`, filteredAlerts);
            setAlerts(filteredAlerts);
        } catch (err) {
            console.error("Global Notification Error:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const resolvedId = accountId || localStorage.getItem('accountId');
        console.log("NotificationProvider check:", { activeClient, hasAccountId: !!resolvedId, popupShown });

        const isAdmin = localStorage.getItem('isAdmin') === 'true';

        if (isAdmin) {
            setAlerts([]);
            return;
        }

        if (activeClient && resolvedId) {
            fetchAlerts(activeClient, resolvedId);
        }
    }, [activeClient, accountId, fetchAlerts]);

    const dismissAlert = useCallback((alertId) => {
        setAlerts((prev) => prev.filter((alert) => alert.id !== alertId));
        setDismissedAlertIds((prev) => {
            if (prev.includes(alertId)) return prev;
            const next = [...prev, alertId];
            sessionStorage.setItem('dismissedAlertIds', JSON.stringify(next));
            return next;
        });
    }, []);

    const value = useMemo(() => ({
        alerts,
        loading,
        hasMethods,
        popupShown,
        markPopupAsShown,
        resetPopupFlag,
        dismissAlert,
        fetchAlertsFor: (clientType, id) => fetchAlerts(clientType, id),
        fetchAlerts: () => {
            const resolvedId = accountId || localStorage.getItem('accountId');
            return fetchAlerts(activeClient, resolvedId);
        }
    }), [alerts, loading, hasMethods, popupShown, activeClient, accountId, fetchAlerts, dismissAlert]);

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};
