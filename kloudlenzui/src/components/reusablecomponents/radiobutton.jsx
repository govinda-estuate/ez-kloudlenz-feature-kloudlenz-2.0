import React, { Component } from "react";
import { client } from "../../actions/index";
import { makeStyles } from "@mui/styles";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormHelperText from "@mui/material/FormHelperText";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import NewCard from './newCard';
import SimpleModal from './SimpleModal'
import { UserProvider } from './userContext';
import EditButton from '../../assets/images/edit.png';
import DeleteButton from '../../assets/images/delete-button.png';
import Visa from '../../assets/images/visa.png';
import Amex from '../../assets/images/amex.png';
import Discover from '../../assets/images/discover-card.png';

const useStyles = makeStyles(theme => ({
  root: {
    display: "flex"
  },
  formControl: {
    margin: theme.spacing(1)
  },
  group: {
    margin: theme.spacing(1, 0)
  }

}));
const ThemeContext = React.createContext('value');

class RadioButtonsGroup extends Component {

  constructor(props) {
    super(props);
    this.state = {
      cardNumber: "",
      defaultPaymentMethodCardId: "",
      cardInfo: [],
      indvCardInfo: {},
      togleState: false
    };
  }

  handleChange = (event) => {
    this.setState({ defaultPaymentMethodCardId: event.target.value });
    console.log('hiiii', event.target.value);
    client.post('users/updateDefaultPaymentMethod', event.target.value)
      .then((response) => {
        console.log('from radio card changed', response)
        if (response.data.success) {
          //   alert("Card Edited Successfully")
          console.log('oooooooooooooolllllllllllllll', response.data);
          //  window.location.reload();
        }
      });
  }

  componentWillReceiveProps(nextProps) {
    console.log("componentWillReceiveProps", nextProps);
    this.setState({ togleState: false })

  }
  componentDidMount() {
    const userEmail = localStorage.getItem("userEmail");
    console.log("inside Radio didmount", userEmail);
    client.post("users/getPaymentMethod", userEmail).then(response => {
      console.log("printing resopnse from did radio", response);
      this.setState({ defaultPaymentMethodCardId: response.data.creditCards.find(i => i.defaultPaymentMethod === true).id });

      this.setState({ cardInfo: response.data.creditCards });
    });
  }
  getItemId = indvData => {

    this.setState({
      togleState: !this.state.togleState,
      indvCardInfo: indvData
    }, () => { this.setState({ togleState: true }); console.log('it the updated state of togg', this.state.togleState) })

  };
  removePaymentMethodById = id => {
    console.log('delete clicked ****', id)
    client.post("users/deletePaymentMethodById", id).then(response => {
      console.log(response);
      if (response.data.success) {
        alert('Card Deleted Successfully')
        window.location.reload()
      }
      else {
        alert('Can Not Delete Default Payment Method')
      }
    });
  };
  renderImage = type => {

    switch (type) {
      case "Visa":
        return (
          <img
            src={Visa}
            alt="Visa logo"
            width="40px"
            height="30px"
            color="white"
            style={{ paddingTop: "5px", position: "absolute" }}
          />
        );
      case "Discover":
        return (
          <img
            src={Discover}
            alt="Visa logo"
            width="40px"
            height="30px"
            color="white"
            style={{ paddingTop: "5px", position: "absolute" }}
          />
        );
      case "AmericanExpress":
        return (
          <img
            src={Amex}
            alt="Visa logo"
            width="40px"
            height="30px"
            color="white"
            style={{ paddingTop: "5px", position: "absolute" }}
          />
        );
    }
  };

  render() {
    const elements = this.state.cardInfo;

    const items = this.state.cardInfo.map((i, index) => (
      <li key={index}>{i.id}</li>
    ));


    return (

      <div className={useStyles.root}>
        <UserProvider value={this.state.indvCardInfo}>
          <FormControl component="fieldset" className={useStyles.formControl}>
            <FormLabel component="legend"></FormLabel>

            <RadioGroup
              aria-label="paymentRadio"
              name="paymentRadio"
              className={useStyles.group}
              value={this.state.defaultPaymentMethodCardId}
              onChange={this.handleChange}
            >
              {this.state.cardInfo.length > 0 &&
                this.state.cardInfo.map((i, index) => (
                  <div
                    style={{
                      borderStyle: "solid",
                      borderColor: "#2483f4",
                      borderWidth: "1px",
                      borderRadius: "6px",
                      padding: "10px",
                      width: "100%",
                      marginBottom: "9%"
                    }}
                  >
                    {/* {console.log(this.state.cardInfo[index].defaultPaymentMethod)}
                  {console.log(this.state.cardInfo[index].cardType)}{" "} */}
                    <FormControlLabel
                      value={i.cardType}
                      control={<Radio color="primary" value={i.id} />}
                    />{" "}
                    {this.renderImage(this.state.cardInfo[index].cardType)}
                    <span
                      style={{
                        marginLeft: "220px",
                        fontWeight: 500,
                        fontSize: "17px",
                        marginRight: "20px"
                      }}
                    >
                      {this.state.cardInfo[index].cardNumber}
                    </span>{" "}

                    <img
                      src={EditButton}
                      //onClick={() => this.getItemId(i.id)}
                      onClick={() => this.getItemId(i)}
                      alt="edit logo"
                      width="21px"
                      height="21px"
                      color="white"
                      style={{
                        paddingTop: "3px",
                        left: "113%",
                        position: "absolute"
                      }}
                    />

                    <img
                      src={DeleteButton}
                      onClick={() => this.removePaymentMethodById(i.id)}
                      alt="delete logo"
                      width="17px"
                      height="25px"
                      color="white"
                      style={{ left: "127%", position: "absolute" }}
                    />
                  </div>
                  //<span style={{ marginTop: "40px" }}></span>
                ))}
              {this.state.togleState ? <SimpleModal modalData={this.state.indvData} /> : null}
            </RadioGroup>
          </FormControl>
        </UserProvider>
      </div>
    );
  }
}
export default RadioButtonsGroup;

