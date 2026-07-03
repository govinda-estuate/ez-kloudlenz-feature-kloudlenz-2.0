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
    Fade,
    Grid
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    Mail,
    Lock,
    ArrowRight,
    Shield,
    Person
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
        padding: '2rem 1.5rem',
    },
    // glowOrb removed

    container: {
        position: 'relative',
        zIndex: 1,
    },
    glassPanel: {
        padding: '2.5rem 2rem',
        borderRadius: 'var(--radius-panel)',
        background: 'var(--bg-glass)',
        border: '1px solid var(--border-glass)',
        boxShadow: 'var(--shadow-diffused)',
        maxWidth: '33.75rem',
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
        gap: '20px',
        textAlign: 'left',
    },
    textField: {
        '& .MuiOutlinedInput-root': {
            borderRadius: 'var(--radius-item)',
            backgroundColor: 'var(--bg-slate)', /* Light grey input bg */
            transition: 'all 0.3s ease',
            color: 'var(--text-primary)',
            '& fieldset': {
                borderColor: '#cccccc', /* Estuate grey border */
            },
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

const AdminSignUp = () => {
    const classes = useStyles();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        // Basic password validation
        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters long');
            setLoading(false);
            return;
        }

        const hasLetter = /[a-zA-Z]/.test(formData.password);
        const hasNumber = /\d/.test(formData.password);
        if (!hasLetter || !hasNumber) {
            setError('Password must contain at least one letter and one number');
            setLoading(false);
            return;
        }

        setLoading(true);

        try {
            const response = await client.post('/api/v1/admin/signup', formData);

            if (response.data && response.data.data) {
                setSuccess('Administrator profile initialized.');
                setTimeout(() => navigate('/kloudLenz/login'), 2000);
            } else {
                setError('Signup failed. Profile rejected.');
            }
        } catch (err) {
            console.error('Admin Signup error:', err);
            const message = err.response?.data?.message || 'Interface timeout. Registry unavailable.';
            // Clean up common prefixes if any
            setError(message.replace('Signup failed: ', ''));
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
                                Admin Activation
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
                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        label="First Name"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        required
                                        className={classes.textField}
                                        autoComplete="off"
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <Person sx={{ color: 'var(--accent-indigo)', opacity: 0.7, fontSize: 20 }} />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        label="Last Name"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        required
                                        className={classes.textField}
                                        autoComplete="off"
                                    />
                                </Grid>
                            </Grid>

                            <TextField
                                fullWidth
                                label="Admin Email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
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
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                value={formData.password}
                                onChange={handleChange}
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

                            <EstuateButton
                                type="submit"
                                fullWidth
                                disabled={loading}
                                sx={{ mt: 2 }}
                            >
                                {loading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        Establish Admin Profile <ArrowRight size={20} />
                                    </Box>
                                )}
                            </EstuateButton>
                        </form>

                        <Box className={classes.footer}>
                            <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                                Already registered?{' '}
                                <Link
                                    onClick={() => navigate('/kloudLenz/login')}
                                    className={classes.link}
                                >
                                    Admin Login
                                </Link>
                            </Typography>
                        </Box>
                    </Box>
                </Container>
            </Fade>
        </Box>
    );
};

export default AdminSignUp;
