import React, { Component } from 'react';
import { makeStyles, withStyles } from '@mui/styles';
import Modal from '@mui/material/Modal';
import '../../components/paymentAndBilling/paymentAndBilling.module.css'
import NewCard from './newCard';
import Button from "@mui/material/Button";
import { ThemeProvider } from '@mui/material/styles';

// function rand() {
//   return Math.round(Math.random() * 20) - 10;
// }

function getModalStyle() {
  const top = 50
  const left = 50

  return {
    top: `${top}%`,
    left: `${left}%`,
    transform: `translate(-${top}%, -${left}%)`,
  };
}

const useStyles = theme => ({
  paper: {
    position: 'absolute',
    width: '400px',
    top: "3%",
    left: '34%',
    height: '87%',
    backgroundColor: 'white',
    border: '2px solid #175094',
    boxShadow: theme.shadows[5],
    padding: theme.spacing(2, 4, 3),
  },
});

class SimpleModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      setOpen: true,
      // setOpen:false
    };
  }
  componentWillReceiveProps(props) {
    console.log('ydwgduywsdh**********8', props);
  }
  //const classes = useStyles();
  // getModalStyle is not a pure function, we roll the style only on the first render

  // const [open, setOpen] = React.useState(true);

  handleOpen = () => {
    this.setState({ setOpen: true })
  };

  handleClose = () => {
    this.setState({ setOpen: false })
  };
  render() {
    const { classes } = this.props;
    console.log(classes.paper)
    return (

      <div>
        {/* <button type="button" > */}
        {/* <img src='../images/edit.png' onClick={this.handleOpen} alt="Visa logo" width="30px" height="30px" color='white' style={{
    position:'absolute',paddingLeft:'6px'}} /> */}
        {/* {true?handleOpen:null} */}
        {/* {this.handleOpen} */}
        {/* </button> */}

        <Modal
          aria-labelledby="simple-modal-title"
          aria-describedby="simple-modal-description"
          open={this.state.setOpen}
          onClose={this.handleClose}
        >
          <div className={classes.paper}>
            {/* <h2 id="simple-modal-title">Enter Card Details</h2> */}
            <p id="simple-modal-description">
              <NewCard />

            </p>
            {/* <SimpleModal /> */}
          </div>
        </Modal>
      </div>
    );

  }
}
export default withStyles(useStyles, { withTheme: true })(SimpleModal)