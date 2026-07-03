import React, { useState, useEffect } from 'react';
import {
    Badge,
    IconButton,
    Popover,
    Box,
    Typography,
    List,
    ListItem,
    ListItemText,
    Divider,
    Button,
    CircularProgress,
    Tooltip
} from '@mui/material';
import { Bell, AlertCircle, AlertTriangle, CreditCard, X, ChevronRight } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useClient } from '../../context/ClientContext';
import { useNavigate, useLocation } from 'react-router-dom';

const NotificationBell = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { alerts, loading, dismissAlert } = useNotifications();
    const { activeClient, getAccountId } = useClient();
    const [anchorEl, setAnchorEl] = useState(null);
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    const isAdminRoute = location.pathname.startsWith('/kloudLenz/admin');

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);

    const getSeverityBadge = (alert) => {
        const color = alert.severity === 'error' ? '#EF4444' : '#F59E0B';
        const Icon = alert.type === 'CARD_EXPIRING' ? CreditCard : (alert.severity === 'error' ? AlertCircle : AlertTriangle);
        return (
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 32,
                height: 32,
                borderRadius: '8px',
                bgcolor: `${color}15`,
                color: color,
                mr: 2,
                flexShrink: 0
            }}>
                <Icon size={18} />
            </Box>
        );
    };

    if (isAdmin || isAdminRoute) return null;

    return (
        <>
            <Tooltip title="Billing Notifications">
                <IconButton
                    onClick={handleClick}
                    sx={{
                        color: alerts.length > 0 ? 'var(--accent-indigo)' : 'var(--text-muted)',
                        bgcolor: open ? 'rgba(0,0,0,0.05)' : 'transparent',
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.08)' },
                        transition: 'all 0.2s'
                    }}
                >
                    <Badge
                        badgeContent={alerts.length}
                        color="error"
                        overlap="circular"
                        sx={{
                            '& .MuiBadge-badge': {
                                bgcolor: '#EF4444',
                                fontWeight: 800,
                                fontSize: '0.65rem'
                            }
                        }}
                    >
                        <Bell size={20} />
                    </Badge>
                </IconButton>
            </Tooltip>

            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                PaperProps={{
                    sx: {
                        mt: 1.5,
                        width: 360,
                        maxHeight: 500,
                        borderRadius: '16px',
                        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
                        overflow: 'hidden',
                        border: '1px solid rgba(0,0,0,0.05)'
                    }
                }}
            >
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#fff' }}>
                    <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>
                        Notifications
                    </Typography>
                    {loading && <CircularProgress size={16} sx={{ color: 'var(--accent-indigo)' }} />}
                </Box>
                <Divider />

                <List sx={{ p: 0, maxHeight: 400, overflowY: 'auto' }}>
                    {alerts.length === 0 ? (
                        <Box sx={{ p: 6, textAlign: 'center' }}>
                            <Bell size={32} style={{ opacity: 0.1, marginBottom: 12 }} />
                            <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>
                                Your account is in good standing.
                            </Typography>
                        </Box>
                    ) : (
                        alerts.map((alert) => (
                            <ListItem
                                key={alert.id}
                                sx={{
                                    py: 2,
                                    px: 2,
                                    '&:hover': { bgcolor: 'rgba(0,0,0,0.02)' },
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'flex-start'
                                }}
                                onClick={() => {
                                    handleClose();
                                    if (alert.type === 'CARD_EXPIRING') {
                                        dismissAlert(alert.id);
                                    }
                                    // Handle navigation based on type
                                    if (alert.type === 'INVOICE') {
                                        const route = activeClient.toLowerCase() === 'maxio' ? '/kloudLenz/transactionHistory' : '/kloudLenz/paymentDetails';
                                        navigate(route, { state: { autoProcess: true, autoPayInvoiceId: alert.invoiceId } });
                                    } else if (alert.type === 'PAYMENT_METHOD_MISSING') {
                                        navigate('/kloudLenz/paymentMethod', { state: { autoStartAdd: true } });
                                    } else if (alert.type.includes('SUB') || alert.type.includes('MAXIO_EXPIRING')) {
                                        // Pass state for CurrentPlan auto-trigger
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
                                }}
                            >
                                {getSeverityBadge(alert)}
                                <Box sx={{ flex: 1 }}>
                                    <Typography sx={{
                                        color: 'var(--text-primary)',
                                        fontWeight: 600,
                                        fontSize: '0.85rem',
                                        lineHeight: 1.4,
                                        mb: 0.5
                                    }}>
                                        {alert.message}
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', color: 'var(--accent-indigo)', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {alert.actionLabel} <ChevronRight size={12} style={{ marginLeft: 2 }} />
                                    </Box>
                                </Box>
                            </ListItem>
                        ))
                    )}
                </List>

                <Divider />
                <Box sx={{ p: 1.5, textAlign: 'center', bgcolor: 'rgba(0,0,0,0.01)' }}>
                    <Typography variant="caption" sx={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                        Real-time Billing Insights
                    </Typography>
                </Box>
            </Popover>
        </>
    );
};

export default NotificationBell;
