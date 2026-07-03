import React, { useState, useEffect } from 'react';
import Sidebar from '../reusablecomponents/sidebar';
import { client } from '../../actions/index';
import { normalizeInvoiceData } from '../../utils/invoiceMapper';
import EstuateButton from '../reusablecomponents/EstuateButton';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Skeleton,
  Box,
  Container,
  Chip,
  Fade,
  MenuItem,
  Select,
  FormControl,
  IconButton,
  Tooltip,
  Button,
  Snackbar,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Switch,
  TextField,
  InputAdornment,
  Checkbox,
  ListItemText
} from '@mui/material';
import {
  FileText, Calendar, Download, CheckCircle2, Clock, AlertCircle, FileSearch,
  TrendingUp, Activity, BarChart3, ShieldCheck, DollarSign, Zap, CreditCard, RotateCcw, RefreshCw
} from 'lucide-react';

import { useLocation } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';

const TransactionHistory = () => {
  const location = useLocation();
  const { fetchAlerts } = useNotifications();
  const hasTriggeredAutoPay = React.useRef(false);
  const [invoices, setInvoices] = useState([]);
  const [rows, setRows] = useState("5");
  const [loading, setLoading] = useState(true);
  const [billRunDialogOpen, setBillRunDialogOpen] = useState(false);
  const [billRunData, setBillRunData] = useState(null);
  const [billRunInvoiceDate, setBillRunInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [billRunTargetDate, setBillRunTargetDate] = useState(new Date().toISOString().split('T')[0]);
  const [processingBill, setProcessingBill] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  // Maxio Payment State
  const [makePaymentDialogOpen, setMakePaymentDialogOpen] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);

  // Maxio Refund State
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundMemo, setRefundMemo] = useState('');
  const [processingRefund, setProcessingRefund] = useState(false);

  useEffect(() => {
    fetchInvoices();
  }, [rows]);

  useEffect(() => {
    if (!loading && location.state?.autoPayInvoiceId && invoices.length > 0 && !hasTriggeredAutoPay.current) {
      const targetInv = invoices.find(inv => inv.id === location.state.autoPayInvoiceId);
      // Only trigger if found AND still has a balance
      if (targetInv && parseFloat(targetInv.balance || targetInv.dueAmount || 0) > 0) {
        hasTriggeredAutoPay.current = true;
        handleMakePaymentClick(targetInv);
        // Clear state to prevent repeat triggers on manual browser refresh
        window.history.replaceState({}, document.title);
      }
    }
  }, [loading, invoices, location.state]);

  const fetchInvoices = () => {
    setLoading(true);
    const activeClient = localStorage.getItem('activeClient') || 'zuora';
    const clientAccounts = JSON.parse(localStorage.getItem('clientAccounts') || '{}');

    let accountId = null;
    if (clientAccounts[activeClient]) {
      const accountData = clientAccounts[activeClient];
      accountId = accountData.accountNumber || accountData.accountId || accountData;
    }

    if (!accountId) {
      accountId = localStorage.getItem('accountId');
    }

    if (!accountId) {
      console.error("No accountId found for invoice history");
      setLoading(false);
      return;
    }

    client.get(`/api/v1/${activeClient}/invoice/getInvoice/${accountId}`)
      .then((response) => {
        const normalizedInvoices = normalizeInvoiceData(response.data, activeClient);
        setInvoices(normalizedInvoices);
      })
      .catch(err => {
        console.error('Error fetching invoices:', err);
      })
      .finally(() => setLoading(false));
  };

  // Aggregates for Vitals
  const totalOutstanding = invoices.reduce((acc, inv) => acc + parseFloat(inv.balance || 0), 0);
  const overdueAmount = invoices
    .filter(inv => (inv.status || '').toLowerCase() === 'overdue' || (inv.status || '').toLowerCase() === 'unpaid')
    .reduce((acc, inv) => acc + parseFloat(inv.balance || 0), 0);

  const paidCount = invoices.filter(i => (i.status || '').toLowerCase() === 'paid' || (i.status || '').toLowerCase() === 'posted').length;
  const integrityRate = invoices.length > 0 ? Math.round((paidCount / invoices.length) * 100) : 100;

  const handleBillRunClick = (row) => {
    setBillRunData({
      subscriptionNumber: row.subscriptionNumber || row.id,
      zuoraSubscriptionId: row.id,
      zuoraAccountId: row.accountId
    });
    setBillRunDialogOpen(true);
  };

  const executeBillRun = async () => {
    if (!billRunData) return;
    setProcessingBill(true);
    const payload = {
      name: `Ad-hoc Bill Run ${billRunData.zuoraSubscriptionId}`,
      invoiceDate: billRunInvoiceDate,
      targetDate: billRunTargetDate,
      autoPost: true,
      autoEmail: false,
      billRunFilters: [{
        accountId: billRunData.zuoraAccountId,
        subscriptionId: billRunData.zuoraSubscriptionId,
        filterType: "Subscription"
      }]
    };

    try {
      const response = await client.post('/api/v1/zuora/invoice/create', payload);
      if (response.data && response.data.statusCode === 200) {
        setSnackbarMessage("Bill run triggered successfully!");
        setSnackbarSeverity("success");
        setBillRunDialogOpen(false);
      } else {
        setSnackbarMessage(response.data?.message || "Failed to trigger bill run");
        setSnackbarSeverity("error");
      }
    } catch (err) {
      setSnackbarMessage("API error triggering bill run");
      setSnackbarSeverity("error");
    } finally {
      setProcessingBill(false);
      setSnackbarOpen(true);
    }
  };

  // Maxio Payment Logic
  const fetchMaxioPaymentMethods = async (customerId) => {
    if (!customerId) return;
    try {
      const response = await client.get(`/api/v1/maxio/payment/getPaymentMethod/${customerId}`);
      console.log("Maxio Payment Methods Response:", response.data);
      if (response.data && response.data.statusCode === 200) {
        const data = response.data.data;
        const methods = Array.isArray(data) ? data : (data.payment_profiles || [data]);
        console.log("Parsed Payment Methods:", methods);
        setPaymentMethods(methods.filter(m => m));
        // Auto-select first if available
        if (methods.length > 0) setSelectedPaymentMethod(methods[0].id);
      }
    } catch (err) {
      console.error("Error fetching payment methods:", err);
    }
  };

  const handleMakePaymentClick = (row) => {
    const activeClient = localStorage.getItem('activeClient') || 'zuora';
    const clientAccounts = JSON.parse(localStorage.getItem('clientAccounts') || '{}');

    // Robust ID retrieval matching fetchInvoices
    let customerId = null;
    if (clientAccounts[activeClient]) {
      const accountData = clientAccounts[activeClient];
      customerId = accountData.accountNumber || accountData.accountId || accountData;
    }

    if (!customerId) {
      customerId = localStorage.getItem('accountId');
    }

    console.log("Making payment for CustomerID:", customerId, "ActiveClient:", activeClient);

    if (!customerId) {
      setSnackbarMessage("Error: Could not determine customer ID.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }

    setSelectedInvoice(row);
    setPaymentAmount(row.balance); // Pre-fill balance
    setMakePaymentDialogOpen(true);
    fetchMaxioPaymentMethods(customerId);
  };

  const confirmMakePayment = async () => {
    if (!selectedPaymentMethod || !paymentAmount || !selectedInvoice) return;
    setProcessingPayment(true);

    const payload = {
      payment: {
        amount: parseFloat(paymentAmount).toFixed(2),
        memo: `Manual payment for invoice ${selectedInvoice.invoiceNumber}`,
        payment_profile_id: selectedPaymentMethod,
        applications: [
          {
            invoice_uid: selectedInvoice.id, // ID from mapped object
            amount: parseFloat(paymentAmount).toFixed(2)
          }
        ]
      }
    };

    try {
      const response = await client.post('/api/v1/maxio/payment/makePayment', payload);
      if (response.data && response.data.statusCode === 201) { // Check status code convention
        setSnackbarMessage("Payment processed successfully!");
        setSnackbarSeverity("success");
        setMakePaymentDialogOpen(false);
        fetchInvoices(); // Refresh list
        fetchAlerts(); // Refresh notifications
      } else {
        setSnackbarMessage("Payment failed. Please try again.");
        setSnackbarSeverity("error");
      }
    } catch (err) {
      console.error("Payment error:", err);
      setSnackbarMessage("An error occurred processing payment.");
      setSnackbarSeverity("error");
    } finally {
      setProcessingPayment(false);
      setSnackbarOpen(true);
    }
  };

  const handleRefundClick = (row) => {
    setSelectedInvoice(row);
    // Use settledAmount as calculated by mapper (Gross - Due - Refunded)
    // This represents the max amount that can still be refunded
    const maxRefundable = parseFloat(row.settledAmount || 0);
    setRefundAmount(maxRefundable.toFixed(2));
    setRefundMemo('');
    setRefundDialogOpen(true);
  };

  const confirmRefund = () => {
    if (!selectedInvoice || !refundAmount) return;

    const maxAllowed = parseFloat(selectedInvoice.settledAmount || 0);
    const inputAmount = parseFloat(refundAmount);

    if (inputAmount > maxAllowed) {
      setSnackbarMessage(`Error: Refund amount cannot exceed the currently settled balance ($${maxAllowed.toFixed(2)})`);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }

    setProcessingRefund(true);

    const activeClient = localStorage.getItem('activeClient') || 'zuora';
    // Use uid for Maxio refund if available, otherwise invoiceNumber
    const invoiceId = selectedInvoice.uid || selectedInvoice.invoiceNumber;

    const payload = {
      refund: {
        amount: refundAmount,
        memo: refundMemo || `Refund for invoice ${selectedInvoice.invoiceNumber}`,
        external: true,
        apply_credit: true,
        void_invoice: false
      }
    };

    client.post(`/api/v1/${activeClient}/invoice/createRefund/${invoiceId}`, payload)
      .then((response) => {
        if (response.data && response.data.statusCode === 200) {
          setSnackbarMessage("Refund processed successfully!");
          setSnackbarSeverity("success");
          setRefundDialogOpen(false);
          fetchInvoices(); // Refresh the list
        } else {
          setSnackbarMessage(response.data?.message || "Failed to process refund");
          setSnackbarSeverity("error");
        }
      })
      .catch(err => {
        console.error('Error in confirmRefund:', err);
        setSnackbarMessage("API error processing refund.");
        setSnackbarSeverity("error");
      })
      .finally(() => {
        setProcessingRefund(false);
        setSnackbarOpen(true);
      });
  };

  const handleDownload = (invoiceNumber) => {
    // Dummy download logic as per previous implementation
    console.log("Downloading", invoiceNumber);
    setSnackbarMessage(`Downloading invoice ${invoiceNumber}...`);
    setSnackbarSeverity("info");
    setSnackbarOpen(true);
  };

  const getStatusChip = (status) => {
    const s = (status || '').toLowerCase();
    const isPaid = s === 'paid' || s === 'posted';
    const isOverdue = s === 'overdue' || s === 'unpaid';
    const isPending = s === 'pending';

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
        bgcolor: isPaid ? 'rgba(46, 204, 113, 0.1)' :
          isOverdue ? 'rgba(231, 76, 60, 0.1)' :
            isPending ? 'rgba(241, 196, 15, 0.1)' : 'rgba(255, 255, 255, 0.05)',
        color: isPaid ? 'var(--accent-mint)' :
          isOverdue ? '#e74c3c' :
            isPending ? '#f1c40f' : 'var(--text-secondary)',
        border: `1px solid ${isPaid ? 'rgba(46, 204, 113, 0.2)' : 'rgba(255, 255, 255, 0.1)'}`,
        backdropFilter: 'blur(4px)'
      }}>
        {isPaid && <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--accent-mint)', boxShadow: '0 0 8px var(--accent-mint)' }} />}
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

  const handleDownloadInvoice = async (invoice) => {
    const activeClient = (localStorage.getItem('activeClient') || 'zuora').toLowerCase();
    const isMaxio = activeClient === 'maxio';

    try {
      setSnackbarMessage("Downloading invoice...");
      setSnackbarSeverity("info");
      setSnackbarOpen(true);

      const downloadUrl = isMaxio
        ? `/api/v1/maxio/invoice/download/${invoice.id}.pdf`
        : `/api/v1/zuora/invoice/download/${invoice.id}`;

      const response = await client.get(downloadUrl, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${invoice.invoiceNumber || invoice.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

      setSnackbarMessage("Download complete");
      setSnackbarSeverity("success");
    } catch (error) {
      console.error("Download failed", error);
      setSnackbarMessage("Failed to download invoice");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchInvoices();
  };

  return (
    <Box sx={{ display: 'flex', bgcolor: 'var(--bg-midnight)', minHeight: '100vh', fontFamily: 'var(--font-body)' }}>
      <Sidebar color="Transaction History" />
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, width: '100%' }}>
        <Container maxWidth="xl" sx={{ m: 0, p: 0 }}>
          <Fade in={true} timeout={800}>
            <Box>
              {/* Header Section */}
              <Box sx={{ mb: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ mb: 4 }}>
                  <Typography variant="h4" sx={{
                    color: 'var(--text-primary)',
                    fontWeight: 800,
                    fontFamily: 'var(--font-heading)',
                    letterSpacing: '-0.02em',
                    mb: 1
                  }}>
                    Invoice Ledger
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                      Comprehensive audit of billing cycles
                    </Typography>
                    <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'var(--accent-mint)' }} />
                    <Typography variant="body2" sx={{ color: 'var(--accent-mint)', fontWeight: 700, letterSpacing: '0.02em' }}>
                      {integrityRate}% BILLING INTEGRITY
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 2 }}>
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
                    onClick={handleRefresh}
                  >
                    Refresh
                  </EstuateButton>
                </Box>
              </Box>

              {/* Vitals Strip */}
              <Box sx={{ display: 'flex', gap: 3, mb: 5, overflowX: 'auto', pb: 1 }}>
                <VitalsCard
                  label="Outstanding Balance"
                  value={loading ? '-' : `$${totalOutstanding.toLocaleString()}`}
                  icon={DollarSign}
                  color="#EF4444"
                />
                <VitalsCard
                  label="Overdue Recovery"
                  value={loading ? '-' : `$${overdueAmount.toLocaleString()}`}
                  icon={Activity}
                  color="#F59E0B"
                />
                <VitalsCard
                  label="Billing Integrity"
                  value={loading ? '-' : `${integrityRate}%`}
                  icon={ShieldCheck}
                  color="var(--accent-mint)"
                />
                <VitalsCard
                  label="Gross Revenue (Life)"
                  value={loading ? '-' : `$${invoices.reduce((a, b) => a + parseFloat(b.amount || 0), 0).toLocaleString()}`}
                  icon={TrendingUp}
                  color="#3498db"
                />
              </Box>

              <TableContainer component={Paper} className="estuate-card" sx={{
                /* Class handles visuals */
                overflow: 'auto',
                maxHeight: 'calc(100vh - 450px)'
              }}>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                      {[
                        { id: 'invoice', label: 'Invoice Identity', icon: <FileText size={16} /> },
                        { id: 'date', label: 'Billing date', icon: <Calendar size={16} /> },
                        { id: 'dueDate', label: 'Due Date', icon: <Clock size={16} /> },
                        { id: 'grossValue', label: 'Gross value', icon: <Activity size={16} /> },
                        { id: 'balance', label: 'Current Balance', icon: <DollarSign size={16} /> },
                        { id: 'status', label: 'Settlement', icon: <CheckCircle2 size={16} /> },
                        { id: 'action', label: 'Actions' }
                      ].map((head) => (
                        <TableCell key={head.id} sx={{
                          bgcolor: 'var(--bg-slate) !important', // Use solid background for sticky header
                          borderBottom: '1px solid var(--border-glass)',
                          py: 2.5,
                          px: 3,
                          zIndex: 10

                        }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {head.icon && <Box sx={{ color: 'var(--text-secondary)' }}>{head.icon}</Box>}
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
                            {head.id === 'status' && (
                              <Box sx={{ ml: 1 }}>
                                {/* Filter removed as per request */}
                              </Box>
                            )}
                          </Box>
                        </TableCell>

                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? [...Array(5)].map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={6}><Skeleton variant="rectangular" height={60} sx={{ bgcolor: 'rgba(0,0,0,0.06)', borderRadius: '12px', my: 1 }} /></TableCell>
                      </TableRow>
                    )) : invoices.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 10 }}>
                          <Box sx={{ opacity: 0.5, mb: 2 }}><FileSearch size={48} color="var(--text-secondary)" /></Box>
                          <Typography variant="body1" sx={{ color: 'var(--text-secondary)', fontWeight: 500 }}>No invoice ledgers discovered.</Typography>
                        </TableCell>
                      </TableRow>
                    ) : invoices.slice(0, parseInt(rows)).map((row, index) => (
                      <TableRow key={index} sx={{
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                        transition: 'background 0.2s'
                      }}>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Box sx={{ p: 1, borderRadius: '8px', bgcolor: 'rgba(99, 102, 241, 0.1)', color: '#6366F1' }}>
                              <FileText size={14} />
                            </Box>
                            <Typography sx={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.9rem' }}>
                              {row.invoiceNumber || 'INV-RAW'}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          {row.invoiceDate}
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          {row.dueDate}
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography sx={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.9rem' }}>
                              ${parseFloat(row.amount || 0).toFixed(2)}
                            </Typography>
                            {localStorage.getItem('activeClient')?.toLowerCase() === 'maxio' && parseFloat(row.refundedAmount || 0) > 0 && (
                              <Tooltip title={`Total Refunded: $${parseFloat(row.refundedAmount).toFixed(2)}`}>
                                <Box sx={{
                                  bgcolor: 'rgba(245, 158, 11, 0.15)',
                                  color: '#F59E0B',
                                  fontSize: '0.65rem',
                                  fontWeight: 900,
                                  px: 0.8,
                                  py: 0.2,
                                  borderRadius: '4px',
                                  cursor: 'help'
                                }}>
                                  REF
                                </Box>
                              </Tooltip>
                            )}
                          </Box>
                        </TableCell>

                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Typography sx={{
                            color: parseFloat(localStorage.getItem('activeClient')?.toLowerCase() === 'maxio' ? (row.amount - row.refundedAmount) : row.balance) > 0 ? '#EF4444' : 'var(--accent-mint)',
                            fontWeight: 800,
                            fontSize: '0.9rem'
                          }}>
                            ${parseFloat(localStorage.getItem('activeClient')?.toLowerCase() === 'maxio' ? (row.amount - row.refundedAmount) : (row.balance || 0)).toFixed(2)}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          {getStatusChip(row.status)}
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            {/* Pay Now Action (Maxio Only - Conditional Display) */}
                            {localStorage.getItem('activeClient')?.toLowerCase() === 'maxio' && parseFloat(row.dueAmount || 0) > 0 && (
                              <Tooltip title="Pay Now">
                                <span>
                                  <IconButton
                                    onClick={() => handleMakePaymentClick(row)}
                                    sx={{
                                      color: 'var(--accent-mint)',
                                      bgcolor: 'rgba(46, 204, 113, 0.1)',
                                      '&:hover': { bgcolor: 'rgba(46, 204, 113, 0.2)' }
                                    }}
                                  >
                                    <CreditCard size={18} />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            )}

                            {/* Refund Action (Maxio Only - Conditional Display) */}
                            {localStorage.getItem('activeClient')?.toLowerCase() === 'maxio' &&
                              parseFloat(row.dueAmount || 0) <= 0 &&
                              parseFloat(row.refundedAmount || 0) < parseFloat(row.amount || 0) && (
                                <Tooltip title="Create Refund">
                                  <span>
                                    <IconButton
                                      onClick={() => handleRefundClick(row)}
                                      sx={{
                                        color: '#EF4444',
                                        bgcolor: 'rgba(239, 68, 68, 0.1)',
                                        '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.2)' }
                                      }}
                                    >
                                      <RotateCcw size={18} />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                              )}

                            {/* Download Action */}
                            <Tooltip title="Download Invoice">
                              <span>
                                <IconButton
                                  onClick={() => handleDownloadInvoice(row)}
                                  sx={{
                                    color: '#3B82F6',
                                    bgcolor: 'rgba(59, 130, 246, 0.1)',
                                    '&:hover': { bgcolor: 'rgba(59, 130, 246, 0.2)' },
                                    '&.Mui-disabled': {
                                      color: 'rgba(100, 116, 139, 0.5)', // Slate grey
                                      bgcolor: 'rgba(100, 116, 139, 0.1)',
                                      opacity: 1
                                    }
                                  }}
                                >
                                  <Download size={18} />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Fade>
        </Container >
      </Box >

      {/* Bill Run Dialog */}
      < Dialog
        open={billRunDialogOpen}
        onClose={() => setBillRunDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: '24px',
            bgcolor: 'var(--bg-midnight)',
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.05), rgba(255,255,255,0))',
            border: '1px solid var(--border-glass)',
            p: 1
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.5, color: 'white', fontFamily: 'var(--font-heading)' }}>
          <Zap color="var(--accent-mint)" size={24} /> Ad-hoc Invoicing
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
            Trigger an immediate billing event for <span style={{ color: 'white', fontWeight: 600 }}>{billRunData?.invoiceNumber || billRunData?.subscriptionNumber}</span>.
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>INVOICE POST DATE</Typography>
              <TextField
                type="date"
                value={billRunInvoiceDate}
                onChange={e => setBillRunInvoiceDate(e.target.value)}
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
                    borderRadius: '12px',
                    bgcolor: 'rgba(255, 255, 255, 0.05)',
                    '& input': { color: 'white' },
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
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>TARGET RECOGNITION DATE</Typography>
              <TextField
                type="date"
                value={billRunTargetDate}
                onChange={e => setBillRunTargetDate(e.target.value)}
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
                    borderRadius: '12px',
                    bgcolor: 'rgba(255, 255, 255, 0.05)',
                    '& input': { color: 'white' },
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
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setBillRunDialogOpen(false)} sx={{ color: 'var(--text-secondary)', textTransform: 'none', fontWeight: 600 }}>Cancel</Button>
          <EstuateButton
            onClick={executeBillRun}
            disabled={processingBill}
            sx={{ px: 3 }}
          >
            {processingBill ? <CircularProgress size={20} color="inherit" /> : 'Run Invoice Cycle'}
          </EstuateButton>
        </DialogActions>
      </Dialog >

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={snackbarSeverity} sx={{ width: '100%', borderRadius: '12px' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>

      {/* Maxio Payment Dialog */}
      <Dialog
        open={makePaymentDialogOpen}
        onClose={() => setMakePaymentDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: '24px',
            bgcolor: '#FFFFFF',
            border: '1px solid var(--border-glass)',
            p: 1,
            boxShadow: '0 24px 48px -12px rgba(0,0,0,0.1)'
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.5, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
          <CreditCard color="var(--accent-indigo)" size={24} /> Make Payment
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
            Paying Invoice <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{selectedInvoice?.invoiceNumber}</span>
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>PAYMENT AMOUNT</Typography>
              <input
                type="number"
                value={paymentAmount}
                onChange={e => setPaymentAmount(e.target.value)}
                style={inputStyle}
                placeholder="0.00"
              />
            </Box>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>SELECT CARD</Typography>
              <Select
                value={selectedPaymentMethod}
                onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                displayEmpty
                fullWidth
                sx={{
                  borderRadius: '12px',
                  bgcolor: 'var(--bg-slate)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.9rem',
                  '& .MuiOutlinedInput-notchedOutline': { border: '1px solid var(--border-glass)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--text-muted)' },
                  '& .MuiSvgIcon-root': { color: 'var(--text-secondary)' }
                }}
              >
                <MenuItem value="" disabled>Select a card</MenuItem>
                {paymentMethods.map((pm) => (
                  <MenuItem key={pm.id} value={pm.id}>
                    {pm.card_type} ****{pm.masked_card_number?.slice(-4)}
                  </MenuItem>
                ))}
              </Select>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setMakePaymentDialogOpen(false)} sx={{ color: 'var(--text-secondary)', textTransform: 'none', fontWeight: 600 }}>Cancel</Button>
          <EstuateButton
            onClick={confirmMakePayment}
            disabled={processingPayment || !selectedPaymentMethod || !paymentAmount}
            sx={{ px: 3 }}
          >
            {processingPayment ? <CircularProgress size={20} color="inherit" /> : 'Pay Now'}
          </EstuateButton>
        </DialogActions>
      </Dialog>

      {/* Maxio Refund Dialog */}
      <Dialog
        open={refundDialogOpen}
        onClose={() => !processingRefund && setRefundDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: '24px',
            bgcolor: '#FFFFFF',
            border: '1px solid var(--border-glass)',
            p: 1,
            boxShadow: '0 24px 48px -12px rgba(0,0,0,0.1)'
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <RotateCcw color="#EF4444" size={24} /> Create Refund
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
            Issuing refund for invoice <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{selectedInvoice?.invoiceNumber}</span>.
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>
                REFUND AMOUNT ($)
                <span style={{ marginLeft: 'auto', float: 'right', color: 'var(--text-muted)' }}>
                  Max: ${parseFloat(selectedInvoice?.settledAmount || 0).toFixed(2)}
                </span>
              </Typography>
              <input
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                placeholder="0.00"
                style={{ ...inputStyle, color: 'var(--text-primary)', backgroundColor: '#F8FAFC', borderColor: 'var(--border-glass)' }}
              />
            </Box>

            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>REFUND MEMO</Typography>
              <input
                type="text"
                value={refundMemo}
                onChange={(e) => setRefundMemo(e.target.value)}
                placeholder="Enter reason for refund"
                style={{ ...inputStyle, color: 'var(--text-primary)', backgroundColor: '#F8FAFC', borderColor: 'var(--border-glass)' }}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button
            onClick={() => setRefundDialogOpen(false)}
            disabled={processingRefund}
            sx={{ color: 'var(--text-secondary)', textTransform: 'none', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <EstuateButton
            onClick={confirmRefund}
            disabled={processingRefund || !refundAmount}
            sx={{ px: 3, bgcolor: '#EF4444', '&:hover': { bgcolor: '#DC2626' } }}
          >
            {processingRefund ? <CircularProgress size={20} color="inherit" /> : 'Process Refund'}
          </EstuateButton>
        </DialogActions>
      </Dialog>
    </Box >
  );
};

const inputStyle = {
  width: '100%',
  padding: '12px 16px',
  borderRadius: '12px',
  border: '1px solid var(--border-glass)',
  backgroundColor: 'var(--bg-slate)',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-body)',
  fontSize: '0.9rem',
  boxSizing: 'border-box',
  outline: 'none',
  transition: 'border-color 0.2s',
  '&:focus': { borderColor: 'var(--accent-mint)' }
};

export default TransactionHistory;