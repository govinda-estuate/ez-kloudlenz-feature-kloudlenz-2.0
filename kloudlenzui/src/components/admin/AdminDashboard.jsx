import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Container,
    Grid,
    Card,
    Button,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Alert,
    Avatar,
    Divider,
    Fade,
    Radio,
    RadioGroup,
    FormControlLabel
} from '@mui/material';
import {
    Person,
    Settings,
    Storage,
    Logout,
    Add,
    Edit,
    Delete,
    Dashboard,
    Business,
    Key,
    Link as LinkIcon,
    Dns,
    Shield,
    CreditCard,
    TrendingDown,
    Login
} from '@mui/icons-material';
import { makeStyles } from '@mui/styles';
import { client } from '../../actions/index';
import LogoFinal from '../../assets/images/App_logo.png';
import EstuateButton from '../reusablecomponents/EstuateButton';
import ChurnDashboard from '../churn/ChurnDashboard';

const drawerWidth = '17.5rem'; // ~280px, scalable

const useStyles = makeStyles((theme) => ({
    root: {
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: 'var(--bg-midnight)',
        color: 'var(--text-primary)',
    },
    drawer: {
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            backgroundColor: '#F4F6F8',
            borderRight: '1px solid #E2E8F0',
            color: 'var(--text-primary)',
            boxShadow: '10px 0 15px -3px rgba(0,0,0,0.1)'
        },
    },
    drawerHeader: {
        display: 'flex',
        alignItems: 'center',
        padding: '24px 24px',
        gap: '12px',
        cursor: 'pointer',
        '& img': {
            height: '50px',
            objectFit: 'contain',
            filter: 'invert(1) brightness(#F4F6F8)'
        },
    },
    listItem: {
        margin: '8px 16px',
        borderRadius: '8px',
        transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        '&.Mui-selected': {
            backgroundColor: 'rgba(196, 18, 48, 0.1)',
            '& .MuiListItemIcon-root': {
                color: 'var(--accent-indigo)',
            },
            '& .MuiListItemText-primary': {
                color: 'var(--accent-indigo)',
                fontWeight: 700,
            },
            '&::before': {
                content: '""',
                position: 'absolute',
                left: 0,
                height: '24px',
                width: '3px',
                borderRadius: '0 4px 4px 0',
                backgroundColor: 'var(--accent-indigo)',
            }
        },
        '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.05)',
            transform: 'translateX(4px)',
            cursor: 'pointer',
            '& .MuiListItemIcon-root, & .MuiListItemText-primary': {
                color: 'var(--accent-indigo)',
            }
        },
    },
    listIcon: {
        color: 'var(--text-secondary)',
        minWidth: '40px',
    },
    content: {
        flexGrow: 1,
        padding: '40px',
    },
    card: {
        backgroundColor: 'var(--bg-glass)',
        backdropFilter: 'var(--glass-blur)',
        border: '1px solid var(--border-glass)',
        borderRadius: 'var(--radius-card)',
        padding: '32px',
        boxShadow: 'var(--shadow-diffused)',
        height: '100%',
    },
    sectionTitle: {
        fontFamily: 'var(--font-heading)',
        fontWeight: 700,
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        color: 'var(--text-primary)',
    },
    tableContainer: {
        backgroundColor: 'transparent',
        boxShadow: 'none',
        '& .MuiTableCell-root': {
            color: 'var(--text-secondary)',
            borderColor: 'var(--border-glass)',
            padding: '16px',
        },
        '& .MuiTableHead-root .MuiTableCell-root': {
            color: 'var(--text-primary)',
            fontWeight: 700,
            backgroundColor: '#F8FAFC',
        },
    },
    textField: {
        marginBottom: '20px',
        '& .MuiOutlinedInput-root': {
            backgroundColor: '#fff',
            borderRadius: '8px',
            color: 'var(--text-primary)',
            '& fieldset': { borderColor: 'var(--border-glass)' },
            '&:hover fieldset': { borderColor: 'var(--accent-indigo)' },
            '&.Mui-focused fieldset': { borderColor: 'var(--accent-indigo)' },
        },
        '& .MuiInputLabel-root': { color: 'var(--text-secondary)' },
        '& .MuiSelect-select': {
            backgroundColor: '#fff',
        }
    },
    actionButton: {
        borderRadius: '8px',
        textTransform: 'none',
        fontWeight: 700,
        padding: '10px 24px',
        fontFamily: 'var(--font-heading)',
    },
    indigoButton: {
        // Will be removed as we're using EstuateButton which handles its own styling
    },
    profileAvatar: {
        width: 100,
        height: 100,
        backgroundColor: 'var(--accent-indigo)',
        fontSize: '2.5rem',
        fontWeight: 700,
        marginBottom: '20px',
        boxShadow: 'var(--shadow-diffused)',
    },
    dialogPaper: {
        backgroundColor: '#FFFFFF',
        color: 'var(--text-primary)',
        borderRadius: 'var(--radius-card)',
        border: '1px solid var(--border-glass)',
        boxShadow: 'var(--shadow-card)',
    },
    platformChip: {
        padding: '4px 12px',
        borderRadius: '8px',
        backgroundColor: 'rgba(196, 18, 48, 0.1)',
        color: 'var(--accent-indigo)',
        fontSize: '0.75rem',
        fontWeight: 700,
        textTransform: 'uppercase',
    }
}));

