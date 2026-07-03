import React, { useEffect, useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    Button,
    Box,
    Stack,
    Divider,
    IconButton
} from '@mui/material';
import { AlertCircle, X, ShieldAlert, ChevronRight } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate, useLocation } from 'react-router-dom';

const LoginAlertsDialog = () => {
    const { alerts, loading, popupShown, markPopupAsShown, resetPopupFlag, dismissAlert } = useNotifications();
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // Don't show on login/signup pages
    const isPublicPage = ['/kloudLenz/login', '/kloudLenz/signUp', '/', '/kloudLenz/admin/login'].includes(location.pathname);
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    const isAdminRoute = location.pathname.startsWith('/kloudLenz/admin');

    // Re-arm popup when on login page so it shows after next login
    useEffect(() => {
        if (isPublicPage) {
            resetPopupFlag();
        }
    }, [isPublicPage, resetPopupFlag]);

    useEffect(() => {
        if (isPublicPage) return;

        console.log("[LoginAlertsDialog] State:", { loading, alertsCount: alerts.length, popupShown });
        // Only show if alerts exist and popup hasn't been shown in this session
        if (!loading && alerts.length > 0 && !popupShown) {
            console.log("[LoginAlertsDialog] Showing Dialog");
            setOpen(true);
        }
    }, [loading, alerts, popupShown, isPublicPage]);

    const handleClose = () => {
        setOpen(false);
        markPopupAsShown(); // Don't show again in this session
    };

    const handleAction = (alert) => {
        handleClose();
        if (alert.type === 'CARD_EXPIRING') {
            dismissAlert(alert.id);
        }

        if (alert.type === 'INVOICE') {
            const activeClient = (localStorage.getItem('activeClient') || 'zuora').toLowerCase();
            const route = activeClient === 'maxio' ? '/kloudLenz/transactionHistory' : '/kloudLenz/paymentDetails';
            navigate(route, { state: { autoProcess: true, autoPayInvoiceId: alert.invoiceId } });
        } else if (alert.type === 'PAYMENT_METHOD_MISSING') {
            navigate('/kloudLenz/paymentMethod', { state: { autoStartAdd: true } });
        } else if (alert.type.includes('SUB') || alert.type.includes('MAXIO_EXPIRING')) {
            navigate('/kloudLenz/currentPlan', {
                state: {
                    autoTrigger: true,
                    targetSubId: alert.subscriptionNumber, // Zuora
                    targetMaxioSubId: alert.subscriptionId, // Maxio
                    autoAction: alert.autoAction,
                    showMaxioUpdate: alert.showMaxioUpdate,
                    showMaxioAmend: alert.showMaxioAmend
                }
            });
        } else {
            navigate(alert.actionPath);
        }
    };

    if (isAdmin || isAdminRoute || isPublicPage || (alerts.length === 0 && !loading)) return null;

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: '20px',
                    bgcolor: '#fff',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    overflow: 'hidden'
                }
            }}
        >
            <DialogTitle sx={{
                p: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                bgcolor: 'rgba(196, 18, 48, 0.03)',
                borderBottom: '1px solid rgba(0,0,0,0.05)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{
                        p: 1,
                        borderRadius: '10px',
                        bgcolor: 'rgba(196, 18, 48, 0.1)',
                        color: 'var(--accent-indigo)',
                        display: 'flex'
                    }}>
                        <ShieldAlert size={24} />
                    </Box>
                    <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
                        Account Attention Required
                    </Typography>
                </Box>
                <IconButton onClick={handleClose} size="small" sx={{ color: 'var(--text-muted)' }}>
                    <X size={20} />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 3, mt: 1 }}>
                <Typography variant="body1" sx={{ color: 'var(--text-secondary)', mb: 3, fontWeight: 500 }}>
                    We noticed a few items that require your immediate attention to ensure uninterrupted service:
                </Typography>

                <Stack spacing={2}>
                    {alerts.map((alert) => (
                        <Box
                            key={alert.id}
                            onClick={() => handleAction(alert)}
                            sx={{
                                p: 2,
                                borderRadius: '12px',
                                border: '1px solid',
                                borderColor: alert.severity === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                                bgcolor: alert.severity === 'error' ? 'rgba(239, 68, 68, 0.02)' : 'rgba(245, 158, 11, 0.02)',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                '&:hover': {
                                    transform: 'translateX(4px)',
                                    bgcolor: alert.severity === 'error' ? 'rgba(239, 68, 68, 0.05)' : 'rgba(245, 158, 11, 0.05)',
                                },
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2
                            }}
                        >
                            <Box sx={{
                                color: alert.severity === 'error' ? '#EF4444' : '#F59E0B',
                                flexShrink: 0
                            }}>
                                <AlertCircle size={20} />
                            </Box>
                            <Box sx={{ flex: 1 }}>
                                <Typography sx={{
                                    fontWeight: 700,
                                    fontSize: '0.9rem',
                                    color: 'var(--text-primary)',
                                    mb: 0.5
                                }}>
                                    {alert.message}
                                </Typography>
                                <Typography sx={{
                                    fontWeight: 700,
                                    fontSize: '0.75rem',
                                    color: 'var(--accent-indigo)',
                                    textTransform: 'uppercase',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}>
                                    {alert.actionLabel} <ChevronRight size={14} />
                                </Typography>
                            </Box>
                        </Box>
                    ))}
                </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 3, pt: 1, borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                <Button
                    onClick={handleClose}
                    sx={{
                        color: 'var(--text-secondary)',
                        fontWeight: 700,
                        '&:hover': { bgcolor: 'transparent', opacity: 0.8 }
                    }}
                >
                    Manage Later
                </Button>
                <Button
                    variant="contained"
                    onClick={handleClose}
                    sx={{
                        bgcolor: 'var(--accent-indigo)',
                        fontWeight: 800,
                        px: 4,
                        borderRadius: '10px',
                        '&:hover': { bgcolor: 'var(--accent-indigo)', opacity: 0.9 }
                    }}
                >
                    Got It
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default LoginAlertsDialog;
