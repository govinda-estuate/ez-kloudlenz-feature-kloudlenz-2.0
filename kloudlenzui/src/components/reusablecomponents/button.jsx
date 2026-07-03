import React from 'react';
import { makeStyles } from '@mui/styles';
import Button from '@mui/material/Button';

const useStyles = makeStyles(theme => ({
  button: {
    margin: theme.spacing(1),
  },
  input: {
    display: 'none',
  },
}));

export default function TextButtons() {
  const classes = useStyles();

  return (
    <div>

      <Button variant="contained" color="primary" className={classes.button} style={{
        position: 'relative', top: -30, background: '#96B9E4', width: '190px',
        textTransform: 'capitalize', color: '#175094'
      }} >
        Cancel
      </Button>

      <Button variant="contained" color="primary" className={classes.button} style={{ margin: '100px', position: 'relative', top: -30, background: '#175094', width: '190px', textTransform: 'capitalize' }} >
        Save changes
      </Button>


    </div>
  );
}
