import React, { useState, useEffect } from "react";
import { client } from "../../actions/index";
import { normalizePaymentData } from "../../utils/paymentMapper";
import Sidebar from "../reusablecomponents/sidebar";
import EstuateButton from "../reusablecomponents/EstuateButton";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Container,
  Skeleton,
  Chip,
  Fade,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Snackbar,
  Alert,
  CircularProgress,
  Checkbox,
  ListItemText,
  InputAdornment,
  Tooltip,
  IconButton
} from "@mui/material";
import {
  CreditCard, Calendar, CheckCircle2, AlertCircle, Clock, Hash, Wallet,
  PlusCircle, ChevronRight, Receipt, TrendingUp, Activity, BarChart3, ShieldCheck,
  RotateCcw, DollarSign, RefreshCw
} from 'lucide-react';

import { useLocation } from "react-router-dom";
import { useNotifications } from "../../context/NotificationContext";

const PaymentDetails = () => {
  const location = useLocation();
  const { fetchAlerts } = useNotifications();
  const [payments, setPayments] = useState([]);
  const [rows, setRows] = useState("5");
  const [loading, setLoading] = useState(true);

  const activeClient = (localStorage.getItem('activeClient') || 'zuora').toLowerCase();
  const isMaxio = activeClient === 'maxio';

  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [unpaidInvoices, setUnpaidInvoices] = useState([]);
  const [selectedMethod, setSelectedMethod] = useState('');
  const [selectedInvoices, setSelectedInvoices] = useState([]);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [processing, setProcessing] = useState(false);

  // Refund State
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [selectedPaymentForRefund, setSelectedPaymentForRefund] = useState(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundProcessing, setRefundProcessing] = useState(false);

  // Snackbar State
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');

  useEffect(() => {
    fetchPayments();
  }, [rows]); // Re-fetch when rows per page changes

  useEffect(() => {
    if (location.state?.autoProcess && !isMaxio) {
      handleCreatePaymentClick();
      // Clean up state so it doesn't re-trigger on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const fetchPayments = () => {
    setLoading(true);
    const activeClient = localStorage.getItem('activeClient') || 'zuora';
    const clientAccounts = JSON.parse(localStorage.getItem('clientAccounts') || '{}');
    let accountId = null;

    if (clientAccounts[activeClient]) {
      const acc = clientAccounts[activeClient];
      accountId = acc.accountNumber || acc.accountId || acc;
    }

    if (!accountId) {
      accountId = localStorage.getItem('accountId');
    }

    if (!accountId) {
      console.error("No accountId found for current plan");
      setLoading(false);
      return;
    }

    client.get(`/api/v1/${activeClient}/payment/getPayment/${accountId}`)
      .then((response) => {
        const normalizedPayments = normalizePaymentData(response.data, activeClient);
        setPayments(normalizedPayments);
      })
      .catch(err => {
        console.error('Error fetching payments:', err);
      })
      .finally(() => setLoading(false));
  };

  const fetchPaymentMethods = async () => {
    const activeClient = localStorage.getItem('activeClient') || 'zuora';
    const clientAccounts = JSON.parse(localStorage.getItem('clientAccounts') || '{}');
    let accountId = null;
    if (clientAccounts[activeClient]) {
      const acc = clientAccounts[activeClient];
      accountId = acc.accountNumber || acc.accountId || acc;
    } else {
      accountId = localStorage.getItem('accountId');
    }

    try {
      const res = await client.get(`/api/v1/${activeClient}/payment/getPaymentMethod/${accountId}`);
      if (res.data && res.data.statusCode === 200) {
        const data = res.data.data;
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
    }
  };

  const fetchUnpaidInvoices = async () => {
    const activeClient = localStorage.getItem('activeClient') || 'zuora';
    const clientAccounts = JSON.parse(localStorage.getItem('clientAccounts') || '{}');
    let accountId = null;
    if (clientAccounts[activeClient]) {
      const acc = clientAccounts[activeClient];
      accountId = acc.accountNumber || acc.accountId || acc;
    } else {
      accountId = localStorage.getItem('accountId');
    }

    try {
      const res = await client.get(`/api/v1/${activeClient}/invoice/getInvoice/${accountId}`);
      if (res.data && res.data.statusCode === 200) {
        const invs = (res.data.data.invoices || []).filter(inv => inv.balance > 0);
        setUnpaidInvoices(invs);
      }
    } catch (err) {
      console.error("Error fetching unpaid invoices:", err);
    }
  };

  const handleCreatePaymentClick = () => {
    fetchPaymentMethods();
    fetchUnpaidInvoices();
    setPaymentDialogOpen(true);
  };

  const handleInvoiceChange = (e) => {
    const invIds = e.target.value;
    setSelectedInvoices(invIds);

    // Sum balances of all selected invoices
    const totalBalance = unpaidInvoices
      .filter(inv => invIds.includes(inv.id))
      .reduce((sum, inv) => sum + (inv.balance || 0), 0);

    setPaymentAmount(totalBalance.toFixed(2));
  };

  const executePayment = async () => {
    if (!selectedMethod || selectedInvoices.length === 0 || !paymentAmount) {
      showSnackbar("Please select a method, at least one invoice, and amount", "error");
      return;
    }

    setProcessing(true);
    const activeClient = localStorage.getItem('activeClient') || 'zuora';
    const clientAccounts = JSON.parse(localStorage.getItem('clientAccounts') || '{}');
    let accountId = null;
    if (clientAccounts[activeClient]) {
      const acc = clientAccounts[activeClient];
      accountId = acc.accountId || acc.accountNumber || acc;
    } else {
      accountId = localStorage.getItem('accountId');
    }

    const payload = {
      accountId: accountId,
      type: "Electronic",
      paymentMethodId: selectedMethod,
      amount: parseFloat(paymentAmount),
      currency: "USD",
      invoices: unpaidInvoices
        .filter(inv => selectedInvoices.includes(inv.id))
        .map(inv => ({
          invoiceId: inv.id,
          amount: inv.balance // Apportion full balance to each invoice
        }))
    };

    try {
      const res = await client.post(`/api/v1/${activeClient}/payment/createPayment`, payload);
      if (res.data && res.data.statusCode === 200) {
        showSnackbar("Payment processed successfully!", "success");
        setPaymentDialogOpen(false);
        fetchPayments(); // Refresh list
        fetchAlerts(); // Refresh notifications
      } else {
        const msg = res.data?.message || "Payment failed";
        showSnackbar(msg, "error");
      }
    } catch (err) {
      console.error("Error executing payment:", err);
      showSnackbar("Failed to process payment", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleRefundClick = (payment) => {
    setSelectedPaymentForRefund(payment);
    // Remaining amount calculation logic matching the table column
    const paidAmount = parseFloat(payment.amount || 0);
    const appliedAmount = (payment.paidInvoices || []).reduce((sum, inv) => sum + parseFloat(inv.appliedPaymentAmount || 0), 0);

    setRefundAmount(appliedAmount.toFixed(2));
    setRefundDialogOpen(true);
  };

  const executeRefund = async () => {
    if (!refundAmount || parseFloat(refundAmount) <= 0) {
      showSnackbar("Please enter a valid refund amount", "error");
      return;
    }

    setRefundProcessing(true);
    const activeClient = localStorage.getItem('activeClient') || 'zuora';

    const clientAccounts = JSON.parse(localStorage.getItem('clientAccounts') || '{}');
    const acc = clientAccounts[activeClient];
    const accountNumber = acc?.accountNumber || acc?.accountId || localStorage.getItem('accountId') || "UNKNOWN";

    const payload = {
      paymentKey: selectedPaymentForRefund.paymentNumber,
      totalAmount: parseFloat(refundAmount),
      type: "Electronic",
      existingAccountNumber: accountNumber
    };

    try {
      const res = await client.post(`/api/v1/approval/saveDetails`, payload);
      if (res.data && (res.data.statusCode === 200 || res.data.success || res.status === 200)) {
        showSnackbar("Refund request sent for approval!", "success");
        setRefundDialogOpen(false);
        fetchPayments(); // Refresh list
      } else {
        const msg = res.data?.message || "Refund failed";
        showSnackbar(msg, "error");
      }
    } catch (err) {
      console.error("Error executing refund:", err);
      showSnackbar("Failed to process refund", "error");
    } finally {
      setRefundProcessing(false);
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  // Aggregates for Vitals
  const totalPaid = payments
    .filter(p => (p.status || '').toLowerCase().includes('processed'))
    .reduce((acc, p) => acc + parseFloat(p.amount || 0), 0);

  const pendingAmount = payments
    .filter(p => (p.status || '').toLowerCase().includes('pending'))
    .reduce((acc, p) => acc + parseFloat(p.amount || 0), 0);

  const processedCount = payments.filter(p => (p.status || '').toLowerCase().includes('processed')).length;
  const successRate = payments.length > 0 ? Math.round((processedCount / payments.length) * 100) : 100;

  const getStatusChip = (status) => {
    const s = (status || '').toLowerCase();
    const isSuccess = s.includes('processed') || s.includes('success');
    const isError = s.includes('error') || s.includes('failed');
    const isPending = s.includes('pending');

    return (
      <Box sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.8,
        px: 1.5,
        py: 0.5,
        borderRadius: '20px',
        fontSize: '0.75rem',
        fontWeight: 700,
        letterSpacing: '0.02em',
        textTransform: 'uppercase',
        bgcolor: isSuccess ? 'rgba(46, 204, 113, 0.1)' :
          isError ? 'rgba(231, 76, 60, 0.1)' :
            isPending ? 'rgba(241, 196, 15, 0.1)' : 'rgba(0, 0, 0, 0.05)',
        color: isSuccess ? 'var(--accent-mint)' :
          isError ? '#e74c3c' :
            isPending ? '#f59e0b' : 'var(--text-secondary)',
        border: `1px solid ${isSuccess ? 'rgba(46, 204, 113, 0.2)' : 'rgba(0, 0, 0, 0.05)'}`,
        backdropFilter: 'blur(4px)'
      }}>
        {isSuccess && <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--accent-mint)', boxShadow: '0 0 8px var(--accent-mint)' }} />}
        {status}
      </Box>
    );
  };

  const VitalsCard = ({ label, value, icon: Icon, trend, color = 'var(--accent-mint)' }) => (
    <Box
      className="estuate-card"
      sx={{
        flex: 1,
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        minWidth: '240px',
        /* Class handles visuals */
      }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box sx={{ p: 1, borderRadius: '12px', bgcolor: `${color}10`, color: color }}>
          <Icon size={20} />
        </Box>
        {trend && (
          <Typography variant="caption" sx={{ color: 'var(--accent-mint)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <TrendingUp size={12} /> {trend}
          </Typography>
        )}
      </Box>
      <Box sx={{ mt: 1 }}>
        <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </Typography>
        <Typography sx={{ color: 'var(--text-primary)', fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
          {value}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', bgcolor: '#F8FAFC', minHeight: '100vh', fontFamily: 'Inter' }}>
      <Sidebar color="Payment Details" />
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, width: '100%' }}>
        <Container maxWidth="xl" sx={{ m: 0, p: 0 }}>
          <Fade in={true} timeout={800}>
            <Box>
              {/* Header Section */}
              <Box sx={{ mb: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h4" sx={{
                    fontWeight: 800,
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-heading)',
                    letterSpacing: '-0.02em',
                    mb: 0.5
                  }}>
                    Transaction Intelligence
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                      Audited flow of capital and settlements
                    </Typography>
                    <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'var(--accent-mint)' }} />
                    <Typography variant="body2" sx={{ color: 'var(--accent-mint)', fontWeight: 700, letterSpacing: '0.02em' }}>
                      {successRate}% SETTLEMENT SUCCESS
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 2 }}>
                  {!isMaxio && (
                    <EstuateButton
                      startIcon={<PlusCircle size={18} />}
                      onClick={handleCreatePaymentClick}
                    >
                      Process Payment
                    </EstuateButton>
                  )}
                  <FormControl size="small">
                    <Select
                      value={rows}
                      onChange={(e) => setRows(e.target.value)}
                      sx={{
                        borderRadius: 'var(--radius-item)',
                        bgcolor: '#FFFFFF',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-heading)',
                        fontWeight: 600,
                        fontSize: '0.875rem',
                        '& .MuiOutlinedInput-notchedOutline': { border: '1px solid var(--border-glass)' },
                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--text-muted)' },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--accent-indigo) !important', borderWidth: '1px' },
                        '& .MuiSvgIcon-root': { color: 'var(--text-secondary)' }
                      }}
                    >
                      <MenuItem value="5">Show 5</MenuItem>
                      <MenuItem value="10">Show 10</MenuItem>
                      <MenuItem value="25">Show 25</MenuItem>
                    </Select>
                  </FormControl>
                  <EstuateButton
                    startIcon={<RefreshCw size={18} />}
                    onClick={() => fetchPayments()}
                  >
                    Refresh
                  </EstuateButton>
                </Box>
              </Box>

              {/* Vitals Strip */}
              <Box sx={{ display: 'flex', gap: 3, mb: 5, overflowX: 'auto', pb: 1 }}>
                <VitalsCard
                  label="Total Liquidated"
                  value={loading ? '-' : `$${totalPaid.toLocaleString()}`}
                  icon={ShieldCheck}
                  color="var(--accent-mint)"
                />
                <VitalsCard
                  label="Pending Clearance"
                  value={loading ? '-' : `$${pendingAmount.toLocaleString()}`}
                  icon={Clock}
                  color="#F59E0B"
                />
                <VitalsCard
                  label="Settlement Velocity"
                  value={loading ? '-' : `${successRate}%`}
                  icon={Activity}
                  trend="+2.1%"
                  color="#3498db"
                />
                <VitalsCard
                  label="Gross Contribution"
                  value={loading ? '-' : `$${(totalPaid + pendingAmount).toLocaleString()}`}
                  icon={BarChart3}
                  color="#9b59b6"
                />
              </Box>

              {/* Table Container */}
              <TableContainer component={Paper} className="estuate-card" sx={{
                // Explicit height control
                height: '600px',
                minHeight: '400px',
                overflowY: 'auto',
                /* Class handles visuals */

                // Custom Scrollbar
                '&::-webkit-scrollbar': {
                  width: '8px',
                  height: '8px',
                },
                '&::-webkit-scrollbar-track': {
                  background: 'rgba(0, 0, 0, 0.05)',
                  borderRadius: '4px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: 'rgba(0, 0, 0, 0.2)',
                  borderRadius: '4px',
                  '&:hover': {
                    background: 'rgba(0, 0, 0, 0.3)',
                  },
                },
              }}>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                      {[
                        { id: 'reference', label: 'Reference', width: isMaxio ? '25%' : '20%' },
                        { id: 'value', label: 'Value', width: isMaxio ? '20%' : '12%' },
                        { id: 'date', label: 'Commit Date', width: isMaxio ? '20%' : '15%' },
                        { id: 'category', label: 'Category', width: isMaxio ? '20%' : '12%' },
                        // { id: 'remaining', label: 'Applied Amount', width: isMaxio ? '20%' : '12%' },
                        ...(!isMaxio ? [{ id: 'invoices', label: 'Allocated Invoices', width: '20%' }] : []),
                        { id: 'status', label: 'Status', width: isMaxio ? '15%' : '10%' },
                        ...(!isMaxio ? [{ id: 'actions', label: 'Actions', width: '10%' }] : []),
                      ].map((head) => (
                        <TableCell key={head.id} sx={{
                          width: head.width,
                          bgcolor: 'var(--bg-slate) !important',
                          borderBottom: '1px solid var(--border-glass)',
                          py: 2.5,
                          px: 3,
                          zIndex: 10
                        }}>
                          <Typography sx={{
                            color: 'var(--text-secondary)',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            fontFamily: 'var(--font-body)'
                          }}>
                            {head.label}
                          </Typography>
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? [...Array(5)].map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={isMaxio ? 5 : 7}><Skeleton variant="rectangular" height={60} sx={{ bgcolor: 'rgba(0,0,0,0.06)', borderRadius: '12px', my: 1 }} /></TableCell>
                      </TableRow>
                    )) : payments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={isMaxio ? 5 : 7} align="center" sx={{ py: 10 }}>
                          <Box sx={{ opacity: 0.5, mb: 2 }}><Receipt size={48} color="var(--text-secondary)" /></Box>
                          <Typography variant="body1" sx={{ color: 'var(--text-secondary)', fontWeight: 500 }}>No transaction ledgers found.</Typography>
                        </TableCell>
                      </TableRow>
                    ) : payments.slice(0, parseInt(rows)).map((row, index) => (
                      <TableRow key={index} sx={{
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                        transition: 'background 0.2s'
                      }}>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Box sx={{ p: 1, borderRadius: '8px', bgcolor: 'rgba(99, 102, 241, 0.1)', color: '#6366F1' }}>
                              <Hash size={14} />
                            </Box>
                            <Typography sx={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.9rem' }}>
                              {row.paymentNumber || 'TRX-RAW'}
                            </Typography>
                          </Box>
                        </TableCell>

                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Typography sx={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.95rem' }}>
                            ${parseFloat(row.amount || 0).toFixed(2)}
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Calendar size={14} color="var(--text-secondary)" />
                            {row.effectiveDate}
                          </Box>
                        </TableCell>

                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Chip
                            label={row.type || 'Unknown'}
                            size="small"
                            sx={(() => {
                              const type = (row.type || '').toLowerCase();
                              const isPayment = type.includes('payment');
                              const color = isPayment ? '#10B981' : '#F59E0B'; // Vibrant Emerald for Payment, Amber for Charge
                              return {
                                bgcolor: isPayment ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                                color: color,
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                height: 26,
                                border: `1px solid ${color}40`,
                                borderRadius: '8px',
                                letterSpacing: '0.02em'
                              };
                            })()}
                          />
                        </TableCell>

                        {/* <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Typography sx={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.9rem' }}>
                            ${(row.paidInvoices || []).reduce((sum, inv) => sum + parseFloat(inv.appliedPaymentAmount || 0), 0).toFixed(2)}
                          </Typography>
                        </TableCell> */}
                        {!isMaxio && (
                          <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {row.paidInvoices && row.paidInvoices.length > 0 ? row.paidInvoices.map((inv, idx) => (
                                <Box key={idx} sx={{
                                  px: 1, py: 0.2, borderRadius: '4px',
                                  bgcolor: 'rgba(255,255,255,0.05)',
                                  border: '1px solid rgba(255,255,255,0.1)',
                                  color: 'var(--text-secondary)',
                                  fontSize: '0.7rem',
                                  fontWeight: 600
                                }}>
                                  {inv.invoiceNumber}
                                </Box>
                              )) : (
                                <Typography variant="caption" sx={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Unallocated</Typography>
                              )}
                            </Box>
                          </TableCell>
                        )}

                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          {getStatusChip(row.status)}
                        </TableCell>

                        {!isMaxio && (
                          <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <Tooltip title="Refund Transaction">
                              <IconButton
                                onClick={() => handleRefundClick(row)}
                                sx={{
                                  color: 'var(--text-secondary)',
                                  '&:hover': { color: '#EF4444', bgcolor: 'rgba(239, 68, 68, 0.1)' }
                                }}
                              >
                                <RotateCcw size={16} />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        )}


                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Fade>
        </Container>
      </Box>

      <Dialog
        open={paymentDialogOpen}
        onClose={() => setPaymentDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 'var(--radius-card)',
            bgcolor: '#FFFFFF',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--shadow-card)',
            p: 1
          }
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.5, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
          <Wallet color="var(--accent-indigo)" size={24} /> Settlement Control
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 4 }}>
            Authorize a manual settlement for outstanding liabilities.
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'var(--text-secondary)', display: 'block', mb: 1, letterSpacing: '0.05em' }}>FUNDING SOURCE</Typography>
              <FormControl fullWidth>
                <Select
                  value={selectedMethod}
                  onChange={e => setSelectedMethod(e.target.value)}
                  sx={{
                    borderRadius: '8px',
                    bgcolor: '#fff',
                    color: 'var(--text-primary)',
                    fontFamily: 'Inter',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-glass)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--accent-indigo)' },
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        bgcolor: '#fff',
                        border: '1px solid var(--border-glass)',
                        '& .MuiMenuItem-root': {
                          color: 'var(--text-primary)',
                          fontFamily: 'Inter',
                          '&:hover': { bgcolor: '#F8FAFC' }
                        }
                      }
                    }
                  }}
                >
                  <MenuItem value="" disabled sx={{ color: 'var(--text-muted) !important' }}>Select Payment Method</MenuItem>
                  {paymentMethods.map(m => {
                    let label = "";
                    if (m.cardNumber) {
                      label = `${m.creditCardType || 'Card'} •••• ${m.cardNumber.slice(-4)}`;
                    } else if (m.bankAccountNumber) {
                      label = `${m.bankName || 'Bank'} •••• ${m.bankAccountNumber.slice(-4)}`;
                    } else if (m.paypalEmail) {
                      label = `PayPal - ${m.paypalEmail}`;
                    } else {
                      label = `${m.type || 'Payment Method'} - ${m.id.slice(-4)}`;
                    }

                    if (m.isDefault) {
                      label += " (default)";
                    }

                    return (
                      <MenuItem key={m.id} value={m.id}>
                        {label}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'var(--text-secondary)', display: 'block', mb: 1, letterSpacing: '0.05em' }}>TARGET INVOICES</Typography>
              <FormControl fullWidth>
                <Select
                  multiple
                  value={selectedInvoices}
                  onChange={handleInvoiceChange}
                  sx={{
                    borderRadius: '8px',
                    bgcolor: '#fff',
                    color: 'var(--text-primary)',
                    fontFamily: 'Inter',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-glass)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--accent-indigo)' },
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        bgcolor: '#fff',
                        border: '1px solid var(--border-glass)',
                        '& .MuiMenuItem-root': {
                          color: 'var(--text-primary)',
                          fontFamily: 'Inter',
                          '&:hover': { bgcolor: '#F8FAFC' }
                        }
                      }
                    }
                  }}
                  renderValue={(selected) => {
                    if (selected.length === 0) return <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.9rem', opacity: 0.5 }}>Choose invoices</Typography>;
                    return <Typography sx={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600 }}>{selected.length} Selected</Typography>;
                  }}
                >
                  {unpaidInvoices.map(inv => (
                    <MenuItem key={inv.id} value={inv.id}>
                      <Checkbox
                        checked={selectedInvoices.indexOf(inv.id) > -1}
                        sx={{ color: 'var(--border-glass)', '&.Mui-checked': { color: 'var(--accent-indigo)' } }}
                      />
                      <ListItemText
                        primary={<Typography sx={{ fontWeight: 700, color: 'var(--text-primary)' }}>{inv.invoiceNumber}</Typography>}
                        secondary={<Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>Balance: ${inv.balance.toFixed(2)}</Typography>}
                      />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'var(--text-secondary)', display: 'block', mb: 1, letterSpacing: '0.05em' }}>SETTLEMENT AMOUNT</Typography>
              <TextField
                fullWidth
                type="number"
                value={paymentAmount}
                onChange={e => setPaymentAmount(e.target.value)}
                placeholder="0.00"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Typography sx={{ color: 'var(--accent-indigo)', fontWeight: 800, ml: 1 }}>$</Typography>
                    </InputAdornment>
                  ),
                  sx: {
                    borderRadius: '8px',
                    bgcolor: '#fff',
                    color: 'var(--text-primary)',
                    fontFamily: 'Inter',
                    fontSize: '1rem',
                    fontWeight: 600,
                  }
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    transition: 'all 0.2s ease',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-glass)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--accent-indigo)' },
                  }
                }}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 4, gap: 1 }}>
          <Button onClick={() => setPaymentDialogOpen(false)} sx={{ color: 'var(--text-secondary)', textTransform: 'none', fontWeight: 600 }}>Cancel</Button>
          <EstuateButton
            onClick={executePayment}
            disabled={processing || !selectedMethod || selectedInvoices.length === 0 || !paymentAmount}
            sx={{ px: 4 }}
          >
            {processing ? <CircularProgress size={20} color="inherit" /> : 'Authorize Settlement'}
          </EstuateButton>
        </DialogActions>
      </Dialog>

      <Dialog
        open={refundDialogOpen}
        onClose={() => !refundProcessing && setRefundDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 'var(--radius-card)',
            bgcolor: '#FFFFFF',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--shadow-card)',
            p: 1
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.5, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
          <RotateCcw color="#EF4444" size={24} /> Initiate Refund
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
            Reversing settlement for <strong>{selectedPaymentForRefund?.paymentNumber}</strong>.
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: '#F8FAFC', border: '1px solid var(--border-glass)' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" sx={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Original Amount</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>${parseFloat(selectedPaymentForRefund?.amount || 0).toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" sx={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Available for Refund</Typography>
                <Typography variant="body2" sx={{ fontWeight: 800, color: 'var(--accent-mint)' }}>
                  ${(selectedPaymentForRefund?.paidInvoices || []).reduce((sum, inv) => sum + parseFloat(inv.appliedPaymentAmount || 0), 0).toFixed(2)}
                </Typography>
              </Box>
            </Box>

            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'var(--text-secondary)', display: 'block', mb: 1, letterSpacing: '0.05em' }}>REFUND DISBURSEMENT</Typography>
              <TextField
                fullWidth
                type="number"
                value={refundAmount}
                onChange={e => setRefundAmount(e.target.value)}
                placeholder="0.00"
                autoFocus
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Typography sx={{ color: '#EF4444', fontWeight: 800, ml: 1 }}>$</Typography>
                    </InputAdornment>
                  ),
                  sx: {
                    borderRadius: '8px',
                    bgcolor: '#fff',
                    color: 'var(--text-primary)',
                    fontFamily: 'Inter',
                    fontSize: '1rem',
                    fontWeight: 600,
                  }
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-glass)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#EF4444' },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#EF4444' },
                  }
                }}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 4, gap: 1 }}>
          <Button onClick={() => setRefundDialogOpen(false)} disabled={refundProcessing} sx={{ color: 'var(--text-secondary)', textTransform: 'none', fontWeight: 600 }}>Cancel</Button>
          <Button
            onClick={executeRefund}
            disabled={refundProcessing || !refundAmount || parseFloat(refundAmount) <= 0}
            variant="contained"
            sx={{
              bgcolor: '#EF4444',
              color: '#fff',
              fontWeight: 700,
              px: 4,
              borderRadius: '8px',
              textTransform: 'none',
              '&:hover': { bgcolor: '#DC2626' },
              '&.Mui-disabled': { bgcolor: 'rgba(239, 68, 68, 0.3)', color: 'rgba(255, 255, 255, 0.5)' }
            }}
          >
            {refundProcessing ? <CircularProgress size={20} color="inherit" /> : 'Execute Refund'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} sx={{ width: '100%', borderRadius: 2 }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box >
  );
};

const inputStyle = {
  width: '100%',
  padding: '12px 16px',
  borderRadius: '12px',
  border: '1px solid var(--border-glass)',
  backgroundColor: 'rgba(255,255,255,0.05)', // Fixed: Use backgroundColor for raw HTML elements if still used
  color: 'white',
  fontFamily: 'var(--font-body)',
  fontSize: '0.9rem',
  boxSizing: 'border-box',
  outline: 'none',
  transition: 'border-color 0.2s',
  '&:focus': { borderColor: 'var(--accent-mint)' }
};

export default PaymentDetails;