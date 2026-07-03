import React, { useState, useEffect } from 'react';
import { client } from '../../actions/index';
import { normalizeAccountData } from '../../utils/accountMapper';
import Sidebar from '../reusablecomponents/sidebar';
import {
  Typography,
  Box,
  Container,
  Grid,
  Paper,
  Fade,
  Divider,
  Avatar,
  IconButton,
  Tooltip,
  CircularProgress
} from '@mui/material';
import {
  Building2,
  CreditCard,
  Contact2,
  Info,
  TrendingUp,
  Wallet,
  Activity,
  ShieldCheck,
  Globe,
  Mail,
  Phone,
  ArrowUpRight,
  Target,
  Zap
} from 'lucide-react';
import NotificationBell from '../reusablecomponents/NotificationBell';

const VitalsCard = ({ label, value, icon: Icon, trend, color = 'var(--accent-mint)' }) => (
  <Paper
    className="estuate-card"
    sx={{
      flex: 1,
      p: 2.5,
      /* Properties handled by CSS class: bgcolor, border, borderRadius, boxShadow, transition, hover */
      display: 'flex',
      flexDirection: 'column',
      gap: 1,
      minWidth: '240px'
    }}
  >
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', width: '100%', mb: 2 }}>
      <Box sx={{ p: 1.5, mb: 1.5, borderRadius: '50%', bgcolor: 'rgba(196, 18, 48, 0.05)', color: color, display: 'flex', justifyContent: 'center' }}>
        <Icon size={32} />
      </Box>
      <Typography sx={{ color: 'var(--accent-indigo)', fontSize: '1rem', fontWeight: 700, mb: 0.5 }}>
        {label}
      </Typography>
      <Typography sx={{ color: 'var(--text-primary)', fontSize: '1.75rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
        {value}
      </Typography>
      {trend && (
        <Typography variant="caption" sx={{ color: 'var(--accent-mint)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
          <TrendingUp size={14} /> {trend}
        </Typography>
      )}
    </Box>
  </Paper>
);

const DetailItem = ({ label, value, icon: Icon }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5 }}>
    {Icon && (
      <Box sx={{ p: 0.8, borderRadius: '8px', bgcolor: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)' }}>
        <Icon size={16} />
      </Box>
    )}
    <Box>
      <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
        {label}
      </Typography>
      <Typography sx={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600 }}>
        {value || '--'}
      </Typography>
    </Box>
  </Box>
);

const ModernDashboard = () => {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const activeClient = localStorage.getItem('activeClient') || 'zuora';
  const isMaxio = activeClient.toLowerCase() === 'maxio';

  useEffect(() => {
    const fetchAccountDetails = async () => {
      try {
        const activeClient = localStorage.getItem('activeClient');
        const clientAccounts = JSON.parse(localStorage.getItem('clientAccounts') || '{}');
        if (!activeClient) return setLoading(false);

        let accountId = null;
        const accountKey = Object.keys(clientAccounts).find(k => k.toLowerCase() === activeClient.toLowerCase());
        if (accountKey) {
          const accountData = clientAccounts[accountKey];
          accountId = accountData.accountNumber || accountData.accountId || accountData;
        }
        if (!accountId) accountId = localStorage.getItem('accountId');
        if (!accountId) return setLoading(false);

        const response = await client.get(`/api/v1/${activeClient}/account/getAccountDetails/${accountId}`);
        if (response.data) {
          const normalized = normalizeAccountData(response.data, activeClient);
          console.log("ModernDashboard account data:", normalized);
          setAccount(normalized);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        console.log("ModernDashboard loading finished");
        setLoading(false);
      }
    };
    fetchAccountDetails();
  }, []);

  const basic = account?.data?.basicInfo || {};
  const billing = account?.data?.billingAndPayment || {};
  const metrics = account?.data?.metrics || {};
  const billTo = account?.data?.billToContact || {};
  const soldTo = account?.data?.soldToContact || {};

  return (
    <Box sx={{
      display: 'flex',
      minHeight: '100vh',
      bgcolor: 'var(--bg-midnight)', /* White */
      /* Radial Gradient Removed */
    }}>
      <Sidebar color="My Account" />

      {/* 
          - Content wrapper with flexGrow: 1 ensures it occupies remaining space next to sidebar
          - No ml needed as it's in a flex layout with the sidebar
      */}
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, width: '100%', overflow: 'hidden' }}>
        <Container maxWidth="lg" sx={{ mx: 'auto', p: 0 }}>
          {loading ? (
            <Box sx={{ display: 'flex', minHeight: '60vh', alignItems: 'center', justifyContent: 'center' }}>
              <CircularProgress sx={{ color: 'var(--accent-mint)' }} />
            </Box>
          ) : (
            <Fade in timeout={800}>
              <Box>
                {/* Header section */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 6 }}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                      <Typography variant="h4" sx={{
                        fontWeight: 800,
                        fontFamily: 'var(--font-heading)',
                        letterSpacing: '-0.02em'
                      }}>
                        Intelligence Hub
                      </Typography>
                      <Box sx={{
                        px: 1.5, py: 0.5, borderRadius: '20px', bgcolor: 'rgba(46, 204, 113, 0.1)',
                        border: '1px solid rgba(46, 204, 113, 0.2)', color: 'var(--accent-mint)',
                        fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase'
                      }}>
                        {basic.status || 'Active'}
                      </Box>
                    </Box>
                    <Typography variant="body1" sx={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                      Strategic overview for <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{basic.name || 'Your Enterprise'}</span>
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <NotificationBell />
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>
                        Account Identifier
                      </Typography>
                      <Typography sx={{ color: 'var(--text-primary)', fontSize: '1.2rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                        #{basic.accountNumber || basic.id}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                {/* Vitals Strip */}
                <Box sx={{ display: 'flex', gap: 3, mb: 6, overflowX: 'auto', pb: 2, '&::-webkit-scrollbar': { display: 'none' } }}>
                  <VitalsCard
                    label="Outstanding Balance"
                    value={`${parseFloat(metrics.balance || 0).toLocaleString()} ${metrics.currency || 'USD'}`}
                    icon={Wallet}
                    color="#e74c3c"
                    trend="+2.4%"
                  />
                  <VitalsCard
                    label="Contract Value (ARR)"
                    value={`${parseFloat(metrics.totalContractValue || 124500).toLocaleString()} USD`}
                    icon={TrendingUp}
                    color="var(--accent-mint)"
                    trend="Strong"
                  />
                  <VitalsCard
                    label="Payment Terms"
                    value={billing.paymentTerm || 'Net 30'}
                    icon={CreditCard}
                    color="var(--accent-indigo)"
                  />
                  <VitalsCard
                    label="Bill Cycle"
                    value={`Day ${billing.billCycleDay || '01'}`}
                    icon={Activity}
                    color="#f1c40f"
                  />
                </Box>

                <Grid container spacing={4}>
                  {/* Entity Overview */}
                  <Grid item xs={12} md={7}>
                    <Paper
                      className="estuate-card"
                      sx={{
                        p: 4,
                        /* Class handles visuals */
                        height: '100%'
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Box sx={{ p: 1.5, borderRadius: '12px', bgcolor: 'rgba(196, 18, 48, 0.1)', color: 'var(--accent-indigo)' }}>
                            <Building2 size={24} />
                          </Box>
                          <Typography sx={{ color: 'var(--text-primary)', fontSize: '1.2rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                            Enterprise Profile
                          </Typography>
                        </Box>
                        <IconButton sx={{ color: 'var(--text-muted)', '&:hover': { color: 'var(--accent-mint)' } }}>
                          <ArrowUpRight size={20} />
                        </IconButton>
                      </Box>

                      <Grid container spacing={4}>
                        <Grid item xs={12} sm={6}>
                          <DetailItem label="Entity Legal Name" value={basic.name} icon={ShieldCheck} />
                          <DetailItem label="Primary Currency" value={billing.currency} icon={Target} />
                          <DetailItem label="Auto-Pay Configuration" value={billing.autoPay ? 'Enabled' : 'Disabled'} icon={Zap} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <DetailItem label="Tax ID / Registration" value="-- Not Provided --" icon={Info} />
                          <DetailItem label="Default Gateway" value="Stripe Connect" icon={Globe} />
                          <DetailItem label="Lifecycle Status" value={basic.status} icon={Activity} />
                        </Grid>
                      </Grid>

                      <Box sx={{ mt: 4, p: 2, borderRadius: '16px', bgcolor: 'rgba(196, 18, 48, 0.05)', border: '1px solid rgba(196, 18, 48, 0.1)' }}>
                        <Typography sx={{ color: 'var(--accent-indigo)', fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Info size={14} /> SYSTEM NOTICE
                        </Typography>
                        <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.85rem', mt: 0.5 }}>
                          Any changes to entity legal details require manual verification by the risk management team.
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>

                  {/* Strategic Contacts */}
                  <Grid item xs={12} md={5}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {/* Billing Contact */}
                      <Paper
                        className="estuate-card"
                        sx={{ p: 3 }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                          <Avatar sx={{ bgcolor: 'rgba(46, 204, 113, 0.1)', color: 'var(--accent-mint)', border: '1px solid rgba(46, 204, 113, 0.2)' }}>
                            <Contact2 size={20} />
                          </Avatar>
                          <Box>
                            <Typography sx={{ color: 'var(--text-primary)', fontWeight: 700 }}>{billTo.firstName} {billTo.lastName}</Typography>
                            <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Billing Authority</Typography>
                          </Box>
                        </Box>
                        <Divider sx={{ mb: 2, borderColor: 'var(--border-glass)' }} />
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Mail size={14} color="var(--text-muted)" />
                            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{billTo.workEmail}</Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Phone size={14} color="var(--text-muted)" />
                            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{billTo.workPhone || 'Not provided'}</Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Globe size={14} color="var(--text-muted)" />
                            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{billTo.country}</Typography>
                          </Box>
                        </Box>
                      </Paper>

                      {/* Service Contact */}
                      <Paper
                        className="estuate-card"
                        sx={{ p: 3 }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                          <Avatar sx={{ bgcolor: 'rgba(196, 18, 48, 0.1)', color: 'var(--accent-indigo)', border: '1px solid rgba(196, 18, 48, 0.2)' }}>
                            <Contact2 size={20} />
                          </Avatar>
                          <Box>
                            <Typography sx={{ color: 'var(--text-primary)', fontWeight: 700 }}>{soldTo.firstName || billTo.firstName} {soldTo.lastName || billTo.lastName}</Typography>
                            <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Service Liaison</Typography>
                          </Box>
                        </Box>
                        <Divider sx={{ mb: 2, borderColor: 'var(--border-glass)' }} />
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Mail size={14} color="var(--text-muted)" />
                            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{soldTo.workEmail || billTo.workEmail}</Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Globe size={14} color="var(--text-muted)" />
                            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{soldTo.country || billTo.country}</Typography>
                          </Box>
                        </Box>
                      </Paper>
                    </Box>
                  </Grid>
                </Grid>
              </Box >
            </Fade >
          )}
        </Container >
      </Box >
    </Box >
  );
};

export default ModernDashboard;