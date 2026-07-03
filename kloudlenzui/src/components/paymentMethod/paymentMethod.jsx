import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Button,
    Paper,
    Fade,
    CircularProgress,
    Alert
} from '@mui/material';
import { CreditCard, AlertCircle, CheckCircle2, Building, ChevronLeft, ArrowLeft } from 'lucide-react';
import Sidebar from '../reusablecomponents/sidebar';
import { client } from '../../actions/index';
import ClientContext from '../../context/ClientContext';
import { useNotifications } from '../../context/NotificationContext';
import MaxioDirectPaymentForm from '../maxio/MaxioDirectPaymentForm';
import PaymentMethodList from '../maxio/PaymentMethodList';
import EstuateButton from '../reusablecomponents/EstuateButton';


const PaymentMethod = () => {
    const location = useLocation();
    const { getAccountId, activeClient, isMaxio } = React.useContext(ClientContext);
    const { fetchAlerts } = useNotifications();

    const [showHpm, setShowHpm] = useState(false);
    const [showMaxioForm, setShowMaxioForm] = useState(false);

    // Auto-open form if coming from a deep link/alert
    useEffect(() => {
        if (location.state?.autoStartAdd) {
            if (isMaxio) {
                setShowMaxioForm(true);
            } else {
                setShowHpm(true);
            }
        }
    }, [location.state, isMaxio]);

    const [loadingHpm, setLoadingHpm] = useState(false);
    const [hpmStatus, setHpmStatus] = useState('idle'); // idle, loading, ready, success, error
    const [errorMessage, setErrorMessage] = useState('');
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [loadingMethods, setLoadingMethods] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [selectedType, setSelectedType] = useState('CreditCard'); // CreditCard or BankTransfer

    const accountId = getAccountId(activeClient);

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedPaymentMethodForDelete, setSelectedPaymentMethodForDelete] = useState(null);
    const [paymentPageConfig, setPaymentPageConfig] = useState({ creditCardId: '', achId: '' });

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const response = await client.get('/api/v1/zuora/config/payment-pages');
                if (response.data && response.data.data) {
                    setPaymentPageConfig(response.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch payment page config", error);
            }
        };
        fetchConfig();
    }, []);

    useEffect(() => {
        if (accountId) {
            fetchPaymentMethods();
        }
    }, [accountId]);

    const fetchPaymentMethods = async () => {
        setLoadingMethods(true);
        const currentAccountId = getAccountId(activeClient); // Use the current active accountId
        if (currentAccountId) {
            try {
                const response = await client.get(`/api/v1/zuora/payment/getPaymentMethod/${currentAccountId}`);
                if (response.data && response.data.statusCode === 200) {
                    const data = response.data.data;
                    const defaultId = data.defaultPaymentMethodId;
                    const rawMethods = [
                        ...(data.creditcard || []),
                        ...(data.creditCards || []),
                        ...(data.ach || []),
                        ...(data.paypal || [])
                    ];
                    // Remove duplicates by ID and mark default
                    const uniqueMethods = Array.from(new Map(rawMethods.map(item => [item.id, item])).values());
                    const allMethods = uniqueMethods.map(m => ({
                        ...m,
                        isDefault: m.id === defaultId || m.isDefault
                    }));
                    setPaymentMethods(allMethods);
                }
            } catch (err) {
                console.error("Error fetching payment methods:", err);
            } finally {
                setLoadingMethods(false);
            }
        } else {
            setLoadingMethods(false);
        }
    };

    const setAsPrimary = async (methodId) => {
        try {
            await client.post(`/api/v1/zuora/payment/associate-payment-method/${accountId}/${methodId}`);
            fetchPaymentMethods();
        } catch (err) {
            console.error("Error setting primary payment method:", err);
        }
    };

    const handleSelectType = (type) => {
        setSelectedType(type);
        // This function is intended to set up parameters for HPM, but the actual HPM loading is in loadZuoraIframe
        // The provided snippet for handleSelectType seems to be a mix of setting type and HPM parameters.
        // For now, we'll just set the type. The HPM parameters will be determined in loadZuoraIframe.
    };

    const loadZuoraIframe = async () => {
        setLoadingHpm(true);
        setHpmStatus('loading');
        setErrorMessage('');

        const pageId = selectedType === 'CreditCard'
            ? paymentPageConfig.creditCardId
            : paymentPageConfig.achId;
        const accountId = getAccountId(activeClient);

        console.log("Initiating HPM. PageID:", pageId, "Account:", accountId);

        if (!pageId) {
            setHpmStatus('error');
            setErrorMessage(`Payment Page ID for ${selectedType} is not configured. Please add it in the Admin Dashboard.`);
            setLoadingHpm(false);
            return;
        }

        if (!accountId) {
            setHpmStatus('error');
            setErrorMessage("No active Zuora account identifier found. Please ensure a client is selected.");
            setLoadingHpm(false);
            return;
        }

        try {
            const response = await client.get(`/api/v1/zuora/payment/getHpmSignature/${pageId}/${accountId}`);

            if (response.data && response.data.statusCode === 200) {
                const signatureData = response.data.data;

                const params = {
                    id: pageId,
                    key: signatureData.key,
                    token: signatureData.token,
                    tenantId: signatureData.tenantId,
                    signature: signatureData.signature,
                    style: "inline",
                    submitEnabled: "true",
                    locale: "en",
                    param_supportedTypes: selectedType === 'CreditCard' ? "AmericanExpress,JCB,Visa,MasterCard,Discover,Dankort" : "ACH",
                    url: "https://apisandbox.zuora.com/apps/PublicHostedPageLite.do",
                    paymentGateway: selectedType === 'CreditCard' ? "Abhishek StripeFC Gateway" : "Abhishek StripeFC Gateway", // Adjust if needed
                    retainValues: "true"
                };

                const prepopulateFields = {
                    field_accountId: accountId
                };

                const callback = async (res) => {
                    console.log("Zuora HPM Callback Response:", res);
                    // res.success can be string "true"/"false" or boolean
                    const isSuccess = res.success === true || res.success === "true";

                    if (isSuccess) {
                        try {
                            // Link the payment method to the account (post-creation link)
                            console.log("Linking payment method to account...");
                            await client.post(`/api/v1/zuora/payment/associate-payment-method/${accountId}/${res.refId}`);
                            setHpmStatus('success');
                            console.log("HPM Success and linked, refId:", res.refId);
                            // Refresh list and hide HPM after success
                            setTimeout(() => {
                                fetchPaymentMethods();
                                fetchAlerts(); // Refresh notifications
                                setShowHpm(false);
                                setHpmStatus('idle');
                            }, 2000);
                        } catch (linkErr) {
                            console.error("Error linking payment method:", linkErr);
                            setHpmStatus('error');
                            setErrorMessage("Payment method created but failed to associate with your account. Please contact support.");
                        }
                    } else {
                        setHpmStatus('error');
                        setErrorMessage(res.errorMessage || "Payment method creation failed. Please try again.");
                    }
                };

                // Initialize Zuora library
                if (window.Z) {
                    window.Z.render(params, prepopulateFields, callback);
                    setHpmStatus('ready');
                } else {
                    throw new Error("Zuora library not loaded. Please refresh the page.");
                }
            } else {
                throw new Error(response.data.message || "Failed to fetch HPM signature from server.");
            }
        } catch (err) {
            console.error("Error loading Zuora HPM:", err);
            setHpmStatus('error');
            setErrorMessage(err.message || "An unexpected error occurred while loading the payment form.");
        } finally {
            setLoadingHpm(false);
        }
    };

    return (
        <Box sx={{ display: 'flex', bgcolor: '#F8FAFC', minHeight: '100vh' }}>
            <Sidebar color="Payment Method" />

            <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, width: '100%' }}>
                <Container maxWidth="xl" sx={{ m: 0, p: 0 }}>
                    <Fade in={true} timeout={1000}>
                        <Box>
                            {/* Header Section */}
                            <Box sx={{ mb: 6 }}>
                                <Typography variant="h4" sx={{
                                    fontFamily: 'var(--font-heading)',
                                    fontWeight: 800,
                                    color: 'var(--text-primary)',
                                    letterSpacing: '-0.04em',
                                    mb: 1
                                }}>
                                    Payment Methods
                                </Typography>
                                <Typography variant="body1" sx={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', fontSize: '1.1rem' }}>
                                    Manage your enterprise payment securely with encrypted automation.
                                </Typography>
                            </Box>

                            <Box sx={{
                                p: 1, // Reduced padding as inner contents have padding
                                minHeight: 500,
                                position: 'relative'
                            }}>
                                {isMaxio ? (
                                    /* MAXIO PAYMENT FLOW */
                                    <Box>
                                        {!showMaxioForm ? (
                                            <>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6 }}>
                                                    <Typography variant="h5" sx={{ color: 'var(--text-primary)', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                                                        Active Payment Methods
                                                    </Typography>
                                                    <EstuateButton
                                                        onClick={() => setShowMaxioForm(true)}
                                                        startIcon={<CreditCard size={20} />}
                                                    >
                                                        Add New Card
                                                    </EstuateButton>
                                                </Box>
                                                <PaymentMethodList
                                                    customerId={accountId}
                                                    refreshTrigger={refreshTrigger}
                                                />
                                            </>
                                        ) : (
                                            <Box>
                                                <EstuateButton
                                                    variant="outlined"
                                                    onClick={() => setShowMaxioForm(false)}
                                                    startIcon={<ArrowLeft size={18} />}
                                                    sx={{
                                                        color: 'var(--text-secondary)',
                                                        borderColor: 'var(--border-glass)',
                                                        textTransform: 'none',
                                                        fontWeight: 600,
                                                        mb: 4,
                                                        '&:hover': {
                                                            borderColor: 'var(--accent-indigo)',
                                                            color: 'var(--accent-indigo)',
                                                            bgcolor: 'transparent'
                                                        }
                                                    }}
                                                >
                                                    Back to Methods
                                                </EstuateButton>
                                                <MaxioDirectPaymentForm
                                                    customerId={accountId}
                                                    onPaymentSuccess={() => {
                                                        setShowMaxioForm(false);
                                                        setRefreshTrigger(prev => prev + 1);
                                                    }}
                                                    onPaymentError={(msg) => console.error(msg)}
                                                />
                                            </Box>
                                        )}
                                    </Box>
                                ) : (
                                    /* ZUORA HPM FLOW */
                                    !showHpm ? (
                                        <Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6 }}>
                                                <Typography variant="h5" sx={{ color: 'var(--text-primary)', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                                                    Active Accounts
                                                </Typography>
                                                <EstuateButton
                                                    onClick={() => setShowHpm(true)}
                                                    startIcon={<CreditCard size={20} />}
                                                >
                                                    Add Payment Method
                                                </EstuateButton>
                                            </Box>

                                            {loadingMethods ? (
                                                <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
                                                    <CircularProgress size={50} sx={{ color: 'var(--accent-indigo)' }} />
                                                </Box>
                                            ) : paymentMethods.length > 0 ? (
                                                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 4 }}>
                                                    {paymentMethods.map((method) => (
                                                        <Box
                                                            key={method.id}
                                                            className="estuate-card"
                                                            sx={{
                                                                p: 4,
                                                                bgcolor: '#FFFFFF',
                                                                border: '1px solid var(--border-glass)',
                                                                boxShadow: 'var(--shadow-card)',
                                                                borderRadius: 'var(--radius-card)',
                                                                position: 'relative'
                                                            }}
                                                        >
                                                            {method.isDefault && (
                                                                <Box sx={{
                                                                    position: 'absolute',
                                                                    top: 20,
                                                                    right: 20,
                                                                    bgcolor: 'var(--accent-indigo)',
                                                                    color: 'white',
                                                                    px: 2,
                                                                    py: 0.75,
                                                                    borderRadius: '0px', // Sharp
                                                                    fontSize: '0.7rem',
                                                                    fontWeight: 900,
                                                                    textTransform: 'uppercase',
                                                                    letterSpacing: '0.05em'
                                                                }}>
                                                                    Primary
                                                                </Box>
                                                            )}
                                                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                                                                <Box sx={{
                                                                    width: 56,
                                                                    height: 56,
                                                                    borderRadius: '8px',
                                                                    bgcolor: 'rgba(196, 18, 48, 0.05)', // Light Red
                                                                    border: '1px solid rgba(196, 18, 48, 0.1)',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    mr: 2.5
                                                                }}>
                                                                    {(method.type === 'ACH' || method.type === 'BankTransfer')
                                                                        ? <Building size={28} color="var(--accent-indigo)" />
                                                                        : (method.type === 'PayPal' || method.paypalEmail)
                                                                            ? <Box sx={{ fontSize: '18px', fontWeight: 900, color: 'var(--accent-indigo)', fontFamily: 'var(--font-heading)' }}>PP</Box>
                                                                            : <CreditCard size={28} color="var(--accent-indigo)" />}
                                                                </Box>
                                                                <Box>
                                                                    <Typography sx={{ fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-body)', fontSize: '1.05rem' }}>
                                                                        {(method.type === 'ACH' || method.type === 'BankTransfer')
                                                                            ? (method.bankName || method.bankAccountName || 'Enterprise Bank')
                                                                            : (method.creditCardType || 'Executive Card')
                                                                        }
                                                                    </Typography>
                                                                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontFamily: 'Inter', letterSpacing: '0.1em' }}>
                                                                        {(method.type === 'ACH' || method.type === 'BankTransfer')
                                                                            ? `**** ${method.bankAccountNumberMask?.slice(-4) || method.bankAccountNumber?.slice(-4) || '****'}`
                                                                            : method.paypalEmail
                                                                                ? method.paypalEmail
                                                                                : `**** **** **** ${method.cardNumber?.slice(-4) || '****'}`
                                                                        }
                                                                    </Typography>
                                                                </Box>
                                                            </Box>

                                                            <Box sx={{ mb: 4 }}>
                                                                <Typography variant="caption" sx={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.1em', display: 'block', mb: 0.5 }}>
                                                                    Accounting Subject
                                                                </Typography>
                                                                <Typography sx={{ color: 'var(--text-primary)', fontWeight: 600, fontFamily: 'var(--font-body)' }}>
                                                                    {method.accountHolderInfo?.accountHolderName || method.bankAccountName || 'System Principal'}
                                                                </Typography>
                                                            </Box>

                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                                                                <Box>
                                                                    <Typography variant="caption" sx={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.1em', display: 'block', mb: 0.5 }}>
                                                                        Status
                                                                    </Typography>
                                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: method.status === 'Active' ? 'var(--accent-mint)' : '#F59E0B' }} />
                                                                        <Typography sx={{ color: method.status === 'Active' ? 'var(--accent-mint)' : '#F59E0B', fontWeight: 700, fontSize: '0.85rem' }}>
                                                                            {method.status}
                                                                        </Typography>
                                                                    </Box>
                                                                </Box>

                                                                {!method.isDefault ? (
                                                                    <EstuateButton
                                                                        size="small"
                                                                        variant="outlined"
                                                                        onClick={() => setAsPrimary(method.id)}
                                                                        sx={{ px: 2, borderRadius: '4px' }}
                                                                    >
                                                                        Set Primary
                                                                    </EstuateButton>
                                                                ) : (
                                                                    <Typography variant="caption" sx={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', opacity: 0.5 }}>
                                                                        {method.expirationMonth ? `Exp ${method.expirationMonth}/${method.expirationYear}` : 'Verified'}
                                                                    </Typography>
                                                                )}
                                                            </Box>
                                                        </Box>
                                                    ))}
                                                </Box>
                                            ) : (
                                                <Box sx={{ py: 12, textAlign: 'center', borderRadius: '32px', border: '2px dashed var(--border-glass)' }}>
                                                    <CreditCard size={64} color="var(--text-muted)" style={{ marginBottom: 24, opacity: 0.5 }} />
                                                    <Typography variant="h5" sx={{ color: 'var(--text-primary)', mb: 1, fontFamily: 'var(--font-heading)' }}>Zero payment protocols detected</Typography>
                                                    <Typography variant="body1" sx={{ color: 'var(--text-secondary)', mb: 4, fontFamily: 'var(--font-body)' }}>Initialize your first secure payment method to unlock global billing.</Typography>
                                                    <EstuateButton
                                                        variant="outlined"
                                                        onClick={() => setShowHpm(true)}
                                                    >
                                                        Initialize Setup
                                                    </EstuateButton>
                                                </Box>
                                            )}
                                        </Box>
                                    ) : (
                                        <Box>
                                            <Box sx={{ mb: 4 }}>
                                                <EstuateButton
                                                    variant="outlined"
                                                    onClick={() => setShowHpm(false)}
                                                    startIcon={<ArrowLeft size={18} />}
                                                    sx={{
                                                        color: 'var(--text-secondary)',
                                                        borderColor: 'var(--border-glass)',
                                                        textTransform: 'none',
                                                        fontWeight: 600,
                                                        '&:hover': {
                                                            borderColor: 'var(--accent-indigo)',
                                                            color: 'var(--accent-indigo)',
                                                            bgcolor: 'transparent'
                                                        }
                                                    }}
                                                >
                                                    Return to Accounts
                                                </EstuateButton>
                                            </Box>

                                            {hpmStatus === 'idle' && (
                                                <Box sx={{ py: 2, textAlign: 'center' }}>
                                                    <Typography variant="h4" sx={{ mb: 1, color: 'var(--text-primary)', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                                                        Secure Protocol Initialization
                                                    </Typography>
                                                    <Typography variant="body1" sx={{ mb: 6, color: 'var(--text-secondary)', maxWidth: 600, mx: 'auto', fontFamily: 'var(--font-body)' }}>
                                                        Select your preferred clearing authority. All data is processed via end-to-end RSA encryption.
                                                    </Typography>

                                                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, mb: 6 }}>
                                                        {[
                                                            { id: 'CreditCard', label: 'Credit Card', icon: <CreditCard size={40} /> },
                                                            { id: 'BankTransfer', label: 'ACH / Bank', icon: <Building size={40} /> }
                                                        ].map((type) => (
                                                            <Box
                                                                key={type.id}
                                                                onClick={() => setSelectedType(type.id)}
                                                                sx={{
                                                                    p: 5,
                                                                    width: 220,
                                                                    cursor: 'pointer',
                                                                    borderRadius: '10px', // Sharp-ish
                                                                    border: '2px solid',
                                                                    borderColor: selectedType === type.id ? 'var(--accent-indigo)' : 'var(--border-glass)',
                                                                    bgcolor: selectedType === type.id ? 'rgba(196, 18, 48, 0.05)' : '#FFFFFF',
                                                                    transition: 'all 0.2s',
                                                                    transform: selectedType === type.id ? 'translateY(-4px)' : 'none',
                                                                    boxShadow: selectedType === type.id ? 'var(--shadow-diffused)' : 'none',
                                                                    '&:hover': {
                                                                        borderColor: 'var(--accent-indigo)',
                                                                        bgcolor: 'rgba(196, 18, 48, 0.02)'
                                                                    }
                                                                }}
                                                            >
                                                                <Box sx={{ color: selectedType === type.id ? 'var(--accent-indigo)' : 'var(--text-muted)', transition: 'color 0.3s' }}>
                                                                    {type.icon}
                                                                </Box>
                                                                <Typography sx={{ mt: 2.5, fontWeight: 800, color: selectedType === type.id ? 'var(--accent-indigo)' : 'var(--text-secondary)', fontFamily: 'var(--font-heading)', fontSize: '1.2rem' }}>
                                                                    {type.label}
                                                                </Typography>
                                                            </Box>
                                                        ))}
                                                    </Box>

                                                    <EstuateButton
                                                        size="large"
                                                        onClick={loadZuoraIframe}
                                                        disabled={loadingHpm}
                                                        sx={{ px: 6, py: 1.5, fontSize: '1.1rem' }}
                                                    >
                                                        {loadingHpm ? 'Encrypting Connection...' : `Initialize ${selectedType === 'CreditCard' ? 'Card' : 'ACH'} Transfer`}
                                                    </EstuateButton>
                                                </Box>
                                            )}

                                            {hpmStatus === 'loading' && (
                                                <Box sx={{ py: 15, textAlign: 'center' }}>
                                                    <CircularProgress size={60} sx={{ color: 'var(--accent-indigo)', mb: 4 }} />
                                                    <Typography variant="h6" sx={{ color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
                                                        Establishing Encrypted Handshake...
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                                                        Connecting to Zuora Layer 7 Secure Cluster
                                                    </Typography>
                                                </Box>
                                            )}

                                            {/* Error & Success states follow similar high-end patterns */}
                                            {hpmStatus === 'error' && (
                                                <Box sx={{ py: 6, textAlign: 'center', maxWidth: 500, mx: 'auto' }}>
                                                    <Box sx={{ p: 3, borderRadius: '24px', bgcolor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', mb: 4 }}>
                                                        <Typography sx={{ color: '#ef4444', fontWeight: 600 }}>{errorMessage}</Typography>
                                                    </Box>
                                                    <EstuateButton
                                                        variant="outlined"
                                                        onClick={() => { setHpmStatus('idle'); loadZuoraIframe(); }}
                                                        sx={{
                                                            borderRadius: '8px',
                                                            borderColor: 'var(--accent-indigo)',
                                                            color: 'var(--accent-indigo)',
                                                            '&:hover': {
                                                                borderColor: 'var(--accent-indigo)',
                                                                bgcolor: 'rgba(196, 18, 48, 0.05)'
                                                            }
                                                        }}
                                                    >
                                                        Retry Connection
                                                    </EstuateButton>
                                                </Box>
                                            )}

                                            {hpmStatus === 'success' && (
                                                <Box sx={{ py: 12, textAlign: 'center' }}>
                                                    <Box sx={{
                                                        width: 100,
                                                        height: 100,
                                                        borderRadius: '50%',
                                                        bgcolor: 'rgba(46, 204, 113, 0.1)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        mx: 'auto',
                                                        mb: 4,
                                                        border: '2px solid var(--accent-mint)',
                                                        boxShadow: 'var(--shadow-neon-mint)'
                                                    }}>
                                                        <CheckCircle2 size={50} color="var(--accent-mint)" />
                                                    </Box>
                                                    <Typography variant="h3" sx={{ mb: 2, color: 'var(--text-primary)', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                                                        Auth Success
                                                    </Typography>
                                                    <Typography variant="body1" sx={{ color: 'var(--text-secondary)', mb: 6, fontFamily: 'Inter' }}>
                                                        New clearing account successfully authorized and linked to your principal profile.
                                                    </Typography>
                                                    <EstuateButton
                                                        onClick={() => setShowHpm(false)}
                                                        sx={{ px: 6, py: 1.5 }}
                                                    >
                                                        Back to Accounts
                                                    </EstuateButton>
                                                </Box>
                                            )}

                                            {/* The Container for Zuora Iframe */}
                                            <Box
                                                id="zuora_payment"
                                                sx={{
                                                    display: (hpmStatus === 'ready' || hpmStatus === 'loading') ? 'block' : 'none',
                                                    mt: 2,
                                                    p: 4,
                                                    borderRadius: '32px',
                                                    bgcolor: 'white', // Iframe usually has its own white background, grounding it in a white field looks cleaner
                                                    minHeight: 500,
                                                    '& iframe': {
                                                        border: 'none',
                                                        borderRadius: '16px'
                                                    }
                                                }}
                                            />
                                        </Box>
                                    )
                                )}
                            </Box>
                        </Box>
                    </Fade>
                </Container>
            </Box>
        </Box>
    );
};

export default PaymentMethod;
