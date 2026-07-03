import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Paper,
    TextField,
    Button,
    Typography,
    MenuItem,
    Grid,
    InputAdornment,
    IconButton,
    Link,
    Alert,
    Select,
    FormControl,
    InputLabel,
    Divider,
    Chip,
    Fade,
    CircularProgress
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    Mail,
    Lock,
    Person,
    Business,
    Public,
    Map,
    CurrencyExchange,
    CalendarMonth,
    ArrowRight,
    Google,
    LinkedIn,
    LockOpen
} from '@mui/icons-material';
import { makeStyles } from '@mui/styles';
import { client } from '../../actions/index';
// ... (rest unchanged)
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
        padding: '1.5rem 1rem',
    },
    // glowOrb removed

    container: {
        position: 'relative',
        zIndex: 1,
    },
    glassPanel: {
        padding: '2rem 2rem',
        borderRadius: 'var(--radius-panel)',
        background: 'var(--bg-glass)',
        border: '1px solid var(--border-glass)',
        boxShadow: 'var(--shadow-diffused)',
        maxWidth: '56rem',
        margin: '0 auto',
        width: '100%',
    },
    header: {
        textAlign: 'center',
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
    platformSelection: {
        marginBottom: '1.5rem',
        textAlign: 'center',
    },
    platformChip: {
        borderRadius: 'var(--radius-pill)',
        padding: '1rem 0.8rem',
        fontSize: '0.9rem',
        fontWeight: 700,
        fontFamily: 'var(--font-heading)',
        border: '1px solid var(--border-glass)',
        backgroundColor: 'rgba(255,255,255,0.03)',
        color: 'var(--text-secondary)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
            backgroundColor: 'rgba(255,255,255,0.08)',
            transform: 'translateY(-2px)',
        },
        '&.selected': {
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            borderColor: 'var(--accent-indigo)',
            color: 'var(--accent-indigo)',
            boxShadow: '0 0 15px var(--accent-indigo-glow)',
        },
    },
    sectionTitle: {
        fontFamily: 'var(--font-heading)',
        fontWeight: 700,
        color: 'var(--text-primary)',
        fontSize: '0.85rem',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        marginBottom: '0.75rem',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        opacity: 0.9,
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
        '& .MuiSelect-select': {
            color: 'var(--text-primary)',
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
        marginTop: '1rem',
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

const countries = ['United States', 'Canada', 'United Kingdom', 'Australia', 'India', 'Germany', 'France'];
const states = ['California', 'New York', 'Texas', 'Florida', 'Illinois', 'Washington'];
const currencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR'];

const SignUp = () => {
    const classes = useStyles();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        selectedPlatform: 'zuora', // Default will be overridden by useEffect
        accountName: '',
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        country: 'United States',
        state: 'California',
        currency: 'USD',
        billCycleDay: '1',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    React.useEffect(() => {
        const fetchPlatform = async () => {
            try {
                const response = await client.get('/api/v1/account/platform-config');
                if (response.data?.data) {
                    setFormData(prev => ({ ...prev, selectedPlatform: response.data.data.toLowerCase() }));
                }
            } catch (err) {
                console.error('Failed to fetch platform config:', err);
                // Fallback to zuora if API fails
            } finally {
                setPageLoading(false);
            }
        };
        fetchPlatform();
    }, []);

    const handleChange = (field) => (event) => {
        setFormData({ ...formData, [field]: event.target.value });
        setError('');
    };

    const handlePlatformSelect = (platform) => {
        setFormData({ ...formData, selectedPlatform: platform });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters long');
            return;
        }

        const hasLetter = /[a-zA-Z]/.test(formData.password);
        const hasNumber = /\d/.test(formData.password);
        if (!hasLetter || !hasNumber) {
            setError('Password must contain at least one letter and one number');
            return;
        }

        setLoading(true);

        try {
            let signupData;
            let endpoint;

            if (formData.selectedPlatform === 'maxio') {
                endpoint = '/api/v1/maxio/account/create';
                signupData = {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    userEmail: formData.email,
                    userPassword: formData.password,
                    platform: formData.selectedPlatform,
                    country: formData.country,
                    state: formData.state
                };
            } else {
                endpoint = '/api/v1/zuora/account/create';
                signupData = {
                    name: formData.accountName,
                    autoPay: false,
                    currency: formData.currency,
                    billCycleDay: parseInt(formData.billCycleDay),
                    billToContact: {
                        firstName: formData.firstName,
                        lastName: formData.lastName,
                        country: formData.country,
                        state: formData.state,
                    },
                    userEmail: formData.email,
                    userPassword: formData.password,
                    platform: formData.selectedPlatform,
                };
            }

            const response = await client.post(endpoint, signupData);

            if (response.data.data && response.data.data.success) {
                setSuccessMessage('Intelligence profile established successfully!');
                setTimeout(() => {
                    navigate('/kloudLenz/login');
                }, 2000);
            } else {
                setError(response.data.message || 'Verification failed. Try again.');
            }
        } catch (err) {
            console.error('Signup error:', err);
            setError(err.response?.data?.message || 'Interface timeout. Check connection.');
        } finally {
            setLoading(false);
        }
    };

    if (pageLoading) {
        return (
            <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'var(--bg-midnight)' }}>
                <CircularProgress sx={{ color: 'var(--accent-indigo)' }} />
            </Box>
        );
    }

    return (
        <Box className={classes.root}>
            {/* Glow Orb Removed */}

            <Fade in={true} timeout={1000}>
                <Container className={classes.container} maxWidth="lg">
                    <Box className={classes.glassPanel}>
                        <Box className={classes.header}>
                            <img src={KloudLenzLogo} alt="KloudLenz" className={classes.logo} />
                            <Typography variant="h5" className={classes.title}>
                                Account Activation
                            </Typography>
                            <Typography className={classes.subtitle} sx={{ fontWeight: 600, color: 'var(--text-primary)', mb: 0.5 }}>
                                Any Billing system. One Subscriber Portal.
                            </Typography>
                        </Box>

                        {/* Social Signup Options */}
                        <Box sx={{ mb: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <Grid container spacing={2} justifyContent="center" sx={{ maxWidth: '600px', mb: 3 }}>
                                <Grid item xs={12} sm="auto">
                                    <Button
                                        variant="contained"
                                        startIcon={<Google />}
                                        className={`${classes.socialButton} ${classes.googleButton}`}
                                        sx={{
                                            minWidth: '140px',
                                            boxShadow: 'none',
                                        }}
                                        onClick={() => console.log('Google signup clicked')}
                                    >
                                        Google
                                    </Button>
                                </Grid>
                                <Grid item xs={12} sm="auto">
                                    <Button
                                        variant="contained"
                                        startIcon={<LinkedIn />}
                                        className={`${classes.socialButton} ${classes.linkedinButton}`}
                                        sx={{ minWidth: '140px' }}
                                        onClick={() => console.log('LinkedIn signup clicked')}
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
                                        onClick={() => console.log('SSO signup clicked')}
                                    >
                                        Enterprise SSO
                                    </Button>
                                </Grid>
                            </Grid>
                            <Box className={classes.divider} sx={{ width: '100%', mt: 0, '&::before, &::after': { borderColor: 'var(--border-glass)' } }}>
                                <Typography className={classes.dividerText} sx={{ color: 'var(--text-muted)', bgcolor: 'transparent' }}>
                                    OR Register with new data
                                </Typography>
                            </Box>
                        </Box>
                        {/* 
                        <Box className={classes.platformSelection}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'var(--text-secondary)', mb: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                TARGET PLATFORM
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                                <Chip
                                    label="ZUORA CORE"
                                    onClick={() => handlePlatformSelect('zuora')}
                                    className={`${classes.platformChip} ${formData.selectedPlatform === 'zuora' ? 'selected' : ''}`}
                                    sx={{ minWidth: 140 }}
                                />
                                <Chip
                                    label="MAXIO INFRA"
                                    onClick={() => handlePlatformSelect('maxio')}
                                    className={`${classes.platformChip} ${formData.selectedPlatform === 'maxio' ? 'selected' : ''}`}
                                    sx={{ minWidth: 140 }}
                                />
                            </Box>
                        </Box> */}

                        {error && (
                            <Alert severity="error" sx={{ mb: 4, borderRadius: '12px', bgcolor: 'rgba(211,47,47,0.1)', color: '#ff8a80', border: '1px solid rgba(211,47,47,0.2)' }}>
                                {error}
                            </Alert>
                        )}
                        {successMessage && (
                            <Alert severity="success" sx={{ mb: 4, borderRadius: '12px', bgcolor: 'rgba(46,204,113,0.1)', color: 'var(--accent-indigo)', border: '1px solid rgba(46,204,113,0.2)' }}>
                                {successMessage}
                            </Alert>
                        )}

                        <form onSubmit={handleSubmit} autoComplete="off">
                            <Grid container spacing={4}>
                                {/* Identity & Access */}
                                <Grid item xs={12} md={6}>
                                    <Typography className={classes.sectionTitle}>
                                        <Person sx={{ fontSize: 18 }} /> IDENTITY & ACCESS
                                    </Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={6}>
                                            <TextField
                                                fullWidth
                                                label="First Name"
                                                value={formData.firstName}
                                                onChange={handleChange('firstName')}
                                                required
                                                className={classes.textField}
                                                autoComplete="off"
                                            />
                                        </Grid>
                                        <Grid item xs={6}>
                                            <TextField
                                                fullWidth
                                                label="Last Name"
                                                value={formData.lastName}
                                                onChange={handleChange('lastName')}
                                                required
                                                className={classes.textField}
                                                autoComplete="off"
                                            />
                                        </Grid>
                                        <Grid item xs={12}>
                                            <TextField
                                                fullWidth
                                                label="Enterprise Email"
                                                type="email"
                                                value={formData.email}
                                                onChange={handleChange('email')}
                                                required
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
                                        </Grid>
                                        <Grid item xs={6}>
                                            <TextField
                                                fullWidth
                                                label="Credential"
                                                type={showPassword ? 'text' : 'password'}
                                                value={formData.password}
                                                onChange={handleChange('password')}
                                                required
                                                className={classes.textField}
                                                autoComplete="new-password"
                                                InputProps={{
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: 'var(--text-muted)' }}>
                                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                                            </IconButton>
                                                        </InputAdornment>
                                                    ),
                                                }}
                                            />
                                        </Grid>
                                        <Grid item xs={6}>
                                            <TextField
                                                fullWidth
                                                label="Confirm"
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                value={formData.confirmPassword}
                                                onChange={handleChange('confirmPassword')}
                                                required
                                                className={classes.textField}
                                                autoComplete="new-password"
                                                InputProps={{
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end" sx={{ color: 'var(--text-muted)' }}>
                                                                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                                            </IconButton>
                                                        </InputAdornment>
                                                    ),
                                                }}
                                            />
                                        </Grid>
                                    </Grid>
                                </Grid>

                                {/* Organization Details */}
                                <Grid item xs={12} md={6}>
                                    <Typography className={classes.sectionTitle}>
                                        <Business sx={{ fontSize: 18 }} /> ORGANIZATION & REGION
                                    </Typography>
                                    <Grid container spacing={2}>
                                        {formData.selectedPlatform === 'zuora' && (
                                            <Grid item xs={12}>
                                                <TextField
                                                    fullWidth
                                                    label="Business Entity Name"
                                                    value={formData.accountName}
                                                    onChange={handleChange('accountName')}
                                                    required
                                                    className={classes.textField}
                                                    InputProps={{
                                                        startAdornment: (
                                                            <InputAdornment position="start">
                                                                <Business />
                                                            </InputAdornment>
                                                        ),
                                                    }}
                                                />
                                            </Grid>
                                        )}
                                        <Grid item xs={6}>
                                            <FormControl fullWidth className={classes.textField}>
                                                <InputLabel>Country</InputLabel>
                                                <Select
                                                    value={formData.country}
                                                    onChange={handleChange('country')}
                                                    label="Country"
                                                    startAdornment={<InputAdornment position="start"><Public /></InputAdornment>}
                                                >
                                                    {countries.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <FormControl fullWidth className={classes.textField}>
                                                <InputLabel>State</InputLabel>
                                                <Select
                                                    value={formData.state}
                                                    onChange={handleChange('state')}
                                                    label="State"
                                                    startAdornment={<InputAdornment position="start"><Map /></InputAdornment>}
                                                >
                                                    {states.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        {formData.selectedPlatform === 'zuora' && (
                                            <>
                                                <Grid item xs={6}>
                                                    <FormControl fullWidth className={classes.textField}>
                                                        <InputLabel>Currency</InputLabel>
                                                        <Select
                                                            value={formData.currency}
                                                            onChange={handleChange('currency')}
                                                            label="Currency"
                                                            startAdornment={<InputAdornment position="start"><CurrencyExchange /></InputAdornment>}
                                                        >
                                                            {currencies.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                                                        </Select>
                                                    </FormControl>
                                                </Grid>
                                                <Grid item xs={6}>
                                                    <TextField
                                                        fullWidth
                                                        label="Bill Cycle Day"
                                                        type="number"
                                                        value={formData.billCycleDay}
                                                        onChange={handleChange('billCycleDay')}
                                                        required
                                                        inputProps={{ min: 1, max: 31 }}
                                                        className={classes.textField}
                                                        InputProps={{
                                                            startAdornment: (
                                                                <InputAdornment position="start">
                                                                    <CalendarMonth />
                                                                </InputAdornment>
                                                            ),
                                                        }}
                                                    />
                                                </Grid>
                                            </>
                                        )}
                                    </Grid>
                                </Grid>
                            </Grid>

                            <EstuateButton
                                type="submit"
                                fullWidth
                                disabled={loading}
                                sx={{ mt: 2 }}
                            >
                                {loading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        Establish Access <ArrowRight sx={{ fontSize: 20 }} />
                                    </Box>
                                )}
                            </EstuateButton>
                        </form>

                        <Box className={classes.footer}>
                            <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                                Already authorized?{' '}
                                <Link
                                    onClick={() => navigate('/kloudLenz/login')}
                                    className={classes.link}
                                >
                                    Sign In
                                </Link>
                            </Typography>
                        </Box>
                    </Box>
                </Container>
            </Fade>
        </Box >
    );
};

export default SignUp;
