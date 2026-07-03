import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Button,
  Paper,
  Avatar,
  IconButton,
  Fade,
  CircularProgress,
  Collapse,
  Alert,
  Chip
} from '@mui/material';
import {
  Fingerprint,
  Building2,
  Users,
  GitBranch,
  DollarSign,
  ChevronRight,
  ChevronDown,
  Info,
  ShieldCheck,
  Lock,
  CreditCard,
  Wallet,
  Mail
} from 'lucide-react';
import Sidebar from '../reusablecomponents/sidebar';
import { client } from '../../actions/index';

const HierarchyNode = ({ account, isParent = false, childrenNodes = [], isMaxio = false }) => {
  const [expanded, setExpanded] = useState(true);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [fullDetails, setFullDetails] = useState(null);

  const basicInfo = {
    name: account.Name || account.name || (account.first_name ? `${account.first_name} ${account.last_name || ''}` : ''),
    id: account.Id || account.id || account.accountId,
    status: account.Status || account.status || (isMaxio ? 'Active' : (account.state === 'live' ? 'Active' : account.state)),
    currency: account.Currency || account.currency,
    accountNumber: account.AccountNumber || account.accountNumber || account.id
  };

  const fetchDetails = async () => {
    if (fullDetails) {
      setDetailsExpanded(!detailsExpanded);
      return;
    }
    setLoadingDetails(true);
    setDetailsExpanded(true);
    try {
      const activeClient = localStorage.getItem('activeClient') || 'zuora';
      const resp = await client.get(`api/v1/${activeClient}/account/getAccountDetails/${basicInfo.id}`);
      const data = resp.data?.data;
      setFullDetails(activeClient === 'maxio' ? data?.customer : (data?.basicInfo || data || {}));
    } catch (error) {
      console.error("Failed to load details", error);
    } finally {
      setLoadingDetails(false);
    }
  };

  const metrics = fullDetails?.metrics || {};
  const billing = fullDetails?.billingAndPayment || {};

  return (
    <Box sx={{ mb: 1, position: 'relative' }}>
      {!isParent && (
        <Box sx={{
          position: 'absolute',
          left: -18,
          top: 35,
          width: 18,
          height: 0,
          borderTop: '2px dotted #A8202E',
          bgcolor: 'transparent'
        }} />
      )}

      <Box sx={{
        p: 1.5,
        borderRadius: '12px',
        bgcolor: '#f1f0e9', // Estuate Beige
        border: `1px solid ${isParent ? '#A8202E' : 'rgba(0,0,0,0.05)'}`,
        transition: 'all 0.2s ease',
        '&:hover': {
          bgcolor: '#e8e7df',
          borderColor: '#A8202E'
        }
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', overflow: 'hidden' }}>
            <Box sx={{
              p: 1,
              borderRadius: '50%', // Circle
              bgcolor: '#A8202E', // Estuate Red
              color: '#FFFFFF', // White
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32
            }}>
              {isParent ? <Building2 size={18} /> : <Users size={16} />}
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: isParent ? '0.95rem' : '0.9rem' }}>
                {basicInfo.name || 'Unidentified Entity'}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                {basicInfo.accountNumber && (
                  <Typography sx={{
                    fontFamily: 'monospace',
                    opacity: 0.7,
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)'
                  }}>
                    #{basicInfo.accountNumber}
                  </Typography>
                )}
                {basicInfo.status && (
                  <Chip
                    label={basicInfo.status}
                    size="small"
                    sx={{
                      height: 16,
                      fontSize: '0.65rem',
                      bgcolor: basicInfo.status === 'Active' ? 'rgba(46,204,113,0.1)' : 'rgba(255,255,255,0.1)',
                      color: basicInfo.status === 'Active' ? 'var(--accent-mint)' : 'var(--text-muted)',
                      border: '1px solid',
                      borderColor: basicInfo.status === 'Active' ? 'rgba(46,204,113,0.3)' : 'transparent'
                    }}
                  />
                )}
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
            {!isParent && (
              <Button
                size="small"
                onClick={fetchDetails}
                disabled={loadingDetails}
                sx={{
                  minWidth: 'auto',
                  p: 0.5,
                  color: detailsExpanded ? 'var(--accent-indigo)' : 'var(--text-muted)',
                  '&:hover': { color: 'var(--accent-indigo)' }
                }}
              >
                {loadingDetails ? <CircularProgress size={14} color="inherit" /> : <Info size={16} />}
              </Button>
            )}

            {childrenNodes.length > 0 && (
              <IconButton
                size="small"
                onClick={() => setExpanded(!expanded)}
                sx={{ p: 0.5, color: 'var(--text-muted)' }}
              >
                {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </IconButton>
            )}
          </Box>
        </Box>

        <Collapse in={detailsExpanded}>
          <Box sx={{
            mt: 1.5,
            pt: 1.5,
            borderTop: '1px solid var(--border-glass)',
            display: 'grid',
            gridTemplateColumns: isMaxio ? '1fr' : '1fr 1fr',
            gap: 2
          }}>
            {isMaxio ? (
              <Box>
                <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.65rem', textTransform: 'uppercase' }}>Email Identifier</Typography>
                <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Mail size={14} color="var(--accent-indigo)" />
                  {fullDetails?.email || 'No registry entry'}
                </Typography>
              </Box>
            ) : (
              <>
                <Box>
                  <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.65rem', textTransform: 'uppercase' }}>Balance</Typography>
                  <Typography sx={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center' }}>
                    <DollarSign size={12} style={{ marginRight: 2 }} />
                    {metrics.balance || '0.00'} <span style={{ fontSize: '0.7rem', marginLeft: 4, opacity: 0.7 }}>{metrics.currency || basicInfo.currency}</span>
                  </Typography>
                </Box>
                <Box>
                  <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.65rem', textTransform: 'uppercase' }}>Terms</Typography>
                  <Typography sx={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                    {billing.paymentTerm || '-'}
                  </Typography>
                </Box>
              </>
            )}
          </Box>
        </Collapse>
      </Box>

      <Collapse in={expanded}>
        {childrenNodes.length > 0 && (
          <Box sx={{
            pl: 3,
            mt: 1,
            borderLeft: '2px dotted #A8202E',
            ml: 2
          }}>
            {childrenNodes.map((child) => (
              <HierarchyNode key={child.Id || child.id} account={child} isParent={false} isMaxio={isMaxio} />
            ))}
          </Box>
        )}
      </Collapse>
    </Box>
  );
};

const ProfileCard = ({ title, icon: Icon, children, action, compact = false }) => (
  <Paper sx={{
    p: compact ? 2 : 2.5,
    borderRadius: 'var(--radius-card)',
    bgcolor: 'var(--bg-glass)',
    border: '1px solid var(--border-glass)',
    /* backdropFilter removed */
  }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: compact ? 1.5 : 2.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{
          p: 0.8,
          borderRadius: '8px',
          bgcolor: 'rgba(196, 18, 48, 0.1)',
          color: 'var(--accent-indigo)'
        }}>
          <Icon size={18} />
        </Box>
        <Typography sx={{
          color: 'var(--text-primary)',
          fontSize: '1rem',
          fontWeight: 700,
          fontFamily: 'var(--font-heading)'
        }}>
          {title}
        </Typography>
      </Box>
      {action}
    </Box>
    {children}
  </Paper>
);

const InfoDetail = ({ label, value }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1, pb: 1, borderBottom: '1px dashed rgba(255,255,255,0.05)' }}>
    <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{label}</Typography>
    <Typography sx={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 500 }}>{value || '-'}</Typography>
  </Box>
);

