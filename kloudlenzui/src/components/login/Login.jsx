import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Grid,
  InputAdornment,
  IconButton,
  Link,
  Alert,
  CircularProgress,
  Fade
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Mail,
  Lock,
  ArrowRight,
  Google,
  LinkedIn,
  LockOpen
} from '@mui/icons-material';
import { makeStyles } from '@mui/styles';
import { client } from '../../actions/index';
// ... (rest of imports unchanged)
import { useClient } from '../../context/ClientContext';
import { useNotifications } from '../../context/NotificationContext';
import { normalizeAccountData } from '../../utils/accountMapper';
import KloudLenzLogo from '../../assets/images/App_logo.png';
import EstuateButton from '../reusablecomponents/EstuateButton';

const useStyles = makeStyles((theme) => ({
  root: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--bg-midnight)',
    position: 'relative',
    overflow: 'hidden',
    padding: '1rem',
  },
  // glowOrb removed

  container: {
    position: 'relative',
    zIndex: 1,
  },
  glassPanel: {
    padding: '2rem 2.5rem',
    borderRadius: 'var(--radius-panel)',
    background: 'var(--bg-glass)',
    border: '1px solid var(--border-glass)',
    boxShadow: 'var(--shadow-diffused)',
    maxWidth: '35rem',
    margin: '0 auto',
    width: '100%',
    textAlign: 'center',
  },
  header: {
    marginBottom: '1.5rem',
  },
  logo: {
    height: '5rem',
    marginBottom: '1rem',
    filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.1))',
  },
  title: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 800,
    color: 'var(--text-primary)',
    marginBottom: '0.5rem',
    letterSpacing: '-0.02em',
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.95rem',
    opacity: 0.8,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  textField: {
    '& .MuiOutlinedInput-root': {
      transition: 'all 0.3s ease',
      '&:hover fieldset': {
        borderColor: 'var(--accent-indigo)',
      },
      '&.Mui-focused fieldset': {
        borderColor: 'var(--accent-indigo)',
        boxShadow: '0 0 15px var(--accent-indigo-glow)',
      },
    },
    '& .MuiInputLabel-root': {
      color: 'var(--text-secondary)',
      '&.Mui-focused': {
        color: 'var(--accent-indigo)',
      },
    },
  },
  submitButton: {
    borderRadius: 'var(--radius-item)',
    padding: '14px',
    fontSize: '1rem',
    fontWeight: 700,
    textTransform: 'none',
    fontFamily: 'var(--font-heading)',
    background: 'var(--accent-indigo)', /* Solid Red */
    color: '#fff',
    boxShadow: 'none',
    marginTop: '0.5rem',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 25px rgba(99, 102, 241, 0.5)',
      background: 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)',
    },
    '&:disabled': {
      background: 'rgba(255, 255, 255, 0.05)',
      color: 'var(--text-muted)',
    },
  },
  footer: {
    marginTop: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  link: {
    fontWeight: 600,
    color: 'var(--accent-indigo)',
    textDecoration: 'none',
    cursor: 'pointer',
    fontSize: '0.9rem',
    transition: 'all 0.2s ease',
    '&:hover': {
      color: '#A8202E', // Darker Estuate Red
      textDecoration: 'underline'
    },
  },
  divider: {
    // margin: theme.spacing(4, 0),
    display: 'flex',
    alignItems: 'center',
    '&::before, &::after': {
      content: '""',
      flex: 1,
      borderBottom: '1px solid var(--border-glass)',
    },
  },
  dividerText: {
    // padding: theme.spacing(0, 2),
    color: 'var(--text-muted)',
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    fontFamily: 'var(--font-heading)',
  },
  socialButton: {
    borderRadius: 'var(--radius-item)',
    padding: '12px',
    fontSize: '0.9rem',
    fontWeight: 600,
    textTransform: 'none',
    fontFamily: 'var(--font-heading)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    '&:hover': {
      transform: 'translateY(-2px)',
    },
  },
  googleButton: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #747775',
    color: '#1f1f1f',
    '&:hover': {
      backgroundColor: '#f8f9fa',
      borderColor: '#747775',
    },
  },
  linkedinButton: {
    backgroundColor: '#0077b5',
    color: '#fff',
    '&:hover': {
      backgroundColor: '#004182',
    },
  },
  ssoButton: {
    backgroundColor: '#334155',
    color: '#fff',
    '&:hover': {
      backgroundColor: '#1e293b',
    },
  },
}));

