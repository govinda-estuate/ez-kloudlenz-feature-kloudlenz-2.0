import React, { useState, useEffect } from 'react';
import Sidebar from '../reusablecomponents/sidebar';
import { client } from '../../actions/index';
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
  Snackbar,
  Alert,
  Grid,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  FileText, Calendar, Download, CheckCircle2, Clock, AlertCircle, FileSearch,
  TrendingUp, Activity, BarChart3, ShieldCheck, DollarSign, Zap, CreditCard, RefreshCw, Hash
} from 'lucide-react';

const RefundHistory = () => {
  const [refunds, setRefunds] = useState([]);
  const [rows, setRows] = useState("5");
  const [loading, setLoading] = useState(true);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  useEffect(() => {
    fetchRefunds();
  }, [rows]);

  const fetchRefunds = () => {
    setLoading(true);
    const activeClient = localStorage.getItem('activeClient') || 'zuora';

    const clientAccounts = JSON.parse(localStorage.getItem('clientAccounts') || '{}');

    let accountId = null;
    if (clientAccounts[activeClient]) {
      const accountData = clientAccounts[activeClient];
      accountId = activeClient.toLowerCase() === 'zuora'
        ? (accountData.accountId || accountData.accountNumber || accountData)
        : (accountData.accountNumber || accountData.accountId || accountData);
    }

    if (!accountId) {
      accountId = localStorage.getItem('accountId');
    }

    if (!accountId) {
      console.error("No accountId found for refund history");
      setSnackbarMessage("Unable to retrieve account ID");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      setLoading(false);
      return;
    }

    if (activeClient.toLowerCase() === 'maxio') {
      client.get(`/api/v1/maxio/payment/getRefunds/${accountId}`)
        .then((response) => {
          if (response.data && response.data.statusCode === 200) {
            const rawData = response.data.data || [];
            const normalizedRefunds = rawData.map(r => ({
              number: r.id?.toString() || 'N/A',
              amount: r.amount || 0,
              refundDate: r.created_at ? r.created_at.split('T')[0] : 'N/A',
              methodType: r.transaction_type || 'Refund',
              paymentNumber: r.payment_id?.toString() || 'N/A',
              status: r.success ? 'Processed' : 'Failed'
            }));
            setRefunds(normalizedRefunds);
          } else {
            setSnackbarMessage(response.data?.message || "Failed to fetch refunds");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
          }
        })
        .catch(err => {
          console.error('Error fetching Maxio refunds:', err);
          setSnackbarMessage("Error fetching refund history");
          setSnackbarSeverity("error");
          setSnackbarOpen(true);
        })
        .finally(() => setLoading(false));
    } else {
      // Zuora Handling
      client.get(`/api/v1/zuora/payment/getRefunds/${accountId}`)
        .then((response) => {
          if (response.data && response.data.statusCode === 200) {
            const refundData = response.data.data?.refunds || [];
            setRefunds(refundData);
          } else {
            setSnackbarMessage(response.data?.message || "Failed to fetch refunds");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
          }
        })
        .catch(err => {
          console.error('Error fetching Zuora refunds:', err);
          setSnackbarMessage("Error fetching refund history");
          setSnackbarSeverity("error");
          setSnackbarOpen(true);
        })
        .finally(() => setLoading(false));
    }
  };

  // Aggregates for Vitals
  const totalRefundAmount = refunds.reduce((acc, refund) => acc + parseFloat(refund.amount || 0), 0);
  const processedCount = refunds.filter(r => (r.status || '').toLowerCase() === 'processed').length;
  const successRate = refunds.length > 0 ? Math.round((processedCount / refunds.length) * 100) : 100;
  const averageRefund = refunds.length > 0 ? (totalRefundAmount / refunds.length).toFixed(2) : 0;

  const getStatusChip = (status) => {
    const s = (status || '').toLowerCase();
    const isProcessed = s === 'processed';
    const isCancelled = s === 'cancelled';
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
        bgcolor: isProcessed ? 'rgba(46, 204, 113, 0.1)' :
          isCancelled ? 'rgba(231, 76, 60, 0.1)' :
            isPending ? 'rgba(241, 196, 15, 0.1)' : 'rgba(255, 255, 255, 0.05)',
        color: isProcessed ? 'var(--accent-mint)' :
          isCancelled ? '#e74c3c' :
            isPending ? '#f1c40f' : 'var(--text-secondary)',
        border: `1px solid ${isProcessed ? 'rgba(46, 204, 113, 0.2)' : 'rgba(255, 255, 255, 0.1)'}`,
        backdropFilter: 'blur(4px)'
      }}>
        {isProcessed && <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--accent-mint)', boxShadow: '0 0 8px var(--accent-mint)' }} />}
        {status}
      </Box>
    );
  };

  const getMethodTypeChip = (methodType) => {
    const type = methodType || 'Unknown';
    const colorMap = {
      'CreditCard': '#3B82F6',
      'ACH': '#8B5CF6',
      'BankTransfer': '#10B981',
      'Electronic': '#F59E0B'
    };
    const color = colorMap[type] || '#6B7280';

    return (
      <Chip
        label={type}
        size="small"
        sx={{
          bgcolor: `${color}20`,
          color: color,
          fontWeight: 600,
          fontSize: '0.7rem',
          height: 20,
          border: `1px solid ${color}40`
        }}
      />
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
      <Sidebar color="Refund History" />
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
                    Refund Intelligence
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
                    onClick={() => fetchRefunds()}
                  >
                    Refresh
                  </EstuateButton>
                </Box>
              </Box>

              {/* Vitals Strip */}
              <Box sx={{ display: 'flex', gap: 3, mb: 5, overflowX: 'auto', pb: 1 }}>
                <VitalsCard
                  label="Total Refunded"
                  value={loading ? '-' : `$${totalRefundAmount.toLocaleString()}`}
                  icon={RefreshCw}
                  color="#EF4444"
                />
                <VitalsCard
                  label="Success Rate"
                  value={loading ? '-' : `${successRate}%`}
                  icon={ShieldCheck}
                  color="var(--accent-mint)"
                />
                <VitalsCard
                  label="Average Refund"
                  value={loading ? '-' : `$${parseFloat(averageRefund).toLocaleString()}`}
                  icon={Activity}
                  color="#F59E0B"
                />
                <VitalsCard
                  label="Total Refunds"
                  value={loading ? '-' : refunds.length}
                  icon={BarChart3}
                  color="#8B5CF6"
                />
              </Box>

              {/* Main Table Container */}
              <TableContainer component={Paper} className="estuate-card" sx={{
                height: '600px',
                minHeight: '400px',
                overflowY: 'auto',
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
                        { id: 'refundNumber', label: 'Refund Number', width: '18%' },
                        { id: 'amount', label: 'Refund Amount', width: '15%' },
                        { id: 'date', label: 'Refund Date', width: '15%' },
                        { id: 'type', label: 'Type', width: '15%' },
                        { id: 'associated', label: 'Associated Transaction', width: '22%' },
                        { id: 'status', label: 'Status', width: '15%' }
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
                        <TableCell colSpan={6}><Skeleton variant="rectangular" height={60} sx={{ bgcolor: 'rgba(0,0,0,0.06)', borderRadius: '12px', my: 1 }} /></TableCell>
                      </TableRow>
                    )) : refunds.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 10 }}>
                          <Box sx={{ py: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                            <FileSearch size={64} color="var(--text-muted)" strokeWidth={1} />
                            <Typography sx={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                              No refunds found
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ) : (
                      refunds.slice(0, parseInt(rows)).map((refund, index) => (
                        <TableRow key={index} sx={{
                          '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                          transition: 'background 0.2s'
                        }}>
                          {/* a. Refund Number */}
                          <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.05)', px: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Box sx={{ p: 1, borderRadius: '8px', bgcolor: 'rgba(99, 102, 241, 0.1)', color: '#6366F1' }}>
                                <Hash size={14} />
                              </Box>
                              <Typography sx={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.9rem' }}>
                                {refund.number || 'N/A'}
                              </Typography>
                            </Box>
                          </TableCell>

                          {/* b. Refund Amount */}
                          <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.05)', px: 3 }}>
                            <Typography sx={{
                              fontWeight: 800,
                              color: 'var(--text-primary)',
                              fontSize: '1rem',
                              fontFamily: 'var(--font-heading)'
                            }}>
                              ${parseFloat(refund.amount || 0).toFixed(2)}
                            </Typography>
                          </TableCell>

                          {/* c. Refund Date */}
                          <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.05)', px: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Calendar size={16} color="var(--text-muted)" />
                              <Typography sx={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.85rem' }}>
                                {refund.refundDate || 'N/A'}
                              </Typography>
                            </Box>
                          </TableCell>

                          {/* d. Type (Method Type) */}
                          <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.05)', px: 3 }}>
                            {getMethodTypeChip(refund.methodType)}
                          </TableCell>

                          {/* e. Associated Transaction (Map Payment Number) */}
                          <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.05)', px: 3 }}>
                            <Typography sx={{ fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                              {refund.paymentNumber || 'N/A'}
                            </Typography>
                          </TableCell>

                          {/* f. Status */}
                          <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.05)', px: 3 }}>
                            {getStatusChip(refund.status)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination info */}
              {!loading && refunds.length > parseInt(rows) && (
                <Box sx={{ mt: 3, textAlign: 'center' }}>
                  <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Showing {rows} of {refunds.length} refunds
                  </Typography>
                </Box>
              )}
            </Box>
          </Fade>
        </Container>
      </Box>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default RefundHistory;
