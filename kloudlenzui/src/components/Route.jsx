import React, { Component } from 'react';
import { Routes, Route, HashRouter as Router } from 'react-router-dom';
import ForgotPassword from './forgotPassword/ForgotPassword'
import ReviewKart from './reviewKart/ReviewKart';
import Pricing from './pricing/Pricing';
import Login from './login/Login';
import HomePage from './HomePage/homePage';
import SignUp from './signUp/SignUp';
import Confirmation from './confirmation/Confirmation';
import Accountinfo from './myAccount/myAccount';
import DashboardInfo from './dashboard/dashboard';
import CurrentPlan from './currentPlan/currentPlan';
import PaymentDetails from './paymentDetails/paymentDetail';
import PaymentAndBilling from './paymentAndBilling/paymentAndBilling'
import TrasactionHistory from './transactionHistory/transactionHistory';
import RefundHistory from './refundHistory/refundHistory';
import Receipt from './receipt/Receipt';
import MyFiles from './MyFiles/MyFiles';
import PaymentMethod from './paymentMethod/paymentMethod';
import AdminLogin from './admin/AdminLogin';
import AdminSignUp from './admin/AdminSignUp';
import AdminDashboard from './admin/AdminDashboard';
import ChurnDashboard from './churn/ChurnDashboard';
import LoginAlertsDialog from './reusablecomponents/LoginAlertsDialog';
import ContactPage from './contact/ContactPage';

const DashboardRouter = () => {
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    return isAdmin ? <AdminDashboard /> : <DashboardInfo />;
};

class PageContent extends Component {
    render() {
        return (
            <div>
                <Router>
                    <LoginAlertsDialog />
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/kloudLenz/login" element={<Login />} />
                        <Route path="/kloudLenz/signUp" element={<SignUp />} />
                        <Route path="/kloudLenz/forgotPassword" element={<ForgotPassword />} />
                        <Route path="/kloudLenz/pricing" element={<Pricing />} />
                        <Route path="/kloudLenz/reviewKart/:product/:ratePlan" element={<ReviewKart />} />
                        <Route path="/kloudLenz/confirmation" element={<Confirmation />} />
                        <Route path="/kloudLenz/accountInfo" element={<Accountinfo />} />
                        <Route path="/kloudLenz/dashboard" element={<DashboardRouter />} />
                        <Route path="/kloudLenz/paymentAndBilling/:productName/:productRatePlanName/:value" element={<PaymentAndBilling />} />
                        <Route path="/kloudLenz/currentPlan" element={<CurrentPlan />} />
                        <Route path="/kloudLenz/paymentDetails" element={<PaymentDetails />} />
                        <Route path="/kloudLenz/transactionHistory" element={<TrasactionHistory />} />
                        <Route path="/kloudLenz/refundHistory" element={<RefundHistory />} />
                        <Route path="/kloudLenz/paymentMethod" element={<PaymentMethod />} />
                        <Route path="/kloudLenz/receipt" element={<Receipt />} />
                        <Route path="/kloudLenz/contact" element={<ContactPage />} />

                        {/* Admin Routes */}
                        <Route path="/kloudLenz/admin/login" element={<AdminLogin />} />
                        <Route path="/kloudLenz/admin/signup" element={<AdminSignUp />} />
                        <Route path="/kloudLenz/admin/dashboard" element={<AdminDashboard />} />
                        <Route path="/kloudLenz/admin/churn-dashboard" element={<ChurnDashboard />} />
                    </Routes>
                </Router>
            </div>
        )
    }

}
export default PageContent;