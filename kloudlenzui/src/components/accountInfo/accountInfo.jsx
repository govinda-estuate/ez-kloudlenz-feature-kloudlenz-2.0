import React, { Component } from 'react';
import Header from '../reusablecomponents/header';
import SideSidebar from '../reusablecomponents/sidebar';
import { client } from '../../actions/index';
//import Button from '../reusablecomponents/button';
import Button from "@mui/material/Button";
import SearchSelect from '../reusablecomponents/serchableText';
import { makeStyles } from '@mui/styles';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import { clientService } from '../../services/clientService';
import ClientContext from '../../context/ClientContext';

const useStyles = makeStyles(theme => ({
  root: {
    flexGrow: 1,
  },
  paper: {
    padding: theme.spacing(2),
    textAlign: 'center',
    color: theme.palette.text.secondary,
  },
}));
class Accountinfo extends Component {
  static contextType = ClientContext;

  constructor(props) {
    super(props);
    this.state = {
      userEmail: '',
      firstName: '',
      lastName: '',
      address1: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      accId: '',
      userPassword: '',
      togleState: false,

    };
    this.onChange = this.onChange.bind(this);

  }

  handleCancel() {
    window.location.reload();
    alert('Changes are not saved');
  }

  handleChangePassword() {
    this.setState({
      togleState: !this.state.togleState
    })
  }

  handleContinue() {

    console.log('clicked', this.state.city);
    let paymentDto = {
      fname: this.state.firstName,
      lname: this.state.lastName,
      address: this.state.address1,
      city: this.state.city,
      state: this.state.state,
      country: this.state.country,
      postalCode: this.state.zipCode,
      accId: this.state.accId,
      accountName: this.state.firstName + ' ' + this.state.lastName,
      userEmail: this.state.userEmail,
      userPassword: this.state.userPassword
    };
    console.log(paymentDto);

    client.put('users/updateUserProfileInZuora', paymentDto)
      .then((response) => {

        console.log('its the response after clickede on submition', response)
        if (response.data.success) {
          this.setState({ togleState: false })
          alert('Profile Updated Successfully');
        }

      });
  }

  onChange(e) {
    this.setState({ [e.target.name]: e.target.value });
  }

  componentWillReceiveProps(nextProps) {
    console.log('*************Props Recieve', this.props)
  }

  componentDidMount() {
    const userEmail = localStorage.getItem('userEmail');
    this.setState({ userEmail: userEmail });
    console.log('inside accountInfo didmount', userEmail);

    client.post('users/getAccountId', userEmail)
      .then((response) => {
        console.log('Printing response', response.data);

        // Update state mapping to match backend response keys
        this.setState({
          firstName: response.data.firstName,
          lastName: response.data.lastName,
          address1: response.data.address1,
          city: response.data.city,
          state: response.data.state,
          zipCode: response.data.zipCode,
          country: response.data.country,
          accId: response.data.accountId, // Map accountId to accId in state
        });

        // Store accountId in localStorage for potential reuse
        localStorage.setItem('accId', response.data.accountId);
      })
      .catch((error) => {
        console.error('Error fetching account details:', error);
      });
  }

