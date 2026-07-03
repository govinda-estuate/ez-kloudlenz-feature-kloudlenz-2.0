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
function handleClick() {
  alert('Please reach out Sales@Estuate.com for any change in plans')
}
export default function TextButtons(props) {
  const classes = useStyles();

  return (
    <div>


      {props.onClick ?
        <Button onClick={handleClick} variant="contained" color="primary" className={classes.button} style={{ margin: '100px', position: 'relative', textTransform: 'capitalize', top: 10, background: '#175094', width: '190px' }} >
          {props.buttonName}
        </Button>
        :

        <Button variant="contained" color="primary" className={classes.button} style={{ margin: '100px', position: 'relative', textTransform: 'capitalize', top: 10, background: '#175094', width: '190px' }} >
          {props.buttonName}
        </Button>
      }


    </div>
  );
}
