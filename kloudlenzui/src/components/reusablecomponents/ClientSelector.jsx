import React from 'react';
import { useClient } from '../../context/ClientContext';
import { Select, MenuItem, FormControl, Box, Typography } from '@mui/material';
import { makeStyles } from '@mui/styles';

const useStyles = makeStyles((theme) => ({
    container: {
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing(0.5),
        width: '100%',
    },
    label: {
        fontSize: '0.75rem',
        fontWeight: 500,
        color: 'rgba(255, 255, 255, 0.7)',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
    },
    select: {
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        color: '#ffffff',
        borderRadius: 6,
        fontSize: '0.875rem',
        '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.2)',
        },
        '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.3)',
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#00d2ff',
        },
        '& .MuiSelect-select': {
            padding: '8px 12px',
        },
        '& .MuiSelect-icon': {
            color: '#ffffff',
        },
    },
}));

export const ClientSelector = () => {
    const classes = useStyles();
    const { activeClient, availableClients, hasMultipleClients, switchClient } = useClient();

    // Hide selector if user only has one client
    if (!hasMultipleClients) {
        return null;
    }

    const handleChange = (event) => {
        const newClient = event.target.value;
        const confirmMsg = `Switch to ${newClient.charAt(0).toUpperCase() + newClient.slice(1)}? This will reload the page.`;
        if (window.confirm(confirmMsg)) {
            switchClient(newClient);
        }
    };

    // Helper to format client name (e.g., 'zuora' -> 'Zuora')
    const formatName = (name) => {
        if (!name) return '';
        return name.charAt(0).toUpperCase() + name.slice(1);
    };

    return (
        <Box className={classes.container}>
            <Typography className={classes.label}>Billing Platform</Typography>
            <FormControl size="small" fullWidth>
                <Select
                    value={activeClient}
                    onChange={handleChange}
                    className={classes.select}
                    variant="outlined"
                >
                    {availableClients.map(clientId => (
                        <MenuItem key={clientId} value={clientId}>
                            {formatName(clientId)}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
        </Box>
    );
};

export default ClientSelector;
