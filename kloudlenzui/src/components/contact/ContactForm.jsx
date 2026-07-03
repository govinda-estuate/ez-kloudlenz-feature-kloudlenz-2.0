import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    Button,
    Grid,
    Checkbox,
    Paper,
    Stack,
    Snackbar,
    Alert,
    CircularProgress,
} from '@mui/material';
import { Phone, Mail } from 'lucide-react';
import axios from 'axios';
import { countries } from '../../utils/countries';
import ContactHero from '../../assets/images/contact-hero.jpg';

const offices = [
    { label: 'Headquarters', name: 'Estuate, Inc.', address: '830 Hillview Ct, #280', city: 'Milpitas, CA – 95035', country: 'USA', phone: '+1 408-946-0002' },
    { label: 'Atlanta', name: 'Estuate, Inc.', address: '11600 Atlantis Place, Suite D', city: 'Alpharetta, Fulton, GA – 30022', country: 'USA', phone: null },
    { label: 'Canada', name: 'Estuate, Inc.', address: '511–7191 Yonge Street', city: 'Thornhill, Ontario – L3T 0C4', country: 'Canada', phone: null },
    { label: 'Bengaluru (Yelahanka)', name: 'Estuate Software Pvt. Ltd.', address: 'Tower B, 1st Floor, Manyata Tech Park', city: 'Yelahanka, Bengaluru – 560064', country: 'India', phone: null },
    { label: 'Bengaluru (Koginahalli)', name: 'Estuate Software Pvt. Ltd.', address: 'Bagmane World Technology Center', city: 'Koginahalli, Bengaluru – 560048', country: 'India', phone: null },
    { label: 'United Kingdom', name: 'Estuate Limited', address: '6 Minton Place, Victoria Road', city: 'Bicester, Oxfordshire OX26 6QB', country: 'United Kingdom', phone: null },
];

const fieldBase = {
    width: '100%',
    height: 40,
    border: '1px solid #ccc',
    borderRadius: 2,
    background: '#fff',
    fontSize: '0.875rem',
    color: '#333',
    padding: '0 12px',
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
    '&:focus': { borderColor: '#C41230' },
    '&:hover': { borderColor: '#aaa' },
};

const OfficeCard = ({ office }) => (
    <Box sx={{
        p: '20px 24px',
        height: '100%',
        borderRadius: '4px',
        bgcolor: '#fff',
        border: '1px solid #e8e8e8',
        borderBottom: '4px solid #C41230',
        boxSizing: 'border-box',
    }}>
        <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: '#C41230', borderBottom: '1px solid #e8e8e8', pb: 1, mb: 1.5 }}>
            {office.label}
        </Typography>
        <Typography sx={{ fontSize: '0.88rem', color: '#111', fontWeight: 700, mb: 0.5 }}>
            {office.name}
        </Typography>
        <Typography sx={{ fontSize: '0.85rem', color: '#555', lineHeight: 1.65 }}>{office.address}</Typography>
        <Typography sx={{ fontSize: '0.85rem', color: '#555', lineHeight: 1.65 }}>{office.city}</Typography>
        <Typography sx={{ fontSize: '0.85rem', color: '#555', lineHeight: 1.65 }}>{office.country}</Typography>
        {office.phone && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 2 }}>
                <Box sx={{
                    width: 34, height: 34, borderRadius: '50%',
                    border: '1.5px solid #C41230',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                    <Phone size={15} color="#C41230" />
                </Box>
                <Typography sx={{ fontSize: '0.87rem', fontWeight: 700, color: '#111' }}>
                    {office.phone}
                </Typography>
            </Box>
        )}
    </Box>
);

