import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Stack,
  Fade,
  Paper,
  IconButton
} from '@mui/material';
import {
  Zap,
  Shield,
  Globe,
  ArrowRight,
  Layers,
  Activity,
  Cpu,
  MousePointer2,
  ExternalLink
} from 'lucide-react';
import KloudLenzLogo from '../../assets/images/App_logo.png';
import EstuateButton from '../reusablecomponents/EstuateButton';
import ContactForm from '../contact/ContactForm';

const GlassCard = ({ icon: Icon, title, desc, delay = 0 }) => (
  <Fade in timeout={1000} style={{ transitionDelay: `${delay}ms` }}>
    <Paper sx={{
      p: 4,
      height: '100%',
      borderRadius: '24px',
      bgcolor: '#fff',
      border: '1px solid var(--border-glass)',
      transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      '&:hover': {
        transform: 'translateY(-8px)',
        border: '1px solid var(--accent-indigo)',
        boxShadow: '0 20px 40px rgba(196, 18, 48, 0.1)'
      }
    }}>
      <Box sx={{
        width: 48,
        height: 48,
        borderRadius: '16px',
        bgcolor: 'rgba(196, 18, 48, 0.1)',
        color: 'var(--accent-indigo)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 1
      }}>
        <Icon size={24} />
      </Box>
      <Typography variant="h6" sx={{ color: 'var(--text-primary)', fontWeight: 800, fontFamily: 'Outfit' }}>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontWeight: 500 }}>
        {desc}
      </Typography>
    </Paper>
  </Fade>
);