const Login = () => {
  const classes = useStyles();
  const navigate = useNavigate();
  const { refreshClientDetails } = useClient();
  const { fetchAlertsFor } = useNotifications();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userDto = {
        userEmail: email,
        userPassword: password,
      };

      const loginResponse = await client.post('/api/v1/account/login', userDto);

      if (loginResponse.data) {
        const account = loginResponse.data.data || loginResponse.data;
        if (account && account.role && account.role.toUpperCase() === 'ADMIN') {
          localStorage.setItem('adminUser', JSON.stringify(account));
          localStorage.setItem('isAdmin', 'true');
          navigate('/kloudLenz/dashboard');
          return;
        }
        localStorage.removeItem('adminUser');
        localStorage.removeItem('isAdmin');
        localStorage.setItem('userEmail', email);
        const clientDetailsResponse = await client.get(`/api/v1/account/getClientDetails/${email}`);

        if (clientDetailsResponse.data && clientDetailsResponse.data.data) {
          const data = clientDetailsResponse.data.data;
          let availableClients = [];

          if (data.availableClients && Array.isArray(data.availableClients)) {
            availableClients = data.availableClients.map(c => c.trim().toLowerCase());
          } else if (Array.isArray(data)) {
            availableClients = data.map(c => c.toString().trim().toLowerCase());
          } else {
            availableClients = Object.keys(data).map(k => k.trim().toLowerCase());
          }

          let selectedPlatform = '';
          if (availableClients.includes('zuora')) {
            selectedPlatform = 'zuora';
          } else if (availableClients.includes('maxio')) {
            selectedPlatform = 'maxio';
          }

          if (selectedPlatform) {
            let accountId = null;
            if (data.accounts) {
              const accountKey = Object.keys(data.accounts).find(k => k.toLowerCase() === selectedPlatform);
              if (accountKey) {
                const acc = data.accounts[accountKey];
                accountId = acc.accountNumber || acc.accountId || acc;
              }
            }
            const identifier = accountId || email;
            const accountDetailsResponse = await client.get(`/api/v1/${selectedPlatform}/account/getAccountDetails/${identifier}`);

            if (accountDetailsResponse.data && accountDetailsResponse.data.data) {
              const normalizedData = normalizeAccountData(accountDetailsResponse.data, selectedPlatform);
              localStorage.setItem('userAccountData', JSON.stringify(normalizedData));
              const confirmedAccountId = normalizedData.data.basicInfo?.id ||
                normalizedData.data.basicInfo?.accountNumber ||
                accountId;

              if (confirmedAccountId) {
                localStorage.setItem('accountId', confirmedAccountId);
              }
              localStorage.setItem('activeClient', selectedPlatform);
              await refreshClientDetails();
              await fetchAlertsFor(selectedPlatform, confirmedAccountId);
              navigate('/kloudLenz/dashboard');
              return;
            }
          }
        }
        setError('Failed to retrieve account details. Please contact support.');
      } else {
        setError('Invalid credentials. Please try again.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An error occurred during login. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className={classes.root}>
      {/* Glow Orb Removed */}

      <Fade in={true} timeout={800}>
        <Container className={classes.container} maxWidth="sm">
          <Box className={classes.glassPanel}>
            <Box className={classes.header}>
              <img src={KloudLenzLogo} alt="KloudLenz" className={classes.logo} />
              <Typography variant="h5" className={classes.title}>
                Secure Portal
              </Typography>
              <Typography className={classes.subtitle} sx={{ fontWeight: 600, color: 'var(--text-primary)', mb: 0.5 }}>
                Any Billing system. One Subscriber Portal.
              </Typography>
            </Box>

            {error && (
              <Alert
                severity="error"
                sx={{
                  mb: 3,
                  borderRadius: '12px',
                  bgcolor: 'rgba(211, 47, 47, 0.1)',
                  color: '#ff8a80',
                  border: '1px solid rgba(211, 47, 47, 0.2)'
                }}
              >
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit} className={classes.form} autoComplete="off">
              <TextField
                fullWidth
                label="Enterprise Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                variant="outlined"
                className={classes.textField}
                autoComplete="off"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Mail />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                label="Credential"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                variant="outlined"
                className={classes.textField}
                autoComplete="new-password"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: 'var(--text-muted)' }}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Link
                  onClick={() => navigate('/kloudLenz/forgotPassword')}
                  className={classes.link}
                >
                  Forgot Password?
                </Link>
              </Box>

              <EstuateButton
                type="submit"
                fullWidth
                disabled={loading}
                sx={{ mt: 2 }}
              >
                {loading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    Initialize Session <ArrowRight sx={{ fontSize: 20 }} />
                  </Box>
                )}
              </EstuateButton>
            </form>

            {/* Social Login Options */}
            <Box sx={{ mt: 4 }}>
              <Box className={classes.divider} sx={{ '&::before, &::after': { borderColor: 'var(--border-glass)' } }}>
                <Typography className={classes.dividerText} sx={{ color: 'var(--text-muted)', bgcolor: 'transparent' }}>
                  OR CONTINUE WITH
                </Typography>
              </Box>

              <Grid container spacing={2} justifyContent="center" sx={{ mt: 1 }}>
                <Grid item xs={12} sm="auto">
                  <Button
                    variant="contained"
                    startIcon={<Google />}
                    className={`${classes.socialButton} ${classes.googleButton}`}
                    sx={{
                      minWidth: '140px',
                      boxShadow: 'none',
                    }}
                    onClick={() => console.log('Google login clicked')}
                  >
                    Google
                  </Button>
                </Grid>
                <Grid item xs={12} sm="auto">
                  <Button
                    variant="contained"
                    startIcon={<LinkedIn />}
                    className={`${classes.socialButton} ${classes.linkedinButton}`}
                    sx={{
                      minWidth: '140px',
                    }}
                    onClick={() => console.log('LinkedIn login clicked')}
                  >
                    LinkedIn
                  </Button>
                </Grid>
                <Grid item xs={12} sm="auto">
                  <Button
                    variant="contained"
                    startIcon={<LockOpen />}
                    className={`${classes.socialButton} ${classes.ssoButton}`}
                    sx={{
                      minWidth: '180px',
                    }}
                    onClick={() => console.log('SSO login clicked')}
                  >
                    Enterprise SSO
                  </Button>
                </Grid>
              </Grid>
            </Box>

            <Box className={classes.footer}>
              <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                New operative?{' '}
                <Link
                  onClick={() => navigate('/kloudLenz/signUp')}
                  className={classes.link}
                >
                  Request Access
                </Link>
              </Typography>
            </Box>
          </Box >
        </Container >
      </Fade >
    </Box >
  );
};

export default Login;
