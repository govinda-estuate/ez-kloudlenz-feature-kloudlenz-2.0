import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  IconButton,
  useTheme,
  useMediaQuery,
  Avatar,
  Divider
} from '@mui/material';
import {
  User,
  ClipboardList,
  CreditCard,
  History,
  Package,
  LogOut,
  Menu,
  X as CloseIcon,
  X,
  Wallet,
  LayoutDashboard,
  RefreshCw
} from 'lucide-react'; // Using Lucide for a 2025 look
import LogoFinal from '../../assets/images/App_logo.png';
import { useClient } from '../../context/ClientContext';
import { getClientConfig } from '../../config/clientConfig';
import ClientSelector from './ClientSelector';

const DRAWER_WIDTH = '15rem'; // Compact approx 240px

const menuItems = [
  { name: "Dashboard", icon: <LayoutDashboard size={20} />, path: "/kloudLenz/dashboard", key: "dashboard" },
  { name: "My Account", icon: <User size={20} />, path: "/kloudLenz/accountInfo", key: "accountInfo" },
  { name: "Products", icon: <Package size={20} />, path: "/kloudLenz/pricing", key: "products" },
  { name: "Payment Method", icon: <Wallet size={20} />, path: "/kloudLenz/paymentMethod", key: "paymentMethod" },
  { name: "Subscription Plans", icon: <ClipboardList size={20} />, path: "/kloudLenz/currentPlan", key: "currentPlan" },
  { name: "Invoice History", icon: <History size={20} />, path: '/kloudLenz/transactionHistory', key: "transactionHistory" },
  { name: "Payment History", icon: <CreditCard size={20} />, path: "/kloudLenz/paymentDetails", key: "paymentDetails" },
  { name: "Refund History", icon: <RefreshCw size={20} />, path: "/kloudLenz/refundHistory", key: "refundHistory" },
  { name: "Logout", icon: <LogOut size={20} />, path: '/kloudLenz/login', key: "logout" }
];

