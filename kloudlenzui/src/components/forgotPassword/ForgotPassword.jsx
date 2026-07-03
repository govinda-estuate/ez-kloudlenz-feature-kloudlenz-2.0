import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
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
  Shield
} from '@mui/icons-material';
import { makeStyles } from '@mui/styles';
import { client } from '../../actions/index';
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
    padding: '24px',
  },
  // glowOrb removed

  container: {
    position: 'relative',
    zIndex: 1,
  },
  glassPanel: {
    padding: '48px 40px',
    borderRadius: 'var(--radius-panel)',
    background: 'var(--bg-glass)',
    border: '1px solid var(--border-glass)',
    boxShadow: 'var(--shadow-diffused)',
    maxWidth: 480,
    margin: '0 auto',
    width: '100%',
    textAlign: 'center',
  },
  header: {
    marginBottom: '40px',
  },
  logo: {
    height: '5rem',
    marginBottom: '24px',
    filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.1))',
  },
  title: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 800,
    color: 'var(--text-primary)',
    marginBottom: '12px',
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
    gap: '20px',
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
    marginTop: '12px',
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
    marginTop: '32px',
    textAlign: 'center',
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
}));

const ForgotPassword = () => {
  const classes = useStyles();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Basic password validation
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    const hasLetter = /[a-zA-Z]/.test(newPassword);
    const hasNumber = /\d/.test(newPassword);
    if (!hasLetter || !hasNumber) {
      setError('Password must contain at least one letter and one number');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const updateDto = {
        userEmail: email,
        userPassword: newPassword,
      };

      const response = await client.post('/api/v1/account/updatePassword', updateDto);

      if (response.data === 'updated') {
        setSuccess('Credentials updated successfully!');
        setTimeout(() => {
          navigate('/kloudLenz/login');
        }, 2000);
      } else {
        setError('Failed to update credentials. Please verify your email.');
      }
    } catch (err) {
      console.error('Password update error:', err);
      setError('Interface timeout. Check connection.');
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
              <Typography variant="h4" className={classes.title}>
                Secure Reset
              </Typography>
              <Typography className={classes.subtitle} sx={{ fontWeight: 600, color: 'var(--text-primary)', mb: 0.5 }}>
                Any Billing system. One Subscriber Portal.
              </Typography>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(211, 47, 47, 0.1)', color: '#ff8a80', border: '1px solid rgba(211, 47, 47, 0.2)' }}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(46, 204, 113, 0.1)', color: 'var(--accent-indigo)', border: '1px solid rgba(46, 204, 113, 0.2)' }}>
                {success}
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
                className={classes.textField}
                autoComplete="off"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Mail sx={{ color: 'var(--accent-indigo)', opacity: 0.7, fontSize: 18 }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                label="New Credential"
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className={classes.textField}
                autoComplete="new-password"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: 'var(--accent-indigo)', opacity: 0.7, fontSize: 18 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: 'var(--text-muted)' }}>
                        {showPassword ? <VisibilityOff sx={{ fontSize: 18, color: 'var(--text-muted)' }} /> : <Visibility sx={{ fontSize: 18, color: 'var(--text-muted)' }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                label="Confirm Credential"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className={classes.textField}
                autoComplete="new-password"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Shield sx={{ color: 'var(--accent-indigo)', opacity: 0.7, fontSize: 18 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end" sx={{ color: 'var(--text-muted)' }}>
                        {showConfirmPassword ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <EstuateButton
                type="submit"
                fullWidth
                disabled={loading}
                sx={{ mt: 2 }}
              >
                {loading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    Update Access <ArrowRight sx={{ fontSize: 20 }} />
                  </Box>
                )}
              </EstuateButton>
            </form>

            <Box className={classes.footer}>
              <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                Recalled your credentials?{' '}
                <Link
                  onClick={() => navigate('/kloudLenz/login')}
                  className={classes.link}
                >
                  Return to Login
                </Link>
              </Typography>
            </Box>
          </Box>
        </Container>
      </Fade>
    </Box>
  );
};

export default ForgotPassword;