const HomePage = () => {
  const navigate = useNavigate();
  const contactRef = useRef(null);

  const scrollToContact = () => {
    contactRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: '#F8FAFC',
      color: 'var(--text-primary)',
      fontFamily: 'Inter, sans-serif',
      overflowX: 'hidden'
    }}>
      {/* Dynamic Background Glows */}
      <Box sx={{
        position: 'fixed', top: '-10%', right: '-5%', width: '50vw', height: '50vh',
        background: 'radial-gradient(circle, rgba(196, 18, 48, 0.03) 0%, rgba(196, 18, 48, 0) 70%)',
        zIndex: 0, pointerEvents: 'none'
      }} />
      <Box sx={{
        position: 'fixed', bottom: '-10%', left: '-5%', width: '50vw', height: '50vh',
        background: 'radial-gradient(circle, rgba(30, 41, 59, 0.02) 0%, rgba(30, 41, 59, 0) 70%)',
        zIndex: 0, pointerEvents: 'none'
      }} />

      {/* Navbar */}
      <Box
        component="nav"
        sx={{
          py: 2.5, px: { xs: 2, md: 6 },
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          bgcolor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(20px)',
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
          borderBottom: '1px solid var(--border-glass)',
          boxShadow: '0 4px 20px -10px rgba(0,0,0,0.05)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <img src={KloudLenzLogo} alt="KloudLenz" style={{ height: 50, marginRight: 12, objectFit: 'contain' }} />
        </Box>

        <Stack direction="row" spacing={3} alignItems="center">
          <Button
            className="animate-shake"
            sx={{
              color: '#fff',
              bgcolor: 'var(--accent-indigo)',
              fontWeight: 800,
              fontSize: '0.85rem',
              px: 3,
              borderRadius: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              '&:hover': { bgcolor: '#a0102a' }
            }}
            onClick={scrollToContact}
          >
            Contact
          </Button>
          <Button
            sx={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.9rem', '&:hover': { color: 'var(--accent-indigo)' } }}
            onClick={() => navigate('/kloudLenz/login')}
          >
            Sign In
          </Button>
          <EstuateButton
            onClick={() => navigate('/kloudLenz/signUp')}
            sx={{ px: 3, py: 0.8, fontSize: '0.9rem' }}
          >
            Create Account
          </EstuateButton>
        </Stack>
      </Box>

      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ pt: 25, pb: 15, position: 'relative', zIndex: 1 }}>
        <Fade in timeout={1200}>
          <Box sx={{ textAlign: 'center', mb: 10 }}>
            <Box sx={{
              display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 0.5,
              px: 3, py: 1.5, borderRadius: '24px', bgcolor: 'rgba(196, 18, 48, 0.05)',
              border: '1px solid rgba(196, 18, 48, 0.1)', mb: 5, boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Zap size={14} color="var(--accent-indigo)" />
                <Typography sx={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '0.02em' }}>
                  Any Billing system. One Subscriber Portal.
                </Typography>
              </Box>
              <Typography sx={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--accent-indigo)', letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.8 }}>
                POWERED BY ESTUATE
              </Typography>
            </Box>

            <Typography
              variant="h1"
              sx={{
                fontWeight: 900, fontSize: { xs: '3rem', md: '5rem' }, lineHeight: 1.1, mb: 3,
                fontFamily: 'Outfit', background: 'linear-gradient(135deg, var(--text-primary) 0%, #475569 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.04em'
              }}
            >
              The Operating System <br /> for Subscription Intelligence.
            </Typography>

            <Typography
              sx={{
                color: 'var(--text-secondary)', fontSize: { xs: '1.1rem', md: '1.3rem' },
                maxWidth: 800, mx: 'auto', mb: 6, lineHeight: 1.6, fontWeight: 500
              }}
            >
              KloudLenz bridges the gap between your core billing systems and your customers,
              providing a high-fidelity interface for the modern enterprise era.
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} justifyContent="center">
              <EstuateButton
                onClick={() => navigate('/kloudLenz/signUp')}
                endIcon={<ArrowRight size={20} />}
                sx={{ px: 5, py: 1.8, fontSize: '1.1rem', fontWeight: 800, boxShadow: 'var(--shadow-premium)' }}
              >
                Launch Platform
              </EstuateButton>
              <EstuateButton
                variant="outlined"
                startIcon={<MousePointer2 size={20} />}
                onClick={scrollToContact}
                sx={{ px: 5, py: 1.8, fontSize: '1.1rem', fontWeight: 800 }}
              >
                Get Started
              </EstuateButton>
            </Stack>
          </Box>
        </Fade>

        {/* Features Grid */}
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <GlassCard icon={Cpu} title="Autonomous Sync" desc="Real-time multi-client synchronization with Zuora and Maxio ensures your ledger is always reflective of the truth." delay={200} />
          </Grid>
          <Grid item xs={12} md={4}>
            <GlassCard icon={Shield} title="Military-Grade Security" desc="Bank-level encryption and biometric authentication layers protect every transaction within the Enterprise ecosystem." delay={400} />
          </Grid>
          <Grid item xs={12} md={4}>
            <GlassCard icon={Globe} title="Global Liquidity" desc="Multi-currency settlement routing and localization capabilities designed for truly international subscription models." delay={600} />
          </Grid>
        </Grid>
      </Container>

      {/* Trust Banner */}
      <Box sx={{ py: 10, borderTop: '1px solid var(--border-glass)', bgcolor: 'rgba(255,255,255,0.3)' }}>
        <Container>
          <Typography align="center" sx={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.7rem', fontWeight: 900, letterSpacing: '0.2em', mb: 6 }}>
            Ecosystem Integrations
          </Typography>
          <Grid container spacing={8} justifyContent="center" alignItems="center" sx={{ opacity: 0.8 }}>
            <Grid item><Typography variant="h4" sx={{ fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 1 }}><Layers size={28} color="var(--accent-indigo)" /> ZUORA</Typography></Grid>
            <Grid item><Typography variant="h4" sx={{ fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 1 }}><Activity size={28} color="var(--accent-indigo)" /> MAXIO</Typography></Grid>
            <Grid item><Typography variant="h4" sx={{ fontWeight: 800, color: 'var(--text-primary)' }}>STRIPE</Typography></Grid>
          </Grid>
        </Container>
      </Box>

      {/* Contact Section */}
      <Box ref={contactRef} sx={{ pt: 10 }}>
        <ContactForm paddingBottom="40px" />
      </Box>

      {/* Footer */}
      <Box sx={{ py: 8, borderTop: '1px solid var(--border-glass)', bgcolor: '#fff' }}>
        <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
              © {new Date().getFullYear()} Estuate. All rights reserved.
            </Typography>
          </Box>
          <Stack direction="row" spacing={4}>
            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600, '&:hover': { color: 'var(--accent-indigo)' } }}>Status</Typography>
            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600, '&:hover': { color: 'var(--accent-indigo)' } }}>Legal</Typography>
            <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600, '&:hover': { color: 'var(--accent-indigo)' } }}>Privacy</Typography>
            <IconButton size="small" sx={{ color: 'var(--text-secondary)', '&:hover': { color: 'var(--accent-indigo)' } }}>
              <ExternalLink size={16} />
            </IconButton>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;
