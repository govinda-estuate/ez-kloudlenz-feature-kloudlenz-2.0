import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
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
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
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
}));

const AdminLogin = () => {
    const classes = useStyles();
    const navigate = useNavigate();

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
            const loginDto = { userEmail: email, userPassword: password };
            const response = await client.post('/api/v1/account/login', loginDto);

            const account = response.data && (response.data.data || response.data);
            if (account && account.role && account.role.toUpperCase() === 'ADMIN') {
                localStorage.setItem('adminUser', JSON.stringify(account));
                localStorage.setItem('isAdmin', 'true');
                navigate('/kloudLenz/dashboard');
            } else {
                setError('Invalid admin credentials.');
            }
        } catch (err) {
            console.error('Admin Login error:', err);
            setError('Access denied. Authorization failed.');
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
                                <Shield sx={{ fontSize: 32, color: 'var(--accent-indigo)' }} />
                                Admin Portal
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
                                label="Admin Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className={classes.textField}
                                autoComplete="off"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Mail sx={{ color: 'var(--accent-indigo)', opacity: 0.7, fontSize: 20 }} />
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            <TextField
                                fullWidth
                                label="Secret Key"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className={classes.textField}
                                autoComplete="new-password"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Lock sx={{ color: 'var(--accent-indigo)', opacity: 0.7, fontSize: 20 }} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: 'var(--text-muted)' }}>
                                                {showPassword ? <VisibilityOff size={20} /> : <Visibility size={20} />}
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
                                        Authorize Access <ArrowRight size={20} />
                                    </Box>
                                )}
                            </EstuateButton>
                        </form>

                        <Box className={classes.footer}>
                            <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                                Need administrator privileges?{' '}
                                <Link
                                    onClick={() => navigate('/kloudLenz/admin/signup')}
                                    className={classes.link}
                                >
                                    Register Admin
                                </Link>
                            </Typography>
                            <Link
                                onClick={() => navigate('/kloudLenz/login')}
                                sx={{ color: 'var(--text-muted)', fontSize: '0.85rem', mt: 1 }}
                            >
                                Return to standard portal
                            </Link>
                        </Box>
                    </Box>
                </Container>
            </Fade>
        </Box>
    );
};

export default AdminLogin;
