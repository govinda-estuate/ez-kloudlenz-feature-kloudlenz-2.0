import React from 'react';
import { makeStyles } from '@mui/styles';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';

const SIDEBAR_WIDTH = 240;

const useStyles = makeStyles({
  root: {
    flexGrow: 1,
  },
  appBar: {
    marginLeft: SIDEBAR_WIDTH,
    width: `calc(100% - ${SIDEBAR_WIDTH}px)`,
    zIndex: 1100,
  },
  logoText: {
    fontWeight: 800,
    fontSize: '1.2rem',
    fontFamily: 'Outfit',
    letterSpacing: '-0.02em',
    cursor: 'pointer',
    color: '#000'
  }
});

export default function Header() {
  const classes = useStyles();

  return (
    <div className={classes.root}>
      <AppBar position="fixed" color="default" className={classes.appBar} elevation={1}>
        <Toolbar style={{ minHeight: '64px' }}>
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