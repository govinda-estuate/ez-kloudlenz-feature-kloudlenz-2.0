import React from 'react';
import { Box, Typography } from '@mui/material';
import EstuateButton from './EstuateButton';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI.
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        // You can also log the error to an error reporting service
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ error, errorInfo });
    }

    resetError = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            // Fallback UI
            return (
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100vh',
                    bgcolor: '#F7F7F7',
                    p: 4,
                    textAlign: 'center',
                    fontFamily: 'Inter, sans-serif'
                }}>
                    <Box sx={{ mb: 3, p: 2, borderRadius: '50%', bgcolor: 'rgba(196, 18, 48, 0.1)' }}>
                        <AlertTriangle size={64} color="#C41230" />
                    </Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 2, color: '#1A1F2C' }}>
                        Something went wrong
                    </Typography>
                    <Typography variant="body1" sx={{ maxWidth: '500px', mb: 4, color: '#64748B' }}>
                        We're sorry, but the application encountered an unexpected error. Please try refreshing the page.
                    </Typography>

                    {this.state.error && (
                        <Box component="pre" sx={{
                            bgcolor: '#e2e8f0',
                            p: 2,
                            borderRadius: '8px',
                            overflowX: 'auto',
                            maxWidth: '80%',
                            mb: 4,
                            textAlign: 'left',
                            fontSize: '0.85rem',
                            color: '#ef4444'
                        }}>
                            {this.state.error.toString()}
                        </Box>
                    )}

                    <EstuateButton startIcon={<RefreshCw size={18} />} onClick={this.resetError}>
                        Reload Application
                    </EstuateButton>
                </Box>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
