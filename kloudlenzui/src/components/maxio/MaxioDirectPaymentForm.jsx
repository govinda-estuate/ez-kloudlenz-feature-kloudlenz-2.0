
import React, { useState } from 'react';
import { useNotifications } from '../../context/NotificationContext';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    InputAdornment,
    CircularProgress,
    Fade,
    MenuItem,
    Divider
} from '@mui/material';
import { CreditCard, Calendar, Lock, User, MapPin } from 'lucide-react';
import { client } from '../../actions/index';
import visaIcon from '../../assets/images/visa.png';
import amexIcon from '../../assets/images/amex.png';
import discoverIcon from '../../assets/images/discover-card.png';

const MaxioDirectPaymentForm = ({ customerId, onPaymentSuccess, onPaymentError }) => {
    const { fetchAlerts } = useNotifications();
    const [formData, setFormData] = useState({
        cardholderName: '',
        cardNumber: '',
        expirationMonth: '',
        expirationYear: '',
        cvv: '',
        billingAddress: '',
        billingAddress2: '',
        billingCity: '',
        billingState: '',
        billingZip: '',
        billingCountry: '',
        phoneNumber: '',
        email: ''
    });

    const [cardType, setCardType] = useState(null);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    // Regex for card validation
    const patterns = {
        visa: /^4[0-9]{12}(?:[0-9]{3})?$/,
        mastercard: /^5[1-5][0-9]{14}$/,
        amex: /^3[47][0-9]{13}$/,
        discover: /^6(?:011|5[0-9]{2})[0-9]{12}$/
    };

    const detectCardType = (number) => {
        const cleanNumber = number.replace(/\D/g, '');
        if (/^4/.test(cleanNumber)) return 'Visa';
        if (/^5[1-5]/.test(cleanNumber) || /^2(22[1-9]|2[3-9][0-9]|[3-6][0-9]{2}|7[01][0-9]|720)/.test(cleanNumber)) return 'MasterCard';
        if (/^3[47]/.test(cleanNumber)) return 'AmericanExpress';
        if (/^6(011|5)/.test(cleanNumber)) return 'Discover';
        if (/^35/.test(cleanNumber)) return 'JCB';
        return null;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'cardNumber') {
            const cleanValue = value.replace(/\D/g, '').slice(0, 16);
            setFormData(prev => ({ ...prev, [name]: cleanValue }));
            setCardType(detectCardType(cleanValue));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.cardholderName) newErrors.cardholderName = 'Required';
        if (!formData.cardNumber || formData.cardNumber.length < 13) newErrors.cardNumber = 'Invalid';
        if (!formData.expirationMonth || !formData.expirationYear) newErrors.expiration = 'Required';
        if (!formData.cvv) newErrors.cvv = 'Required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;
        setLoading(true);

        const names = formData.cardholderName.trim().split(' ');
        const firstName = names[0] || '';
        const lastName = names.slice(1).join(' ') || '';

        const payload = {
            payment_profile: {
                customer_id: parseInt(customerId),
                first_name: firstName,
                last_name: lastName,
                card_number: formData.cardNumber,
                cvv: formData.cvv,
                expiration_month: parseInt(formData.expirationMonth),
                expiration_year: parseInt(formData.expirationYear),
                billing_address: formData.billingAddress,
                billing_address_2: formData.billingAddress2,
                billing_city: formData.billingCity,
                billing_state: formData.billingState,
                billing_zip: formData.billingZip,
                billing_country: formData.billingCountry === 'USA' ? 'US' : formData.billingCountry === 'CAN' ? 'CA' : formData.billingCountry,
                card_type: cardType || 'visa',
                payment_type: 'credit_card'
            }
        };

        try {
            const response = await client.post('/api/v1/maxio/payment/createPaymentMethod', payload);
            if (response.data && response.status === 200) {
                fetchAlerts();
                if (onPaymentSuccess) onPaymentSuccess();
            } else {
                const errMsg = 'Failed to create payment method. ' + (response.data?.message || '');
                setErrors({ submit: errMsg });
                if (onPaymentError) onPaymentError(errMsg);
            }
        } catch (error) {
            console.error('Payment creation error:', error);
            const errMsg = 'An error occurred. Please try again.';
            setErrors({ submit: errMsg });
            if (onPaymentError) onPaymentError(errMsg);
        } finally {
            setLoading(false);
        }
    };

    // States for USA and Canada
    const usaStates = [
        { code: 'AL', name: 'Alabama' }, { code: 'AK', name: 'Alaska' }, { code: 'AZ', name: 'Arizona' },
        { code: 'AR', name: 'Arkansas' }, { code: 'CA', name: 'California' }, { code: 'CO', name: 'Colorado' },
        { code: 'CT', name: 'Connecticut' }, { code: 'DE', name: 'Delaware' }, { code: 'FL', name: 'Florida' },
        { code: 'GA', name: 'Georgia' }, { code: 'HI', name: 'Hawaii' }, { code: 'ID', name: 'Idaho' },
        { code: 'IL', name: 'Illinois' }, { code: 'IN', name: 'Indiana' }, { code: 'IA', name: 'Iowa' },
        { code: 'KS', name: 'Kansas' }, { code: 'KY', name: 'Kentucky' }, { code: 'LA', name: 'Louisiana' },
        { code: 'ME', name: 'Maine' }, { code: 'MD', name: 'Maryland' }, { code: 'MA', name: 'Massachusetts' },
        { code: 'MI', name: 'Michigan' }, { code: 'MN', name: 'Minnesota' }, { code: 'MS', name: 'Mississippi' },
        { code: 'MO', name: 'Missouri' }, { code: 'MT', name: 'Montana' }, { code: 'NE', name: 'Nebraska' },
        { code: 'NV', name: 'Nevada' }, { code: 'NH', name: 'New Hampshire' }, { code: 'NJ', name: 'New Jersey' },
        { code: 'NM', name: 'New Mexico' }, { code: 'NY', name: 'New York' }, { code: 'NC', name: 'North Carolina' },
        { code: 'ND', name: 'North Dakota' }, { code: 'OH', name: 'Ohio' }, { code: 'OK', name: 'Oklahoma' },
        { code: 'OR', name: 'Oregon' }, { code: 'PA', name: 'Pennsylvania' }, { code: 'RI', name: 'Rhode Island' },
        { code: 'SC', name: 'South Carolina' }, { code: 'SD', name: 'South Dakota' }, { code: 'TN', name: 'Tennessee' },
        { code: 'TX', name: 'Texas' }, { code: 'UT', name: 'Utah' }, { code: 'VT', name: 'Vermont' },
        { code: 'VA', name: 'Virginia' }, { code: 'WA', name: 'Washington' }, { code: 'WV', name: 'West Virginia' },
        { code: 'WI', name: 'Wisconsin' }, { code: 'WY', name: 'Wyoming' }
    ];

    const canProvinces = [
        { code: 'AB', name: 'Alberta' }, { code: 'BC', name: 'British Columbia' }, { code: 'MB', name: 'Manitoba' },
        { code: 'NB', name: 'New Brunswick' }, { code: 'NL', name: 'Newfoundland and Labrador' },
        { code: 'NS', name: 'Nova Scotia' }, { code: 'ON', name: 'Ontario' }, { code: 'PE', name: 'Prince Edward Island' },
        { code: 'QC', name: 'Quebec' }, { code: 'SK', name: 'Saskatchewan' }
    ];

    const indStates = [
        { code: 'AN', name: 'Andaman and Nicobar Islands' }, { code: 'AP', name: 'Andhra Pradesh' }, { code: 'AR', name: 'Arunachal Pradesh' },
        { code: 'AS', name: 'Assam' }, { code: 'BR', name: 'Bihar' }, { code: 'CH', name: 'Chandigarh' },
        { code: 'CG', name: 'Chhattisgarh' }, { code: 'DH', name: 'Dadra and Nagar Haveli' }, { code: 'DD', name: 'Daman and Diu' },
        { code: 'DL', name: 'Delhi' }, { code: 'GA', name: 'Goa' }, { code: 'GJ', name: 'Gujarat' },
        { code: 'HR', name: 'Haryana' }, { code: 'HP', name: 'Himachal Pradesh' }, { code: 'JK', name: 'Jammu and Kashmir' },
        { code: 'JH', name: 'Jharkhand' }, { code: 'KA', name: 'Karnataka' }, { code: 'KL', name: 'Kerala' },
        { code: 'LD', name: 'Lakshadweep' }, { code: 'MP', name: 'Madhya Pradesh' }, { code: 'MH', name: 'Maharashtra' },
        { code: 'MN', name: 'Manipur' }, { code: 'ML', name: 'Meghalaya' }, { code: 'MZ', name: 'Mizoram' },
        { code: 'NL', name: 'Nagaland' }, { code: 'OR', name: 'Odisha' }, { code: 'PY', name: 'Puducherry' },
        { code: 'PB', name: 'Punjab' }, { code: 'RJ', name: 'Rajasthan' }, { code: 'SK', name: 'Sikkim' },
        { code: 'TN', name: 'Tamil Nadu' }, { code: 'TS', name: 'Telangana' }, { code: 'TR', name: 'Tripura' },
        { code: 'UP', name: 'Uttar Pradesh' }, { code: 'UK', name: 'Uttarakhand' }, { code: 'WB', name: 'West Bengal' }
    ];

    const ausStates = [
        { code: 'NSW', name: 'New South Wales' }, { code: 'VIC', name: 'Victoria' }, { code: 'QLD', name: 'Queensland' },
        { code: 'WA', name: 'Western Australia' }, { code: 'SA', name: 'South Australia' }, { code: 'TAS', name: 'Tasmania' },
        { code: 'ACT', name: 'Australian Capital Territory' }, { code: 'NT', name: 'Northern Territory' }
    ];

    const cardIcons = [
        { id: 'Visa', src: visaIcon },
        { id: 'MasterCard', src: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg' },
        { id: 'AmericanExpress', src: amexIcon },
        { id: 'Discover', src: discoverIcon },
        { id: 'JCB', src: 'https://upload.wikimedia.org/wikipedia/commons/4/40/JCB_logo.svg' }
    ];

    // Styling to match screenshot
    const themeStyles = {
        container: {
            width: '100%',
            maxWidth: '900px',
            bgcolor: '#0a1929', // Darkest navy
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
            color: 'white',
            fontFamily: 'Arial, sans-serif'
        },
        header: {
            bgcolor: '#28a745', // Green header
            p: 1.5,
            pl: 3
        },
        formBody: {
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5
        },
        row: {
            display: 'flex',
            alignItems: 'center',
            gap: 2
        },
        label: {
            width: '200px',
            fontSize: '0.95rem',
            fontWeight: 500,
            color: '#e0e0e0'
        },
        input: {
            bgcolor: 'white',
            borderRadius: '4px',
            width: '350px',
            '& .MuiOutlinedInput-root': {
                height: '35px',
                '& fieldset': { border: 'none' }
            },
            '& input': {
                color: 'black',
                fontSize: '0.9rem',
                padding: '8px 12px'
            }
        },
        select: {
            bgcolor: 'white',
            borderRadius: '4px',
            '& .MuiOutlinedInput-root': {
                height: '35px',
                width: '140px',
                '& fieldset': { border: 'none' }
            },
            '& .MuiSelect-select': {
                color: 'black',
                fontSize: '0.9rem',
                padding: '8px 12px'
            }
        },
        selectLarge: {
            bgcolor: 'white',
            borderRadius: '4px',
            width: '350px',
            '& .MuiOutlinedInput-root': {
                height: '35px',
                width: '350px',
                '& fieldset': { border: 'none' }
            },
            '& .MuiSelect-select': {
                color: 'black',
                fontSize: '0.9rem',
                padding: '8px 12px'
            }
        },
        submitBtn: {
            bgcolor: '#28a745',
            color: 'white',
            textTransform: 'lowercase',
            fontWeight: 'bold',
            px: 4,
            py: 1,
            borderRadius: '4px',
            '&:hover': { bgcolor: '#218838' }
        },
        cardIconsBar: {
            display: 'flex',
            gap: 1,
            bgcolor: '#ffffff22',
            p: 0.5,
            borderRadius: '4px'
        }
    };

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 15 }, (_, i) => currentYear + i);
    const months = Array.from({ length: 12 }, (_, i) => i + 1);

    return (
        <Fade in={true}>
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <Box sx={themeStyles.container}>
                    <Box sx={themeStyles.header}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Credit card</Typography>
                    </Box>

                    <Box sx={themeStyles.formBody}>
                        {/* Card Number */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>Card Number *</Typography>
                            <TextField
                                sx={themeStyles.input}
                                name="cardNumber"
                                value={formData.cardNumber}
                                onChange={handleChange}
                                placeholder="Enter card number"
                            />
                        </Box>

                        {/* Card Type Icons */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>Card Type</Typography>
                            <Box sx={themeStyles.cardIconsBar}>
                                {cardIcons.map((icon) => (
                                    <Box
                                        key={icon.id}
                                        component="img"
                                        src={icon.src}
                                        sx={{
                                            height: '24px',
                                            width: 'auto',
                                            opacity: cardType === icon.id ? 1 : 0.3,
                                            filter: cardType && cardType !== icon.id ? 'grayscale(100%)' : 'none',
                                            transition: 'all 0.3s ease'
                                        }}
                                    />
                                ))}
                            </Box>
                        </Box>

                        {/* Expiration Date */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>Expiration Date (YYYY)</Typography>
                            <TextField
                                select
                                sx={themeStyles.select}
                                name="expirationMonth"
                                value={formData.expirationMonth}
                                onChange={handleChange}
                            >
                                <MenuItem value="">- Select One -</MenuItem>
                                {months.map(m => <MenuItem key={m} value={m}>{m.toString().padStart(2, '0')}</MenuItem>)}
                            </TextField>
                            <Typography>/</Typography>
                            <TextField
                                select
                                sx={themeStyles.select}
                                name="expirationYear"
                                value={formData.expirationYear}
                                onChange={handleChange}
                            >
                                <MenuItem value="">- Select One -</MenuItem>
                                {years.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                            </TextField>
                        </Box>

                        {/* CVV */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>CVV *</Typography>
                            <TextField
                                sx={{ ...themeStyles.input, width: '120px' }}
                                name="cvv"
                                type="password"
                                value={formData.cvv}
                                onChange={handleChange}
                            />
                            <Box sx={{ bgcolor: 'white', p: 0.5, borderRadius: '2px', display: 'flex' }}>
                                <Lock size={20} color="black" />
                            </Box>
                        </Box>

                        {/* Cardholder Name */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>Cardholder Name *</Typography>
                            <TextField
                                sx={themeStyles.input}
                                name="cardholderName"
                                value={formData.cardholderName}
                                onChange={handleChange}
                            />
                        </Box>

                        {/* Country */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>Country</Typography>
                            <TextField
                                select
                                sx={themeStyles.selectLarge}
                                name="billingCountry"
                                value={formData.billingCountry}
                                onChange={(e) => {
                                    setFormData(prev => ({ ...prev, billingCountry: e.target.value, billingState: '' }));
                                }}
                            >
                                <MenuItem value="">- Select One -</MenuItem>
                                <MenuItem value="USA">United States</MenuItem>
                                <MenuItem value="CAN">Canada</MenuItem>
                                <MenuItem value="IND">India</MenuItem>
                                <MenuItem value="AUS">Australia</MenuItem>
                                <MenuItem value="GBR">United Kingdom</MenuItem>
                            </TextField>
                        </Box>

                        {/* State */}
                        {formData.billingCountry && (
                            <Box sx={themeStyles.row}>
                                <Typography sx={themeStyles.label}>State</Typography>
                                {['USA', 'CAN', 'IND', 'AUS'].includes(formData.billingCountry) ? (
                                    <TextField
                                        select
                                        sx={themeStyles.selectLarge}
                                        name="billingState"
                                        value={formData.billingState}
                                        onChange={handleChange}
                                    >
                                        <MenuItem value="">- Select One -</MenuItem>
                                        {(formData.billingCountry === 'USA' ? usaStates :
                                            formData.billingCountry === 'CAN' ? canProvinces :
                                                formData.billingCountry === 'IND' ? indStates :
                                                    ausStates).map(s => (
                                                        <MenuItem key={s.code} value={s.code}>{s.name}</MenuItem>
                                                    ))}
                                    </TextField>
                                ) : (
                                    <TextField
                                        sx={themeStyles.input}
                                        name="billingState"
                                        value={formData.billingState}
                                        onChange={handleChange}
                                    />
                                )}
                            </Box>
                        )}

                        {/* Address 1 */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>Address 1</Typography>
                            <TextField
                                sx={themeStyles.input}
                                name="billingAddress"
                                value={formData.billingAddress}
                                onChange={handleChange}
                            />
                        </Box>

                        {/* Address 2 */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>Address 2</Typography>
                            <TextField
                                sx={themeStyles.input}
                                name="billingAddress2"
                                value={formData.billingAddress2}
                                onChange={handleChange}
                            />
                        </Box>

                        {/* City */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>City</Typography>
                            <TextField
                                sx={themeStyles.input}
                                name="billingCity"
                                value={formData.billingCity}
                                onChange={handleChange}
                            />
                        </Box>

                        {/* Postal Code */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>Postal Code</Typography>
                            <TextField
                                sx={themeStyles.input}
                                name="billingZip"
                                value={formData.billingZip}
                                onChange={handleChange}
                            />
                        </Box>

                        {/* Phone */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>Contact Phone Number</Typography>
                            <TextField
                                sx={themeStyles.input}
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                            />
                        </Box>

                        {/* Email Address */}
                        <Box sx={themeStyles.row}>
                            <Typography sx={themeStyles.label}>Email Address</Typography>
                            <TextField
                                sx={themeStyles.input}
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </Box>

                        {/* Footer */}
                        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" sx={{ color: '#888' }}>
                                * = Required Field
                            </Typography>
                            <Button
                                onClick={handleSubmit}
                                sx={themeStyles.submitBtn}
                                disabled={loading}
                            >
                                {loading ? <CircularProgress size={20} color="inherit" /> : 'submit'}
                            </Button>
                        </Box>

                        {errors.submit && (
                            <Typography color="error" variant="caption" sx={{ mt: 1 }}>{errors.submit}</Typography>
                        )}
                    </Box>
                </Box>
            </Box>
        </Fade>

    );
};

export default MaxioDirectPaymentForm;
