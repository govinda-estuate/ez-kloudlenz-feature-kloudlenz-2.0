import React, { Component } from 'react';
import Button from '@mui/material/Button';
import { client } from '../../actions/index';
import myClass from './ReviewKart.module.css';
import ButtomLogo from '../../assets/images/blue-shades-bottom@3x.png';
import { withRouter } from '../../utils/withRouter';
import { clientService } from '../../services/clientService';
import ClientContext from '../../context/ClientContext';

class ReviewKart extends Component {
  static contextType = ClientContext;

  constructor(props) {
    super(props);
    this.state = {
      productName: '',
      productRatePlanName: '',
      onboardingFee: 0,
      monthlyFee: 0,
      quantity: 1,
      total: null,
      addedToCart: false,
      zuoraRatePlanId: '',
      isLoading: false,
      accountNumber: '',
    };
  }

  componentDidMount() {
    const { product, ratePlan } = this.props.params;
    const routeState = this.props.location.state || {};
    const accountNumber = routeState.accountNumber || localStorage.getItem('accountNumber');

    if (!accountNumber) {
      alert("Unable to retrieve account information. Please log in again.");
      this.props.navigate('/login');
      return;
    }

    const onboarding = 9.99;
    const monthly =
      ratePlan === 'Basic' ? 4.99 :
        ratePlan === 'Economy' ? 8.99 :
          ratePlan === 'Premium' ? 14.99 : 0;

    // Get productRatePlanId from routeState or fallback to mapping
    const productRatePlanId = routeState.productRatePlanId || (
      ratePlan === 'Basic'
        ? "27a8326367697ee6eb17f4dc0b6c0030"
        : ratePlan === 'Economy'
          ? "27a8cd4f39397ee57e17f4d71f8300d6"
          : ratePlan === 'Premium'
            ? "27a82240fe697ee6ea47f4dce80c0073"
            : ""
    );

    this.setState({
      productName: product,
      productRatePlanName: ratePlan,
      onboardingFee: onboarding,
      monthlyFee: monthly,
      accountNumber,
      zuoraRatePlanId: productRatePlanId
    });
  }

  handleAddToCart = () => {
    const { onboardingFee, monthlyFee, quantity } = this.state;
    const total = onboardingFee + monthlyFee * quantity;
    this.setState({ total, addedToCart: true });
  };

  handleContinue = () => {
    const { accountNumber, zuoraRatePlanId, quantity } = this.state;

    if (!accountNumber) {
      alert("Account number missing. Please log in again.");
      this.props.navigate('/login');
      return;
    }

    const zuoraOrderData = {
      accountNumber,
      productRatePlanId: zuoraRatePlanId || "63d116628e695193c6d519ed88780000", // fallback if needed
      currency: "USD",
      quantity: parseInt(quantity),
    };

    console.log("Sending to Zuora:", zuoraOrderData);

    this.setState({ isLoading: true });

    client.post('productOrders/createNewOrder', zuoraOrderData)
      .then((response) => {
        if (response.data.success) {
          alert('Order has been created successfully in Zuora!');
          this.props.navigate('/kloudLenz/currentPlan');
        } else {
          alert('Order failed: ' + response.data.message);
          this.props.navigate('/kloudLenz/pricing');
        }
      })
      .catch((error) => {
        console.error('Error creating Zuora order:', error);
        alert('Order failed. Please try again.');
        this.props.navigate('/kloudLenz/pricing');
      })
      .finally(() => {
        this.setState({ isLoading: false });
      });
  };

  handleQuantityChange = (e) => {
    let qty = parseInt(e.target.value) || 1;
    this.setState({ quantity: qty });
  };

  handleChangePlan = () => {
    this.props.navigate('/kloudLenz/pricing');
  };

  render() {
    const { productName, productRatePlanName, onboardingFee, monthlyFee, quantity, total, addedToCart, isLoading } = this.state;

    return (
      <div>
        <div className="row" style={{ textAlign: 'center', marginTop: 15 }}>
          <p style={{ fontSize: 17, color: '#0954ae', fontWeight: 600, fontFamily: 'Work Sans' }}>Review Cart</p>
        </div>

        <div className="row" style={{ display: 'flex', justifyContent: 'center', marginTop: 15 }}>
          <div className={myClass.BaseProduct_Box}>
            <div className="row" style={{ display: 'flex', padding: 10, borderBottom: '1px solid #0954ae' }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 13, fontWeight: 600 }}>{productName}</p>
                <p style={{ fontSize: 11 }}>{productRatePlanName} Plan</p>
              </div>
              <div style={{ flex: 1, textAlign: 'center' }}>
                <p style={{ cursor: 'pointer', color: '#2483f4' }} onClick={this.handleChangePlan}>Change Plan</p>
              </div>
              <div style={{ flex: 1 }}>
                <p>One-Time Fee: ${onboardingFee}</p>
                <p>Monthly Fee: ${monthlyFee}</p>
              </div>
            </div>

            <div className="row" style={{ display: 'flex', padding: 10 }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 11 }}>Quantity (Monthly License)</p>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={this.handleQuantityChange}
                  style={{ width: 50, border: '1px solid #0954ae', fontSize: 12, marginTop: 5 }}
                />
              </div>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                <Button onClick={this.handleAddToCart} style={{ backgroundColor: '#175094', color: 'white', textTransform: 'capitalize' }}>
                  Add to Cart
                </Button>
              </div>
            </div>
          </div>

          <div className={myClass.OrderSummary_Box}>
            <p style={{ fontSize: 13, fontWeight: 600 }}>Order Summary</p>
            <p>Product: {productName}</p>
            <p>Plan: {productRatePlanName}</p>
            <p>Onboarding: ${onboardingFee}</p>
            <p>Monthly x {quantity}: ${monthlyFee * quantity}</p>
            {addedToCart && <p style={{ fontWeight: 600 }}>Total: ${total}</p>}
          </div>
        </div>

        {addedToCart && (
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Button
              onClick={this.handleContinue}
              disabled={isLoading}
              style={{
                backgroundColor: isLoading ? '#ccc' : '#175094',
                color: 'white',
                borderRadius: 5,
                textTransform: 'capitalize',
                boxShadow: '0px 2px 4px 0px #888888',
                width: '145px',
                height: '33px',
                zIndex: 5000
              }}
            >
              <font size="2" color="white">
                {isLoading ? 'Creating Order...' : 'Continue'}
              </font>
            </Button>
          </div>
        )}

        <img src={ButtomLogo} alt="footer" style={{ width: 600, display: 'block', margin: '40px auto 0' }} />
      </div>
    );
  }
}

export default withRouter(ReviewKart);
