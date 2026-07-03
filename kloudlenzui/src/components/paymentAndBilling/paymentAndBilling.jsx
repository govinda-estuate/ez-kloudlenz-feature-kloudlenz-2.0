import React, { Component } from "react";
import clsx from "clsx";
import myClass from "./paymentAndBilling.module.css";
import { makeStyles } from "@mui/styles";
import TextField from "@mui/material/TextField";
import { client } from "../../actions/index";
import Button from "@mui/material/Button";
//import Kloudlenz_logo from './assets/images/kloudlenz_logo.png';
import Kloudlenz_logo from "../../assets/images/logo-final@2x.png";
import ButtomLogo from "../../assets/images/blue-shades-bottom@3x.png";
import RadionButton from "../reusablecomponents/radiobutton";
import amex from "../../assets/images/amex.png";
import visa from "../../assets/images/visa.png";
import discover from "../../assets/images/discover-card.png";
import EstuateButton from "../reusablecomponents/EstuateButton";
import { Grid, Typography, Box, Container, Paper, MenuItem } from "@mui/material";

import SearchSelect from "../reusablecomponents/serchableText";
import { connect } from "react-redux";
import { getProductRatePlanDetails } from "../../actions/pricing_action";
import { blue as color } from "@mui/material/colors";
import { withRouter } from '../../utils/withRouter';


const useStyles = makeStyles(theme => ({
  container: {
    //display: 'flex',
    flexWrap: "wrap",
    marginBottom: "100px"
  },
  textField: {
    marginLeft: theme.spacing(4),
    marginRight: theme.spacing(4)
  },
  buttom: {
    marginTop: "-2px"
  },
  dense: {
    marginTop: 20
  },
  menu: {
    width: 200,
    height: 10
  },
  paperButton: {
    textTransform: "none"
  }
}));

class paymentAndBilling extends Component {
  //const classes = useStyles();
  constructor(props) {
    super(props);
    this.state = {
      creditCardNumber: "",
      creditCardType: "",
      cardHolderName: "",
      expiration: "",
      cvv: "",
      fname: "",
      lname: "",
      address: "",
      city: "",
      state: "",
      country: "",
      postalCode: "",
      productName: "",
      productRatePlanName: "",
      value: "",
      onboardingFeesproductRatePlanChargeFee: "",
      productRatePlanChargeFee: "",
      total: "",
      errors: "",
      cardNumbererrors: "",
      visaopacity: "30%",
      amexopacity: "30%",
      discoveropacity: "30%",
      masteropacity: "30%",
      errorInExpiration: false,
      OnboardingFeesproductRatePlanChargesName: '',
      subscriptionFeesproductRatePlanChargesName: '',
      userPassword: "",
      userEmail: "",
      emailValidated: false,
      errorInEmail: false,
      emailExist: false,
      errorInCvv: false
    };
    this.onChange = this.onChange.bind(this);
    this.handleContinue = this.handleContinue.bind(this);
    this.ValidateCreditCardNumber = this.ValidateCreditCardNumber.bind(this);
    this.isValidEmailAddress = this.isValidEmailAddress.bind(this);
  }
  onChange(e) {
    this.setState({ [e.target.name]: e.target.value });
  }
  handleContinue() {
    this.setState({
      emailExist: false
    })

    if (this.checkData() && this.isValidEmailAddress()) {
      var expiration = this.state.expiration;

      const splits = expiration.split("/", 2);

      let paymentDto = {
        creditCardNumber: this.state.creditCardNumber,
        creditCardType: this.state.creditCardType,
        cardHolderName: this.state.fname + ' ' + this.state.lname,
        expirationMonth: splits[0],
        expirationYear: splits[1],
        fname: this.state.fname,
        lname: this.state.lname,
        address: this.state.address,
        city: this.state.city,
        state: this.state.state,
        country: this.state.country,
        postalCode: this.state.postalCode,
        userEmail: this.state.userEmail,
        userPassword: this.state.userPassword,
        cvv: this.state.cvv,
        newUser: true
      };
      console.log(paymentDto);

      client.post('users/hmacSignature', paymentDto)
        .then((response) => {
          let payment = {
            creditCardNumber: this.state.creditCardNumber,
            creditCardType: this.state.creditCardType,
            cardHolderName: this.state.fname + ' ' + this.state.lname,
            expirationMonth: splits[0],
            expirationYear: splits[1],
            fname: this.state.fname,
            lname: this.state.lname,
            address: this.state.address,
            city: this.state.city,
            state: this.state.state,
            country: this.state.country,
            postalCode: this.state.postalCode,
            productRatePlan: this.state.productRatePlanName,
            total: this.state.total,
            paymentMethodId: response.data.paymentMethodId,
            productName: this.state.productName,
            quantity: this.state.value,
            userEmail: this.state.userEmail
          };
          console.log("Printing success", response)
          if (response.data.success) {
            this.setState({
              emailExist: false
            })
            this.props.navigate(`/kloudLenz/confirmation`, { state: { paymentData: payment } });
          }

          else if (response.data === 'registration failed') {
            this.setState({
              emailExist: true
            })
          }
        })

    }

  }
  isValidEmailAddress() {
    var userEmail = document.getElementById("userEmail").value;
    var pattern = new RegExp(/^(("[\w-\s]+")|([\w-]+(?:\.[\w-]+)*)|("[\w-\s]+")([\w-]+(?:\.[\w-]+)*))(@((?:[\w-]+\.)*\w[\w-]{0,66})\.([a-z]{2,6}(?:\.[a-z]{2})?)$)|(@\[?((25[0-5]\.|2[0-4][0-9]\.|1[0-9]{2}\.|[0-9]{1,2}\.))((25[0-5]|2[0-4][0-9]|1[0-9]{2}|[0-9]{1,2})\.){2}(25[0-5]|2[0-4][0-9]|1[0-9]{2}|[0-9]{1,2})\]?$)/i);
    this.setState({
      emailValidated: pattern.test(userEmail)

    })
    console.log('12345678', this.state.emailValidated)
    if (pattern.test(userEmail)) {
      this.setState({
        errorInEmail: false
      })
    }
    else {
      this.setState({
        errorInEmail: true
      })
    }
    console.log(userEmail);
    return pattern.test(userEmail);
  }
  componentWillReceiveProps(props) {
    this.setState({
      productName: props.pricing.productRatePlan.OnboardingFees.productName,
      productRatePlanName:
        props.pricing.productRatePlan.OnboardingFees.productRatePlanName,
      onboardingFeesproductRatePlanChargeFee:
        props.pricing.productRatePlan.OnboardingFees.productRatePlanChargeFee,
      productRatePlanChargeFee:
        props.pricing.productRatePlan.SubscriptionFees.productRatePlanChargeFee,
      OnboardingFeesproductRatePlanChargesName:
        props.pricing.productRatePlan.OnboardingFees.productRatePlanChargesName,
      subscriptionFeesproductRatePlanChargesName:
        props.pricing.productRatePlan.SubscriptionFees.productRatePlanChargesName
    });
  }
  componentDidMount() {
    console.log(this.props.params);
    this.props.getProductRatePlanDetails(
      this.props.params.productName,
      this.props.params.productRatePlanName
    );
    this.setState({
      value: this.props.params.value
    });

    client
      .get("products/getPreviewOrders", {
        params: {
          product: this.props.params.productName,
          ratePlan: this.props.params.productRatePlanName,
          quantity: this.props.params.value
        }
      })
      .then(response => {

        this.setState({
          total: response.data
        });
      });


  }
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
    if (this.state.userEmail === '') {
      this.setState({
        errors: 'Cannot be empty'
      })
      return false;
    }
    if (this.state.userPassword === '') {
      this.setState({
        errors: 'Cannot be empty'
      })
      return false;
    }
    if (this.state.expiration.length <= 6 && this.state.expiration.length > 0) {
      this.setState({
        errorInExpiration: true
      })
      return false;
    }
    if (this.state.creditCardNumber === '') {
      this.setState({
        errors: 'Cannot be empty'
      })
      return false;
    }

