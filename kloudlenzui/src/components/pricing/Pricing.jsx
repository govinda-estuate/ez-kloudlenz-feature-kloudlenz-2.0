import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClient } from '../../context/ClientContext';
import { normalizeProductData } from '../../utils/productMapper';
import Sidebar from '../reusablecomponents/sidebar';
import EstuateButton from '../reusablecomponents/EstuateButton';
import {
  Box, Typography, TextField, InputAdornment, Grid, Card,
  Button, Chip, Collapse, Dialog, DialogTitle, DialogContent,
  DialogActions, FormControlLabel, Switch, CircularProgress,
  Divider, Stack, Alert, Container, IconButton, Snackbar,
  Paper, Tooltip, Fade, Drawer
} from '@mui/material';
import {
  Search,
  ChevronDown,
  ChevronUp,
  ShoppingCart,
  Calendar,
  Tag,
  CheckCircle2,
  Filter,
  Package,
  ArrowRight,
  ShieldCheck,
  Zap,
  Info,
  Clock,
  Layers,
  X
} from 'lucide-react';
import { client } from '../../actions/index';

const Pricing = () => {
  const navigate = useNavigate();
  const { availableClients, activeClient, getAccountId } = useClient();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Subscription States
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [autoRenew, setAutoRenew] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [processingPlanId, setProcessingPlanId] = useState(null);

  // Snackbar State
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const handleCloseSnackbar = () => setSnackbar({ ...snackbar, open: false });

  useEffect(() => {
    fetchProducts();
  }, [availableClients]);

  useEffect(() => {
    const lowerTerm = searchTerm.toLowerCase();
    const filtered = products.filter(p =>
      p.name?.toLowerCase().includes(lowerTerm) ||
      p.description?.toLowerCase().includes(lowerTerm)
    );
    setFilteredProducts(filtered);
  }, [searchTerm, products]);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      // 1. Get platforms configured in Admin Portal
      let adminPlatforms = [];
      try {
        const platformResponse = await client.get('/api/v1/admin/dashboard/configured-platforms');
        if (platformResponse.data && platformResponse.data.data) {
          adminPlatforms = platformResponse.data.data.map(p => p.toLowerCase());
        }
      } catch (adminErr) {
        console.error("Failed to fetch admin platforms:", adminErr);
      }

      // 2. Use ONLY platforms configured in Admin Portal as the absolute source of truth
      const clientsToFetch = adminPlatforms;

      // If no platforms are configured in Admin, we show nothing (matching the config)
      if (clientsToFetch.length === 0) {
        setProducts([]);
        setFilteredProducts([]);
        setLoading(false);
        return;
      }

      const productPromises = clientsToFetch.map(async (clientName) => {
        try {
          const accountId = getAccountId(clientName);
          const response = await client.get(`/api/v1/${clientName}/product/getProducts`, {
            params: accountId ? { accountId } : undefined
          });
          const normalized = normalizeProductData(response, clientName);
          // Inject platform info into each product and its plans
          return normalized.map(p => ({
            ...p,
            platform: clientName,
            productRatePlans: p.productRatePlans?.map(plan => ({ ...plan, platform: clientName }))
          }));
        } catch (err) {
          console.error(`Failed to load products for ${clientName}:`, err);
          return [];
        }
      });

      const results = await Promise.all(productPromises);
      const combinedProducts = results.flat().sort((a, b) => {
        const countA = typeof a.subscribedCount === 'number' ? a.subscribedCount : 0;
        const countB = typeof b.subscribedCount === 'number' ? b.subscribedCount : 0;
        if (countA !== countB) return countB - countA;
        return (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' });
      });

      setProducts(combinedProducts);
      setFilteredProducts(combinedProducts);
    } catch (err) {
      setError('Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSubscription = async (planOverride = null) => {
    const planToUse = planOverride || selectedPlan;
    const activeClient = planToUse.platform || localStorage.getItem('activeClient') || 'zuora';
    const clientAccounts = JSON.parse(localStorage.getItem('clientAccounts') || '{}');
    let finalAccountNumber = null;

    if (clientAccounts[activeClient]) {
      const acc = clientAccounts[activeClient];
      finalAccountNumber = acc.accountNumber || acc.accountId || acc;
    }

    if (!finalAccountNumber) {
      const cachedData = localStorage.getItem('userAccountData');
      const accountData = cachedData ? JSON.parse(cachedData) : null;
      finalAccountNumber = localStorage.getItem('accountNumber') || accountData?.data?.basicInfo?.accountNumber || localStorage.getItem('accountId');
    }

    if (!finalAccountNumber) {
      setSnackbar({ open: true, message: 'Account not found. Please re-login.', severity: 'error' });
      return;
    }

    const isMaxio = activeClient.toLowerCase() === 'maxio';
    if (isMaxio) {
      setProcessingPlanId(planToUse.id);
    } else {
      setProcessing(true);
    }

    // Payment Method Check (Universal)
    try {
      const pmResponse = await client.get(`/api/v1/${activeClient}/payment/getPaymentMethod/${finalAccountNumber}`);
      let hasPaymentMethod = false;

      if (isMaxio) {
        // Maxio returns direct array of profiles
        const profiles = pmResponse.data?.data || [];
        hasPaymentMethod = profiles.length > 0;
      } else {
        // Zuora returns object with creditcard/ach/paypal arrays
        const data = pmResponse.data?.data || {};
        const methods = [
          ...(data.creditcard || []),
          ...(data.creditCards || []),
          ...(data.ach || []),
          ...(data.paypal || [])
        ];
        hasPaymentMethod = methods.length > 0;
      }

      if (!hasPaymentMethod) {
        setSnackbar({
          open: true,
          message: 'A payment method is required to subscribe. Redirecting you to the Payment Method page...',
          severity: 'warning'
        });
        setTimeout(() => {
          navigate('/kloudLenz/paymentMethod');
        }, 3000);
        setProcessing(false);
        setProcessingPlanId(null);
        return;
      }
    } catch (pmErr) {
      console.error("Error checking payment methods:", pmErr);
      setSnackbar({ open: true, message: 'Failed to verify payment method. Please check your billing settings.', severity: 'error' });
      setProcessing(false);
      setProcessingPlanId(null);
      return;
    }

    let payload;
    if (isMaxio) {
      payload = {
        subscription: {
          product_handle: planToUse.handle,
          customer_id: finalAccountNumber,
          payment_collection_method: "remittance"
        }
      };
    } else {
      payload = {
        existingAccountNumber: finalAccountNumber,
        orderDate: startDate,
        subscriptions: [{
          orderActions: [{
            type: "CreateSubscription",
            triggerDates: [
              { name: "ContractEffective", triggerDate: startDate },
              { name: "ServiceActivation", triggerDate: startDate },
              { name: "CustomerAcceptance", triggerDate: startDate }
            ],
            createSubscription: {
              terms: {
                autoRenew,
                initialTerm: { period: 12, periodType: "Month", termType: "TERMED", startDate },
                renewalSetting: "RENEW_WITH_SPECIFIC_TERM",
                renewalTerms: [{ period: 12, periodType: "Month" }]
              },
              subscribeToRatePlans: [{ productRatePlanId: planToUse.id }]
            }
          }]
        }],
        processingOptions: {
          runBilling: true,
          collectPayment: true,
          targetDate: startDate
        }
      };
    }

    if (isMaxio) {
      setProcessingPlanId(planToUse.id);
    } else {
      setProcessing(true);
    }

    try {
      const response = await client.post(`/api/v1/${activeClient}/subscription/create`, payload);
      if (response.data.statusCode === 200) {
        setSnackbar({ open: true, message: 'Subscribed successfully!', severity: 'success' });
        setOpenDialog(false);
        setDrawerOpen(false);
      } else {
        const msg = response.data.data?.reasons?.[0]?.message || 'Subscription failed';
        setSnackbar({ open: true, message: msg, severity: 'error' });
      }
    } catch (err) {
      setSnackbar({ open: true, message: 'Subscription failed. Please try again.', severity: 'error' });
    } finally {
      setProcessing(false);
      setProcessingPlanId(null);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    borderRadius: 'var(--radius-item)',
    border: '1px solid var(--border-glass)',
    backgroundColor: 'var(--bg-slate)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    boxSizing: 'border-box',
    outline: 'none',
    transition: 'all 0.2s ease',
    '&:focus': {
      borderColor: 'var(--accent-mint)',
      backgroundColor: '#FFFFFF'
    }
  };

  const PlanSummary = ({ plan }) => (
    <Box
      className="estuate-card"
      sx={{
        p: 3,
        /* Class handles visuals */
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', mb: 3, pt: 2 }}>
        <Box sx={{ p: 1.5, mb: 1.5, borderRadius: '50%', bgcolor: 'rgba(196, 18, 48, 0.05)', display: 'flex', justifyContent: 'center' }}>
          <Package size={28} color="var(--accent-indigo)" />
        </Box>
        <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--accent-indigo)', mb: 1, fontFamily: 'var(--font-heading)', position: 'relative', zIndex: 1 }}>
          {plan.name}
        </Typography>
      </Box>
      <Box sx={{ flexGrow: 1, position: 'relative', zIndex: 1, mb: 3 }}>
        {plan.productRatePlanCharges?.map((charge, i) => (
          <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: i !== plan.productRatePlanCharges.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
            <Typography variant="caption" sx={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{charge.name}</Typography>
            <Typography sx={{ fontWeight: 800, color: 'var(--accent-mint)', fontSize: '1rem' }}>
              {charge.pricing?.[0]?.currency} {charge.pricing?.[0]?.price?.toLocaleString()}
            </Typography>
          </Box>
        ))}
      </Box>
      <Button
        variant="contained"
        fullWidth
        startIcon={<ShoppingCart size={18} />}
        onClick={() => {
          const platform = plan.platform || localStorage.getItem('activeClient') || 'zuora';
          if (platform.toLowerCase() === 'maxio') {
            handleConfirmSubscription(plan);
          } else {
            setSelectedPlan(plan);
            setOpenDialog(true);
          }
        }}
        disabled={processingPlanId === plan.id || plan.platform.toLowerCase() !== (activeClient || '').toLowerCase()}
        sx={{
          bgcolor: plan.platform.toLowerCase() !== (activeClient || '').toLowerCase() ? 'rgba(0,0,0,0.1)' : 'var(--accent-indigo)',
          color: plan.platform.toLowerCase() !== (activeClient || '').toLowerCase() ? 'rgba(0,0,0,0.3)' : 'white',
          borderRadius: '12px',
          py: 1.5,
          fontWeight: 700,
          textTransform: 'none',
          boxShadow: 'none',
          '&:hover': { bgcolor: plan.platform.toLowerCase() !== (activeClient || '').toLowerCase() ? 'rgba(0,0,0,0.1)' : 'var(--color-btn-hover)' },
          '&:disabled': {
            bgcolor: 'rgba(0,0,0,0.05)',
            color: 'rgba(0,0,0,0.2)'
          }
        }}
      >
        {processingPlanId === plan.id ? <CircularProgress size={20} color="inherit" /> : 'Activate Plan'}
      </Button>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', bgcolor: 'var(--bg-midnight)', minHeight: '100vh', fontFamily: 'var(--font-body)' }}>
      <Sidebar color="Products" />

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 5 }, width: '100%' }}>
        <Container maxWidth="xl" sx={{ m: 0, p: 0 }}>
          {/* Header Section */}
          <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h4" sx={{
                fontWeight: 800,
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-heading)',
                letterSpacing: '-0.02em',
                mb: 1
              }}>
                Service Marketplace
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                  Strategic portfolio of enterprise capabilities
                </Typography>
                <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'var(--accent-mint)' }} />
                <Typography variant="body2" sx={{ color: 'var(--accent-mint)', fontWeight: 700, letterSpacing: '0.02em' }}>
                  {filteredProducts.length} GLOBAL MODULES
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                placeholder="Filter by capability..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search size={18} color="var(--text-secondary)" />
                    </InputAdornment>
                  ),
                  sx: {
                    bgcolor: 'var(--bg-glass)',
                    border: '1px solid var(--border-glass)',
                    borderRadius: '8px', // Standard radius
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-body)',
                    width: 280, // Reduced fixed width
                    '& fieldset': { border: 'none' }, // Remove default MUI border
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' }
                  }
                }}
              />
            </Box>
          </Box>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 20 }}>
              <CircularProgress sx={{ color: 'var(--accent-mint)' }} />
            </Box>
          ) : (
            <>
              <Grid container spacing={4} alignItems="flex-start">
                {filteredProducts.map((product) => (
                  <Grid item xs={12} md={6} lg={4} key={product.id}>
                    <Fade in={true}>
                      <Paper
                        className="estuate-card"
                        sx={{
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          position: 'relative',
                          overflow: 'hidden',
                          borderRadius: '16px !important',
                          bgcolor: '#FFFFFF',
                          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: 'var(--shadow-lg)'
                          }
                        }}
                      >
                        <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', height: '100%' }}>
                          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                            <Box sx={{
                              p: 2,
                              borderRadius: '50%',
                              bgcolor: 'rgba(196, 18, 48, 0.05)',
                              color: 'var(--accent-indigo)',
                              display: 'flex',
                              boxShadow: '0 4px 12px rgba(196, 18, 48, 0.1)'
                            }}>
                              <Package size={32} />
                            </Box>
                          </Box>

                          {product.isSubscribed && (
                            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                              <Chip
                                icon={<CheckCircle2 size={16} />}
                                label="Subscribed"
                                size="small"
                                sx={{
                                  bgcolor: 'rgba(16, 185, 129, 0.12)',
                                  color: '#059669',
                                  fontWeight: 700
                                }}
                              />
                            </Box>
                          )}

                          <Typography variant="h6" sx={{
                            fontWeight: 800,
                            textAlign: 'center',
                            color: 'var(--accent-indigo)',
                            fontFamily: 'var(--font-heading)',
                            mb: 2,
                            minHeight: '3em',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}>
                            {product.name}
                          </Typography>

                          <Typography variant="body2" sx={{
                            color: 'var(--text-secondary)',
                            textAlign: 'center',
                            mb: 4,
                            flexGrow: 1,
                            lineHeight: 1.6
                          }}>
                            {product.description || 'Enterprise module for high-availability performance.'}
                          </Typography>

                          <EstuateButton
                            variant="outlined"
                            fullWidth
                            onClick={() => {
                              setSelectedProduct(product);
                              setDrawerOpen(true);
                            }}
                            endIcon={<ArrowRight size={18} />}
                            sx={{
                              color: 'black',
                              borderColor: 'black',
                              mt: 'auto',
                              '&:hover': {
                                borderColor: 'black',
                                bgcolor: 'rgba(0, 0, 0, 0.05)'
                              }
                            }}
                          >
                            View Tiers
                          </EstuateButton>
                        </Box>
                      </Paper>
                    </Fade>
                  </Grid>
                ))}
              </Grid>

              {/* Product Details Drawer */}
              <Drawer
                anchor="right"
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                PaperProps={{
                  sx: {
                    width: { xs: '100%', sm: 480 },
                    bgcolor: 'var(--bg-slate)',
                    p: 0
                  }
                }}
              >
                {selectedProduct && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    {/* Drawer Header */}
                    <Box sx={{
                      p: 4,
                      bgcolor: '#FFFFFF',
                      borderBottom: '1px solid var(--border-glass)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start'
                    }}>
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <Box sx={{
                          p: 1.5,
                          borderRadius: '12px',
                          bgcolor: 'rgba(196, 18, 48, 0.05)',
                          color: 'var(--accent-indigo)',
                          height: 'fit-content'
                        }}>
                          <Package size={24} />
                        </Box>
                        <Box>
                          <Typography variant="h5" sx={{ fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', mb: 0.5 }}>
                            {selectedProduct.name}
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                            Product Configuration
                          </Typography>
                        </Box>
                      </Box>
                      <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: 'var(--text-secondary)' }}>
                        <X size={24} />
                      </IconButton>
                    </Box>

                    {/* Drawer Content */}
                    <Box sx={{ p: 4, overflowY: 'auto', flexGrow: 1 }}>
                      <Box sx={{ mb: 4 }}>
                        <Typography variant="overline" sx={{ color: 'var(--text-secondary)', fontWeight: 700, letterSpacing: '0.1em', display: 'block', mb: 2 }}>
                          ABOUT THIS MODULE
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'var(--text-primary)', lineHeight: 1.7 }}>
                          {selectedProduct.description || 'This enterprise-grade module provides scalable infrastructure and high-availability services for your mission-critical applications.'}
                        </Typography>
                      </Box>

                      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Layers size={18} color="var(--accent-indigo)" />
                        <Typography variant="h6" sx={{ color: 'var(--accent-indigo)', fontWeight: 800 }}>
                          Available Tiers
                        </Typography>
                      </Box>

                      <Stack spacing={2}>
                        {selectedProduct.productRatePlans?.map((plan) => (
                          <Paper
                            key={plan.id}
                            sx={{
                              p: 0,
                              overflow: 'hidden',
                              borderRadius: '12px',
                              border: '1px solid var(--border-glass)',
                              boxShadow: 'none'
                            }}
                          >
                            <PlanSummary plan={plan} />
                          </Paper>
                        ))}
                      </Stack>
                    </Box>

                    {/* Drawer Footer */}
                    <Box sx={{ p: 3, borderTop: '1px solid var(--border-glass)', bgcolor: '#FFFFFF', textAlign: 'center' }}>
                      <Button onClick={() => setDrawerOpen(false)} sx={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                        Close Panel
                      </Button>
                    </Box>
                  </Box>
                )}
              </Drawer>
            </>
          )}
        </Container>

        {/* Subscription Confirmation Dialog */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          PaperProps={{
            sx: {
              borderRadius: 'var(--radius-panel)',
              bgcolor: '#FFFFFF',
              /* gradient removed */
              border: '1px solid var(--border-glass)',
              p: 2,
              width: 420,
              boxShadow: '0 24px 48px -12px rgba(0,0,0,0.5)'
            }
          }}
        >
          <DialogTitle sx={{
            fontWeight: 800,
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-heading)',
            fontSize: '1.5rem',
            px: 4,
            pt: 4
          }}>
            Secure Activation
          </DialogTitle>
          <DialogContent sx={{ px: 4, py: 3 }}>
            <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 4 }}>
              Initialize new service instance for your enterprise profile.
            </Typography>

            <Box sx={{
              bgcolor: 'rgba(196, 18, 48, 0.05)',
              p: 2.5,
              borderRadius: 'var(--radius-card)',
              border: '1px solid rgba(196, 18, 48, 0.1)',
              mb: 4
            }}>
              <Typography variant="caption" sx={{ color: 'var(--accent-indigo)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>SELECTED TIER</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'var(--text-primary)', mt: 0.5 }}>{selectedPlan?.name}</Typography>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'var(--text-secondary)', display: 'block', mb: 1.5, letterSpacing: '0.05em' }}>ACTIVATION GO-LIVE DATE</Typography>
              <TextField
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Calendar size={18} color="var(--text-secondary)" />
                    </InputAdornment>
                  )
                }}
                sx={{
                  width: '210px',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                    bgcolor: '#fff',
                    '& input::-webkit-calendar-picker-indicator': {
                      cursor: 'pointer',
                      width: '40px',
                      height: '100%',
                      position: 'absolute',
                      right: 0,
                      top: 0,
                      opacity: 0,
                      zIndex: 1
                    }
                  }
                }}
              />
            </Box>

            <Box sx={{
              p: 2,
              borderRadius: 'var(--radius-item)',
              bgcolor: 'var(--bg-slate)',
              border: '1px solid var(--border-glass)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mt: 2
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Clock size={16} color="var(--accent-indigo)" />
                <Typography variant="body2" sx={{ color: 'var(--text-primary)', fontWeight: 700 }}>Continuous Renewal</Typography>
              </Box>
              <Switch
                checked={autoRenew}
                onChange={(e) => setAutoRenew(e.target.checked)}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--accent-indigo)' },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: 'var(--accent-indigo)' }
                }}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 4, pt: 0, gap: 1 }}>
            <Button
              onClick={() => setOpenDialog(false)}
              sx={{ color: 'var(--text-secondary)', textTransform: 'none', fontWeight: 600 }}
            >
              Back
            </Button>
            <EstuateButton
              onClick={() => handleConfirmSubscription()}
              disabled={processing}
              sx={{ flexGrow: 1 }}
            >
              {processing ? 'Processing Securely...' : 'Confirm Activation'}
            </EstuateButton>
          </DialogActions>
        </Dialog>

        <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
          <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%', borderRadius: 2 }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Box >
  );
};

export default Pricing;