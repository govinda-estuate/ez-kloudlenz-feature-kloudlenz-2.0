import React from 'react';
import { alpha, createTheme, ThemeProvider } from '@mui/material/styles';
import { withStyles, makeStyles } from '@mui/styles';
import InputBase from '@mui/material/InputBase';
import InputLabel from '@mui/material/InputLabel';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import { green } from '@mui/material/colors';


const CssTextField = withStyles({

  root: {
    width: '100%',
    height: '45px',
    '& label.Mui-focused': {
      color: 'green',
    },
    '& .MuiInput-underline:after': {
      borderBottomColor: 'green',
    },
    '& .MuiOutlinedInput-root': {
      '& fieldset': {
        borderColor: 'blue',

      },
      '&:hover fieldset': {
        borderColor: 'yellow',
      },
      '&.Mui-focused fieldset': {
        borderColor: 'green',
      },
    },
  },
  textField: {
    height: '40px'
  }
})(TextField);

const BootstrapInput = withStyles(theme => ({
  root: {
    'label + &': {
      marginTop: theme.spacing(3),
    },
  },
  input: {
    borderRadius: 4,
    position: 'relative',
    backgroundColor: theme.palette.common.white,
    border: '1px solid #ced4da',

    width: '100px',
    padding: '10px 12px',
    height: '0.1875em',
    transition: theme.transitions.create(['border-color', 'box-shadow']),
    // Use the system font instead of the default Roboto font.
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(','),
    '&:focus': {
      boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
      borderColor: theme.palette.primary.main,
    },
  },
}))(InputBase);

const useStylesReddit = makeStyles(theme => ({
  root: {
    border: '1px solid #e2e2e1',
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: '#fcfcfb',
    transition: theme.transitions.create(['border-color', 'box-shadow']),
    '&:hover': {
      backgroundColor: '#fff',
    },
    '&$focused': {
      backgroundColor: '#fff',
      boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 2px`,
      borderColor: theme.palette.primary.main,
    },
  },
  focused: {},
}));

function RedditTextField(props) {
  const classes = useStylesReddit();
  return <TextField InputProps={{ classes, disableUnderline: true }} {...props} />;
}

// const useStyles = makeStyles(theme => ({
//   root: {
//     display: 'flex',
//     flexWrap: 'wrap',
//   },
//   margin: {
//     margin: theme.spacing(1),
//   },
// }));

const theme = createTheme({
  palette: {
    primary: green,
  },
});
const useStyles = makeStyles({
  input: {
    height: '8px'
  },
  rootX: {
    "&:hover fieldset": {
      borderColor: '#0954ae!important',
    },
  },
  o: {
    borderColor: '#0954ae'
  }
});

export default function CustomizedInputs(props) {
  const classes = useStyles();
  console.log('--->', classes)
  return (
    <div className={classes.root}>
      <TextField
        id="outlined-email-input"
        label={props.labelName}
        style={{
          width: '100%',
          fontFamily: 'WorkSans'
        }}
        // className={classes.textField}
        inputProps={{
          className: classes.input,
        }}
        InputProps={{
          classes: {
            notchedOutline: classes.o,
            root: classes.rootX
          }
        }}
        type="text"
        name="text"
        autoComplete="text"
        margin="normal"
        variant="outlined"
      />



      {/* <CssTextField
        className={classes.margin}
        label={props.labelName}
        variant="outlined"
        id="custom-css-outlined-input"
      /> */}

    </div>
  );
}