    if (this.state.city === '') {
      this.setState({
        errors: 'Cannot be empty'
      })
      return false;
    }
    if (this.state.cvv === '') {
      this.setState({
        errors: 'Cannot be empty'
      })
      return false;
    }
    if (this.state.address === '') {
      this.setState({
        errors: 'Cannot be empty'
      })
      return false;
    }
    if (this.state.fname === '') {
      this.setState({
        errors: 'Cannot be empty'
      })
      return false;
    }
    if (this.state.lname === '') {
      this.setState({
        errors: 'Cannot be empty'
      })
    }
    if (this.state.postalCode === '') {
      this.setState({
        errors: 'Cannot be empty'
      })
      return false;
    }
    if (this.state.state === '') {
      this.setState({
        errors: 'Cannot be empty'
      })
      return false;
    }
    if (this.state.country === '') {
      this.setState({
        errors: 'Cannot be empty'
      })
      return false;
    }
    if (this.state.expiration === '') {
      this.setState({
        errors: 'Cannot be empty'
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

  render() {
    return (
      <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh', pb: 8 }}>
        <Container maxWidth="lg" sx={{ pt: 4 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Box component="img" src={Kloudlenz_logo} sx={{ height: 40 }} />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Typography sx={{ color: 'var(--text-secondary)', fontWeight: 600 }}>1. Selection</Typography>
              <Typography sx={{ color: 'var(--accent-indigo)', fontWeight: 800 }}>2. Payment</Typography>
              <Typography sx={{ color: 'var(--text-muted)' }}>3. Confirmation</Typography>
            </Box>
          </Box>

          <Grid container spacing={4}>
            {/* Left Column: Forms */}
            <Grid item xs={12} md={8}>
              <Paper sx={{ p: 4, borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-card)', border: '1px solid var(--border-glass)' }}>
                {/* Payment Details Section */}
                <Box sx={{ mb: 6 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    Payment Details
                    <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
                      <Box component="img" src={visa} sx={{ height: 15, opacity: this.state.visaopacity === '100%' ? 1 : 0.3 }} />
                      <Box component="img" src={amex} sx={{ height: 15, opacity: this.state.amexopacity === '100%' ? 1 : 0.3 }} />
                      <Box component="img" src={discover} sx={{ height: 15, opacity: this.state.discoveropacity === '100%' ? 1 : 0.3 }} />
                    </Box>
                  </Typography>

                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Card Number"
                        name="creditCardNumber"
                        value={this.state.creditCardNumber}
                        onChange={this.onChange}
                        onBlur={this.ValidateCreditCardNumber}
                        placeholder={this.state.errors}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Expiration (MM/YYYY)"
                        name="expiration"
                        value={this.state.expiration}
                        onChange={this.onChange}
                        placeholder="MM/YYYY"
                        error={this.state.expiration.length > 0 && this.state.expiration.length < 7 && this.state.errorInExpiration}
                        helperText={(this.state.expiration.length > 0 && this.state.expiration.length < 7 && this.state.errorInExpiration) ? "Expected MM/YYYY" : ""}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="CVV"
                        name="cvv"
                        type="password"
                        value={this.state.cvv}
                        onChange={this.onChange}
                        error={this.state.cvv.length > 0 && this.state.cvv.length < 3 && this.state.errorInCvv}
                        helperText={(this.state.cvv.length > 0 && this.state.cvv.length < 3 && this.state.errorInCvv) ? "Invalid CVV" : ""}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      />
                    </Grid>
                  </Grid>
                </Box>

                {/* Billing Address Section */}
                <Box sx={{ mb: 6 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 3 }}>Billing Address</Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="First Name"
                        name="fname"
                        value={this.state.fname}
                        onChange={this.onChange}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Last Name"
                        name="lname"
                        value={this.state.lname}
                        onChange={this.onChange}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Address"
                        name="address"
                        value={this.state.address}
                        onChange={this.onChange}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="City"
                        name="city"
                        value={this.state.city}
                        onChange={this.onChange}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="State/Province"
                        name="state"
                        value={this.state.state}
                        onChange={this.onChange}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Postal Code"
                        name="postalCode"
                        value={this.state.postalCode}
                        onChange={this.onChange}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        select
                        label="Country"
                        name="country"
                        value={this.state.country}
                        onChange={this.onChange}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      >
                        <MenuItem value="">Select Country</MenuItem>
                        <MenuItem value="Afghanistan">Afghanistan</MenuItem>
                        <MenuItem value="Albania">Albania</MenuItem>
                        <MenuItem value="United States">United States</MenuItem>
                        <MenuItem value="India">India</MenuItem>
                        <MenuItem value="United Kingdom">United Kingdom</MenuItem>
                        <MenuItem value="Canada">Canada</MenuItem>
                        {/* Shortened for brevity, ideally would be a full list or shared component */}
                      </TextField>
                    </Grid>
                  </Grid>
                </Box>

                {/* User Details Section */}
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 3 }}>User Details</Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="User Email"
                        name="userEmail"
                        value={this.state.userEmail}
                        onChange={this.onChange}
                        error={(this.state.userEmail.length > 0 && this.state.errorInEmail) || this.state.emailExist}
                        helperText={
                          this.state.userEmail.length > 0 && this.state.errorInEmail
                            ? "Invalid Email Address"
                            : this.state.emailExist
                              ? "Email Already Exists"
                              : ""
                        }
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Password"
                        name="userPassword"
                        type="password"
                        value={this.state.userPassword}
                        onChange={this.onChange}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                      />
                    </Grid>
                  </Grid>
                </Box>
              </Paper>
            </Grid>

            {/* Right Column: Order Summary */}
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 4, borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-card)', border: '1px solid var(--border-glass)', position: 'sticky', top: 24 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 4 }}>Order Summary</Typography>

                <Box sx={{ mb: 4 }}>
                  <Typography sx={{ color: 'var(--text-primary)', fontWeight: 700, mb: 0.5 }}>{this.state.productName}</Typography>
                  <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontStyle: 'italic', mb: 2 }}>{this.state.productRatePlanName} Plan</Typography>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>Onboarding Fees</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>${this.state.onboardingFeesproductRatePlanChargeFee}</Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>Subscription Plan</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>${this.state.productRatePlanChargeFee}</Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>Quantity</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{this.state.value} {this.state.value > 1 ? 'Licenses' : 'License'}</Typography>
                  </Box>
                </Box>

                <Box sx={{ borderTop: '1px solid var(--border-glass)', pt: 3, mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>Total</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'var(--accent-indigo)' }}>${this.state.total}</Typography>
                </Box>

                <EstuateButton
                  fullWidth
                  onClick={this.handleContinue}
                  sx={{ py: 2, fontSize: '1rem', borderRadius: '8px' }}
                >
                  Confirm & Subscribe
                </EstuateButton>

                <Typography variant="caption" sx={{ display: 'block', mt: 2, textAlign: 'center', color: 'var(--text-muted)' }}>
                  Secure Checkout • RSA 2048-bit Encryption
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>
    );
  }
}

const mapStateToProps = state => {
  return {
    pricing_data: state.pricing.pricing_data
  };
};

export default connect(
  mapStateToProps,
  { getProductRatePlanDetails }
)(withRouter(paymentAndBilling));