const Accountinfo = () => {
  const [profile, setProfile] = useState(null);
  const [hierarchy, setHierarchy] = useState({ parent: null, children: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAccountData = async () => {
      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) return setLoading(false);
      try {
        const clientResp = await client.get(`api/v1/account/getClientDetails/${userEmail}`);
        const accounts = clientResp.data?.data?.accounts;
        const activeClient = localStorage.getItem('activeClient') || 'zuora';
        const platformInfo = accounts?.[activeClient] || accounts?.[activeClient.toLowerCase()] || accounts?.[activeClient.charAt(0).toUpperCase() + activeClient.slice(1)];

        if (!platformInfo || !platformInfo.accountId) {
          setLoading(false);
          return;
        }

        if (activeClient.toLowerCase() === 'maxio') {
          const hierarchyResp = await client.get(`api/v1/maxio/account/getAccountHierarchy/${platformInfo.accountId}`);
          const data = hierarchyResp.data?.data || {};

          // Updated parsing based on actual API response: { data: { parent: { customer: {...} }, children: [ { customer: {...} } ] } }
          const parentObj = data.parent?.customer || data.parentAccount?.customer || data.parent || {};

          setProfile({
            id: parentObj.id,
            name: `${parentObj.first_name || ''} ${parentObj.last_name || ''}`.trim(),
            accountNumber: parentObj.id,
            status: 'Active', // Maxio customers don't have a status field, avoiding 'state' (geographic) usage
            currency: parentObj.currency || 'USD'
          });

          // Normalize children: extract 'customer' property if present
          const rawChildren = data.children || data.childAccounts || [];
          const normalizedChildren = rawChildren.map(c => c.customer || c);

          setHierarchy({
            parent: parentObj,
            children: normalizedChildren
          });
        } else {
          const parentResp = await client.get(`api/v1/zuora/account/getAccountDetails/${platformInfo.accountId}`);
          const parentBasic = parentResp.data?.data?.basicInfo || {};
          setProfile(parentBasic);

          const childListResp = await client.get(`api/v1/zuora/account/getChildAccounts/${platformInfo.accountId}`);
          const childRecords = childListResp.data?.records || childListResp.data?.data?.records || [];

          setHierarchy({ parent: parentBasic, children: childRecords });
        }
      } catch (error) {
        console.error('Hierarchy Synch Failure:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAccountData();
  }, []);

  return (
    <Box sx={{
      display: 'flex',
      minHeight: '100vh',
      bgcolor: 'var(--bg-midnight)',
      /* radial gradient removed */
    }}>
      <Sidebar />
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, width: '100%' }}>
        <Container maxWidth="xl" sx={{ m: 0, p: 0 }}>
          {loading ? (
            <Box sx={{ display: 'flex', minHeight: '60vh', alignItems: 'center', justifyContent: 'center' }}>
              <CircularProgress sx={{ color: 'var(--accent-mint)' }} />
            </Box>
          ) : (
            <Fade in timeout={800}>
              <Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h4" sx={{
                    color: 'var(--text-primary)',
                    fontWeight: 800,
                    fontFamily: 'var(--font-heading)',
                    letterSpacing: '-0.02em',
                    mb: 1
                  }}>
                    Enterprise Hierarchy
                  </Typography>
                  <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                    Account lineage for <span style={{ color: 'var(--accent-indigo)', fontWeight: 600 }}>{profile?.name}</span>
                  </Typography>
                </Box>

                <Grid container spacing={3}>
                  {/* LEFT COLUMN: Identity & Info (Fixed Width) */}
                  <Grid item xs={12} md={4}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <ProfileCard title="Business Profile" icon={Fingerprint}>
                        <Box sx={{ textAlign: 'center', mb: 2 }}>
                          <Box sx={{ display: 'inline-block', p: 1, borderRadius: '50%', border: '2px dashed var(--accent-indigo)', mb: 2 }}>
                            <Avatar sx={{ width: 64, height: 64, bgcolor: 'rgba(196, 18, 48, 0.1)' }}>
                              <Building2 size={32} color="var(--accent-indigo)" />
                            </Avatar>
                          </Box>
                          <Typography sx={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '1.1rem' }}>
                            {profile?.name || 'Unknown Entity'}
                          </Typography>
                          <Chip
                            label="Primary Node"
                            size="small"
                            sx={{
                              mt: 1,
                              bgcolor: 'rgba(99, 102, 241, 0.1)',
                              color: 'var(--accent-indigo)',
                              fontWeight: 600,
                              fontSize: '0.7rem'
                            }}
                          />
                        </Box>

                        <InfoDetail label="Account ID" value={profile?.id} />
                        <InfoDetail label="Account Number" value={profile?.accountNumber} />
                        <InfoDetail label="Status" value={profile?.status} />
                        <InfoDetail label="Currency" value={profile?.currency} />
                      </ProfileCard>

                      <ProfileCard title="System Integrity" icon={ShieldCheck} compact>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Lock size={20} color="var(--accent-indigo)" />
                          <Box>
                            <Typography sx={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 600 }}>Secure Channel</Typography>
                            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Direct {localStorage.getItem('activeClient')?.toUpperCase() || 'ZUORA'} Integration</Typography>
                          </Box>
                        </Box>
                      </ProfileCard>
                    </Box>
                  </Grid>

                  {/* RIGHT COLUMN: Hierarchy Tree (Wider) */}
                  <Grid item xs={12} md={8}>
                    <ProfileCard title="Account Structure Map" icon={GitBranch}>
                      <Alert severity="info"
                        sx={{
                          mb: 3,
                          bgcolor: 'rgba(99, 102, 241, 0.05)',
                          color: 'var(--text-secondary)',
                          border: '1px solid rgba(99, 102, 241, 0.1)',
                          '& .MuiAlert-icon': { color: 'var(--accent-indigo)' }
                        }}
                      >
                        Detailed view of your billing hierarchy. Click any child node to expand financial details.
                      </Alert>

                      <Box sx={{ maxHeight: '70vh', overflowY: 'auto', pr: 1 }}>
                        {hierarchy.parent ? (
                          <HierarchyNode
                            account={hierarchy.parent}
                            isParent={true}
                            childrenNodes={hierarchy.children}
                            isMaxio={localStorage.getItem('activeClient') === 'maxio'}
                          />
                        ) : (
                          <Box sx={{ textAlign: 'center', py: 8 }}>
                            <CircularProgress size={32} sx={{ color: 'var(--text-muted)', mb: 2 }} />
                            <Typography sx={{ color: 'var(--text-muted)' }}>Synching hierarchy...</Typography>
                          </Box>
                        )}
                      </Box>
                    </ProfileCard>
                  </Grid>
                </Grid>
              </Box>
            </Fade>
          )}
        </Container>
      </Box>
    </Box>
  );
};

export default Accountinfo;
