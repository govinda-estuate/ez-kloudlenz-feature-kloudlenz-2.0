import React, { Component } from "react";
import Button from "@mui/material/Button";
import { client } from "../../actions/index";
import UserContext from './userContext'
import amex from "../../assets/images/amex.png";
import visa from "../../assets/images/visa.png";
import discover from "../../assets/images/discover-card.png";

class NewCard extends React.Component {
  static contextType = UserContext
  constructor(props) {
    super(props);
    this.state = {
      paymentMethodId: '',
      creditCardNumber: "",
      creditCardType: "",
      cardHolderName: "",
      address: "",
      city: "",
      state: "",
      postalCode: "",
      cvv: "",
      expiration: "",
      errors: "",
      cardNumbererrors: "",
      visaopacity: "30%",
      amexopacity: "30%",
      discoveropacity: "30%",
      masteropacity: "30%",
      errorInExpiration: false,
      accId: '',
      isDisable: false

    };
    this.onChange = this.onChange.bind(this);
    this.handleContinue = this.handleContinue.bind(this);
    this.ValidateCreditCardNumber = this.ValidateCreditCardNumber.bind(this);
  }
  onChange(e) {
    this.setState({ [e.target.name]: e.target.value });
  }
  // componentWillReceiveProps(props){
  //   console.log('from new cards',props)
  // }
  componentDidMount() {
    const user = this.context;
    const accId = localStorage.getItem("accId");
    //console.log("*************",accId);

    this.setState({ accId: accId });
    console.log('from did', Object.keys(user).length)

    if (Object.keys(user).length !== 0) {
      console.log('its the payment method id:', user.id)
      if (user.expirationMonth < 10) {
        this.setState({ expiration: '0' + user.expirationMonth + '/' + user.expirationYear })
      }
      else {
        this.setState({ expiration: user.expirationMonth + '/' + user.expirationYear })
      }
      this.setState({
        paymentMethodId: user.id,
        creditCardNumber: user.cardNumber,
        cardHolderName: user.cardHolderInfo.cardHolderName,
        cardType: user.cardType,
        address: user.cardHolderInfo.addressLine1,
        city: user.cardHolderInfo.city,
        state: user.cardHolderInfo.state,
        postalCode: user.cardHolderInfo.zipCode,
        country: user.cardHolderInfo.country,
        isDisable: true
      })
      if (user.cardType === 'Visa') {
        this.setState({ visaopacity: "100%", amexopacity: "30%", discoveropacity: "30%", masteropacity: "30%" })
      }
      else if (user.cardType === 'AmericanExpress') {
        this.setState({ amexopacity: "100%", visaopacity: "30%", discoveropacity: "30%", masteropacity: "30%" })
      }
      else if (user.cardType === 'Discover') {
        this.setState({ discoveropacity: "100%", amexopacity: "30%", visaopacity: "30%", masteropacity: "30%" })
      }
      else if (user.cardType === 'MasterCard') {
        this.setState({ masteropacity: "100%", amexopacity: "30%", visaopacity: "30%", discoveropacity: "30%" })
      }
    }
    // console.log('oooooooooooooooooo',user.cardHolderInfo.cardHolderName)
  }
  // componentWillReceiveProps(props){
  //   console.log('from recieve props of new crad : ',props)
  // }
  // componentDidUpdate(props){
  //  // console.log('from didupdate of new crad',props.x);
  // }
  ValidateCreditCardNumber() {
    var ccNum = document.getElementById("creditCardNumber").value;
    var visaRegEx = /^(?:4[0-9]{12}(?:[0-9]{3})?)$/;
    var mastercardRegEx = /^(?:5[1-5][0-9]{14})$/;
    var amexpRegEx = /^(?:3[47][0-9]{13})$/;
    var discovRegEx = /^(?:6(?:011|5[0-9][0-9])[0-9]{12})$/;
    var isValid = false;
    var cardType = null;

    if (visaRegEx.test(ccNum)) {
      isValid = true;
      cardType = "Visa";
    } else if (mastercardRegEx.test(ccNum)) {
      isValid = true;
      cardType = "MasterCard";
    } else if (amexpRegEx.test(ccNum)) {
      isValid = true;
      cardType = "AmericanExpress";
    } else if (discovRegEx.test(ccNum)) {
      isValid = true;
      cardType = "Discover";
    }

    if (isValid) {
      console.log(cardType);
      if (cardType === 'Visa') {
        this.setState({ visaopacity: "100%", amexopacity: "30%", discoveropacity: "30%", masteropacity: "30%" })
      }
      else if (cardType === 'AmericanExpress') {
        this.setState({ amexopacity: "100%", visaopacity: "30%", discoveropacity: "30%", masteropacity: "30%" })
      }
      else if (cardType === 'Discover') {
        this.setState({ discoveropacity: "100%", amexopacity: "30%", visaopacity: "30%", masteropacity: "30%" })
      }
      else if (cardType === 'MasterCard') {
        this.setState({ masteropacity: "100%", amexopacity: "30%", visaopacity: "30%", discoveropacity: "30%" })
      }
      this.setState({
        creditCardType: cardType
      });
    } else {
      this.setState({
        cardNumbererrors: "please enter card number"
      })
    }
  }
  checkData = () => {
    // if(this.state.userEmail===''){
    //   this.setState({
    //     errors:'can not be empty'
    //   })
    //   return false;
    // }
    if (this.state.creditCardNumber === '') {
      this.setState({
        errors: 'can not be empty'
      })
      return false;
    }
    if (this.state.expiration.length <= 6 && this.state.expiration.length > 0) {
      this.setState({
        errorInExpiration: true
      })
      return false;
    }


    if (this.state.city === '') {
      this.setState({
        errors: 'can not be empty'
      })
      return false;
    }
    if (this.state.cvv === '') {
      this.setState({
        errors: 'can not be empty'
      })
      return false;
    }
    if (this.state.address === '') {
      this.setState({
        errors: 'can not be empty'
      })
      return false;
    }

    if (this.state.cardHolderName === '') {
      this.setState({
        errors: 'can not be empty'
      })
    }
    if (this.state.postalCode === '') {
      this.setState({
        errors: 'can not be empty'
      })
      return false;
    }
    if (this.state.state === '') {
      this.setState({
        errors: 'can not be empty'
      })
      return false;
    }
    if (this.state.country === '') {
      this.setState({
        errors: 'can not be empty'
      })
      return false;
    }
    if (this.state.expiration === '') {
      this.setState({
        errors: 'can not be empty'
      })
      return false;
    }
    if (this.state.cvv.length <= 2) {
      this.setState({
        errorInCvv: true
      })
      return false;
    }
    else {
      return true;
    }
  }
  handleContinue() {
    var expiration = this.state.expiration;
    const splits = expiration.split("/", 2);
    let paymentDto = {
      paymentMethodId: this.state.paymentMethodId,
      accId: this.state.accId,
      creditCardNumber: this.state.creditCardNumber,
      creditCardType: this.state.creditCardType,
      cardHolderName: this.state.cardHolderName,
      expirationMonth: splits[0],
      expirationYear: splits[1],
      address: this.state.address,
      city: this.state.city,
      state: this.state.state,
      country: this.state.country,
      postalCode: this.state.postalCode,
      cvv: this.state.cvv,
      newUser: false
    };
    console.log(paymentDto);
    console.log(this.checkData())
    if (this.checkData()) {
      if (this.state.paymentMethodId.length === 0) {
        client.post('users/hmacSignature', paymentDto)
          .then((response) => {
            console.log('from new card response', response)
            if (response.data === "payment method created") {
              alert("Card Added Successfully")
              window.location.reload();
            }
          });
      }
      else {
        client.post('users/updatePaymentMethod', paymentDto)
          .then((response) => {
            console.log('from new card response in else part', response)
            if (response.data.success) {
              alert("Card Edited Successfully")
              window.location.reload();
            }
          });
      }
    }
  }