const ContactForm = ({ paddingBottom = '80px' }) => {
    /* Inject placeholder styles */
    useEffect(() => {
        const style = document.createElement('style');
        style.id = 'contact-field-placeholder-fix';
        style.textContent = `
            .contact-field::placeholder { color: #aaa !important; opacity: 1; -webkit-text-fill-color: #aaa; }
            .contact-field:-ms-input-placeholder { color: #aaa !important; }
            .contact-field::-ms-input-placeholder { color: #aaa !important; }
        `;
        document.head.appendChild(style);
        return () => { const el = document.getElementById('contact-field-placeholder-fix'); if (el) el.remove(); };
    }, []);
    const [formData, setFormData] = useState({ name: '', jobTitle: '', email: '', phone: '', country: '', message: '' });
    const [selectedCountry, setSelectedCountry] = useState(countries.find(c => c.name === 'India') || countries[0]);
    const [showCountryDropdown, setShowCountryDropdown] = useState(false);
    const [countrySearch, setCountrySearch] = useState('');
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [isCaptchaSolved, setIsCaptchaSolved] = useState(false);
    const [loading, setLoading] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const isFormValid = !!(
        formData.name.trim() &&
        formData.email.trim() &&
        formData.phone.trim() &&
        formData.country &&
        formData.message.trim() &&
        agreedToTerms &&
        isCaptchaSolved
    );

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isCaptchaSolved) {
            setSnackbar({ open: true, message: "Please solve the reCAPTCHA before submitting.", severity: 'error' });
            return;
        }
        if (!agreedToTerms) {
            setSnackbar({ open: true, message: "Please agree to the Terms and Privacy Policy.", severity: 'error' });
            return;
        }

        setLoading(true);
        try {
            const requestPayload = {
                ...formData,
                query: formData.message,
                recaptchaVerified: isCaptchaSolved,
                agreeToTerms: agreedToTerms,
            };

            const response = await axios.post('/api/v1/contact', requestPayload);

            if (response.data.status === 'success') {
                setSnackbar({ open: true, message: "Thank you! We will get back to you within 24 hours.", severity: 'success' });
                setFormData({ name: '', jobTitle: '', email: '', phone: '', country: '', message: '' });
                setAgreedToTerms(false);
                setIsCaptchaSolved(false);
            } else {
                setSnackbar({ open: true, message: response.data.message || 'An error occurred. Please try again.', severity: 'error' });
            }
        } catch (error) {
            console.error('Contact form submission error:', error);
            if (error.response?.status === 429) {
                setSnackbar({ open: true, message: 'Too many requests. Please try again after some time.', severity: 'error' });
            } else if (error.response?.data?.message) {
                setSnackbar({ open: true, message: error.response.data.message, severity: 'error' });
            } else {
                setSnackbar({ open: true, message: 'Failed to submit. Please check your connection and try again.', severity: 'error' });
            }
        } finally {
            setLoading(false);
        }
    };

    const filteredCountries = countries.filter(c =>
        c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
        c.dial_code.includes(countrySearch)
    );

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showCountryDropdown && !event.target.closest('.country-dropdown-container')) {
                setShowCountryDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showCountryDropdown]);

    return (
        <Box sx={{ position: 'relative', bgcolor: '#fff' }}>
            <Box sx={{
                position: 'relative',
                width: '100%',
                height: { xs: 'auto', md: '600px' },
                backgroundImage: `url(${ContactHero})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center 40%',
                '&::after': { content: '""', position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.60)', zIndex: 0 }
            }}>
                <Box sx={{
                    position: 'relative', zIndex: 1,
                    width: { xs: '100%', md: '58%' },
                    pt: { xs: 6, md: '56px' }, pb: { xs: 6, md: '56px' },
                    pl: { xs: 3, sm: 5, md: 8, lg: '96px' }, pr: { xs: 3, md: 4 }
                }}>
                    <Typography variant="h3" sx={{ fontWeight: 800, fontSize: { xs: '2.2rem', md: '3rem' }, color: '#fff', mb: 1.5, lineHeight: 1.15 }}>
                        Get in Touch
                    </Typography>
                    <Typography sx={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, mb: 1 }}>Got a query?</Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.97rem', lineHeight: 1.7, maxWidth: 380 }}>
                        Please fill in this contact form and we'll get back to you at the earliest.
                    </Typography>
                </Box>
            </Box>

            <Box sx={{
                width: { xs: '100%', md: '58%' },
                pl: { xs: 3, sm: 5, md: 8, lg: '96px' }, pr: { xs: 3, md: 5 },
                pt: { xs: 4, md: '40px' }, pb: { xs: 4, md: paddingBottom },
                bgcolor: '#fff'
            }}>
                <Typography sx={{ color: '#444', fontSize: '0.97rem', lineHeight: 1.85, mb: 3 }}>
                    If you have any query or request please feel free to send us a message by filling out{' '}
                    <span>this form</span>.
                    {' '}We will respond to your message within 24 hours. You can also call us,
                    email us or drop by{' '}
                    <span>our office</span>,
                    and we will be happy to help.
                </Typography>
                <Typography sx={{ color: '#C41230', fontWeight: 800, fontSize: '1.4rem', mb: 3 }}>Contact Sales</Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ width: 48, height: 48, borderRadius: '50%', border: '1.5px solid #C41230', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Mail size={20} color="#C41230" />
                        </Box>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: '#111' }}>contactus@estuate.com</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ width: 48, height: 48, borderRadius: '50%', border: '1.5px solid #C41230', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Phone size={20} color="#C41230" />
                        </Box>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: '#111' }}>+1 408-946-0002</Typography>
                    </Box>
                </Stack>
            </Box>

            <Box sx={{
                position: { xs: 'relative', md: 'absolute' },
                top: { md: '16px' }, right: { md: 0 },
                width: { xs: '100%', md: '35%' },
                maxWidth: { md: '440px' },
                px: { xs: 2, md: 0 }, pr: { md: '48px', lg: '80px' },
                pt: { xs: 3, md: 0 }, pb: { xs: 4, md: 0 }, zIndex: 20
            }}>
                <Paper elevation={0} sx={{ p: '24px', borderRadius: '4px', bgcolor: '#fff', border: '1px solid #ddd', boxShadow: '0 4px 24px rgba(0,0,0,0.14)' }}>
                    <Typography sx={{ fontWeight: 800, fontSize: '1.5rem', color: '#111', mb: '20px' }}>Contact Us</Typography>
                    <form onSubmit={handleSubmit}>
                        <Stack spacing="12px">
                            <Box component="input" className="contact-field" name="name" placeholder="Name*" required value={formData.name} onChange={handleChange} sx={fieldBase} />
                            <Box component="input" className="contact-field" name="jobTitle" placeholder="Job Title" value={formData.jobTitle} onChange={handleChange} sx={fieldBase} />
                            <Box component="input" className="contact-field" name="email" type="email" placeholder="Work Email Address*" required value={formData.email} onChange={handleChange} sx={fieldBase} />
                            <Box sx={{ display: 'flex', gap: '8px', position: 'relative' }} className="country-dropdown-container">
                                <Box onClick={() => setShowCountryDropdown(!showCountryDropdown)} sx={{ display: 'flex', alignItems: 'center', gap: '4px', height: 40, px: '10px', border: '1px solid #ccc', borderRadius: '2px', bgcolor: '#fff', flexShrink: 0, cursor: 'pointer', '&:hover': { borderColor: '#aaa' }, minWidth: '70px', justifyContent: 'center' }}>
                                    <Box component="img" src={`https://flagcdn.com/w40/${selectedCountry.code.toLowerCase()}.png`} alt={selectedCountry.name} sx={{ width: 22, height: 'auto', borderRadius: '1px' }} />
                                    <Typography sx={{ fontSize: '0.85rem', color: '#333', ml: '6px', fontWeight: 600 }}>{selectedCountry.dial_code}</Typography>
                                    <Typography sx={{ fontSize: '0.7rem', color: '#999', ml: '2px', userSelect: 'none' }}>▼</Typography>
                                </Box>
                                {showCountryDropdown && (
                                    <Box sx={{ position: 'absolute', top: '44px', left: 0, width: '280px', maxHeight: '300px', bgcolor: '#fff', border: '1px solid #ddd', borderRadius: '4px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)', zIndex: 1000, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                                        <Box sx={{ p: 1, borderBottom: '1px solid #eee' }}>
                                            <input autoFocus placeholder="Search country..." value={countrySearch} onChange={(e) => setCountrySearch(e.target.value)} style={{ width: '100%', padding: '8px 10px', border: '1px solid #eee', borderRadius: '4px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }} />
                                        </Box>
                                        <Box sx={{ overflowY: 'auto', flex: 1 }}>
                                            {filteredCountries.map((c) => (
                                                <Box key={`${c.code}-${c.dial_code}`} onClick={() => { setSelectedCountry(c); setShowCountryDropdown(false); setCountrySearch(''); }} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.2, cursor: 'pointer', transition: 'background 0.2s', '&:hover': { bgcolor: '#f5f5f5' }, borderBottom: '1px solid #f9f9f9' }}>
                                                    <Box component="img" src={`https://flagcdn.com/w40/${c.code.toLowerCase()}.png`} alt={c.name} sx={{ width: 16, height: 'auto', borderRadius: '1px', flexShrink: 0 }} />
                                                    <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#888', minWidth: '18px' }}>{c.code}</Typography>
                                                    <Typography sx={{ fontSize: '0.85rem', color: '#333', flex: 1 }}>{c.name}</Typography>
                                                    <Typography sx={{ fontSize: '0.85rem', color: '#888', fontWeight: 600 }}>{c.dial_code}</Typography>
                                                </Box>
                                            ))}
                                        </Box>
                                    </Box>
                                )}
                                <Box component="input" className="contact-field" type="tel" name="phone" placeholder="Phone Number*" required value={formData.phone} onChange={handleChange} sx={{ ...fieldBase }} />
                            </Box>
                            <Box component="select" className="contact-field" name="country" value={formData.country} onChange={handleChange} sx={{ ...fieldBase, appearance: 'auto', cursor: 'pointer', color: formData.country ? '#333' : '#999' }}>
                                <option value="" disabled style={{ color: '#999' }}>- Select Country -</option>
                                <option value="United States">United States</option>
                                <option value="India">India</option>
                                <option value="Canada">Canada</option>
                                <option value="United Kingdom">United Kingdom</option>
                                <option value="Australia">Australia</option>
                                <option value="Germany">Germany</option>
                                <option value="France">France</option>
                                <option value="Singapore">Singapore</option>
                            </Box>
                            <Box component="textarea" className="contact-field" name="message" placeholder="Message" rows={4} value={formData.message} onChange={handleChange} sx={{ ...fieldBase, height: 'auto', padding: '10px 12px', resize: 'vertical', lineHeight: 1.6 }} />
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '8px', mt: '2px' }}>
                                <Checkbox size="small" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} sx={{ p: '2px', mt: '1px', flexShrink: 0, color: '#bbb', '&.Mui-checked': { color: '#C41230' } }} />
                                <Typography sx={{ fontSize: '0.82rem', color: '#555', lineHeight: 1.5, pt: '3px' }}>
                                    I agree to the Estuate&#39;s <span style={{ color: '#C41230', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}>Terms and Privacy Policy</span>
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '302px', height: '76px', bgcolor: '#f9f9f9', border: '1px solid #d3d3d3', borderRadius: '3px', p: '0 12px', boxSizing: 'border-box', boxShadow: '0 0 4px 1px rgba(0,0,0,0.08)' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                    <Box onClick={() => { if (!isCaptchaSolved) { setIsCaptchaSolved(true); setSnackbar({ open: true, message: "Verified successfully!", severity: 'success' }); } }} sx={{ width: '24px', height: '24px', bgcolor: '#fff', border: '2px solid #c1c1c1', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative', '&:hover': { borderColor: '#b2b2b2' } }}>
                                        {isCaptchaSolved && <Box sx={{ color: '#009c5a', fontSize: '24px', fontWeight: 900, mt: '-2px' }}>✓</Box>}
                                    </Box>
                                    <Typography sx={{ fontSize: '14px', color: '#000', fontFamily: 'Roboto, helvetica, arial, sans-serif', fontWeight: 400, userSelect: 'none' }}>I&#39;m not a robot</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '70px' }}>
                                    <Box component="img" src="https://www.gstatic.com/recaptcha/api2/logo_48.png" alt="reCAPTCHA" sx={{ width: 32, height: 32, mb: '2px' }} />
                                    <Typography sx={{ fontSize: '10px', color: '#555', fontWeight: 400, lineHeight: 1 }}>reCAPTCHA</Typography>
                                    <Box sx={{ display: 'flex', gap: '4px', mt: '2px' }}>
                                        <Typography sx={{ fontSize: '8px', color: '#555', cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}>Privacy</Typography>
                                        <Typography sx={{ fontSize: '8px', color: '#555' }}>-</Typography>
                                        <Typography sx={{ fontSize: '8px', color: '#555', cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}>Terms</Typography>
                                    </Box>
                                </Box>
                            </Box>
                            <Button type="submit" fullWidth disabled={!isFormValid || loading} sx={{ bgcolor: isFormValid ? '#C41230' : '#888', color: '#fff', py: '14px', fontSize: '0.95rem', fontWeight: 800, letterSpacing: '0.1em', borderRadius: '2px', textTransform: 'uppercase', mt: '4px', cursor: isFormValid ? 'pointer' : 'not-allowed', '&:hover': { bgcolor: isFormValid ? '#a0102a' : '#888' }, opacity: isFormValid ? 1 : 0.7 }}>
                                {loading ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <CircularProgress size={18} color="inherit" />
                                        Submitting...
                                    </Box>
                                ) : 'SUBMIT'}
                            </Button>
                        </Stack>
                    </form>
                </Paper>
            </Box>

            <Box sx={{ py: '64px', bgcolor: '#fff', borderTop: '1px solid #e8e8e8' }}>
                <Container maxWidth="lg">
                    <Typography variant="h4" sx={{ fontWeight: 800, fontSize: '1.6rem', color: '#111', mb: '40px' }}>Our Locations:</Typography>
                    <Grid container spacing={3}>
                        {offices.map((o) => (
                            <Grid item xs={12} sm={6} md={4} key={o.label}><OfficeCard office={o} /></Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} sx={{ zIndex: 9999 }}>
                <Alert severity={snackbar.severity} sx={{ width: '100%', borderRadius: '4px', boxShadow: '0 5px 15px rgba(0,0,0,0.3)' }}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default ContactForm;
