import React, { Component } from 'react';
import clsx from 'clsx';
import myClass from './Confirmation.module.css';
import { makeStyles } from '@mui/styles';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
//import Kloudlenz_logo from './assets/images/kloudlenz_logo.png';
import Kloudlenz_logo from '../../assets/images/logo-final@2x.png';
import EditLogo from '../../assets/images/edit@2x.png';
import Visa from '../../assets/images/visa@2x.png';
import { getProductList, getProductRatePlanDetails, getOrderPreview } from '../../actions/pricing_action';
import { connect } from 'react-redux';
import { client } from "../../actions/index";
import BottomLogo from '../../assets/images/blue-shades-bottom@2x.png';
import { withRouter } from '../../utils/withRouter';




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

// function Confirmation() {
class Confirmation extends Component {
    constructor(props) {
        super(props);
        this.state = {
            ratePlan: '',
            total: '',
            msg: ''
        }
    }
    handleClickPayment() {
        this.props.navigate(`/kloudLenz/paymentAndBilling/${this.props.location.state.paymentData.productName}/${this.props.location.state.paymentData.productRatePlan}/${this.props.location.state.paymentData.quantity}`)
    }
    componentWillReceiveProps(props) {
        console.log("Hi", props.pricing)
        this.setState({
            total: props.pricing.total,
        })

    }
    handleClickChangePlan() {
        console.log(this.props.location.state.paymentData)
        client.post('products/createOrders', this.props.location.state.paymentData)
            .then((response) => {


                console.log(response)
                //    alert('Order Created Successfully')
                if (response.data.success) {
                    let order = {
                        creditCardNumber: this.props.location.state.paymentData.creditCardNumber,
                        userEmail: this.props.location.state.paymentData.userEmail,
                        orderNumber: response.data.orderNumber,
                        accountNumber: response.data.accountNumber,
                        paidAmount: response.data.paidAmount,
                        productName: this.props.location.state.paymentData.productName,
                        productRatePlan: this.props.location.state.paymentData.productRatePlan,
                        quantity: this.props.location.state.paymentData.quantity,
                        isOrder: true,
                    };
                    this.props.history.push({
                        pathname: `/kloudLenz/receipt`,
                        state: { orderData: order }
                    });
                } else {
                    //         response.data.reasons.map((formElement) =>
                    //         // formElement.message
                    //         this.setState({
                    //            msg:formElement.message 
                    //         })
                    // );
                    let order = {
                        creditCardNumber: this.props.location.state.paymentData.creditCardNumber,
                        userEmail: this.props.location.state.paymentData.userEmail,
                        orderNumber: '--',
                        accountNumber: '--',
                        paidAmount: '--',
                        productName: this.props.location.state.paymentData.productName,
                        productRatePlan: this.props.location.state.paymentData.productRatePlan,
                        quantity: this.props.location.state.paymentData.quantity,
                        isOrder: false,
                        msg: response.data.msg
                    };
                    this.props.navigate(`/kloudLenz/receipt`, { state: { orderData: order } });
                }

            });
    }
    handleClickPrice() {

        // let path = '/kloudLenz/login';
        //this.props.history.push(path);
        //window.open('/kloudLenz/login', "");
        window.location = '/kloudLenz/pricing';
    }
    componentDidMount() {
        // console.log(this.props.match.params)
        // this.setState({
        //    ratePlan: this.props.match.params.ratePlan
        // })
        // this.props.getOrderPreview(this.props.match.params.product,this.props.match.params.ratePlan,this.props.match.params.quantity)
        // this.props.getProductList()
    }
    render() {
        //    console.log ("Props",this.props.location.state.product)
        console.log("Props", this.props)
        return (
            <>
                <header className={myClass.Confirmation_headerPage}>
                    <div style={{ display: 'inline-block', textAlign: 'left', width: '50%' }}>
                        <img src={Kloudlenz_logo} style={{ width: '25%', position: 'relative', top: '21px', left: '21px' }} />
                    </div>
                    <div style={{ display: 'inline-block', textAlign: 'right', position: 'relative', top: '3px' }}>
                        <p style={{ fontSize: '20px', fontFamily: 'Work Sans' }}> Checkout</p>
                    </div>
                </header>
                <div className="row" style={{ position: 'absolute', left: 310, top: 106 }}>
                    <div style={{ display: 'inline-block' }}>
                        <p style={{ fontSize: '15px', fontFamily: 'Work Sans', color: '#0954ae' }}> Review Cart</p>

                    </div>

                    <div style={{ display: 'inline-block', width: '163px', border: 'solid 1px #639fe5', borderRight: 'none', borderLeft: 'none', borderTop: 'none', position: 'relative', top: -4 }}>

                    </div>

                    <div style={{ display: 'inline-block' }}>
                        <p style={{ fontSize: '15px', fontFamily: 'Work Sans', color: '#0954ae' }}> Payment and Billing</p>
                    </div>

                    <div style={{ display: 'inline-block', width: '163px', border: 'solid 1px #639fe5', borderRight: 'none', borderLeft: 'none', borderTop: 'none', position: 'relative', top: -4 }}>

                    </div>

                    <div style={{ display: 'inline-block' }}>
                        <p style={{ fontSize: '15px', fontFamily: 'Work Sans', color: '#0954ae', fontWeight: 600 }}> Confirmation</p>

                    </div>

                </div>

                <div className={myClass.ConfirmationTextReceipt}>


                    <div className={myClass.Confirmation_Box}>
                        <div className="row" style={{ display: 'flex', boxSizing: 'border-box', width: '100%', height: '50%' }}>
                            <div style={{ boxSizing: 'border-box', textAlign: 'left', width: '50%', height: '100%' }}>
                                <div className="row" style={{ display: 'flex', flexWrap: 'wrap', boxSizing: 'border-box', textAlign: 'left', width: '90%', height: '20%', border: 'solid 1px #0954ae', borderRight: 'none', borderLeft: 'none', borderTop: 'none', position: 'relative', margin: 13 }}>
                                    <div style={{ boxSizing: 'border-box', textAlign: 'left', width: '100%', height: '100%' }}>
                                        <p style={{ fontWeight: '600', fontSize: '13px', fontFamily: 'Work Sans', textAlign: "left", boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            Billing Address
                                        </p>

                                    </div>

                                    <div style={{ textAlign: 'right', width: '68%', position: 'relative', float: 'right', right: '20px' }}>
                                        <img onClick={this.handleClickPayment.bind(this)} src={EditLogo} style={{ width: '13px', cursor: 'pointer', position: 'relative', top: '-31px', left: '101px' }} />
                                    </div>


                                </div>

                                <div className="row" style={{ display: 'flex', flexWrap: 'wrap', boxSizing: 'border-box', textAlign: 'left', width: '100%', height: '80%' }}>
                                    <div style={{ boxSizing: 'border-box', textAlign: 'left', width: '100%', height: '100%' }}>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            {this.props.location.state.paymentData.address}
                                        </p>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            {this.props.location.state.paymentData.address}
                                        </p>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            {this.props.location.state.paymentData.city},  {this.props.location.state.paymentData.state},  {this.props.location.state.paymentData.postalCode}
                                        </p>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            {this.props.location.state.paymentData.country}
                                        </p>

                                    </div>

                                </div>

                            </div>
                            {/* Payment details */}
                            <div style={{ display: 'inline-block', boxSizing: 'border-box', textAlign: 'right', width: '50%', height: '100%' }}>
                                <div className="row" style={{ display: 'flex', flexWrap: 'wrap', boxSizing: 'border-box', textAlign: 'left', width: '90%', height: '20%', border: 'solid 1px #0954ae', borderRight: 'none', borderLeft: 'none', borderTop: 'none', position: 'relative', margin: 14 }}>

                                    <div style={{ boxSizing: 'border-box', textAlign: 'left', width: '100%', height: '100%' }}>
                                        <p style={{ fontWeight: '600', fontSize: '13px', fontFamily: 'Work Sans', textAlign: "left", boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            Payment details
                                        </p>

                                    </div>

                                    <div style={{ textAlign: 'right', width: '68%', position: 'relative', float: 'right', right: '20px' }}>
                                        <img onClick={this.handleClickPayment.bind(this)} src={EditLogo} style={{ width: '13px', cursor: 'pointer', position: 'relative', top: '-31px', left: '101px' }} />
                                    </div>

                                </div>
                                <div className="row" style={{ display: 'flex', flexWrap: 'wrap', boxSizing: 'border-box', textAlign: 'left', width: '100%', height: '80%' }}>
                                    <div style={{ display: 'inline-block', boxSizing: 'border-box', textAlign: 'left', width: '50%', height: '100%' }}>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            Card Type
                                        </p>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            Card Number
                                        </p>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            Expiration Date
                                        </p>

                                    </div>
                                    <div style={{ display: 'inline-block', boxSizing: 'border-box', textAlign: 'right', width: '50%', height: '100%' }}>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            <img src={Visa} style={{ width: '25px' }} />
                                        </p>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            {this.props.location.state.paymentData.creditCardNumber}
                                        </p>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            {this.props.location.state.paymentData.expirationMonth}/{this.props.location.state.paymentData.expirationYear}
                                        </p>


                                    </div>



                                </div>

                            </div>

                        </div>
                        {/* Down part of the container */}
                        <div className="row" style={{ display: 'flex', flexWrap: 'wrap', boxSizing: 'border-box', width: '100%', height: '50%' }}>
                            <div style={{ boxSizing: 'border-box', textAlign: 'left', width: '50%', height: '100%' }}>
                                <div className="row" style={{ display: 'flex', flexWrap: 'wrap', boxSizing: 'border-box', textAlign: 'left', width: '90%', height: '20%', border: 'solid 1px #0954ae', borderRight: 'none', borderLeft: 'none', borderTop: 'none', position: 'relative', margin: 14 }}>

                                    <div style={{ boxSizing: 'border-box', textAlign: 'left', width: '100%', height: '100%' }}>
                                        <p style={{ fontWeight: 600, fontSize: '13px', fontFamily: 'Work Sans', textAlign: "left", boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            Your Order
                                        </p>

                                    </div>

                                    <div style={{ textAlign: 'right', width: '68%', position: 'relative', float: 'right', right: '20px' }}>
                                        <img onClick={this.handleClickPrice.bind(this)} src={EditLogo} style={{ width: '13px', cursor: 'pointer', position: 'relative', top: '-31px', left: '101px' }} />
                                    </div>


                                </div>


                                <div className="row" style={{ display: 'flex', flexWrap: 'wrap', boxSizing: 'border-box', textAlign: 'left', width: '100%', height: '80%' }}>
                                    <div style={{ display: 'inline-block', boxSizing: 'border-box', textAlign: 'left', width: '50%', height: '100%' }}>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            {this.props.location.state.paymentData.productRatePlan} Plan
                                        </p>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            Tax
                                        </p>
                                        <p style={{ fontWeight: 'bold', fontSize: '11px', fontFamily: 'Work Sans', textAlign: "left", marginLeft: 13, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            Total
                                        </p>

                                    </div>
                                    <div style={{ display: 'inline-block', boxSizing: 'border-box', textAlign: 'right', width: '50%', height: '100%' }}>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "center", marginLeft: 85, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            ${this.props.location.state.paymentData.total}
                                        </p>
                                        <p style={{ fontSize: '11px', fontFamily: 'Work Sans', textAlign: "center", marginLeft: 85, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            --
                                        </p>
                                        <p style={{ fontWeight: 'bold', fontSize: '11px', fontFamily: 'Work Sans', textAlign: "center", marginLeft: 85, boxSizing: 'border-box', position: 'relative', top: '-9px' }}>
                                            ${this.props.location.state.paymentData.total}
                                        </p>


                                    </div>



                                </div>


                            </div>
                            {/* button part */}
                            <div style={{ boxSizing: 'border-box', textAlign: 'right', width: '50%', height: '100%' }}>
                                <Button onClick={this.handleClickChangePlan.bind(this)} style={{ textTransform: 'capitalize', boxShadow: '0px 2px 4px 0px #888888', borderRadius: '5px', width: '130px', height: '33px', position: 'relative', top: 60, right: 95, background: '#175094' }}>
                                    <font size="2" color='white'>Place Order</font>
                                </Button>
                            </div>

                        </div>
                    </div>
                </div>

                <img src={BottomLogo} style={{ width: '500px', position: 'absolute', right: '0px', bottom: '1px' }} />
            </>
        );
    }
}
function mapStateToProps(state) {
    return {
        pricing: state.pricing,

    };
}

export default connect(mapStateToProps, { getProductList, getProductRatePlanDetails, getOrderPreview })(withRouter(Confirmation));