  render() {

    return (
      <div className="accountinfo"  >
        <div><Header /></div>
        <div>
          {/* {below div is for account info} */}
          <div style={{ marginLeft: "405px", marginTop: "10px", marginRight: "50px", width: "66%" }}>



            <div style={{ display: "flex" }}>

              <div
                style={{
                  fontSize: "15px",
                  color: "#4a4a4a",
                  fontFamily: "Work Sans",
                  width: "45%"
                }}>
                {" "}
                First Name{" "}
              </div>

              <div
                style={{
                  fontSize: "15px",
                  color: "#4a4a4a", marginLeft: "9%",
                  fontFamily: "Work Sans",
                  width: "45%"
                }}>
                {" "}
                Last Name{" "}
              </div>

            </div>

            <div style={{ marginTop: "1%", display: "flex" }}>

              <input
                style={{ width: "45%", border: "0.7px solid #0954ae", height: "23px", padding: "1%" }}
                type="text"
                id="firstName"
                name="firstName"
                value={this.state.firstName}
                onChange={this.onChange}
                placeholder={this.state.errors}>
              </input>

              <input
                style={{ width: "45%", marginLeft: "8%", border: "0.7px solid #0954ae", height: "23px", padding: "1%" }}
                type="text"
                name="lastName"
                value={this.state.lastName}
                onChange={this.onChange}
                placeholder={this.state.errors}>
              </input>

            </div>

            <div
              style={{
                fontSize: "15px",
                marginTop: "3%",
                color: "#4a4a4a",
                fontFamily: "Work Sans",
                width: "45%"
              }}>
              {" "}
              Address{" "}
            </div>

            <div style={{ marginTop: "1%", display: "flex" }}>

              <input
                style={{ width: "100%", border: "0.7px solid #0954ae", height: "23px", padding: "1%" }}
                type="text"
                name="address1"
                value={this.state.address1}
                onChange={this.onChange}
                placeholder={this.state.errors}>
              </input>
            </div>



            <div style={{ display: "flex", marginTop: "3%" }}>
              <div
                style={{
                  fontSize: "15px",
                  color: "#4a4a4a",
                  fontFamily: "Work Sans",
                  width: "45%"
                }}>
                {" "}
                City{" "}
              </div>

              <div
                style={{
                  fontSize: "15px",
                  color: "#4a4a4a", marginLeft: "9%",
                  fontFamily: "Work Sans",
                  width: "45%"
                }}>
                {" "}
                Postal Code{" "}
              </div>
            </div>

            <div style={{ marginTop: "1%", display: "flex" }}>
              <input
                style={{ width: "45%", border: "0.7px solid #0954ae", height: "23px", padding: "1%" }}
                type="text"
                name="city"
                value={this.state.city}
                onChange={this.onChange}
                placeholder={this.state.errors}
              >
              </input>
              <input
                style={{ width: "45%", marginLeft: "8%", border: "0.7px solid #0954ae", height: "23px", padding: "1%" }}
                type="text"
                name="zipCode"
                value={this.state.zipCode}
                onChange={this.onChange}
                placeholder={this.state.errors}
              >
              </input>
            </div>

            <div
              style={{
                fontSize: "15px",
                marginTop: "3%",
                color: "#4a4a4a",
                fontFamily: "Work Sans",
                width: "45%"
              }}>
              {" "}
              State/Province{" "}
            </div>

            <div style={{ marginTop: "1%", display: "flex" }}>

              <input
                style={{ width: "100%", border: "0.7px solid #0954ae", height: "23px", padding: "1%" }}
                type="text"
                name="state"
                value={this.state.state}
                onChange={this.onChange}
                placeholder={this.state.errors}>
              </input>
            </div>

            <div
              style={{
                fontSize: "15px",
                marginTop: "3%",
                color: "#4a4a4a",
                fontFamily: "Work Sans",
                width: "45%"
              }}>
              {" "}
              Country{" "}
            </div>

            <div style={{ marginTop: "1%", display: "flex" }}>


              <select
                style={{ width: "100%", border: "0.7px solid #0954ae", height: "23px", padding: "1%", height: "41px" }}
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
            </div>

            <div style={{ height: "30px", marginTop: "10px" }} >
              <p onClick={this.handleChangePassword.bind(this)} style={{
                marginTop: "5%",

                fontWeight: 606,
                cursor: 'pointer',
                fontSize: '18px',
                color: '#2483f4'
              }}>
                Change Password</p>
              {this.state.togleState ?
                <div style={{ marginTop: "2%" }}>
                  <input
                    style={{ width: "98%", border: "0.7px solid #0954ae", height: "23px", padding: "1%" }}
                    type="text"
                    name="userPassword"
                    value={this.state.userPassword}
                    onChange={this.onChange}
                    placeholder={this.state.errors}>
                  </input>
                </div>
                : null}

            </div>



            <div style={{ marginTop: "3%", display: "flex" }}>
              {/* <div style={{width:"45%"}}> */}
              <Button onClick={this.handleCancel.bind(this)}
                style={{
                  textTransform: "capitalize",
                  boxShadow: "0px 2px 4px 0px #888888",
                  borderRadius: "5px",
                  width: "180px", marginLeft: "17%",
                  height: "40px",
                  background: '#96B9E4',
                  // zIndex: 5000
                }}>
                <font size="2" color="white">
                  Cancel
                </font>
              </Button>
              {/* </div >
            <div> */}
              <Button
                onClick={this.handleContinue.bind(this)}
                style={{
                  textTransform: "capitalize",
                  boxShadow: "0px 2px 4px 0px #888888",
                  borderRadius: "5px",
                  width: "180px",
                  height: "40px",
                  marginLeft: "10%",
                  background: '#175094',
                  // zIndex: 5000
                }}
              >
                <font size="2" color="white">
                  Save Changes
                </font>
              </Button>

              {/* </div> */}

            </div>

            {/* {this below /div is for accountInfo } */}
          </div>
        </div>
      </div>



    )
  }
} export default Accountinfo;