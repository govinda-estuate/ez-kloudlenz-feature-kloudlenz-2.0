import React, { Component } from 'react';
import clsx from 'clsx';
import myClass from './Receipt.module.css';
import { makeStyles } from '@mui/styles';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
//import Kloudlenz_logo from './assets/images/kloudlenz_logo.png';
import Kloudlenz_logo from '../../assets/images/kloudlenz_logo.png';
import Printer from '../../assets/images/printer@2x.png';
import { client } from '../../actions/index';
import BottomLogo from '../../assets/images/blue-shades-bottom@2x.png';
const useStyles = makeStyles(theme => ({
  container: {
    //display: 'flex',
    flexWrap: 'wrap',
    marginBottom: '100px'
  },
  textField: {
    marginLeft: theme.spacing(4),
    marginRight: theme.spacing(4),
  },
  buttom: {
    marginTop: '-2px',
  },
  dense: {
    marginTop: 20,

  },
  menu: {
    width: 200,
    height: 10
  },
  paperButton: {
    textTransform: 'none',
  },
}));

// function Receipt() {
class Receipt extends Component {
  handleViewDashboard() {
    localStorage.setItem('userEmail', this.props.location.state.orderData.userEmail);
    this.props.history.push({
      pathname: `/kloudLenz/dashboard`
    }
    )
  }
  handleUpdatePayment() {

    client.delete('products/deleteUser', {
      params: {
        userEmail: this.props.location.state.orderData.userEmail,
      }
    })
      .then((response) => {
        console.log(response)
        this.setState({
          isToggleBtn: true,
          total: response.data,
        })

      })
    this.props.history.push({
      pathname: `/kloudLenz/paymentAndBilling/${this.props.location.state.orderData.productName}/${this.props.location.state.orderData.productRatePlan}/${this.props.location.state.orderData.quantity}`
    }
    )
  }
  handleClick() {
    this.props.history.push({
      pathname: `/kloudLenz/login`
    }
    )
  }
  render() {
    //    console.log ("Props",this.props.location.state.product)
    console.log("Props", this.props)
    return (

      <>
        <header className={myClass.Receipt_headerPage}>
          {/* <img src={Kloudlenz_logo} style={{ width: '200px', position: 'relative', top: '2px' }} /> */}
          <div style={{ display: 'inline-block', textAlign: 'left', width: '50%' }}>
            <img src={Kloudlenz_logo} style={{ width: '30%' }} />
          </div>
          <div style={{ display: 'inline-block', textAlign: 'right', position: 'relative', left: '550px', top: '-28px' }}>
            {/* <p onClick={this.handleClick.bind(this)}style={{color:"#175094",fontSize:'16px',fontFamily:'WorkSans',cursor:'pointer'}}> Log out</p> */}
          </div>
        </header>
        <div className={myClass.LoginTextReceipt}>
          <img src={BottomLogo} style={{ width: '480px', position: 'absolute', right: '0px', bottom: '20px' }} />

          <div className={myClass.Login_loginPage_receipt}>
            <div style={{ width: '100%' }}>
              <div className="row">
                <div style={{ display: 'inline-block', textAlign: 'left', width: '50%' }}>
                  <p style={{ textAlign: "left", marginLeft: 20, fontSize: "105%" }}>
                    Your Receipt
                  </p>
                </div>

                <div style={{ display: 'inline-block', textAlign: 'right', width: '50%', position: 'relative', right: '20px' }}>
                  <img src={Printer} style={{ width: '18px', cursor: 'pointer' }} />
                </div>

              </div>
              {
                this.props.location.state.orderData.isOrder ?
                  <p style={{ fontSize: "84%", margin: '0px' }}>
                    Thank you for your purchase. Please retain this receipt for your records.
                  </p>
                  :
                  <p style={{ fontSize: "84%", margin: '0px' }}>
                    {this.props.location.state.orderData.msg}
                  </p>
              }
            </div>

            {/* code need to change upward */}
            <div className="row" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginLeft: 22, marginTop: 17, fontWeight: 600 }}>
                <span style={{ fontSize: '16px' }}>Order Summary</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{ display: 'inline-block', textAlign: "left", marginLeft: 22 }}>
                  <p style={{ fontSize: '15px' }}>Order Number</p>
                  <p style={{ fontSize: '15px' }}>Order Date</p>
                  <p style={{ fontSize: '15px' }}>Card Number</p>
                  <p style={{ fontSize: '15px' }}>Order Total</p>
                </div>
                <div style={{ display: 'inline-block', textAlign: "left", marginLeft: 67 }}>
                  <p style={{ fontSize: '15px' }}>{this.props.location.state.orderData.orderNumber}</p>
                  <p style={{ fontSize: '15px' }}>12/11/2019</p>
                  <p style={{ fontSize: '15px' }}>{this.props.location.state.orderData.creditCardNumber}</p>
                  <p style={{ fontSize: '15px' }}>${this.props.location.state.orderData.paidAmount}</p>
                </div>
              </div>
            </div>
            {
              this.props.location.state.orderData.isOrder ?
                <Button onClick={this.handleViewDashboard.bind(this)} style={{ textTransform: 'capitalize', boxShadow: '0px 2px 4px 0px #888888', borderRadius: '5px', width: '181px', height: '40px', position: 'relative', top: 90, background: '#175094' }}>
                  <font size="2" color='white'>View Dashboard</font>
                </Button>
                :
                <Button onClick={this.handleUpdatePayment.bind(this)} style={{ textTransform: 'capitalize', boxShadow: '0px 2px 4px 0px #888888', borderRadius: '5px', width: '181px', height: '40px', position: 'relative', top: 90, background: '#175094' }}>
                  <font size="2" color='white'>Update Payment</font>
                </Button>
            }

          </div>
        </div >
      </>
    );
  }
}

export default Receipt;
