import React from 'react';
import { makeStyles } from '@mui/styles';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

const useStyles = makeStyles({
  root: {
    flexGrow: 1,
  },
  logoText: {
    fontWeight: 800,
    fontSize: '1.2rem',
    fontFamily: 'Outfit',
    letterSpacing: '-0.02em',
    cursor: 'pointer',
    color: '#000',
    marginTop: '5px'
  }
});

export default function Header() {
  const classes = useStyles();

  return (
    <div className={classes.root} >
      <AppBar position="fixed" color="white">
        <Toolbar style={{ height: '70px', color: 'white' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <Typography
              className={classes.logoText}
            >
              KloudLenz
            </Typography>
            <Typography
              style={{ color: '#000000', fontWeight: 'normal', fontSize: '20px', letterSpacing: '2px' }}
            >
              Checkout
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>
    </div>
  );
}