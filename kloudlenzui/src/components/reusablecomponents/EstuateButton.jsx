import React from 'react';
import { Button } from '@mui/material';

const EstuateButton = ({ children, sx = {}, variant = 'contained', ...props }) => {
    const isOutlined = variant === 'outlined';

    return (
        <Button
            variant={variant}
            sx={{
                borderRadius: 'var(--radius-item, 0px)',
                bgcolor: isOutlined ? 'transparent' : 'var(--accent-indigo)',
                border: isOutlined ? '1px solid var(--accent-indigo)' : '1px solid var(--accent-indigo)',
                color: isOutlined ? 'var(--accent-indigo)' : 'white',
                px: 3,
                textTransform: 'none',
                fontFamily: 'var(--font-heading)',
                fontSize: '0.875rem', /* 14px */
                fontWeight: 600,
                boxShadow: 'none',
                '&:hover': {
                    bgcolor: isOutlined ? 'rgba(196, 18, 48, 0.04)' : 'var(--color-btn-hover)',
                    border: isOutlined ? '1px solid var(--color-btn-hover)' : '1px solid var(--color-btn-hover)',
                    boxShadow: 'none'
                },
                '&.Mui-disabled': {
                    bgcolor: isOutlined ? 'transparent' : 'rgba(0, 0, 0, 0.12)',
                    color: 'rgba(0, 0, 0, 0.26)',
                    borderColor: 'rgba(0, 0, 0, 0.12)'
                },
                ...sx
            }}
            {...props}
        >
            {children}
        </Button>
    );
};

export default EstuateButton;