  render() {

    return (
      <div>
        <p
          style={{
            fontSize: "8px",
            color: "#000000",
            fontFamily: "Work Sans"
          }}
        >
          <img
            src={visa}
            alt="Visa logo"
            width="20px"
            height="15px"
            color="white"
            style={{ position: "absolute", top: 18, marginLeft: "21px", opacity: this.state.visaopacity }}
          />
          <img
            src={amex}
            alt="Amex logo"
            width="20px"
            height="15px"
            color="white"
            style={{ position: "absolute", top: 18, left: 85, opacity: this.state.amexopacity }}
          />
          <img
            src={discover}
            alt="Discover logo"
            width="20px"
            height="15px"
            color="white"
            style={{ position: "absolute", top: 18, left: 118, opacity: this.state.discoveropacity }}
          />
        </p>
        <p
          style={{
            fontSize: "11px",
            color: "#4a4a4a",
            position: "relative",
            marginLeft: "5%",
            top: 8,
            fontFamily: "Work Sans"
          }}
        >
          {" "}
          Card Number{" "}
        </p>
        <p
          style={{
            fontSize: "8px",
            color: "#000000",
            fontFamily: "Work Sans"
          }}
        >
          <input
            type="text"
            maxLength="16"
            style={{
              width: "350px",
              height: "25px", marginLeft: "5%", marginTop: "1%",
              border: "0.7px solid #0954ae"
            }}
            inputProps={
              {
                maxLength: "16",
                // minLength: "16"
              }
            }
            id="creditCardNumber"
            name="creditCardNumber"
            onBlur={this.ValidateCreditCardNumber}
            value={this.state.creditCardNumber}
            onChange={this.onChange}
            placeholder={this.state.errors}
            disabled={this.state.isDisable}
            onclick="ChangeColor()"
          //   //placeholder={this.state.errors}
          ></input>
        </p>
        <p
          style={{
            fontSize: "11px",
            color: "#4a4a4a", marginTop: "5%", marginLeft: "5%",
            fontFamily: "Work Sans",

          }}
        >
          {" "}
          Expiration (MM/YYYY) {" "}
        </p>
        <p
          style={{
            fontSize: "8px",
            color: "#000000", marginLeft: "5%",
            fontFamily: "Work Sans",
          }}
        >

          <div className="Expiration" >
            <input
              type="text"
              style={{
                width: "160px",
                height: "25px",
                marginTop: "-1%",
                border: "0.7px solid #0954ae"
              }}
              // placeholder="MM/YYYY"
              //placeholder={this.state.errors}
              maxLength="7"
              name="expiration"
              value={this.state.expiration}
              onChange={this.onChange}
              placeholder={this.state.errors}


            ></input>
          </div>
          {/* { this.state.expiration.length<7 && this.state.errorInExpiration ? <div style={{color:"red",fontSize:"larger"}}>Expected MM/YYYY</div> :null} */}
        </p>
        <div style={{ width: "100%", height: "100%" }}>
          <p></p>
          <br />
          {/* <p style={{ fontSize: '10px', color: '#000000', fontFamily: 'Work Sans' }}> <input  type="radio" color="#175094" name="payment" value="paymentMethod" style={{ position:'absolute',top:37,right:85}}></input><img src='images/paypal.png' alt="Visa logo" width="50px" height="15px" color='white' style={{ position:'absolute',top:40,right:32}} /></p> */}
          <p></p>
          <br />
          <p></p>
          <br />

          <p
            style={{
              fontSize: "11px",
              color: "#4a4a4a",
              fontFamily: "Work Sans", marginLeft: "11.5%",
              position: "absolute",
              top: "16.4%",
              left: "187px"
            }}
          >
            {" "}
            CVV{" "}
          </p>
          {/* <p
                    style={{
                      fontSize: "8px",
                      color: "#000000",
                      fontFamily: "Work Sans"
                    }}
                  > */}
          <input
            type="text" maxLength="3"
            style={{
              width: "160px",
              height: "25.6px", marginLeft: "7.5%",
              border: "0.7px solid #0954ae",
              position: "relative",
              right: "-45%",
              top: -140
            }}
            name="cvv"
            value={this.state.cvv}
            onChange={this.onChange}
            placeholder={this.state.errors}
          //placeholder={this.state.errors}
          ></input>
          {/* {this.state.cvv.length<3 && this.state.errorInCvv ? <div style={{color:"red",fontSize:"larger",marginLeft:"-91%"}}>Invalid cvv</div> :null} */}
          {/* </p> */}
          {/* <p style={{ fontSize: '8px', color: '#000000', fontFamily: 'Work Sans', marginLeft: '9%' }}> $1000</p>
                            <p style={{ fontSize: '8px', color: '#000000', fontFamily: 'Work Sans', marginLeft: '9%' }}> $150</p>
                            <p style={{ fontSize: '8px', color: '#000000', fontFamily: 'Work Sans', marginLeft: '9%' }}> 1 License</p> */}
        </div>
        <p
          style={{
            fontSize: "11px",
            color: "#4a4a4a", marginTop: "-30%", marginLeft: "5%",
            fontFamily: "Work Sans",

          }}
        >
          {" "}
          Name {" "}
        </p>
        <p
          style={{
            fontSize: "8px",
            color: "#000000", marginLeft: "5%",
            fontFamily: "Work Sans",
          }}
        >

          <div className="Expiration" >
            <input
              type="text"
              style={{
                width: "93%",
                height: "25px",
                marginTop: "-1%",
                border: "0.7px solid #0954ae"
              }}

              name="cardHolderName"
              value={this.state.cardHolderName}
              onChange={this.onChange}
              placeholder={this.state.errors}
            ></input>
          </div>

        </p>
        {/* <p
                  style={{
                    fontSize: "11px",
                    color: "#4a4a4a",
                    fontFamily: "Work Sans",
                    position: "relative",
                    top: "-55px",
                    right: "-53%",
                    width:"15%"
                  }}
                >
                  {" "}
                  Last Name{" "}
                </p>
                <p
                  style={{
                    fontSize: "8px",
                    color: "#000000",
                    fontFamily: "Work Sans"
                  }}
                >
                  <input
                    type="text"
                    style={{
                      width: "160px",
                      height: "25.6px",
                      border: "0.7px solid #0954ae",
                      position: "relative",
                      right: "-53%",
                      top: -59
                    }}
                    name="lname"
                   // value={this.state.lname}
                    //onChange={this.onChange}
                    //placeholder={this.state.errors}
                  ></input>
                </p> */}
        <p
          style={{
            fontSize: "11px",
            color: "#4a4a4a", marginTop: "4%", marginLeft: "5%",
            fontFamily: "Work Sans",

          }}
        >
          {" "}
          Address {" "}
        </p>
        <p
          style={{
            fontSize: "8px",
            color: "#000000", marginLeft: "5%",
            fontFamily: "Work Sans",
          }}
        >

          <div className="Expiration" >
            <input
              type="text"
              style={{
                width: "93%",
                height: "25px",
                marginTop: "-1%",
                border: "0.7px solid #0954ae"
              }}

              name="address"
              value={this.state.address}
              onChange={this.onChange}
              placeholder={this.state.errors}
            ></input>
          </div>

        </p>

        <p
          style={{
            fontSize: "11px",
            color: "#4a4a4a", marginTop: "4%", marginLeft: "5%",
            fontFamily: "Work Sans",

          }}
        >
          {" "}
          City {" "}
        </p>
        <p
          style={{
            fontSize: "8px",
            color: "#000000", marginLeft: "5%",
            fontFamily: "Work Sans",
          }}
        >

          <div className="Expiration" >
            <input
              type="text"
              style={{
                width: "93%",
                height: "25px",
                marginTop: "-1%",
                border: "0.7px solid #0954ae"
              }}

              name="city"
              value={this.state.city}
              onChange={this.onChange}
              placeholder={this.state.errors}
            ></input>
          </div>

        </p>
        <p
          style={{
            fontSize: "11px",
            color: "#4a4a4a", marginTop: "4%", marginLeft: "5%",
            fontFamily: "Work Sans",

          }}
        >
          {" "}
          State {" "}
        </p>
        <p
          style={{
            fontSize: "8px",
            color: "#000000", marginLeft: "5%",
            fontFamily: "Work Sans",
          }}
        >

          <div className="Expiration" >
            <input
              type="text"
              style={{
                width: "160px",
                height: "25px",
                marginTop: "-1%",
                border: "0.7px solid #0954ae"
              }}

              name="state"
              value={this.state.state}
              onChange={this.onChange}
              placeholder={this.state.errors}

            ></input>
          </div>

        </p>
        <div style={{ width: "100%", height: "100%" }}>
          <p></p>
          <br />
          {/* <p style={{ fontSize: '10px', color: '#000000', fontFamily: 'Work Sans' }}> <input  type="radio" color="#175094" name="payment" value="paymentMethod" style={{ position:'absolute',top:37,right:85}}></input><img src='images/paypal.png' alt="Visa logo" width="50px" height="15px" color='white' style={{ position:'absolute',top:40,right:32}} /></p> */}
          <p></p>
          <br />
          <p></p>
          <br />

          <p
            style={{
              fontSize: "11px",
              color: "#4a4a4a",
              fontFamily: "Work Sans", marginLeft: "11.5%",
              position: "absolute",
              top: "60.3%",
              left: "187px"
            }}
          >
            {" "}
            ZipCode{" "}
          </p>
          {/* <p
                    style={{
                      fontSize: "8px",
                      color: "#000000",
                      fontFamily: "Work Sans"
                    }}
                  > */}
          <input
            type="text"
            style={{
              width: "160px",
              height: "25.5px", marginLeft: "7.5%",
              border: "0.7px solid #0954ae",
              position: "relative",
              right: "-45%",
              top: -140
            }}
            name="postalCode"
            value={this.state.postalCode}
            onChange={this.onChange}
            placeholder={this.state.errors}
          //placeholder={this.state.errors}
          ></input>
          {/* {this.state.cvv.length<3 && this.state.errorInCvv ? <div style={{color:"red",fontSize:"larger",marginLeft:"-91%"}}>Invalid cvv</div> :null} */}
          {/* </p> */}
          {/* <p style={{ fontSize: '8px', color: '#000000', fontFamily: 'Work Sans', marginLeft: '9%' }}> $1000</p>
                            <p style={{ fontSize: '8px', color: '#000000', fontFamily: 'Work Sans', marginLeft: '9%' }}> $150</p>
                            <p style={{ fontSize: '8px', color: '#000000', fontFamily: 'Work Sans', marginLeft: '9%' }}> 1 License</p> */}
        </div>
        <p
          style={{
            fontSize: "11px",
            color: "#4a4a4a",
            position: "relative",
            marginTop: '-30%',
            marginLeft: '5%',
            fontFamily: "Work Sans"
          }}
        >
          {" "}
          Country{" "}
        </p>
        <p
          style={{
            fontSize: "8px",
            color: "#000000",
            fontFamily: "Work Sans"
          }}
        >
          <select
            style={{
              width: "88%",
              marginLeft: '5%',
              height: "25px",
              border: "0.7px solid #0954ae"
            }}
            id="country"
            name="country"
            value={this.state.country}
            onChange={this.onChange}
            onclick="ChangeColor()"
          >
            <option></option>
            <option>Afghanistan</option>
            <option>Albania</option>
            <option>American Samoa</option>
            <option>Andorra</option>
            <option>Anguilla</option>
            <option>Antarctica</option>
            <option>Antiqua and Barbuda</option>
            <option>Argentina</option>
            <option>Armenia</option>
            <option>Aruba</option>
            <option>Australia</option>
            <option>Austria</option>
            <option>Azerbaijan</option>
            <option>Bahamas</option>
            <option>Bahrain</option>
            <option>Bangladesh</option>
            <option>Barbados</option>
            <option>Benin</option>
            <option>Belarus</option>
            <option>Belize</option>
            <option>Belgium</option>
            <option>Bermuda</option>
            <option>Bhutan</option>
            <option>Bolivia</option>
            <option>Bouvet Islands</option>
            <option>Brazil</option>
            <option>British Indian Ocean Territory</option>
            <option>British Virgin Islands</option>
            <option>Brunei</option>
            <option>Bulgaria</option>
            <option>Burkina Faso</option>
            <option>Burundi</option>
            <option>Canada</option>
            <option>Cambodia</option>
            <option>Cameroon</option>
            <option>Cape Verde</option>
            <option>Cayman Islands</option>
            <option>Central African Republic</option>
            <option>Chad</option>
            <option>Chile</option>
            <option>China</option>
            <option>Colombia</option>
            <option>Comoros</option>
            <option>Congo</option>
            <option>Costa Rica</option>
            <option>Cote D'Ivoire</option>
            <option>Croatia</option>
            <option>Cyprus</option>
            <option>Czech Republic</option>
            <option>Denmark</option>
            <option>Djibouti</option>
            <option>Dominica</option>
            <option>Dominican Republic</option>
            <option>Ecuador</option>
            <option>Egypt</option>
            <option>El Salvador</option>
            <option>Equatorial Guinea</option>
            <option>Eritrea</option>
            <option>Estonia Faroe Islands</option>
            <option>Ethiopia</option>
            <option>Falkland Islands</option>
            <option>Faroe Islands</option>
            <option>Federated States of Micronesia</option>
            <option>Fiji</option>
            <option>Finland</option>
            <option>France</option>
            <option>French Guiana</option>
            <option>French Polynesia</option>
            <option>Gabon</option>
            <option>Gambia</option>
            <option>Georgia</option>
            <option>Germany</option>
            <option>Ghana</option>
            <option>Gibraltar</option>
            <option>Greece</option>
            <option>Greenland</option>
            <option>Grenada</option>
            <option>Guadeloupe</option>
            <option>Guam</option>
            <option>Guatemala</option>
            <option>Guinea- Bissau</option>
            <option>Guyana</option>
            <option>Haiti</option>
            <option>Honduras</option>
            <option>Hong Kong</option>
            <option>Hungary</option>
            <option>Iceland</option>
            <option>India</option>
            <option>Indonesia</option>
            <option>Ireland</option>
            <option>Israel</option>
            <option>Italy</option>
            <option>Jamaica</option>
            <option>Japan</option>
            <option>Jordan</option>
            <option>Kazakhstan</option>
            <option>Kenya</option>
            <option>Kiribati</option>
            <option>Kuwait</option>
            <option>Kyrgyzstan</option>
            <option>Laos</option>
            <option>Latvia</option>
            <option>Lebanon</option>
            <option>Lesotho</option>
            <option>Liechtenstein</option>
            <option>Lithuania</option>
            <option>Luxembourg</option>
            <option>Macau</option>
            <option>Madagascar</option>
            <option>Malawi</option>
            <option>Malaysia</option>
            <option>Maldives</option>
            <option>Mali</option>
            <option>Malta</option>
            <option>Marshall Islands</option>
            <option>Martinique</option>
            <option>Mauritania</option>
            <option>Mayotte</option>
            <option>Metropolitan France</option>
            <option>Mexico</option>
            <option>Moldova</option>
            <option>Mongolia</option>
            <option>Morocco</option>
            <option>Mozambique</option>
            <option>Namibia</option>
            <option>Nauru</option>
            <option>Nepal</option>
            <option>Netherlands</option>
            <option>Netherlands Antilles</option>
            <option>New Caledonia</option>
            <option>New Zealand</option>
            <option>Nicaragua</option>
            <option>Niger</option>
            <option>Nigeria</option>
            <option>Northern Mariana Islands</option>
            <option>Norway</option>
            <option>Oman</option>
            <option>Pakistan</option>
            <option>Palau</option>
            <option>Panama</option>
            <option>Papua New Guinea</option>
            <option>Paraguay</option>
            <option>Peru</option>
            <option>Philippines</option>
            <option>Pitcairn</option>
            <option>Poland</option>
            <option>Portugal</option>
            <option>Puerto Rico</option>
            <option>Qatar</option>
            <option>Reunion</option>
            <option>Republic of Korea</option>
            <option>Romania</option>
            <option>Russia</option>
            <option>Sao Tome and Principe</option>
            <option>Saudi Arabia</option>
            <option>Senegal</option>
            <option>Seychelles</option>
            <option>Sierra Leone</option>
            <option>Singapore</option>
            <option>Slovakia</option>
            <option>Slovenia</option>
            <option>Solomon Islands</option>
            <option>Somalia</option>
            <option>South Africa</option>
            <option>Spain</option>
            <option>Sri Lanka</option>
            <option>St. Helena</option>
            <option>St. Kitts and Nevis</option>
            <option>St. Lucia</option>
            <option>St. Vincent and the Grenadines</option>
            <option>Sudan</option>
            <option>Suriname</option>
            <option>Svalbard and Jan Mayen Islands</option>
            <option>Swaziland</option>
            <option>Sweden</option>
            <option>Switzerland</option>
            <option>Syria</option>
            <option>Taiwan</option>
            <option>Tajikistan</option>
            <option>Tanzania</option>
            <option>Thailand</option>
            <option>Togo</option>
            <option>Tonga</option>
            <option>Trinidad and Tobago</option>
            <option>Turkey</option>
            <option>Turkmenistan</option>
            <option>Turks and Caicos Islands</option>
            <option>Tuvalu</option>
            <option>Uganda</option>
            <option>Ukraine</option>
            <option>United Arab Emirates</option>
            <option>United Kingdom</option>
            <option>United States</option>
            <option>Uruguay</option>
            <option>Uzbekistan</option>
            <option>Vanuatu</option>
            <option>Vatican City</option>
            <option>Vietnam</option>
            <option>Venezuela</option>
            <option>Western Sahara</option>
            <option>Yemen</option>
            <option>The former Yugoslav Republic of Macedonia</option>
            <option>Yugoslavia</option>
            <option>Zaire</option>
            <option>Zambia</option>
            <option>Zimbabwe</option>
          </select>
        </p>
        <Button
          onClick={this.handleContinue.bind(this)}
          style={{
            textTransform: "capitalize",
            boxShadow: "0px 2px 4px 0px #888888",
            borderRadius: "5px",
            width: "145px",
            height: "33px",
            marginTop: "10%",
            marginLeft: "28%",
            background: "#175094",
            zIndex: 5000
          }}
        >
          <font size="2" color="white">
            Continue
          </font>
        </Button>
      </div>
    );
  }
}
export default NewCard
