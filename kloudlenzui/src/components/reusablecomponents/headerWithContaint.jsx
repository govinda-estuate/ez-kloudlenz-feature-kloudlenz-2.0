import React from 'react';
import { makeStyles } from '@mui/styles';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';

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
    <div className={classes.root}>
      <AppBar position="fixed" color="white">
        <Toolbar style={{ height: '70px', color: 'white' }}>
          <Typography
            className={classes.logoText}
          >
            KloudLenz
          </Typography>
        </Toolbar>
      </AppBar>
    </div>
  );
}
