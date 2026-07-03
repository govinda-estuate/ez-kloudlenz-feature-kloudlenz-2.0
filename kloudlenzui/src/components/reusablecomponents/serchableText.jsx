import React from 'react';
import { makeStyles } from '@mui/styles';
import Input from '@mui/material/Input';
import OutlinedInput from '@mui/material/OutlinedInput';
import FilledInput from '@mui/material/FilledInput';
import InputLabel from '@mui/material/InputLabel';
import FormHelperText from '@mui/material/FormHelperText';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import NativeSelect from '@mui/material/NativeSelect';

const useStyles = makeStyles(theme => ({
  root: {
    display: 'flex',
    flexWrap: 'wrap',
  },
  formControl: {
    //margin: theme.spacing(1),
    minWidth: '100%',
  },
  selectEmpty: {
    //marginTop: theme.spacing(2),
  },
  input: {
    height: '10px',
  },

  input2: {
    width: '1100px',


  },
  rootX: {
    "&:hover fieldset": {
      borderColor: '#0954ae!important',
    },
  },
  o: {
    borderColor: '#0954ae'
  }
}));


export default function NativeSelects(props) {
  const classes = useStyles();
  const [state, setState] = React.useState({
    age: '',
    name: 'hai',
  });

  const inputLabel = React.useRef(null);
  const [labelWidth, setLabelWidth] = React.useState(0);
  React.useEffect(() => {
    setLabelWidth(inputLabel.current.offsetWidth);
  }, []);

  const handleChange = name => event => {
    setState({
      ...state,
      [name]: event.target.value,
    });
  };

  return (
    <div className={classes.root}>

      <FormControl variant="outlined" className={classes.formControl}>
        <InputLabel ref={inputLabel} htmlFor="outlined-age-native-simple">
          {props.labelName}
        </InputLabel>
        <Select
          native={true}
          value={state.age}
          style={{ width: '100%' }}
          inputProps={{
            className: classes.input,
            // className:classes.input2
          }}

          onChange={handleChange('age')}
          input={
            < OutlinedInput name={props.labelName} classes={{ notchedOutline: classes.o }} className={classes.rootX} labelWidth={labelWidth} id="outlined-age-native-simple" />
          }
        >
          <option value="" />
          <option value={10}>India</option>
          <option value={20}>United States</option>
          <option value={30}>Germany</option>
        </Select>
      </FormControl>

    </div>
  );
}
