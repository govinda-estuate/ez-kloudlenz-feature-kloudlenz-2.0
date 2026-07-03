import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    CircularProgress,
    Fade
} from '@mui/material';
import { CreditCard, Building } from 'lucide-react';
import { client } from '../../actions/index';
import EstuateButton from '../reusablecomponents/EstuateButton';

const PaymentMethodList = ({ customerId, refreshTrigger }) => {
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [loading, setLoading] = useState(false);

    const cardNameMap = {
        'visa': 'Visa',
        'mastercard': 'MasterCard',
        'master': 'MasterCard',
        'americanexpress': 'AmericanExpress',
        'american_express': 'AmericanExpress',
        'discover': 'Discover',
        'jcb': 'JCB'
    };

    useEffect(() => {
        if (customerId) {
            fetchPaymentMethods();
        }
    }, [customerId, refreshTrigger]);

    const fetchPaymentMethods = async () => {
        setLoading(true);
        try {
            const response = await client.get(`/api/v1/maxio/payment/getPaymentMethod/${customerId}`);
            if (response.data && response.data.statusCode === 200) {
                // Determine if data is a list or wrapped object
                const data = response.data.data;
                const methods = Array.isArray(data) ? data : (data.payment_profiles || [data]);
                const filtered = methods.filter(m => m);
                setPaymentMethods(filtered);
            }
        } catch (err) {
            console.error("Error fetching payment methods:", err);
        } finally {
            setLoading(false);
        }
    };



    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress size={40} sx={{ color: 'var(--accent-mint)' }} />
            </Box>
        );
    }

    if (paymentMethods.length === 0) {
        return (
            <Box sx={{ py: 8, textAlign: 'center', borderRadius: '32px', border: '2px dashed var(--border-glass)' }}>
                <CreditCard size={48} color="var(--text-muted)" style={{ marginBottom: 16, opacity: 0.5 }} />
                <Typography variant="h6" sx={{ color: 'white', mb: 1, fontFamily: 'Outfit' }}>No active payment methods</Typography>
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontFamily: 'Inter' }}>Add a new card to process payments securely.</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 4 }}>
            {paymentMethods.map((method, index) => (
                <Fade in={true} timeout={500 + (index * 100)} key={method.id || index}>
                    <Box
                        sx={{
                            p: 4,
                            bgcolor: '#FFFFFF',
                            border: '1px solid var(--border-glass)',
                            boxShadow: 'var(--shadow-card)',
                            borderRadius: 'var(--radius-card)',
                            position: 'relative',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'translateY(-4px)',
                                boxShadow: 'var(--shadow-diffused)'
                            }
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                            <Box sx={{
                                width: 56,
                                height: 56,
                                borderRadius: '8px',
                                bgcolor: 'rgba(196, 18, 48, 0.05)',
                                border: '1px solid rgba(196, 18, 48, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mr: 2.5,
                                p: 1.5,
                                overflow: 'hidden'
                            }}>
                                <CreditCard size={28} color="var(--accent-indigo)" />
                            </Box>
                            <Box>
                                <Typography sx={{ fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-body)', fontSize: '1.05rem' }}>
                                    {cardNameMap[method.card_type?.toLowerCase()] || method.card_type || 'Credit Card'}
                                </Typography>
                                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontFamily: 'Inter', letterSpacing: '0.1em' }}>
                                    **** **** **** {method.masked_card_number?.slice(-4) || '****'}
                                </Typography>
                            </Box>
                        </Box>

                        <Box sx={{ mb: 4 }}>
                            <Typography variant="caption" sx={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.1em', display: 'block', mb: 0.5 }}>
                                Accounting Subject
                            </Typography>
                            <Typography sx={{ color: 'var(--text-primary)', fontWeight: 600, fontFamily: 'var(--font-body)' }}>
                                {`${method.first_name || ''} ${method.last_name || ''}`.trim()}
                            </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                            <Box>
                                <Typography variant="caption" sx={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.1em', display: 'block', mb: 0.5 }}>
                                    Status
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'var(--accent-mint)' }} />
                                    <Typography sx={{ color: 'var(--accent-mint)', fontWeight: 700, fontSize: '0.85rem' }}>
                                        Active
                                    </Typography>
                                </Box>
                            </Box>

                            <Typography variant="caption" sx={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', opacity: 0.5 }}>
                                {method.expiration_month && method.expiration_year ? `Exp ${method.expiration_month}/${method.expiration_year}` : 'Verified'}
                            </Typography>
                        </Box>
                    </Box>
                </Fade>
            ))}
        </Box>
    );
};

export default PaymentMethodList;