const AdminDashboard = () => {
    const classes = useStyles();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('profile');
    const [adminData, setAdminData] = useState(null);
    const [systems, setSystems] = useState([]);
    const [platforms, setPlatforms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingSystem, setEditingSystem] = useState(null);
    const [systemForm, setSystemForm] = useState({
        platformName: '',
        accountName: '',
        tenantId: '',
        clientId: '',
        clientSecret: ''
    });

    const [paymentConfigs, setPaymentConfigs] = useState([]);
    const [editingPaymentConfig, setEditingPaymentConfig] = useState(null);
    const [paymentConfigDialogOpen, setPaymentConfigDialogOpen] = useState(false);
    const [paymentConfigForm, setPaymentConfigForm] = useState({
        platform: 'Zuora',
        type: 'CreditCard',
        pageId: ''
    });

    // Platform Configuration State
    const [defaultPlatform, setDefaultPlatform] = useState('maxio');
    const [userOverrides, setUserOverrides] = useState([]);
    const [overrideDialogOpen, setOverrideDialogOpen] = useState(false);
    const [editingOverride, setEditingOverride] = useState(null);
    const [overrideForm, setOverrideForm] = useState({
        userEmail: '',
        platform: 'maxio'
    });
    const [platformConfigLoading, setPlatformConfigLoading] = useState(false);

    useEffect(() => {
        const storedAdmin = JSON.parse(localStorage.getItem('adminUser'));
        if (!storedAdmin) {
            navigate('/kloudLenz/admin/login');
            return;
        }
        fetchAdminData(storedAdmin.userEmail || storedAdmin.email);
        fetchPlatforms();
        fetchSystems(storedAdmin.userId || storedAdmin.id);
        fetchPaymentConfigs(storedAdmin.userId || storedAdmin.id);
        fetchPlatformConfig();
        fetchUserOverrides();
    }, [navigate]);

    const fetchAdminData = async (email) => {
        try {
            const response = await client.get(`/api/v1/admin/dashboard/me/${email}`);
            setAdminData(response.data.data);
        } catch (err) {
            setError('Failed to fetch admin identity.');
        }
    };

    const fetchPlatforms = async () => {
        try {
            const response = await client.get('/api/v1/admin/dashboard/platforms');
            setPlatforms(response.data.data);
        } catch (err) {
            console.error('Platforms fetch error:', err);
        }
    };

    const fetchSystems = async (adminId) => {
        try {
            // Added cache buster to ensure UI reflects DB changes
            const response = await client.get(`/api/v1/admin/dashboard/systems/${adminId}?t=${Date.now()}`);
            setSystems(response.data.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to fetch system configurations.');
            setLoading(false);
        }
    };

    const fetchPaymentConfigs = async (adminId) => {
        try {
            // Added cache buster to ensure UI reflects DB changes
            const response = await client.get(`/api/v1/admin/dashboard/payment-pages/${adminId}?t=${Date.now()}`);
            setPaymentConfigs(response.data.data);
        } catch (err) {
            console.error('Failed to fetch payment configs');
        }
    };

    // Platform Configuration Functions
    const fetchPlatformConfig = async () => {
        try {
            const response = await client.get('/api/v1/admin/dashboard/platform-config');
            if (response.data?.data?.defaultPlatform) {
                setDefaultPlatform(response.data.data.defaultPlatform);
            }
        } catch (err) {
            console.error('Failed to fetch platform config:', err);
        }
    };

    const fetchUserOverrides = async () => {
        try {
            const response = await client.get('/api/v1/admin/dashboard/platform-config/overrides');
            setUserOverrides(response.data.data || []);
        } catch (err) {
            console.error('Failed to fetch user overrides:', err);
        }
    };

    const handleSaveDefaultPlatform = async (platform) => {
        setPlatformConfigLoading(true);
        try {
            const adminId = adminData?.userId || JSON.parse(localStorage.getItem('adminUser'))?.userId;
            await client.post('/api/v1/admin/dashboard/platform-config', {
                defaultPlatform: platform,
                adminId
            });
            setDefaultPlatform(platform);
            alert(`Default platform set to ${platform.charAt(0).toUpperCase() + platform.slice(1)}`);
        } catch (err) {
            console.error('Failed to save default platform:', err);
            alert('Failed to save default platform. Please try again.');
        } finally {
            setPlatformConfigLoading(false);
        }
    };

    const handleOpenOverrideDialog = (override = null) => {
        if (override) {
            setEditingOverride(override);
            setOverrideForm({
                userEmail: override.userEmail,
                platform: override.platform
            });
        } else {
            setEditingOverride(null);
            setOverrideForm({
                userEmail: '',
                platform: 'maxio'
            });
        }
        setOverrideDialogOpen(true);
    };

    const handleSaveUserOverride = async () => {
        if (!overrideForm.userEmail || !overrideForm.platform) {
            alert('Please fill in all fields');
            return;
        }
        try {
            const adminId = adminData?.userId || JSON.parse(localStorage.getItem('adminUser'))?.userId;
            await client.post('/api/v1/admin/dashboard/platform-config/overrides', {
                ...overrideForm,
                adminId
            });
            setOverrideDialogOpen(false);
            fetchUserOverrides();
            setOverrideForm({ userEmail: '', platform: 'maxio' });
            setEditingOverride(null);
        } catch (err) {
            console.error('Failed to save user override:', err);
            alert('Failed to save user override. Please try again.');
        }
    };

    const handleDeleteUserOverride = async (id) => {
        if (!window.confirm('Delete this user override? The user will use the default platform.')) return;
        try {
            await client.delete(`/api/v1/admin/dashboard/platform-config/overrides/${id}`);
            fetchUserOverrides();
        } catch (err) {
            console.error('Failed to delete user override:', err);
            alert('Failed to delete user override.');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminUser');
        localStorage.removeItem('isAdmin');
        navigate('/kloudLenz/login');
    };

    const handleOpenDialog = (system = null) => {
        if (system) {
            setEditingSystem(system);
            setSystemForm({ ...system });
        } else {
            setEditingSystem(null);
            setSystemForm({
                platformName: '',
                accountName: '',
                tenantId: '',
                baseUrl: '',
                clientId: '',
                clientSecret: ''
            });
        }
        setDialogOpen(true);
    };

    const handleOpenPaymentConfigDialog = (config = null) => {
        if (config) {
            setEditingPaymentConfig(config);
            setPaymentConfigForm({ ...config });
        } else {
            setEditingPaymentConfig(null);
            setPaymentConfigForm({ platform: 'Zuora', type: 'CreditCard', pageId: '' });
        }
        setPaymentConfigDialogOpen(true);
    };

    const handleSaveSystem = async () => {
        try {
            const adminId = adminData?.userId || JSON.parse(localStorage.getItem('adminUser'))?.userId;
            if (!adminId) throw new Error('Identity verification failed.');

            const payload = { ...systemForm, adminId };

            if (editingSystem) {
                await client.put(`/api/v1/admin/dashboard/systems/${editingSystem.id}`, payload);
            } else {
                await client.post('/api/v1/admin/dashboard/systems', payload);
            }

            setDialogOpen(false);
            await fetchSystems(adminId);
        } catch (err) {
            console.error('Save configuration failed:', err);
            alert('Failed to save configuration. Please try again.');
        }
    };

    const handleSavePaymentConfig = async () => {
        try {
            const adminId = adminData?.userId || JSON.parse(localStorage.getItem('adminUser'))?.userId;
            if (!adminId) throw new Error('Identity verification failed.');

            const payload = { ...paymentConfigForm, adminId };

            if (editingPaymentConfig) {
                await client.put(`/api/v1/admin/dashboard/payment-pages/${editingPaymentConfig.id}`, payload);
            } else {
                await client.post('/api/v1/admin/dashboard/payment-pages', payload);
            }

            setPaymentConfigDialogOpen(false);
            // Explicitly wait for refresh to ensure UI sync
            setTimeout(() => {
                fetchPaymentConfigs(adminId);
            }, 300);

            setPaymentConfigForm({ platform: 'Zuora', type: 'CreditCard', pageId: '' });
            setEditingPaymentConfig(null);
        } catch (err) {
            console.error('Save payment configuration failed:', err);
            alert(`Failed to save payment config: ${err.response?.data?.message || err.message}`);
        }
    };

    const handleDeletePaymentConfig = async (id) => {
        if (!window.confirm('Delete this payment configuration?')) return;

        try {
            await client.delete(`/api/v1/admin/dashboard/payment-pages/${id}`);
            const adminId = adminData?.userId || JSON.parse(localStorage.getItem('adminUser'))?.userId;
            if (adminId) {
                // Short delay to allow DB to settle if needed, then re-fetch with cache bust
                setTimeout(() => fetchPaymentConfigs(adminId), 300);
            }
        } catch (err) {
            console.error('Payment config deletion failed:', err);
            alert(`Deletion failed: ${err.response?.data?.message || err.message}`);
            // Still re-fetch to ensure UI is in sync with actual state
            const adminId = adminData?.userId || JSON.parse(localStorage.getItem('adminUser'))?.userId;
            if (adminId) fetchPaymentConfigs(adminId);
        }
    };

    const handleDeleteSystem = async (id) => {
        if (!window.confirm('Terminate this system configuration?')) return;

        try {
            // 1. Execute deletion
            await client.delete(`/api/v1/admin/dashboard/systems/${id}`);

            // 2. Identify current admin for refresh
            const adminUser = JSON.parse(localStorage.getItem('adminUser'));
            const adminId = adminUser?.userId || adminUser?.id;

            if (adminId) {
                // 3. Refresh the systems list
                await fetchSystems(adminId);
            } else {
                console.warn('System deleted but could not find adminId for refresh');
                // Fallback: refresh if we have adminData
                if (adminData?.userId) await fetchSystems(adminData.userId);
            }
        } catch (err) {
            console.error('System termination failed:', err);
            setError('System termination failed. Check console for details.');
            alert('Deletion failed. The system could not be terminated.');
        }
    };

    if (loading && !adminData) {
        return (
            <Box sx={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', bgcolor: 'var(--bg-midnight)' }}>
                <CircularProgress sx={{ color: 'var(--accent-indigo)' }} />
            </Box>
        );
    }

    return (
        <Box className={classes.root}>
            <Drawer variant="permanent" className={classes.drawer}>
                <Box className={classes.drawerHeader} onClick={() => { setActiveTab('profile'); navigate('/kloudLenz/admin/dashboard'); }}>
                    <img src={LogoFinal} alt="Logo" />
                </Box>
                <Divider sx={{ borderColor: '#E2E8F0', mb: 2 }} />
                <List>
                    <ListItemButton
                        className={classes.listItem}
                        selected={activeTab === 'profile'}
                        onClick={() => setActiveTab('profile')}
                    >
                        <ListItemIcon className={classes.listIcon}><Person /></ListItemIcon>
                        <ListItemText primary="Admin Profile" />
                    </ListItemButton>
                    <ListItemButton
                        className={classes.listItem}
                        selected={activeTab === 'systems'}
                        onClick={() => setActiveTab('systems')}
                    >
                        <ListItemIcon className={classes.listIcon}><Storage /></ListItemIcon>
                        <ListItemText primary="Systems Manager" />
                    </ListItemButton>
                    <ListItemButton
                        className={classes.listItem}
                        selected={activeTab === 'payment-configs'}
                        onClick={() => setActiveTab('payment-configs')}
                    >
                        <ListItemIcon className={classes.listIcon}><CreditCard /></ListItemIcon>
                        <ListItemText primary="Payment Configs" />
                    </ListItemButton>
                    <ListItemButton
                        className={classes.listItem}
                        selected={activeTab === 'platform-config'}
                        onClick={() => setActiveTab('platform-config')}
                    >
                        <ListItemIcon className={classes.listIcon}><Settings /></ListItemIcon>
                        <ListItemText primary="Platform Config" />
                    </ListItemButton>
                    <ListItemButton
                        className={classes.listItem}
                        selected={activeTab === 'churn-prediction'}
                        onClick={() => setActiveTab('churn-prediction')}
                    >
                        <ListItemIcon className={classes.listIcon}><TrendingDown /></ListItemIcon>
                        <ListItemText primary="Churn Prediction" />
                    </ListItemButton>
                </List>
                <Box sx={{ flexGrow: 1 }} />
                <List>
                    <ListItemButton className={classes.listItem} onClick={handleLogout}>
                        <ListItemIcon className={classes.listIcon}><Logout /></ListItemIcon>
                        <ListItemText primary="Terminate Session" />
                    </ListItemButton>
                </List>
            </Drawer>

            <main className={classes.content}>
                <Container maxWidth="lg">
                    {error && <Alert severity="error" sx={{ mb: 4, borderRadius: '12px' }}>{error}</Alert>}

                    {activeTab === 'profile' && (
                        <Fade in={true}>
                            <Box>
                                <Typography variant="h4" className={classes.sectionTitle}>
                                    <Shield sx={{ color: 'var(--accent-indigo)' }} /> Security Identity
                                </Typography>
                                <Grid container spacing={4}>
                                    <Grid item xs={12} md={4}>
                                        <Card className={classes.card}>
                                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                <Avatar className={classes.profileAvatar}>
                                                    {adminData?.firstName?.charAt(0)}
                                                </Avatar>
                                                <Typography variant="h5" sx={{ color: 'var(--text-primary)', mb: 1, fontWeight: 700 }}>
                                                    {adminData?.firstName} {adminData?.lastName}
                                                </Typography>
                                                <Typography sx={{ color: 'var(--text-secondary)', mb: 3 }}>
                                                    System Administrator
                                                </Typography>
                                                <Box className={classes.platformChip} sx={{ bgcolor: 'rgba(46, 204, 113, 0.1)', color: 'var(--accent-mint)' }}>
                                                    ACTIVE STATUS
                                                </Box>
                                            </Box>
                                        </Card>
                                    </Grid>
                                    <Grid item xs={12} md={8}>
                                        <Card className={classes.card}>
                                            <Typography variant="h6" sx={{ color: 'var(--text-primary)', mb: 4, fontWeight: 700 }}>Account Details</Typography>
                                            <Grid container spacing={3}>
                                                <Grid item xs={12} sm={6}>
                                                    <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.9rem', mb: 0.5 }}>Identifier</Typography>
                                                    <Typography sx={{ color: 'var(--text-primary)' }}>{adminData?.userId}</Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>
                                                    <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.9rem', mb: 0.5 }}>Email</Typography>
                                                    <Typography sx={{ color: 'var(--text-primary)' }}>{adminData?.userEmail}</Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>
                                                    <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.9rem', mb: 0.5 }}>First Name</Typography>
                                                    <Typography sx={{ color: 'var(--text-primary)' }}>{adminData?.firstName}</Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>
                                                    <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.9rem', mb: 0.5 }}>Last Name</Typography>
                                                    <Typography sx={{ color: 'var(--text-primary)' }}>{adminData?.lastName}</Typography>
                                                </Grid>
                                            </Grid>
                                        </Card>
                                    </Grid>
                                </Grid>
                            </Box>
                        </Fade>
                    )}

                    {activeTab === 'systems' && (
                        <Fade in={true}>
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                                    <Typography variant="h4" className={classes.sectionTitle} sx={{ mb: 0 }}>
                                        <Storage sx={{ color: 'var(--accent-indigo)' }} /> Infrastructure Nodes
                                    </Typography>
                                    <EstuateButton
                                        startIcon={<Add />}
                                        onClick={() => handleOpenDialog()}
                                    >
                                        Initialize System
                                    </EstuateButton>
                                </Box>

                                <Card className={classes.card}>
                                    <TableContainer component={Paper} className={classes.tableContainer}>
                                        <Table>
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell>Platform</TableCell>
                                                    <TableCell>Account Name</TableCell>
                                                    <TableCell>Tenant ID</TableCell>
                                                    <TableCell>Base URL</TableCell>
                                                    <TableCell>Client ID</TableCell>
                                                    <TableCell>Secret</TableCell>
                                                    <TableCell align="right">Actions</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {systems.map((sys) => (
                                                    <TableRow key={sys.id}>
                                                        <TableCell>
                                                            <Box className={classes.platformChip}>{sys.platformName}</Box>
                                                        </TableCell>
                                                        <TableCell sx={{ fontWeight: 600 }}>{sys.accountName}</TableCell>
                                                        <TableCell sx={{ fontFamily: 'monospace', opacity: 0.8 }}>{sys.tenantId || '--'}</TableCell>
                                                        <TableCell sx={{ fontFamily: 'monospace', opacity: 0.8 }}>{sys.baseUrl || '--'}</TableCell>
                                                        <TableCell sx={{ fontSize: '0.85rem' }}>{sys.clientId}</TableCell>
                                                        <TableCell sx={{ fontFamily: 'monospace', opacity: 0.6 }}>••••••••••••</TableCell>
                                                        <TableCell align="right">
                                                            <IconButton onClick={() => handleOpenDialog(sys)} sx={{ color: 'var(--accent-indigo)' }}>
                                                                <Edit fontSize="small" />
                                                            </IconButton>
                                                            <IconButton onClick={() => handleDeleteSystem(sys.id)} sx={{ color: '#ff8a80' }}>
                                                                <Delete fontSize="small" />
                                                            </IconButton>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                                {systems.length === 0 && (
                                                    <TableRow>
                                                        <TableCell colSpan={5} align="center" sx={{ py: 8, opacity: 0.5 }}>
                                                            No systems linked to this administrator node.
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Card>
                            </Box>
                        </Fade>
                    )}

                    {activeTab === 'payment-configs' && (
                        <Fade in={true}>
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                                    <Typography variant="h4" className={classes.sectionTitle} sx={{ mb: 0 }}>
                                        <CreditCard sx={{ color: 'var(--accent-indigo)' }} /> Payment Page Configs
                                    </Typography>
                                    <EstuateButton
                                        startIcon={<Add />}
                                        onClick={() => handleOpenPaymentConfigDialog()}
                                    >
                                        Add Configuration
                                    </EstuateButton>
                                </Box>

                                <Card className={classes.card}>
                                    <TableContainer component={Paper} className={classes.tableContainer}>
                                        <Table>
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell>Platform</TableCell>
                                                    <TableCell>Type</TableCell>
                                                    <TableCell>Page ID</TableCell>
                                                    <TableCell align="right">Actions</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {paymentConfigs.map((config) => (
                                                    <TableRow key={config.id}>
                                                        <TableCell><Box className={classes.platformChip}>{config.platform}</Box></TableCell>
                                                        <TableCell sx={{ fontWeight: 600 }}>{config.type}</TableCell>
                                                        <TableCell sx={{ fontFamily: 'monospace', opacity: 0.8 }}>{config.pageId}</TableCell>
                                                        <TableCell align="right">
                                                            <IconButton onClick={() => handleOpenPaymentConfigDialog(config)} sx={{ color: 'var(--accent-indigo)' }}>
                                                                <Edit fontSize="small" />
                                                            </IconButton>
                                                            <IconButton onClick={() => handleDeletePaymentConfig(config.id)} sx={{ color: '#ff8a80' }}>
                                                                <Delete fontSize="small" />
                                                            </IconButton>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                                {paymentConfigs.length === 0 && (
                                                    <TableRow>
                                                        <TableCell colSpan={4} align="center" sx={{ py: 8, opacity: 0.5 }}>
                                                            No payment configurations found.
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Card>
                            </Box>
                        </Fade>
                    )}

                    {activeTab === 'platform-config' && (
                        <Fade in={true}>
                            <Box>
                                <Typography variant="h4" className={classes.sectionTitle}>
                                    <Settings sx={{ color: 'var(--accent-indigo)' }} /> Platform Configuration
                                </Typography>

                                {/* Default Platform Selection */}
                                <Card className={classes.card} sx={{ mb: 4 }}>
                                    <Typography variant="h6" sx={{ color: 'var(--text-primary)', mb: 3, fontWeight: 700 }}>
                                        Default Platform for All Users
                                    </Typography>
                                    <Typography sx={{ color: 'var(--text-secondary)', mb: 3 }}>
                                        Select the default billing platform. All new users will be assigned to this platform unless they have a specific override.
                                    </Typography>
                                    <FormControl component="fieldset">
                                        <RadioGroup
                                            value={defaultPlatform}
                                            onChange={(e) => handleSaveDefaultPlatform(e.target.value)}
                                            row
                                        >
                                            <FormControlLabel
                                                value="maxio"
                                                control={<Radio sx={{ color: 'var(--accent-indigo)', '&.Mui-checked': { color: 'var(--accent-indigo)' } }} />}
                                                label={
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Typography>Maxio</Typography>
                                                        {defaultPlatform === 'maxio' && (
                                                            <Box className={classes.platformChip} sx={{ bgcolor: 'rgba(46, 204, 113, 0.1)', color: 'var(--accent-mint)' }}>
                                                                ACTIVE
                                                            </Box>
                                                        )}
                                                    </Box>
                                                }
                                                disabled={platformConfigLoading}
                                            />
                                            <FormControlLabel
                                                value="zuora"
                                                control={<Radio sx={{ color: 'var(--accent-indigo)', '&.Mui-checked': { color: 'var(--accent-indigo)' } }} />}
                                                label={
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Typography>Zuora</Typography>
                                                        {defaultPlatform === 'zuora' && (
                                                            <Box className={classes.platformChip} sx={{ bgcolor: 'rgba(46, 204, 113, 0.1)', color: 'var(--accent-mint)' }}>
                                                                ACTIVE
                                                            </Box>
                                                        )}
                                                    </Box>
                                                }
                                                disabled={platformConfigLoading}
                                            />
                                        </RadioGroup>
                                    </FormControl>
                                </Card>
                            </Box>
                        </Fade>
                    )}

                    {activeTab === 'churn-prediction' && (
                        <Fade in={true}>
                            <Box sx={{ mt: -5, ml: -5, mr: -5 }}>
                                <ChurnDashboard hideSidebar={true} />
                            </Box>
                        </Fade>
                    )}
                </Container>
            </main>

            <Dialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{ className: classes.dialogPaper }}
            >
                <DialogTitle sx={{ fontFamily: 'var(--font-heading)', fontWeight: 700, pb: 1 }}>
                    {editingSystem ? 'Modify Infrastructure Node' : 'Initialize New System'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <FormControl fullWidth className={classes.textField}>
                            <InputLabel>Billing Platform</InputLabel>
                            <Select
                                value={systemForm.platformName}
                                onChange={(e) => setSystemForm({ ...systemForm, platformName: e.target.value })}
                                label="Billing Platform"
                            >
                                {platforms.map(p => (
                                    <MenuItem key={p.id} value={p.name}>{p.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField
                            fullWidth
                            label="Account Name"
                            className={classes.textField}
                            value={systemForm.accountName}
                            onChange={(e) => setSystemForm({ ...systemForm, accountName: e.target.value })}
                        />
                        <TextField
                            fullWidth
                            label="Tenant ID"
                            className={classes.textField}
                            value={systemForm.tenantId}
                            onChange={(e) => setSystemForm({ ...systemForm, tenantId: e.target.value })}
                        />
                        <TextField
                            fullWidth
                            label="Base API URL"
                            className={classes.textField}
                            value={systemForm.baseUrl}
                            onChange={(e) => setSystemForm({ ...systemForm, baseUrl: e.target.value })}
                        />
                        <TextField
                            fullWidth
                            label="Client ID (OAuth)"
                            className={classes.textField}
                            value={systemForm.clientId}
                            onChange={(e) => setSystemForm({ ...systemForm, clientId: e.target.value })}
                        />
                        <TextField
                            fullWidth
                            label="Client Secret (Encrypted)"
                            type="password"
                            className={classes.textField}
                            value={systemForm.clientSecret}
                            onChange={(e) => setSystemForm({ ...systemForm, clientSecret: e.target.value })}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, pt: 0 }}>
                    <Button onClick={() => setDialogOpen(false)} sx={{ color: 'var(--text-secondary)' }}>Cancel</Button>
                    <EstuateButton
                        onClick={handleSaveSystem}
                    >
                        {editingSystem ? 'Update Configuration' : 'Establish Link'}
                    </EstuateButton>
                </DialogActions>
            </Dialog>

            <Dialog
                open={paymentConfigDialogOpen}
                onClose={() => setPaymentConfigDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{ className: classes.dialogPaper }}
            >
                <DialogTitle sx={{ fontFamily: 'var(--font-heading)', fontWeight: 700, pb: 1 }}>
                    {editingPaymentConfig ? 'Modify Payment Configuration' : 'Add Payment Page Configuration'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <FormControl fullWidth className={classes.textField}>
                            <InputLabel>Platform</InputLabel>
                            <Select
                                value={paymentConfigForm.platform}
                                onChange={(e) => setPaymentConfigForm({ ...paymentConfigForm, platform: e.target.value })}
                                label="Platform"
                            >
                                <MenuItem value="Zuora">Zuora</MenuItem>
                                <MenuItem value="Maxio">Maxio</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl fullWidth className={classes.textField}>
                            <InputLabel>Type</InputLabel>
                            <Select
                                value={paymentConfigForm.type}
                                onChange={(e) => setPaymentConfigForm({ ...paymentConfigForm, type: e.target.value })}
                                label="Type"
                            >
                                <MenuItem value="CreditCard">CreditCard</MenuItem>
                                <MenuItem value="ACH">ACH</MenuItem>
                            </Select>
                        </FormControl>
                        <TextField
                            fullWidth
                            label="Page ID"
                            className={classes.textField}
                            value={paymentConfigForm.pageId}
                            onChange={(e) => setPaymentConfigForm({ ...paymentConfigForm, pageId: e.target.value })}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, pt: 0 }}>
                    <Button onClick={() => setPaymentConfigDialogOpen(false)} sx={{ color: 'var(--text-secondary)' }}>Cancel</Button>
                    <EstuateButton
                        onClick={handleSavePaymentConfig}
                    >
                        Save Configuration
                    </EstuateButton>
                </DialogActions>
            </Dialog>
        </Box >
    );
};

// Removed Fade wrapper as it's now imported from MUI
export default AdminDashboard;