const Sidebar = ({ variant = 'permanent', open, onClose }) => {
  const { activeClient } = useClient();
  const clientConfig = getClientConfig(activeClient);
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleItemClick = (path, key) => {
    if (key === 'logout') {
      localStorage.clear();
      navigate('/kloudLenz/login');
    } else {
      navigate(path);
    }
    if (isMobile) setMobileOpen(false);
  };

  const drawerContent = (
    <Box sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      bgcolor: '#F4F6F8', /* Light Grey Style */
      color: 'var(--text-primary)', /* Force Dark Text */
      borderRight: '1px solid #E2E8F0' /* Light Border */
    }}>
      {/* 1. Header with Logo */}
      <Box sx={{ p: 2, mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, cursor: 'pointer' }} onClick={() => navigate('/kloudLenz/dashboard')}>
          <img src={LogoFinal} alt="Logo" style={{
            height: 50,
            marginRight: 12,
            objectFit: 'contain',
            //  filter: 'invert(1) brightness(0)' /* Invert White Logo to Black */
          }} />
        </Box>
        {/* <ClientSelector /> */}
      </Box>

      {/* 2. Navigation List */}
      <List sx={{
        flex: 1,
        px: 2,
        mt: 1,
        overflowY: 'auto',
        '&::-webkit-scrollbar': { width: '6px' }, /* Slightly wider for visibility */
        '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(0, 0, 0, 0.2)', borderRadius: '4px' }, /* Dark Grey Thumb */
        '&::-webkit-scrollbar-track': { bgcolor: 'rgba(0, 0, 0, 0.02)' } /* Light Track */
      }}>
        {menuItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <ListItemButton
              key={item.key}
              onClick={() => handleItemClick(item.path, item.key)}
              className={item.animate ? 'animate-shake' : ''}
              sx={{
                mb: 0.5,
                borderRadius: '8px',
                py: 1,
                px: 2,
                transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                // Active State: Estuate Red
                bgcolor: active ? 'rgba(196, 18, 48, 0.1)' : (item.animate ? 'var(--accent-indigo)' : 'transparent'),
                color: active ? 'var(--accent-indigo)' : (item.animate ? '#fff' : 'var(--text-secondary)'),
                '&:hover': {
                  bgcolor: item.animate ? '#a0102a' : 'rgba(0, 0, 0, 0.05)', /* Light Grey Hover */
                  color: item.animate ? '#fff' : 'var(--accent-indigo)',
                  transform: 'translateX(4px)'
                },
                // The Indicators
                '&::before': active ? {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  height: '24px',
                  width: '3px',
                  borderRadius: '0 4px 4px 0',
                  bgcolor: 'var(--accent-indigo)',
                  boxShadow: 'none'
                } : {}
              }}
            >
              <ListItemIcon sx={{
                minWidth: 38,
                color: active ? 'var(--accent-indigo)' : 'inherit',
                transition: 'color 0.3s'
              }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.name}
                primaryTypographyProps={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.9rem',
                  fontWeight: active ? 700 : 500,
                  letterSpacing: '0.01em'
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      {/* 3. User Profile Footer */}
      <Box sx={{ p: 2 }}>
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          p: 1.5,
          borderRadius: '12px',
          bgcolor: '#FFFFFF', /* White Card */
          border: '1px solid var(--border-glass)',
          boxShadow: 'var(--shadow-diffused)',
          backdropFilter: 'none'
        }}>
          <Avatar sx={{
            width: 36,
            height: 36,
            bgcolor: 'var(--accent-indigo)',
            color: '#fff',
            fontSize: '0.9rem',
            fontWeight: 800
          }}>
            {localStorage.getItem('userEmail')?.charAt(0).toUpperCase() || 'U'}
          </Avatar>
          <Box sx={{ overflow: 'hidden' }}>
            <Typography variant="body2" noWrap sx={{
              fontFamily: 'var(--font-body)',
              fontWeight: 700,
              color: 'var(--text-primary)',
              fontSize: '0.85rem'
            }}>
              {localStorage.getItem('userEmail')?.split('@')[0] || 'User'}
            </Typography>
            <Typography variant="caption" noWrap sx={{
              fontFamily: 'var(--font-body)',
              color: 'var(--text-muted)',
              display: 'block',
              fontSize: '0.75rem'
            }}>
              {localStorage.getItem('userEmail') || 'user@example.com'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* 4. Powered By Footer */}
      <Box sx={{ px: 3, pb: 2, textAlign: 'center' }}>
        <Typography
          variant="caption"
          sx={{
            fontSize: '0.65rem',
            fontWeight: 800,
            letterSpacing: '0.1em',
            opacity: 0.8, /* Increased contrast */
            color: '#64748b', /* Slate 500 */
            textTransform: 'uppercase'
          }}
        >
          Powered By Estuate
        </Typography>
      </Box>
    </Box>
  );

  return (
    <>
      {isMobile && (
        <IconButton
          onClick={() => setMobileOpen(true)}
          sx={{ position: 'fixed', top: 12, left: 12, zIndex: 1200, bgcolor: '#0F172A', color: 'white', '&:hover': { bgcolor: '#1E293B' } }}
        >
          <Menu size={20} />
        </IconButton>
      )}

      <Drawer
        variant={isMobile ? "temporary" : variant}
        open={isMobile ? mobileOpen : open}
        onClose={() => setMobileOpen(false)}
        sx={{
          width: DRAWER_WIDTH,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            borderRight: 'none',
            boxShadow: '10px 0 15px -3px rgba(0,0,0,0.1)'
          },
        }}
      >
        {isMobile && (
          <IconButton onClick={() => setMobileOpen(false)} sx={{ position: 'absolute', right: 8, top: 8, color: 'inherit' }}>
            <X size={20} />
          </IconButton>
        )}
        {drawerContent}
      </Drawer>
    </>
  );
};

export default Sidebar;