import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Stack } from '@mui/material';
import { ArrowLeft } from 'lucide-react';
import KloudLenzLogo from '../../assets/images/App_logo.png';
import EstuateButton from '../reusablecomponents/EstuateButton';
import ContactForm from './ContactForm';

const ContactPage = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const style = document.createElement('style');
        style.id = 'contact-input-fix';
        style.textContent = `
            .contact-field::placeholder { color: #aaa !important; opacity: 1; }
            .contact-field:focus { outline: none; border-color: #C41230 !important; }
            .contact-field:hover { border-color: #aaa; }
        `;
        document.head.appendChild(style);
        return () => { const el = document.getElementById('contact-input-fix'); if (el) el.remove(); };
    }, []);

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5', fontFamily: 'var(--font-body, Inter, sans-serif)' }}>
            {/* ── Navbar ── */}
            <Box
                component="nav"
                sx={{
                    py: 1.5, px: { xs: 2, md: 6 },
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    bgcolor: '#fff', position: 'sticky', top: 0, zIndex: 1100,
                    borderBottom: '1px solid #e8e8e8',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => navigate('/')}>
                    <img src={KloudLenzLogo} alt="KloudLenz" style={{ height: 42 }} />
                </Box>
                <Stack direction="row" spacing={2} alignItems="center">
                    <Button
                        startIcon={<ArrowLeft size={16} />}
                        sx={{ color: '#555', fontWeight: 600, fontSize: '0.85rem', textTransform: 'none' }}
                        onClick={() => navigate('/')}
                    >
                        Back to Home
                    </Button>
                    <Button
                        sx={{ color: '#555', fontWeight: 600, fontSize: '0.85rem', textTransform: 'none' }}
                        onClick={() => navigate('/kloudLenz/login')}
                    >
                        SIGN IN
                    </Button>
                    <EstuateButton onClick={() => navigate('/kloudLenz/signUp')} sx={{ px: 3, py: 0.8, fontSize: '0.85rem' }}>
                        CREATE ACCOUNT
                    </EstuateButton>
                </Stack>
            </Box>

            <ContactForm />
        </Box>
    );
};

export default ContactPage;
