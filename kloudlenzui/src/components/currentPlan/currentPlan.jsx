import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { normalizeSubscriptionData } from '../../utils/subscriptionMapper';
import { normalizeProductData } from '../../utils/productMapper';
import { useClient } from '../../context/ClientContext';
import { useNotifications } from '../../context/NotificationContext';
import Sidebar from '../reusablecomponents/sidebar';
import EstuateButton from '../reusablecomponents/EstuateButton';
import {
  Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, Typography, Button,
  Box, Container, IconButton, Tooltip, Chip, Fade, Skeleton, Grid, Switch, FormControlLabel,
  Snackbar, Alert, MenuItem, Select, FormControl, CircularProgress, TextField, InputAdornment, Collapse
} from '@mui/material';
import {
  CreditCard,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Box as BoxIcon,
  Shield,
  Zap,
  Clock,
  Briefcase,
  Layers,
  TrendingUp,
  Activity,
  Ban,
  MinusCircle,
  Settings2,
  Calendar,
  FileText,
  CheckCircle2,
  Eye,
  ChevronDown,
  ChevronUp,
  Search,
  Pencil
} from 'lucide-react';
import { client } from '../../actions/index';

const CurrentPlan = () => {
  const { activeClient, availableClients } = useClient();
  const { fetchAlerts } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [planData, setPlanData] = useState([]);
  const [selectedSubId, setSelectedSubId] = useState(null);
  const [rows, setRows] = useState("5");
  const [processingBill, setProcessingBill] = useState(null);

  // Approval History State
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [approvalHistory, setApprovalHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Subscription Detail Modal State
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailSearch, setDetailSearch] = useState('');
  const [showRemoved, setShowRemoved] = useState(false);
  const [showZeroLength, setShowZeroLength] = useState(false);
  const [collapsedPlans, setCollapsedPlans] = useState({});
  // Expanded charge rows state (key: `${planIndex}-${chargeIndex}`)
  const [expandedCharges, setExpandedCharges] = useState({});
  // Update Quantity Dialog State
  const [qtyEditOpen, setQtyEditOpen] = useState(false);
  const [qtyEditCharge, setQtyEditCharge] = useState(null); // { charge, ratePlan }
  const [qtyEditValue, setQtyEditValue] = useState('');
  const [qtyEditDate, setQtyEditDate] = useState('');
  const [qtyEditProcessing, setQtyEditProcessing] = useState(false);

  // Maxio Update States
  const [availableProducts, setAvailableProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedProductPricePointId, setSelectedProductPricePointId] = useState('');
  const [nextBillingDate, setNextBillingDate] = useState('');

  // Product Update States (Zuora/General)
  const [selectedProductHandle, setSelectedProductHandle] = useState('');
  const [maxioUpdateScenario, setMaxioUpdateScenario] = useState('');
  const [processingMaxioUpdate, setProcessingMaxioUpdate] = useState(false);

  const [selectedNewProductId, setSelectedNewProductId] = useState('');
  const [selectedNewRatePlanId, setSelectedNewRatePlanId] = useState('');
  const [productEffectiveDate, setProductEffectiveDate] = useState(new Date().toISOString().split('T')[0]);

  const [amendmentOptionsDialogOpen, setAmendmentOptionsDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [suspendDialogOpen, setSuspendDialogOpen] = useState(false);
  const [updateTermsDialogOpen, setUpdateTermsDialogOpen] = useState(false);
  const [updateType, setUpdateType] = useState('');
  const [billRunDialogOpen, setBillRunDialogOpen] = useState(false);
  const [billRunInvoiceDate, setBillRunInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [billRunTargetDate, setBillRunTargetDate] = useState(new Date().toISOString().split('T')[0]);
  const [billRunData, setBillRunData] = useState(null);

  // Maxio Invoice State
  const [maxioInvoiceDialogOpen, setMaxioInvoiceDialogOpen] = useState(false);
  const [invoiceQuantity, setInvoiceQuantity] = useState(1);
  const [invoiceUnitPrice, setInvoiceUnitPrice] = useState(0);
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [processingMaxioInvoice, setProcessingMaxioInvoice] = useState(false);

  // Snackbar State
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success'); // 'success' | 'error' | 'warning' | 'info'

  const [contractEffectiveDate, setContractEffectiveDate] = useState(new Date().toISOString().split('T')[0]);
  const [termStartDate, setTermStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [cancelDate, setCancelDate] = useState(new Date().toISOString().split('T')[0]);

  const [suspendDate, setSuspendDate] = useState(new Date().toISOString().split('T')[0]);
  const [cancelPolicy, setCancelPolicy] = useState('SpecificDate');
  const [suspendPolicy, setSuspendPolicy] = useState('SpecificDate');

  const [initialTerm, setInitialTerm] = useState('12');
  const [renewalTerm, setRenewalTerm] = useState('12');
  const [initialTermPeriodType, setInitialTermPeriodType] = useState('Month');
  const [renewalTermPeriodType, setRenewalTermPeriodType] = useState('Month');
  const [autoRenew, setAutoRenew] = useState(false);
  const [renewalSetting, setRenewalSetting] = useState('RENEW_WITH_SPECIFIC_TERM');

  const isEvergreen = initialTerm === '';
  const isMaxio = activeClient?.toLowerCase() === 'maxio';

  const location = useLocation();
  const hasAutoTriggered = useRef(false);

  useEffect(() => {
    fetchPlanData();
  }, [activeClient]);

  // Auto-trigger dialog from Smart Bar deep-link
  useEffect(() => {
    if (hasAutoTriggered.current) return;
    const state = location.state;
    if (!state || planData.length === 0) return;

    // Handle Zuora Deep Links
    if (state.targetSubId && state.autoAction) {
      const targetPlan = planData.find(p => p.subscriptionNumber === state.targetSubId);
      if (targetPlan) {
        hasAutoTriggered.current = true;
        setSelectedSubId(targetPlan.subscriptionId);

        if (state.autoAction === 'cancel') {
          setCancelDialogOpen(true);
        } else if (state.autoAction === 'renew') {
          setUpdateTermsDialogOpen(true);
          setUpdateType('terms');
        } else if (state.autoAction === 'amend') {
          setAmendmentOptionsDialogOpen(true);
        }
      }
    }

    // Handle Maxio Deep Links
    if (state.targetMaxioSubId) {
      // Find by subscriptionId directly for Maxio as mapped
      const targetPlan = planData.find(p => String(p.subscriptionId) === String(state.targetMaxioSubId));
      if (targetPlan) {
        hasAutoTriggered.current = true;
        setSelectedSubId(targetPlan.subscriptionId);

        if (state.showMaxioCancel) {
          setCancelDialogOpen(true);
        } else if (state.showMaxioUpdate) {
          setUpdateTermsDialogOpen(true);
          setUpdateType('maxio');
          setMaxioUpdateScenario('both'); // Default to full update view
          fetchAvailableProducts();
        } else if (state.showMaxioAmend) {
          setAmendmentOptionsDialogOpen(true);
        }
      }
    }

    if (hasAutoTriggered.current) {
      // Clear navigation state to prevent re-trigger on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state, planData]);

  // Effect to pre-select current product when Maxio scenario changes to one involving product
  useEffect(() => {
    if (isMaxio && (maxioUpdateScenario === 'product' || maxioUpdateScenario === 'both')) {
      const currentPlan = planData.find(p => String(p.subscriptionId) === String(selectedSubId));
      if (currentPlan?.productHandle && selectedProductHandle === '') {
        setSelectedProductHandle(currentPlan.productHandle);
      }
    }
  }, [maxioUpdateScenario, isMaxio, selectedSubId, planData, selectedProductHandle]);

  const fetchPlanData = () => {
    setLoading(true);
    const clientAccounts = JSON.parse(localStorage.getItem('clientAccounts') || '{}');
    let accountId = null;

    if (clientAccounts[activeClient]) {
      const acc = clientAccounts[activeClient];
      accountId = acc.accountNumber || acc.accountId || acc;
    }

    if (!accountId) {
      accountId = localStorage.getItem('accountId');
    }

    if (!accountId) {
      console.error("No accountId found for current plan");
      setLoading(false);
      return;
    }

    const userEmail = localStorage.getItem('userEmail');

    client.get(`/api/v1/${activeClient}/subscription/getCurrentPlan/${accountId}`)
      .then((res) => {
        const subs = normalizeSubscriptionData(res, activeClient);
        setPlanData(subs.map(sub => ({
          ...sub,
          // For Zuora, we need internal GUIDs for certain API calls like Bill Run
          zuoraSubscriptionId: sub.id || sub.subscriptionId,
          zuoraAccountId: sub.accountId || sub.accountNumber, // Note: some mappers might put GUID in accountNumber if not careful
          subscriptionId: sub.subscriptionId || sub.subscriptionNumber,
          accountNumber: sub.accountNumber || 'UNKNOWN'
        })));
      })
      .catch(err => {
        console.error(err);
        showSnackbar('Failed to load subscription data', 'error');
      })
      .finally(() => setLoading(false));
  };

  const fetchAvailableProducts = async () => {
    try {
      // Use the same logic as Pricing.jsx to be consistent
      let adminPlatforms = [];
      try {
        const platformResponse = await client.get('/api/v1/admin/dashboard/configured-platforms');
        if (platformResponse.data && platformResponse.data.data) {
          adminPlatforms = platformResponse.data.data.map(p => p.toLowerCase());
        }
      } catch (adminErr) {
        console.error("Failed to fetch admin platforms:", adminErr);
        adminPlatforms = [activeClient.toLowerCase()];
      }

      const productPromises = adminPlatforms.map(async (clientName) => {
        try {
          const response = await client.get(`/api/v1/${clientName}/product/getProducts`);
          const normalized = normalizeProductData(response, clientName);
          return normalized.map(p => ({ ...p, platform: clientName }));
        } catch (err) {
          console.error(`Failed to fetch products for ${clientName}:`, err);
          return [];
        }
      });

      const allResults = await Promise.all(productPromises);
      setAvailableProducts(allResults.flat());
    } catch (err) {
      console.error("Failed to fetch products for update:", err);
    }
  };

  useEffect(() => {
    fetchAvailableProducts();
  }, [activeClient]);

  const fetchApprovalHistory = async (subscriptionNumber) => {
    setHistoryLoading(true);
    try {
      const response = await client.get(`/api/v1/approval/subscriptionHistory/${subscriptionNumber}`);
      if (response.data && response.data.data) {
        setApprovalHistory(response.data.data); // Assuming response.data.data is the array of history items
      } else {
        setApprovalHistory([]);
      }
      setHistoryDialogOpen(true);
    } catch (error) {
      console.error("Failed to fetch history:", error);
      showSnackbar("Failed to fetch approval history", "error");
    } finally {
      setHistoryLoading(false);
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  const handleRowClick = async (plan) => {
    setDetailData(null);
    setDetailDialogOpen(true);
    setDetailLoading(true);
    setDetailSearch('');
    setShowRemoved(false);
    setShowZeroLength(false);
    setCollapsedPlans({ ALL: true });
    setExpandedCharges({});
    try {
      const subNumber = plan.subscriptionNumber || plan.subscriptionId;
      const res = await client.get(`/api/v1/${activeClient}/subscription/getSubscription/${subNumber}`);
      const data = res.data?.data || res.data;
      setDetailData(data);
    } catch (err) {
      console.error('Failed to fetch subscription details:', err);
      setDetailData(plan); // fallback to already-loaded plan data
    } finally {
      setDetailLoading(false);
    }
  };

  const handleUpdateQuantity = async () => {
    if (!qtyEditCharge || !qtyEditValue || isNaN(Number(qtyEditValue)) || Number(qtyEditValue) <= 0) {
      showSnackbar('Please enter a valid quantity.', 'warning');
      return;
    }
    if (!qtyEditDate) {
      showSnackbar('Please select an effective date.', 'warning');
      return;
    }
    setQtyEditProcessing(true);
    try {
      const d = detailData;
      const effectiveDate = qtyEditDate;
      const payload = {
        orderDate: effectiveDate,
        existingAccountNumber: d.accountNumber,
        subscriptions: [{
          subscriptionNumber: d.subscriptionNumber || d.subscriptionId,
          orderActions: [{
            type: 'UpdateProduct',
            triggerDates: [
              { name: 'ContractEffective', triggerDate: effectiveDate },
              { name: 'ServiceActivation', triggerDate: effectiveDate },
              { name: 'CustomerAcceptance', triggerDate: effectiveDate }
            ],
            updateProduct: {
              ratePlanId: qtyEditCharge.ratePlan.id || qtyEditCharge.ratePlan.ratePlanId,
              chargeUpdates: [{
                chargeNumber: qtyEditCharge.charge.number || qtyEditCharge.charge.chargeNumber,
                effectiveDate: { triggerEvent: 'ServiceActivation' },
                pricing: {
                  recurringPerUnit: { quantity: Number(qtyEditValue) }
                }
              }]
            }
          }]
        }]
      };
      const res = await client.post(`/api/v1/${activeClient}/subscription/updateQuantity`, payload);
      if (res.data?.success || res.data?.status === 'Completed') {
        showSnackbar(`Quantity updated successfully!`, 'success');
        setQtyEditOpen(false);
        // Refresh detail data
        handleRowClick({ subscriptionNumber: d.subscriptionNumber || d.subscriptionId });
      } else {
        showSnackbar(res.data?.message || 'Update failed.', 'error');
      }
    } catch (err) {
      const msg = err.response?.data?.data?.reasons?.[0]?.message || err.response?.data?.message || 'Update failed.';
      showSnackbar(msg, 'error');
    } finally {
      setQtyEditProcessing(false);
    }
  };

  const handleAmendmentClick = (plan) => {
    setSelectedSubId(plan.subscriptionId);
    setBillRunData({
      subscriptionNumber: plan.subscriptionNumber || plan.subscriptionId,
      zuoraSubscriptionId: plan.zuoraSubscriptionId,
      zuoraAccountId: plan.zuoraAccountId
    });
    setAmendmentOptionsDialogOpen(true);
  };

  const handleBillRunClick = (plan) => {
    setSelectedSubId(plan.subscriptionId);
    setBillRunData({
      subscriptionNumber: plan.subscriptionNumber || plan.subscriptionId,
      zuoraSubscriptionId: plan.zuoraSubscriptionId,
      zuoraAccountId: plan.zuoraAccountId
    });
    setBillRunDialogOpen(true);
  };

  // --- API HANDLERS (FIXED SUSPEND) ---
  const updateTermsAndConditions = async () => {
    const selectedPlan = planData.find(p => p.subscriptionId === selectedSubId);
    const today = new Date().toISOString().split('T')[0];
    let payload = {
      existingAccountNumber: selectedPlan?.accountNumber || "UNKNOWN",
      orderDate: today,
      subscriptions: [{
        referenceNumber: selectedPlan?.subscriptionNumber || selectedSubId,
        orderActions: [{
          type: "TermsAndConditions",
          triggerDates: [
            { name: "ContractEffective", triggerDate: contractEffectiveDate },
            { name: "ServiceActivation", triggerDate: contractEffectiveDate },
            { name: "CustomerAcceptance", triggerDate: contractEffectiveDate }
          ],
          termsAndConditions: {
            lastTerm: { startDate: termStartDate, period: initialTerm, periodType: initialTermPeriodType, termType: isEvergreen ? "EVERGREEN" : "TERMED" },
            renewalTerms: [{ period: renewalTerm, periodType: renewalTermPeriodType }],
            renewalSetting: 'RENEW_WITH_SPECIFIC_TERM',
            autoRenew: autoRenew
          }
        }]
      }]
    };
    const activeClientValue = localStorage.getItem('activeClient') || 'zuora';
    const isMaxioClient = activeClientValue.toLowerCase() === 'maxio';

    if (isMaxioClient) {
      // Maxio direct update - bypasses approval workflow
      setProcessingMaxioUpdate(true);

      try {
        // Build the subscription payload based on selected scenario
        let subscriptionPayload = {};

        if (maxioUpdateScenario === 'both') {
          // Both product change and billing date changes
          if (!selectedProductHandle) {
            showSnackbar('Please select a product.', 'warning');
            setProcessingMaxioUpdate(false);
            return;
          }
          if (!nextBillingDate) {
            showSnackbar('Please select a billing date.', 'warning');
            setProcessingMaxioUpdate(false);
            return;
          }
          subscriptionPayload = {
            product_handle: selectedProductHandle,
            next_billing_at: `${nextBillingDate}T00:00:00Z`
          };
        } else if (maxioUpdateScenario === 'product') {
          // Only product change
          if (!selectedProductHandle) {
            showSnackbar('Please select a product.', 'warning');
            setProcessingMaxioUpdate(false);
            return;
          }
          subscriptionPayload = {
            product_handle: selectedProductHandle
          };
        } else if (maxioUpdateScenario === 'billing') {
          // Only billing date change
          if (!nextBillingDate) {
            showSnackbar('Please select a billing date.', 'warning');
            setProcessingMaxioUpdate(false);
            return;
          }
          subscriptionPayload = {
            next_billing_at: `${nextBillingDate}T00:00:00Z`
          };
        } else {
          showSnackbar('Please select an update type.', 'warning');
          setProcessingMaxioUpdate(false);
          return;
        }

        const maxioPayload = {
          subscription_id: selectedSubId,
          subscription: subscriptionPayload
        };

        const response = await client.post('/api/v1/maxio/subscription/updateTerms', maxioPayload);

        if (response.data && (response.data.statusCode === 200 || response.data.success)) {
          showSnackbar('Subscription updated successfully!', 'success');
          fetchPlanData();
          fetchAlerts();
          // Reset form states
          setMaxioUpdateScenario('');
          setSelectedProductHandle('');
          setNextBillingDate('');
        } else {
          const errorMsg = response.data?.message || 'Update failed';
          showSnackbar(errorMsg, 'error');
        }
      } catch (error) {
        console.error("Maxio update subscription error:", error);
        const errorMsg = error.response?.data?.message || error.response?.data?.data?.message || 'Update failed';
        showSnackbar(errorMsg, 'error');
      } finally {
        setProcessingMaxioUpdate(false);
        setUpdateTermsDialogOpen(false);
      }
      return;
    }

    // Zuora update - uses approval workflow

    try {
      // NOTE: backend endpoint might need to be /api/v1/maxio/subscription/update if /updateTerms is too specific to Zuora structure
      // For now, let's use the same endpoint but conditional logic inside might be needed if I could change backend.
      // Since I can't restart backend easily, I will assume /updateTerms might not work for Maxio if strict structure.
      // User asked: "change 'update terms' to 'update subscription'".
      // I will assume for now I can pass the payload.

      const endpoint = `/api/v1/${activeClient}/subscription/updateTerms`;

      // We might need to handle the endpoint difference if my assumption about backend is wrong. 
      // Safe bet: The user added `update-subscription-endpoint: /subscriptions/{id}.json` in backend yaml. 
      // This implies a new capability.

      // Let's use a conditional endpoint for Maxio update to be safe if I can't confirm /updateTerms handles it.
      // But wait, the user didn't ask me to create a new frontend API method, just "change update terms to update subscription".
      // I will guess there is a `update` or similar endpoint exposed or I should use `updateTerms`.

      // Actually, looking at the user request: "change the 'update terms' to update subscription". 
      // This likely refers to the UI Label. 

      // I will use /api/v1/${activeClient}/subscription/update if it exists, or likely standard REST: PUT /api/v1/${activeClient}/subscription/{id}
      // Let's try `post` to `/api/v1/${activeClient}/subscription/update` with the payload.
      // --- APPROVAL WORKFLOW INTEGRATION ---
      // --- APPROVAL WORKFLOW INTEGRATION ---
      // Send raw payload to saveDetails
      const response = await client.post('/api/v1/approval/saveDetails', payload);

      if (response.status === 200) {
        showSnackbar('Update request sent for approval!');
        fetchPlanData();
      } else {
        showSnackbar('Failed to submit approval request.', 'error');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.data?.reasons?.[0]?.message || 'Update failed';
      showSnackbar(errorMsg, 'error');
    } finally {
      setUpdateTermsDialogOpen(false);
    }
  };

  const updateProduct = async () => {
    const selectedPlan = planData.find(p => p.subscriptionId === selectedSubId);
    const today = new Date().toISOString().split('T')[0];

    // For Update Product (Add/Remove)
    // Remove current product: need its ratePlanId
    // In Zuora, it's typically in the subscription's ratePlans array
    const currentRatePlanId = selectedPlan?.ratePlans?.[0]?.id || "";

    // -- Capture Product Names for Mobile Display --
    const existingProdName = selectedPlan?.productName || "Unknown Product";
    const existingRatePlanName = selectedPlan?.ratePlans?.[0]?.ratePlanName || "";
    const oldDisplayName = existingRatePlanName ? `${existingProdName} / ${existingRatePlanName}` : existingProdName;

    let newDisplayName = "Unknown Product";
    if (availableProducts && availableProducts.length > 0) {
      const targetProd = availableProducts.find(p =>
        p.productRatePlans && p.productRatePlans.some(rp => rp.id === selectedNewRatePlanId)
      );
      if (targetProd) {
        const rp = targetProd.productRatePlans.find(rp => rp.id === selectedNewRatePlanId);
        const rpName = rp ? rp.name : ""; // Assuming rate plan object has 'name' or similar property from API
        newDisplayName = rpName ? `${targetProd.name} / ${rpName}` : targetProd.name;
      }
    }

    const payload = {
      orderDate: today,
      existingAccountNumber: selectedPlan?.accountNumber || "UNKNOWN",
      productNames: {
        old: oldDisplayName,
        new: newDisplayName
      },
      subscriptions: [
        {
          referenceNumber: selectedPlan?.subscriptionNumber || selectedSubId,
          orderActions: [
            {
              type: "RemoveProduct",
              triggerDates: [
                { name: "ContractEffective", triggerDate: productEffectiveDate },
                { name: "ServiceActivation", triggerDate: productEffectiveDate },
                { name: "CustomerAcceptance", triggerDate: productEffectiveDate }
              ],
              removeProduct: {
                ratePlanId: currentRatePlanId
              }
            },
            {
              type: "AddProduct",
              triggerDates: [
                { name: "ContractEffective", triggerDate: productEffectiveDate },
                { name: "ServiceActivation", triggerDate: productEffectiveDate },
                { name: "CustomerAcceptance", triggerDate: productEffectiveDate }
              ],
              addProduct: {
                productRatePlanId: selectedNewRatePlanId
              }
            }
          ]
        }
      ],
      processingOptions: {
        runBilling: false,
        collectPayment: false
      }
    };

    const activeClient = localStorage.getItem('activeClient') || 'zuora';

    try {
      // --- APPROVAL WORKFLOW INTEGRATION ---
      // --- APPROVAL WORKFLOW INTEGRATION ---
      // Send raw payload to saveDetails
      const response = await client.post('/api/v1/approval/saveDetails', payload);

      if (response.status === 200) {
        showSnackbar('Product change request sent for approval!', 'success');
        setUpdateTermsDialogOpen(false);
        fetchPlanData();
      } else {
        showSnackbar('Failed to submit approval request.', 'error');
      }
    } catch (err) {
      console.error(err);
      showSnackbar('Error updating product', 'error');
    }
  };

  const suspendSubscription = async () => {
    const selectedPlan = planData.find(p => p.subscriptionId === selectedSubId);
    const payload = {
      orderDate: suspendDate,
      existingAccountNumber: selectedPlan?.accountNumber || "UNKNOWN",
      subscriptions: [{
        referenceNumber: selectedPlan?.subscriptionNumber || selectedSubId,
        orderActions: [{
          type: "Suspend",
          triggerDates: [{ name: "ContractEffective", triggerDate: suspendDate }],
          suspend: { suspendPolicy: suspendPolicy, suspendSpecificDate: suspendDate }
        }]
      }]
    };
    const activeClient = localStorage.getItem('activeClient') || 'zuora';
    try {
      // Call Approval API directly with payload
      const response = await client.post('/api/v1/approval/saveDetails', payload);

      const isSuccess = response.data &&
        (response.data.success === true || (response.data.statusCode === 200 && response.data.data?.success !== false));

      if (isSuccess) {
        showSnackbar('Suspend request sent for approval');
        fetchPlanData();
      } else {
        const errorMsg = response.data?.data?.reasons?.[0]?.message || response.data?.message || 'Suspend failed';
        showSnackbar(errorMsg, 'error');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.data?.reasons?.[0]?.message || 'Suspend failed';
      showSnackbar(errorMsg, 'error');
    } finally {
      setSuspendDialogOpen(false);
    }
  };


  const cancelSubscription = async () => {
    const activeClient = localStorage.getItem('activeClient') || 'zuora';
    const isMaxio = activeClient.toLowerCase() === 'maxio';

    if (isMaxio) {
      try {
        const response = await client.post('/api/v1/maxio/subscription/cancel', {
          subscription_id: selectedSubId
        });
        if (response.data && (response.data.success || response.data.statusCode === 200)) {
          showSnackbar('Subscription terminated successfully');
          fetchPlanData();
          fetchAlerts();
        } else {
          showSnackbar(response.data?.message || 'Termination failed', 'error');
        }
      } catch (error) {
        console.error("Maxio cancellation error:", error);
        showSnackbar('Error terminating subscription.', 'error');
      } finally {
        setCancelDialogOpen(false);
      }
      return;
    }

    const selectedPlan = planData.find(p => p.subscriptionId === selectedSubId);
    let payload = {
      orderDate: cancelDate,
      existingAccountNumber: selectedPlan?.accountNumber || "UNKNOWN",
      subscriptions: [{
        referenceNumber: selectedPlan?.subscriptionNumber || selectedSubId,
        orderActions: [{
          type: "CancelSubscription",
          triggerDates: [{ name: "ContractEffective", triggerDate: cancelDate }],
          cancelSubscription: { cancellationPolicy: cancelPolicy, cancellationEffectiveDate: cancelDate }
        }]
      }]
    };

    try {
      // Call Approval API directly with payload
      const response = await client.post('/api/v1/approval/saveDetails', payload);

      const isSuccess = response.data &&
        (response.data.success === true || (response.data.statusCode === 200 && response.data.data?.success !== false));

      if (isSuccess) {
        //showSnackbar('Cancel request sent for approval');
        showSnackbar('Please reach out to your sales representative to terminate your subscription.');
        fetchPlanData();
      } else {
        const errorMsg = response.data?.data?.reasons?.[0]?.message || response.data?.message || 'Cancel failed';
        showSnackbar(errorMsg, 'error');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.data?.reasons?.[0]?.message || 'Cancel failed';
      showSnackbar(errorMsg, 'error');
    } finally {
      setCancelDialogOpen(false);
    }
  };

  const generateInvoice = async () => {
    if (!billRunData) return;
    const { zuoraSubscriptionId, zuoraAccountId } = billRunData;

    setProcessingBill(zuoraSubscriptionId);
    const payload = {
      name: `Ad-hoc Bill Run ${zuoraSubscriptionId}`,
      invoiceDate: billRunInvoiceDate,
      targetDate: billRunTargetDate,
      autoPost: true,
      autoEmail: false,
      billRunFilters: [
        {
          accountId: zuoraAccountId,
          subscriptionId: zuoraSubscriptionId,
          filterType: "Subscription"
        }
      ]
    };

    try {
      const response = await client.post(`/api/v1/zuora/invoice/create`, payload);
      if (response.data && response.data.statusCode === 200) {
        showSnackbar(`Bill run triggered successfully for ${zuoraSubscriptionId}!`, 'success');
        setBillRunDialogOpen(false);
      } else {
        const msg = response.data?.data?.reasons?.[0]?.message || response.data?.message || 'Failed to trigger bill run';
        showSnackbar(msg, 'error');
      }
    } catch (err) {
      console.error("Error triggering bill run:", err);
      showSnackbar('Failed to trigger bill run. Please try again.', 'error');
    } finally {
      setProcessingBill(null);
    }
  };

  const handleMaxioInvoiceClick = (plan) => {
    setSelectedSubId(plan.subscriptionId);
    setInvoiceTitle(plan.productName || 'Product from Maxio');
    setInvoiceUnitPrice(parseFloat(plan.contractedMrr || 0));
    setInvoiceQuantity(1);
    setMaxioInvoiceDialogOpen(true);
  };

  const executeMaxioInvoice = async () => {
    setProcessingMaxioInvoice(true);
    const payload = {
      invoice: {
        line_items: [
          {
            title: invoiceTitle,
            quantity: parseInt(invoiceQuantity),
            unit_price: parseFloat(invoiceUnitPrice).toFixed(2)
          }
        ]
      }
    };

    try {
      const response = await client.post(`/api/v1/maxio/invoice/create/${selectedSubId}`, payload);
      if (response.data && response.data.statusCode === 201) {
        showSnackbar("Invoice created successfully!", "success");
        setMaxioInvoiceDialogOpen(false);
      } else {
        showSnackbar(response.data?.message || "Failed to create invoice", "error");
      }
    } catch (err) {
      console.error("Error creating Maxio invoice:", err);
      showSnackbar("An error occurred while creating the invoice.", "error");
    } finally {
      setProcessingMaxioInvoice(false);
    }
  };

  // Aggregates for Vitals Strip
  const totalCMRR = planData.reduce((acc, p) => acc + parseFloat(p.contractedMrr || 0), 0);
  const activeSubs = planData.filter(p => (p.status || '').toLowerCase().includes('active')).length;
  const currency = planData[0]?.currency || 'USD';

  const getStatusChip = (status) => {
    const s = (status || '').toLowerCase();
    const isActive = s.includes('active');
    const isPending = s.includes('pending');
    const isCancelled = s.includes('cancelled') || s.includes('canceled');
    const isSuspended = s.includes('suspended');

    return (
      <Box sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.8,
        px: 1.5,
        py: 0.5,
        borderRadius: '20px',
        fontSize: '0.75rem',
        fontWeight: 700,
        letterSpacing: '0.02em',
        textTransform: 'uppercase',
        bgcolor: isActive ? 'rgba(46, 204, 113, 0.1)' :
          isPending ? 'rgba(241, 196, 15, 0.1)' :
            isCancelled ? 'rgba(231, 76, 60, 0.1)' : 'rgba(255, 255, 255, 0.05)',
        color: isActive ? 'var(--accent-mint)' :
          isPending ? '#f1c40f' :
            isCancelled ? '#e74c3c' : 'var(--text-secondary)',
        border: `1px solid ${isActive ? 'rgba(46, 204, 113, 0.2)' : 'rgba(255, 255, 255, 0.1)'}`,
        backdropFilter: 'blur(4px)'
      }}>
        {isActive && <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--accent-mint)', boxShadow: '0 0 8px var(--accent-mint)' }} />}
        {isActive ? 'Active' : isPending ? 'Pending' : isCancelled ? 'Cancelled' : isSuspended ? 'Suspended' : status}
      </Box>
    );
  };

  // Helper to check subscription urgency (expiring within 10 days)
  const getSubscriptionUrgency = (plan) => {
    const status = (plan.status || '').toLowerCase();
    if (status.includes('cancel') || status.includes('expired')) return null;

    if (!plan.termEndDate) return null;
    const today = new Date();
    const endDate = new Date(plan.termEndDate);
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays >= 0 && diffDays <= 10) {
      return {
        isExpiring: true,
        daysLeft: diffDays,
        isAutoRenew: plan.autoRenew === true || plan.autoRenew === 'true'
      };
    }
    return null;
  };

  const VitalsCard = ({ label, value, icon: Icon, trend, color = 'var(--accent-mint)' }) => (
    <Box
      className="estuate-card"
      sx={{
        flex: 1,
        p: 2.5,
        /* Class handles visuals */
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        minWidth: '240px'
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', width: '100%', mb: 1 }}>
        <Box sx={{ p: 1.5, mb: 1, borderRadius: '50%', bgcolor: 'rgba(196, 18, 48, 0.05)', color: color, display: 'flex', justifyContent: 'center' }}>
          <Icon size={28} />
        </Box>
        <Typography sx={{ color: 'var(--accent-indigo)', fontSize: '0.9rem', fontWeight: 700, mb: 0.5 }}>
          {label}
        </Typography>
        <Typography sx={{ color: 'var(--text-primary)', fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
          {value}
        </Typography>
        {trend && (
          <Typography variant="caption" sx={{ color: 'var(--accent-mint)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
            <TrendingUp size={14} /> {trend}
          </Typography>
        )}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', bgcolor: 'var(--bg-midnight)', minHeight: '100vh', fontFamily: 'var(--font-body)' }}>
      <Sidebar color="Current Plan" />
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, width: '100%' }}>
        <Container maxWidth="xl" sx={{ m: 0, p: 0 }}>
          {/* Header Section */}
          <Box sx={{ mb: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h4" sx={{
                fontWeight: 800,
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-heading)',
                letterSpacing: '-0.02em',
                mb: 0.5
              }}>
                Subscription Hub
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                  Strategic overview of client portfolios
                </Typography>
                <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'var(--accent-mint)' }} />
                <Typography variant="body2" sx={{ color: 'var(--accent-mint)', fontWeight: 700, letterSpacing: '0.02em' }}>
                  {activeSubs} ACTIVE SESSIONS
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl size="small">
                <Select
                  value={rows}
                  onChange={(e) => setRows(e.target.value)}
                  sx={{
                    borderRadius: 'var(--radius-item)',
                    bgcolor: '#FFFFFF',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    '& .MuiOutlinedInput-notchedOutline': { border: '1px solid var(--border-glass)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--text-muted)' },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--accent-indigo) !important', borderWidth: '1px' },
                    '& .MuiSvgIcon-root': { color: 'var(--text-secondary)' }
                  }}
                >
                  <MenuItem value="5">Show 5</MenuItem>
                  <MenuItem value="10">Show 10</MenuItem>
                  <MenuItem value="25">Show 25</MenuItem>
                </Select>
              </FormControl>
              <EstuateButton
                startIcon={<RefreshCw size={18} />}
                onClick={fetchPlanData}
              >
                Refresh
              </EstuateButton>
            </Box>
          </Box>

          {/* Vitals Strip */}
          <Box sx={{ display: 'flex', gap: 3, mb: 5, overflowX: 'auto', pb: 1 }}>
            <VitalsCard
              label="Total Subscriptions"
              value={loading ? <Skeleton width={60} height={40} sx={{ bgcolor: 'rgba(0,0,0,0.1)' }} /> : planData.length}
              icon={Layers}
              color="#3498db"
            />
            <VitalsCard
              label="Annualized Revenue (ARR)"
              value={loading ? <Skeleton width={120} height={40} sx={{ bgcolor: 'rgba(0,0,0,0.1)' }} /> : `${(totalCMRR * 12).toLocaleString()} ${currency}`}
              icon={TrendingUp}
              trend={loading ? <Skeleton width={40} height={20} sx={{ bgcolor: 'rgba(0,0,0,0.1)' }} /> : "+12.4%"}
            />
            <VitalsCard
              label="Active Subscriptions"
              value={loading ? <Skeleton width={60} height={40} sx={{ bgcolor: 'rgba(0,0,0,0.1)' }} /> : activeSubs}
              icon={Activity}
              color="var(--accent-mint)"
            />
            <VitalsCard
              label="Avg. Monthly Yield"
              value={loading ? <Skeleton width={100} height={40} sx={{ bgcolor: 'rgba(0,0,0,0.1)' }} /> : `${(totalCMRR / (planData.length || 1)).toFixed(2)} ${currency}`}
              icon={CreditCard}
              color="#9b59b6"
            />
          </Box>

          {/* Table Container */}
          <Box
            className="estuate-card"
            sx={{
              position: 'relative',
              /* Class handles visuals */
              overflow: 'hidden'
            }}
          >
            <TableContainer sx={{
              // Explicit height control
              height: '600px',
              minHeight: '400px',
              overflowY: 'auto',
              // Custom Scrollbar
              '&::-webkit-scrollbar': {
                width: '8px',
                height: '8px',
              },
              '&::-webkit-scrollbar-track': {
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '4px',
              },
              '&::-webkit-scrollbar-thumb': {
                background: 'rgba(255, 255, 255, 0.2)',
                borderRadius: '4px',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.3)',
                },
              },
            }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{
                      bgcolor: 'var(--bg-slate) !important',
                      color: 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderBottom: '1px solid var(--border-glass)',
                      py: 2.5,
                      zIndex: 10,
                      width: isMaxio ? '20%' : '15%'
                    }}>Subscription Number</TableCell>
                    <TableCell sx={{
                      bgcolor: 'var(--bg-slate) !important',
                      color: 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderBottom: '1px solid var(--border-glass)',
                      py: 2.5,
                      zIndex: 10,
                      width: '18%'
                    }}>Product / Plan</TableCell>
                    <TableCell sx={{
                      bgcolor: 'var(--bg-slate) !important',
                      color: 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderBottom: '1px solid var(--border-glass)',
                      py: 2.5,
                      zIndex: 10,
                      width: isMaxio ? '15%' : '10%'
                    }}>{isMaxio ? 'Product Price' : 'CMRR'}</TableCell>
                    <TableCell sx={{
                      bgcolor: 'var(--bg-slate) !important',
                      color: 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderBottom: '1px solid var(--border-glass)',
                      py: 2.5,
                      zIndex: 10,
                      width: isMaxio ? '20%' : '18%'
                    }}>{isMaxio ? 'Signup' : 'Contract Effective Date'}</TableCell>
                    {!isMaxio && <TableCell sx={{
                      bgcolor: 'var(--bg-slate) !important',
                      color: 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderBottom: '1px solid var(--border-glass)',
                      py: 2.5,
                      zIndex: 10,
                      width: '15%'
                    }}>Current Term end Date</TableCell>}
                    <TableCell sx={{
                      bgcolor: 'var(--bg-slate) !important',
                      color: 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderBottom: '1px solid var(--border-glass)',
                      py: 2.5,
                      zIndex: 10,
                      width: isMaxio ? '15%' : '10%'
                    }}>{isMaxio ? 'Period Start' : 'Current Term'}</TableCell>
                    <TableCell sx={{
                      bgcolor: 'var(--bg-slate) !important',
                      color: 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderBottom: '1px solid var(--border-glass)',
                      py: 2.5,
                      zIndex: 10,
                      width: isMaxio ? '15%' : '12%'
                    }}>{isMaxio ? 'Period End' : 'Renewal Term'}</TableCell>
                    <TableCell sx={{
                      bgcolor: 'var(--bg-slate) !important',
                      color: 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderBottom: '1px solid var(--border-glass)',
                      py: 2.5,
                      zIndex: 10,
                      width: '10%'
                    }}>Status</TableCell>
                    <TableCell align="right" sx={{
                      bgcolor: 'var(--bg-slate) !important',
                      color: 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderBottom: '1px solid var(--border-glass)',
                      py: 2.5,
                      zIndex: 10,
                      width: '9%'
                    }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={9}><Skeleton variant="rectangular" height={60} sx={{ bgcolor: 'rgba(0,0,0,0.06)', borderRadius: '12px', my: 1 }} /></TableCell>
                    </TableRow>
                  )) : planData.slice(0, parseInt(rows)).map((plan) => {
                    const urgency = getSubscriptionUrgency(plan);
                    return (
                      <TableRow key={plan.subscriptionId} onClick={() => !isMaxio && handleRowClick(plan)} sx={{
                        cursor: isMaxio ? 'default' : 'pointer',
                        '&:hover': { bgcolor: urgency ? 'rgba(245, 158, 11, 0.08)' : (!isMaxio ? 'rgba(196,18,48,0.04)' : 'transparent') },
                        transition: 'background 0.2s'
                      }}>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography sx={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.9rem' }}>{plan.subscriptionNumber}</Typography>
                            {urgency && (
                              <Tooltip
                                title={urgency.isAutoRenew
                                  ? `This subscription will auto-renew on ${plan.termEndDate}. Click to review or cancel.`
                                  : `This subscription expires in ${urgency.daysLeft} days (${plan.termEndDate}). Renew now to avoid service interruption.`
                                }
                                arrow
                                placement="right"
                              >
                                <Box sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  cursor: 'pointer',
                                  color: urgency.isAutoRenew ? '#F59E0B' : '#EF4444',
                                  '&:hover': { opacity: 0.8 }
                                }}>
                                  <AlertTriangle size={16} />
                                </Box>
                              </Tooltip>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography sx={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.85rem' }}>
                              {plan.productName || 'Enterprise SaaS'}
                            </Typography>
                            {plan.ratePlanName && (
                              <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.75rem', opacity: 0.8 }}>
                                {plan.ratePlanName}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Typography sx={{ color: 'var(--accent-mint)', fontWeight: 700, fontSize: '0.9rem' }}>
                            {parseFloat(plan.contractedMrr).toFixed(2)} <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>{plan.currency}</span>
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          {plan.subscriptionStartDate}
                        </TableCell>
                        {!isMaxio && (
                          <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                            {plan.termEndDate}
                          </TableCell>
                        )}
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontWeight: 500 }}>
                          {isMaxio ? plan.termStartDate : plan.currentTerm + ' ' + (plan.currentTermPeriodType?.charAt(0) || '')}
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontWeight: 500 }}>
                          {isMaxio ? plan.termEndDate : plan.renewalTerm + ' ' + (plan.renewalTermPeriodType?.charAt(0) || '')}
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          {getStatusChip(plan.status)}
                        </TableCell>
                        <TableCell align="right" onClick={e => e.stopPropagation()} sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                            {!isMaxio && (
                              <Tooltip title="Approval History">
                                <IconButton
                                  onClick={() => {
                                    setSelectedSubId(plan.subscriptionNumber);
                                    fetchApprovalHistory(plan.subscriptionNumber);
                                  }}
                                  sx={{
                                    color: 'var(--text-secondary)',
                                    '&:hover': { color: 'var(--accent-indigo)', bgcolor: 'rgba(99, 102, 241, 0.1)' }
                                  }}
                                >
                                  <Clock size={18} />
                                </IconButton>
                              </Tooltip>
                            )}
                            <Tooltip title={(plan.status || '').toLowerCase().includes('cancel') || (plan.status || '').toLowerCase().includes('suspend')
                              ? "Actions unavailable for inactive subscriptions"
                              : "Action Control Center"}>
                              <span>
                                <IconButton
                                  onClick={() => handleAmendmentClick(plan)}
                                  disabled={(plan.status || '').toLowerCase().includes('cancel') || (plan.status || '').toLowerCase().includes('suspend')}
                                  sx={{
                                    color: 'var(--text-secondary)',
                                    '&:hover': { color: 'var(--accent-mint)', bgcolor: 'rgba(46, 204, 113, 0.1)' }
                                  }}
                                >
                                  <Settings2 size={18} />
                                </IconButton>
                              </span>
                            </Tooltip>
                            {isMaxio && (
                              <Tooltip title={(plan.status || '').toLowerCase().includes('cancel')
                                ? "Invoice creation unavailable for canceled subscriptions"
                                : "Create Invoice"}>
                                <span>
                                  <IconButton
                                    onClick={() => handleMaxioInvoiceClick(plan)}
                                    disabled={(plan.status || '').toLowerCase().includes('cancel')}
                                    sx={{
                                      color: 'var(--text-secondary)',
                                      '&:hover': { color: 'var(--accent-indigo)', bgcolor: 'rgba(196, 18, 48, 0.1)' }
                                    }}
                                  >
                                    <FileText size={18} />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Container>
      </Box >

      <Dialog
        open={amendmentOptionsDialogOpen}
        onClose={() => setAmendmentOptionsDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 'var(--radius-card)',
            bgcolor: '#FFFFFF',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--shadow-card)',
            p: 1
          }
        }}
      >
        <DialogTitle sx={{
          textAlign: 'center',
          fontWeight: 800,
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-heading)',
          fontSize: '1.5rem',
          mb: 1
        }}>
          Action Control Center
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', textAlign: 'center', mb: 4, px: 2 }}>
            Execute strategic modifications to the active subscription lifecycle.
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <ActionBtn
              icon={<Settings2 size={20} />}
              label="Update Subscription"
              color="var(--accent-indigo)"
              description="Modify contractual terms or update product components."
              onClick={() => {
                setUpdateTermsDialogOpen(true);
                setUpdateType(''); // No default selection
                if (isMaxio && planData.length > 0) {
                  // Set default current plan to find its product
                  const plan = planData.find(p => p.subscriptionId === selectedSubId);
                  if (plan) {
                    // Find product id from availableProducts matching the name if possible
                    const prod = availableProducts.find(p => p.name === plan.productName);
                    if (prod) {
                      setSelectedProductId(prod.id);
                      if (prod.productRatePlans && prod.productRatePlans.length > 0) {
                        setSelectedProductPricePointId(prod.productRatePlans[0].id);
                      }
                    }
                  }
                } else if (!isMaxio) {
                  // Zuora logic: Initialize dropdown to current product
                  const plan = planData.find(p => String(p.subscriptionId) === String(selectedSubId));
                  if (plan && plan.productId) {
                    setSelectedNewProductId(plan.productId);
                    const prod = availableProducts.find(p => (p.id?.toString() === plan.productId.toString() || p.productId?.toString() === plan.productId.toString()));
                    if (prod && prod.productRatePlans && prod.productRatePlans.length > 0) {
                      setSelectedNewRatePlanId(prod.productRatePlans[0].id || prod.productRatePlans[0].productRatePlanId);
                    }
                  }
                }
                setAmendmentOptionsDialogOpen(false);
              }}
            />
            {/* {!isMaxio && (
              <ActionBtn
                icon={<Zap size={20} />}
                label="Generate Bill Run"
                color="var(--accent-indigo)"
                description="Immediately trigger an ad-hoc billing event."
                onClick={() => {
                  setBillRunDialogOpen(true);
                  setAmendmentOptionsDialogOpen(false);
                }}
              />
            )} */}
            {!isMaxio && (
              <ActionBtn
                icon={<Ban size={20} />}
                label="Suspend Operation"
                color="#F59E0B"
                description="Temporarily pause service and billing cycles."
                onClick={() => { setSuspendDialogOpen(true); setAmendmentOptionsDialogOpen(false); }}
              />
            )}
            <ActionBtn
              icon={<XCircle size={20} />}
              label="Terminate Service"
              color="#EF4444"
              description="Permanent cessation of service agreement."
              onClick={() => {
                setCancelDialogOpen(true);
                setAmendmentOptionsDialogOpen(false);
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pt: 2, pb: 1 }}>
          <Button
            onClick={() => setAmendmentOptionsDialogOpen(false)}
            sx={{
              color: 'var(--text-secondary)',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { color: 'white' }
            }}
          >
            Dismiss
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={updateTermsDialogOpen}
        onClose={() => setUpdateTermsDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: '16px',
            bgcolor: '#FFFFFF',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--shadow-card)',
            p: 2
          }
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{
          fontWeight: 800,
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-heading)',
          fontSize: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          pt: 4,
          px: 4
        }}>
          <Settings2 size={24} color="var(--accent-indigo)" />
          {updateType === 'maxio' ? 'Change Product and Billing Date' : 'Update Subscription'}
        </DialogTitle>
        <DialogContent sx={{ px: 4, py: 3 }}>
          <Box>
            {/* For Maxio: Show only 3 update scenarios directly */}
            {isMaxio ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {/* Scenario Selection - Only show if NO scenario selected (manual open) OR allow changing it */}
                {!maxioUpdateScenario && (
                  <Box>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
                      Update your Maxio subscription by selecting an option below.
                    </Typography>

                    <Typography variant="caption" sx={{ fontWeight: 700, mb: 1.5, display: 'block', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>UPDATE SCENARIO</Typography>
                    <FormControl fullWidth>
                      <Select
                        value={maxioUpdateScenario}
                        onChange={(e) => {
                          const newScenario = e.target.value;
                          setMaxioUpdateScenario(newScenario);
                          // Reset form fields when scenario changes, but pre-fill product if applicable
                          if (newScenario === 'product' || newScenario === 'both') {
                            const currentPlan = planData.find(p => String(p.subscriptionId) === String(selectedSubId));
                            setSelectedProductHandle(currentPlan?.productHandle || '');
                          } else {
                            setSelectedProductHandle('');
                          }
                          setNextBillingDate('');
                        }}
                        displayEmpty
                        sx={{
                          borderRadius: '8px',
                          bgcolor: '#fff',
                          color: 'var(--text-primary)',
                          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-glass)' },
                          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--accent-indigo)' },
                        }}
                      >
                        <MenuItem value="" disabled><em>-- Select Update Scenario --</em></MenuItem>
                        <MenuItem value="both">Change Product & Billing Date</MenuItem>
                        <MenuItem value="product">Change Product Only</MenuItem>
                        <MenuItem value="billing">Change Billing Date Only</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                )}

                {/* Form Content based on Scenario */}
                {maxioUpdateScenario && (
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                      <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                        Confirm your update details below.
                      </Typography>
                      <Button
                        size="small"
                        onClick={() => {
                          setMaxioUpdateScenario('');
                          setSelectedProductHandle('');
                          setNextBillingDate('');
                        }}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Change Scenario
                      </Button>
                    </Box>

                    {/* Product Selection - shown for 'both' and 'product' scenarios */}
                    {(maxioUpdateScenario === 'both' || maxioUpdateScenario === 'product') && (
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, mb: 1.5, display: 'block', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>SELECT NEW PRODUCT</Typography>
                        <FormControl fullWidth>
                          <Select
                            value={selectedProductHandle}
                            onChange={(e) => setSelectedProductHandle(e.target.value)}
                            displayEmpty
                            sx={{
                              borderRadius: '8px',
                              bgcolor: '#fff',
                              color: 'var(--text-primary)',
                              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-glass)' },
                              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--accent-indigo)' },
                            }}
                          >
                            <MenuItem value="" disabled><em>-- Select Product --</em></MenuItem>
                            {(() => {
                              const currentPlan = planData.find(p => String(p.subscriptionId) === String(selectedSubId));
                              const currentProductHandle = currentPlan?.productHandle;

                              return availableProducts.map(prod => {
                                const handle = prod.productRatePlans?.[0]?.handle || prod.handle || '';
                                const isCurrent = handle && currentProductHandle && handle === currentProductHandle;
                                const isMaxioProduct = !prod.platform || prod.platform.toLowerCase() === 'maxio';
                                const isDisabled = !isMaxioProduct || !handle;

                                return (
                                  <MenuItem key={prod.id} value={handle} disabled={isDisabled}>
                                    {prod.name || 'Unnamed Product'} {isCurrent ? '(existing)' : ''} {!handle && isMaxioProduct ? '(no handle)' : ''}
                                  </MenuItem>
                                );
                              });
                            })()}
                          </Select>
                        </FormControl>
                      </Box>
                    )}

                    {/* Billing Date - shown for 'both' and 'billing' scenarios */}
                    {(maxioUpdateScenario === 'both' || maxioUpdateScenario === 'billing') && (
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, mb: 1, display: 'block', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>NEXT BILLING DATE</Typography>
                        <TextField
                          type="date"
                          value={nextBillingDate}
                          onChange={e => setNextBillingDate(e.target.value)}
                          fullWidth
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <Calendar size={18} color="var(--text-secondary)" />
                              </InputAdornment>
                            )
                          }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: '8px',
                              bgcolor: '#fff',
                              '& input::-webkit-calendar-picker-indicator': {
                                cursor: 'pointer',
                                width: '40px',
                                height: '100%',
                                position: 'absolute',
                                right: 0,
                                top: 0,
                                opacity: 0,
                                zIndex: 1
                              }
                            }
                          }}
                        />
                        <Typography variant="caption" sx={{ color: 'var(--text-muted)', mt: 1, display: 'block' }}>
                          The next billing date for this subscription.
                        </Typography>
                      </Box>
                    )}

                    {/* Info Box showing current subscription details */}
                    <Box sx={{
                      p: 2.5,
                      borderRadius: '12px',
                      bgcolor: 'rgba(59, 130, 246, 0.05)',
                      border: '1px solid rgba(59, 130, 246, 0.15)',
                      mt: 2
                    }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'var(--text-secondary)', display: 'block', mb: 1 }}>CURRENT SUBSCRIPTION</Typography>
                      {(() => {
                        const currentPlan = planData.find(p => String(p.subscriptionId) === String(selectedSubId));
                        return (
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Typography variant="body2" sx={{ color: 'var(--text-primary)' }}>
                              <strong>Product:</strong> {currentPlan?.productName || 'N/A'}
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'var(--text-primary)' }}>
                              <strong>Handle:</strong> {currentPlan?.productHandle || 'N/A'}
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'var(--text-primary)' }}>
                              <strong>Next Billing:</strong> {currentPlan?.termEndDate || currentPlan?.nextBillingAt?.split('T')[0] || 'N/A'}
                            </Typography>
                          </Box>
                        );
                      })()}
                    </Box>
                  </Box>
                )}
              </Box>
            ) : (
              /* For Zuora: Show original Update Terms / Update Product dropdown */
              <>
                <Box sx={{ mb: 4 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'var(--text-secondary)', display: 'block', mb: 1.5, letterSpacing: '0.05em' }}>TYPE OF UPDATE</Typography>
                  <Select
                    fullWidth
                    displayEmpty
                    value={updateType}
                    onChange={(e) => setUpdateType(e.target.value)}
                    sx={{
                      borderRadius: '8px',
                      bgcolor: '#fff',
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-glass)' }
                    }}
                  >
                    <MenuItem value="" disabled><em>-- Select Update Type --</em></MenuItem>
                    <MenuItem value="terms">Update Terms</MenuItem>
                    <MenuItem value="product">Update Product</MenuItem>
                  </Select>
                </Box>

                {updateType === '' ? (
                  <Box sx={{ py: 6, textAlign: 'center', bgcolor: 'rgba(0,0,0,0.02)', borderRadius: '12px', border: '1px dashed var(--border-glass)' }}>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                      Please select an update type above to proceed.
                    </Typography>
                  </Box>
                ) : updateType === 'terms' ? (
                  <Box>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 4 }}>
                      Configure the legal and financial parameters for this subscription entity.
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'var(--text-secondary)', display: 'block', mb: 1, letterSpacing: '0.05em' }}>CONTRACT START DATE</Typography>
                        <TextField
                          type="date"
                          value={termStartDate}
                          onChange={e => setTermStartDate(e.target.value)}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <Calendar size={18} color="var(--text-secondary)" />
                              </InputAdornment>
                            )
                          }}
                          sx={{
                            width: '210px',
                            '& .MuiOutlinedInput-root': {
                              borderRadius: '8px',
                              bgcolor: '#fff',
                              '& input::-webkit-calendar-picker-indicator': {
                                cursor: 'pointer',
                                width: '40px',
                                height: '100%',
                                position: 'absolute',
                                right: 0,
                                top: 0,
                                opacity: 0,
                                zIndex: 1
                              }
                            }
                          }}
                        />
                      </Box>

                      <Grid container spacing={3}>
                        <Grid item xs={6}>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: 'var(--text-secondary)', display: 'block', mb: 1.5, letterSpacing: '0.05em' }}>INITIAL TERM</Typography>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <TextField
                              type="number"
                              value={initialTerm}
                              onChange={e => setInitialTerm(e.target.value)}
                              sx={{ flex: 1.2, '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                            />
                            <Select
                              value={initialTermPeriodType}
                              onChange={e => setInitialTermPeriodType(e.target.value)}
                              sx={{ flex: 1, borderRadius: '8px', bgcolor: '#fff' }}
                            >
                              <MenuItem value="Month">Month</MenuItem>
                              <MenuItem value="Year">Year</MenuItem>
                            </Select>
                          </Box>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: 'var(--text-secondary)', display: 'block', mb: 1, letterSpacing: '0.05em' }}>RENEWAL TERM</Typography>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <TextField
                              type="number"
                              value={renewalTerm}
                              onChange={e => setRenewalTerm(e.target.value)}
                              sx={{ flex: 1.2, '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' } }}
                            />
                            <Select
                              value={renewalTermPeriodType}
                              onChange={e => setRenewalTermPeriodType(e.target.value)}
                              sx={{ flex: 1, borderRadius: '8px', bgcolor: '#fff' }}
                            >
                              <MenuItem value="Month">Month</MenuItem>
                              <MenuItem value="Year">Year</MenuItem>
                            </Select>
                          </Box>
                        </Grid>
                      </Grid>

                      <Box sx={{
                        p: 2.5,
                        borderRadius: 'var(--radius-item)',
                        bgcolor: 'rgba(196, 18, 48, 0.05)',
                        border: '1px solid rgba(196, 18, 48, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        mt: 1
                      }}>
                        <Box>
                          <Typography variant="body2" sx={{ color: 'var(--text-primary)', fontWeight: 700 }}>Auto-Renewal Active</Typography>
                          <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>Automatically extend term upon expiration.</Typography>
                        </Box>
                        <Switch
                          checked={autoRenew}
                          onChange={e => setAutoRenew(e.target.checked)}
                          sx={{
                            '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--accent-indigo)' },
                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: 'var(--accent-indigo)' }
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>
                ) : updateType === 'product' ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, mb: 1.5, display: 'block', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>SELECT NEW PRODUCT</Typography>
                      <FormControl fullWidth>
                        <Select
                          value={selectedNewProductId}
                          displayEmpty
                          onChange={(e) => {
                            const pid = e.target.value;
                            setSelectedNewProductId(pid);
                            const prod = availableProducts.find(p => (p.id?.toString() === pid.toString() || p.productId?.toString() === pid.toString()));
                            if (prod && prod.productRatePlans && prod.productRatePlans.length > 0) {
                              setSelectedNewRatePlanId(prod.productRatePlans[0].id || prod.productRatePlans[0].productRatePlanId);
                            }
                          }}
                          sx={{
                            borderRadius: '8px',
                            bgcolor: '#fff',
                            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-glass)' }
                          }}
                        >
                          <MenuItem value="" disabled><em>-- Select Product --</em></MenuItem>
                          {(() => {
                            const currentPlan = planData.find(p => String(p.subscriptionId) === String(selectedSubId));
                            const activeProdName = currentPlan?.productName?.toLowerCase().trim();
                            const activeProdId = currentPlan?.productId?.toString();

                            return availableProducts.map(prod => {
                              const pName = prod.name?.toLowerCase().trim();
                              const pId = (prod.id || prod.productId)?.toString();
                              const isMismatched = prod.platform && prod.platform.toLowerCase() !== activeClient.toLowerCase();

                              // More strict check: prioritize ID match, or match name ONLY if platform matches
                              const isCurrent = !isMismatched && (
                                (pId && activeProdId && pId === activeProdId) ||
                                (pName && activeProdName && pName === activeProdName)
                              );

                              return (
                                <MenuItem key={pId} value={pId} disabled={isMismatched}>
                                  {prod.name || 'Unnamed Product'} {isCurrent ? '(existing)' : ''}
                                </MenuItem>
                              );
                            });
                          })()}
                        </Select>
                      </FormControl>
                    </Box>

                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, mb: 1, display: 'block', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>CONTRACT START DATE</Typography>
                      <TextField
                        type="date"
                        value={productEffectiveDate}
                        onChange={e => setProductEffectiveDate(e.target.value)}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <Calendar size={18} color="var(--text-secondary)" />
                            </InputAdornment>
                          )
                        }}
                        sx={{
                          width: '210px',
                          '& .MuiOutlinedInput-root': {
                            borderRadius: '8px',
                            bgcolor: '#fff',
                            '& input::-webkit-calendar-picker-indicator': {
                              cursor: 'pointer',
                              width: '40px',
                              height: '100%',
                              position: 'absolute',
                              right: 0,
                              top: 0,
                              opacity: 0,
                              zIndex: 1
                            }
                          }
                        }}
                      />
                    </Box>
                  </Box>
                ) : null}
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 4, pt: 0, gap: 1 }}>
          <Button onClick={() => setUpdateTermsDialogOpen(false)} sx={{ color: 'var(--text-secondary)', textTransform: 'none', fontWeight: 600 }}>Cancel</Button>
          <EstuateButton
            onClick={() => {
              if (isMaxio) {
                updateTermsAndConditions();
              } else {
                if (updateType === 'terms') updateTermsAndConditions();
                else if (updateType === 'product') updateProduct();
              }
            }}
            disabled={
              isMaxio
                ? (!maxioUpdateScenario ||
                  (maxioUpdateScenario === 'both' && (!selectedProductHandle || !nextBillingDate)) ||
                  (maxioUpdateScenario === 'product' && !selectedProductHandle) ||
                  (maxioUpdateScenario === 'billing' && !nextBillingDate))
                : (!updateType || (updateType === 'product' && !selectedNewProductId))
            }
          >
            Apply Changes
          </EstuateButton>
        </DialogActions>
      </Dialog >

      <Dialog
        open={suspendDialogOpen}
        onClose={() => setSuspendDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: '16px',
            bgcolor: '#FFFFFF',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--shadow-card)',
            p: 2
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.5, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', pt: 4, px: 4 }}>
          <Ban color="#F59E0B" size={24} /> Service Suspension
        </DialogTitle>
        <DialogContent sx={{ px: 4, py: 3 }}>
          <Box>
            <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
              Temporarily pause service operations and billing cycles.
            </Typography>

            <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1.5, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>SUSPENSION POLICY</Typography>
            <FormControl fullWidth sx={{ mb: 3 }}>
              <Select
                value={suspendPolicy}
                onChange={(e) => setSuspendPolicy(e.target.value)}
                sx={{
                  borderRadius: '8px',
                  bgcolor: '#fff',
                  color: 'var(--text-primary)',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-glass)' },
                }}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      bgcolor: '#fff',
                      border: '1px solid var(--border-glass)',
                      color: 'var(--text-primary)'
                    }
                  }
                }}
              >
                <MenuItem value="Today">Immediate</MenuItem>
                <MenuItem value="EndOfLastInvoicePeriod">Cycle Completion</MenuItem>
                <MenuItem value="SpecificDate">Scheduled Date</MenuItem>
              </Select>
            </FormControl>

            {suspendPolicy === 'SpecificDate' && (
              <>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>EXECUTION DATE</Typography>
                <TextField
                  type="date"
                  value={suspendDate}
                  onChange={(e) => setSuspendDate(e.target.value)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Calendar size={18} color="var(--text-secondary)" />
                      </InputAdornment>
                    )
                  }}
                  sx={{
                    width: '210px',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      bgcolor: '#fff',
                      '& input::-webkit-calendar-picker-indicator': {
                        cursor: 'pointer',
                        width: '40px',
                        height: '100%',
                        position: 'absolute',
                        right: 0,
                        top: 0,
                        opacity: 0,
                        zIndex: 1
                      }
                    }
                  }}
                />
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 4, pt: 0 }}>
          <Button onClick={() => setSuspendDialogOpen(false)} sx={{ color: 'var(--text-secondary)', textTransform: 'none' }}>Back</Button>
          <EstuateButton onClick={suspendSubscription}>
            Confirm Suspension
          </EstuateButton>
        </DialogActions>
      </Dialog>

      <Dialog
        open={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: '16px',
            bgcolor: '#FFFFFF',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--shadow-card)',
            p: 2
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.5, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', pt: 4, px: 4 }}>
          <XCircle color="#EF4444" size={24} /> Terminate Subscription
        </DialogTitle>
        <DialogContent sx={{ px: 4, py: 3 }}>
          <Box>
            <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
              Are you sure you want to terminate <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{planData.find(p => p.subscriptionId === selectedSubId)?.subscriptionNumber || selectedSubId}</span>? This action is non-reversible.
            </Typography>

            {!isMaxio && (
              <>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1.5, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>TERMINATION STRATEGY</Typography>
                <FormControl fullWidth sx={{ mb: 3 }}>
                  <Select
                    value={cancelPolicy}
                    onChange={(e) => setCancelPolicy(e.target.value)}
                    sx={{
                      borderRadius: '8px',
                      bgcolor: '#fff',
                      color: 'var(--text-primary)',
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-glass)' },
                    }}
                    MenuProps={{
                      PaperProps: {
                        sx: {
                          bgcolor: '#fff',
                          border: '1px solid var(--border-glass)',
                          color: 'var(--text-primary)'
                        }
                      }
                    }}
                  >
                    <MenuItem value="EndOfCurrentTerm">End of Term</MenuItem>
                    <MenuItem value="EndOfLastInvoicePeriod">Last Billing Cycle</MenuItem>
                    <MenuItem value="SpecificDate">Strategic Date</MenuItem>
                  </Select>
                </FormControl>

                {cancelPolicy === 'SpecificDate' && (
                  <>
                    <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>TERMINATION DATE</Typography>
                    <TextField
                      type="date"
                      value={cancelDate}
                      onChange={(e) => setCancelDate(e.target.value)}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <Calendar size={18} color="var(--text-secondary)" />
                          </InputAdornment>
                        )
                      }}
                      sx={{
                        width: '210px',
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          bgcolor: '#fff',
                          '& input::-webkit-calendar-picker-indicator': {
                            cursor: 'pointer',
                            width: '40px',
                            height: '100%',
                            position: 'absolute',
                            right: 0,
                            top: 0,
                            opacity: 0,
                            zIndex: 1
                          }
                        }
                      }}
                    />
                  </>
                )}
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 4, pt: 0 }}>
          <Button onClick={() => setCancelDialogOpen(false)} sx={{ color: 'var(--text-secondary)', textTransform: 'none' }}>Abort</Button>
          <EstuateButton onClick={cancelSubscription} sx={{ bgcolor: '#EF4444', '&:hover': { bgcolor: '#dc2626' } }}>
            Execute Termination
          </EstuateButton>
        </DialogActions>
      </Dialog>

      <Dialog
        open={billRunDialogOpen}
        onClose={() => setBillRunDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: '16px',
            bgcolor: '#FFFFFF',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--shadow-card)',
            p: 2
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.5, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', pt: 4, px: 4 }}>
          <FileText color="var(--accent-indigo)" size={24} /> Ad-hoc Invoicing
        </DialogTitle>
        <DialogContent sx={{ px: 4, py: 3 }}>
          <Box>
            <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
              Trigger an immediate billing event for <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{billRunData?.subscriptionNumber}</span>.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>INVOICE POST DATE</Typography>
                <TextField
                  type="date"
                  value={billRunInvoiceDate}
                  onChange={e => setBillRunInvoiceDate(e.target.value)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Calendar size={18} color="var(--text-secondary)" />
                      </InputAdornment>
                    )
                  }}
                  sx={{
                    width: '210px',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      bgcolor: '#fff',
                      '& input::-webkit-calendar-picker-indicator': {
                        cursor: 'pointer',
                        width: '40px',
                        height: '100%',
                        position: 'absolute',
                        right: 0,
                        top: 0,
                        opacity: 0,
                        zIndex: 1
                      }
                    }
                  }}
                />
              </Box>
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>TARGET RECOGNITION DATE</Typography>
                <TextField
                  type="date"
                  value={billRunTargetDate}
                  onChange={e => setBillRunTargetDate(e.target.value)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Calendar size={18} color="var(--text-secondary)" />
                      </InputAdornment>
                    )
                  }}
                  sx={{
                    width: '210px',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      bgcolor: '#fff',
                      '& input::-webkit-calendar-picker-indicator': {
                        cursor: 'pointer',
                        width: '40px',
                        height: '100%',
                        position: 'absolute',
                        right: 0,
                        top: 0,
                        opacity: 0,
                        zIndex: 1
                      }
                    }
                  }}
                />
              </Box>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 4, pt: 0 }}>
          <Button onClick={() => setBillRunDialogOpen(false)} sx={{ color: 'var(--text-secondary)', textTransform: 'none' }}>Cancel</Button>
          <EstuateButton
            onClick={generateInvoice}
            disabled={processingBill !== null}
          >
            {processingBill ? <CircularProgress size={20} color="inherit" /> : 'Run Invoice Cycle'}
          </EstuateButton>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} sx={{ width: '100%', borderRadius: 2 }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>

      {/* Maxio Ad-hoc Invoice Dialog */}
      <Dialog
        open={maxioInvoiceDialogOpen}
        onClose={() => setMaxioInvoiceDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: '24px',
            bgcolor: '#FFFFFF',
            border: '1px solid var(--border-glass)',
            p: 1,
            boxShadow: '0 24px 48px -12px rgba(0,0,0,0.1)'
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.5, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
          <FileText color="var(--accent-indigo)" size={24} /> Create Invoice
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
            Generating ad-hoc invoice for Subscription <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{selectedSubId}</span>
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>PRODUCT NAME</Typography>
              <TextField
                fullWidth
                value={invoiceTitle}
                disabled
                variant="outlined"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    bgcolor: 'var(--bg-slate)',
                  }
                }}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>QUANTITY</Typography>
                <TextField
                  fullWidth
                  type="number"
                  value={invoiceQuantity}
                  onChange={e => setInvoiceQuantity(e.target.value)}
                  variant="outlined"
                  size="small"
                  inputProps={{ min: 1 }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      bgcolor: 'var(--bg-slate)',
                    }
                  }}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1, color: 'var(--text-secondary)' }}>UNIT PRICE</Typography>
                <TextField
                  fullWidth
                  type="number"
                  value={invoiceUnitPrice}
                  disabled
                  variant="outlined"
                  size="small"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      bgcolor: 'var(--bg-slate)',
                    }
                  }}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                  }}
                />
              </Box>
            </Box>

            <Box sx={{
              mt: 1,
              p: 2,
              borderRadius: '12px',
              bgcolor: 'rgba(196, 18, 48, 0.05)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              border: '1px solid rgba(196, 18, 48, 0.1)'
            }}>
              <Typography sx={{ fontWeight: 700, color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Total Amount</Typography>
              <Typography sx={{ fontWeight: 800, color: 'var(--accent-indigo)', fontSize: '1.25rem' }}>
                ${(invoiceQuantity * invoiceUnitPrice).toFixed(2)}
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setMaxioInvoiceDialogOpen(false)} sx={{ color: 'var(--text-secondary)', textTransform: 'none', fontWeight: 600 }}>Cancel</Button>
          <EstuateButton
            onClick={executeMaxioInvoice}
            disabled={processingMaxioInvoice || !invoiceTitle || invoiceQuantity <= 0 || invoiceUnitPrice < 0}
            sx={{ px: 3 }}
          >
            {processingMaxioInvoice ? <CircularProgress size={20} color="inherit" /> : 'Generate Invoice'}
          </EstuateButton>
        </DialogActions>
      </Dialog>

      <Dialog
        open={historyDialogOpen}
        onClose={() => setHistoryDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '16px',
            bgcolor: '#FFFFFF',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--shadow-card)',
            p: 2
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Clock size={24} color="var(--accent-indigo)" />
          Approval History
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            {historyLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress size={32} />
              </Box>
            ) : approvalHistory.length === 0 ? (
              <Typography sx={{ textAlign: 'center', color: 'var(--text-secondary)', py: 4 }}>
                No approval history found for this subscription.
              </Typography>
            ) : (
              <TableContainer sx={{ border: '1px solid var(--border-glass)', borderRadius: '8px' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'var(--bg-slate)' }}>
                      <TableCell sx={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Updated On</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Processed On</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Details</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {approvalHistory.map((item, index) => (
                      <TableRow key={index} hover>
                        <TableCell sx={{ color: 'var(--text-primary)' }}>
                          {item.createdOn ? new Date(item.createdOn).toLocaleDateString() : '-'}
                        </TableCell>
                        <TableCell sx={{ color: 'var(--text-primary)' }}>{item.type || 'General'}</TableCell>
                        <TableCell>
                          <Chip
                            label={item.status}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              fontSize: '0.75rem',
                              bgcolor: item.status && item.status.toUpperCase() === 'APPROVED' ? 'rgba(46, 204, 113, 0.1)' : item.status && item.status.toUpperCase() === 'REJECTED' ? 'rgba(244, 67, 54, 0.1)' : 'rgba(255, 193, 7, 0.1)',
                              color: item.status && item.status.toUpperCase() === 'APPROVED' ? 'var(--accent-mint)' : item.status && item.status.toUpperCase() === 'REJECTED' ? '#F44336' : '#FFC107'
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: 'var(--text-primary)' }}>
                          {item.updatedOn ? new Date(item.updatedOn).toLocaleDateString() : '-'}
                        </TableCell>
                        <TableCell sx={{ color: 'var(--text-primary)' }}>
                          {item.approvedOn ? new Date(item.approvedOn).toLocaleDateString() : '-'}
                        </TableCell>
                        <TableCell sx={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>
                          {item.reason ? (
                            <Typography variant="caption" sx={{ display: 'block', fontStyle: 'italic' }}>
                              Reason: {item.reason}
                            </Typography>
                          ) : (
                            <Typography variant="caption" sx={{ display: 'block', color: 'var(--text-disabled)' }}>
                              -
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHistoryDialogOpen(false)} sx={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* ── Subscription Detail Modal ── */}
      <Dialog
        open={detailDialogOpen}
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: '#fff',
            color: '#111',
            borderRadius: '4px',
            overflow: 'hidden',
            boxShadow: '0 8px 40px rgba(0,0,0,0.22)',
          }
        }}
      >
        {/* Red Header Banner */}
        <Box sx={{ bgcolor: '#C41230', px: 4, py: 3, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.4rem', fontFamily: 'var(--font-heading)', letterSpacing: '-0.01em' }}>
              Subscription Overview
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.85rem', mt: 0.4 }}>
              Full subscription details and rate plan information
            </Typography>
          </Box>
          <IconButton onClick={() => setDetailDialogOpen(false)} sx={{ color: '#fff', mt: -0.5, mr: -1, '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' } }}>
            <XCircle size={22} />
          </IconButton>
        </Box>

        <DialogContent sx={{ p: 0, overflowY: 'auto', maxHeight: '75vh' }}>
          {detailLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress sx={{ color: '#C41230' }} />
            </Box>
          ) : detailData ? (() => {
            const d = detailData;
            const currency = d.currency || '';

            // helper: label+value field
            const Field = ({ label, value, blue = false, span = 1 }) => value ? (
              <Box sx={{ gridColumn: `span ${span}` }}>
                <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#999', mb: 0.6 }}>
                  {label}
                </Typography>
                <Typography sx={{ fontSize: '1rem', fontWeight: 600, color: blue ? '#1565C0' : '#1a1a1a', lineHeight: 1.3 }}>
                  {value}
                </Typography>
              </Box>
            ) : null;

            // helper: section heading with divider
            const Section = ({ title }) => (
              <Box sx={{ px: 4, pt: 3.5, pb: 1.5 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', color: '#C41230', mb: 1.2, fontFamily: 'var(--font-heading)', letterSpacing: '0.01em', textTransform: 'uppercase' }}>{title}</Typography>
                <Box sx={{ borderTop: '2px solid #f0f0f0' }} />
              </Box>
            );

            // filter rate plans
            const visiblePlans = (d.ratePlans || []).filter(rp => {
              if (!showRemoved && rp.lastChangeType === 'Remove') return false;
              const q = detailSearch.toLowerCase();
              if (!q) return true;
              return (
                (rp.productName || '').toLowerCase().includes(q) ||
                (rp.productRatePlanName || rp.ratePlanName || '').toLowerCase().includes(q) ||
                (rp.ratePlanCharges || []).some(c =>
                  (c.name || '').toLowerCase().includes(q) ||
                  (c.number || '').toLowerCase().includes(q)
                )
              );
            });

            const allCollapsed = visiblePlans.length > 0 && visiblePlans.every((_, i) => collapsedPlans[i]);

            return (
              <Box>
                {/* ── Basic Information ── */}
                <Section title="Basic Information" />
                <Box sx={{ px: 4, pb: 3, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '24px 48px' }}>
                  <Field label="Account Name" value={d.accountName} blue />
                  <Field label="Account Number" value={d.accountNumber} blue />
                </Box>

                {/* ── Terms & Conditions ── */}
                <Section title="Terms & Conditions" />
                <Box sx={{ px: 4, pb: 3, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '24px 48px' }}>
                  <Field label="Term Setting" value={d.termType || d.termSetting} />
                  <Field label="Subscription Start Date" value={d.subscriptionStartDate} />
                  <Field label="Subscription End Date" value={d.subscriptionEndDate || d.termEndDate} />
                  <Field label="Customer Acceptance Date" value={d.customerAcceptanceDate} />
                  <Field label="Service Activation Date" value={d.serviceActivationDate} />
                  <Field label="Revision" value={d.revision != null ? String(d.revision) : (d.version != null ? String(d.version) : null)} />
                  <Field label="Term Start Date" value={d.termStartDate} />
                  <Field label="Term End Date" value={d.termEndDate} />
                  <Field label="Subscription Number" value={d.subscriptionNumber || d.subscriptionId} blue />
                  <Field label="Contract Effective Date" value={d.contractEffectiveDate} />
                  <Field label="Initial Term" value={d.currentTerm ? `${d.currentTerm} ${d.currentTermPeriodType || ''}`.trim() : null} />
                  <Field label="Renewal Term" value={d.renewalTerm ? `${d.renewalTerm} ${d.renewalTermPeriodType || ''}`.trim() : null} />
                  {d.autoRenew != null && (
                    <Box>
                      <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#999', mb: 0.6 }}>Auto Renew</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {d.autoRenew
                          ? <CheckCircle2 size={18} color="#2ECC71" />
                          : <XCircle size={18} color="#C41230" />
                        }
                        <Typography sx={{ fontSize: '1rem', fontWeight: 600, color: d.autoRenew ? '#2ECC71' : '#C41230' }}>
                          {d.autoRenew ? 'Enabled' : 'Disabled'}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                </Box>

                {/* ── Billing & Payment ── */}
                <Section title="Billing & Payment" />
                <Box sx={{ px: 4, pb: 3, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '24px 48px' }}>
                  <Field label="Currency" value={currency} />
                  <Field label="Contracted MRR" value={d.contractedMrr != null ? `${parseFloat(d.contractedMrr).toFixed(2)} ${currency}` : null} />
                  <Field label="Total Contracted Value" value={d.totalContractedValue != null ? `${parseFloat(d.totalContractedValue).toFixed(2)} ${currency}` : null} />
                  <Field label="Status" value={d.status} />
                </Box>

                {/* ── Included Products ── */}
                {(d.ratePlans?.length > 0) && (
                  <>
                    <Section title="Included Products" />
                    <Box sx={{ px: 4, pb: 2 }}>

                      {/* Rate Plan cards */}
                      {visiblePlans.map((rp, i) => {
                        const isCollapsed = collapsedPlans[i] !== undefined ? !!collapsedPlans[i] : !!collapsedPlans['ALL'];
                        const charges = (rp.ratePlanCharges || []).filter(c =>
                          showZeroLength ? true : (c.price !== 0 || c.quantity !== 0)
                        );
                        const chargeCount = charges.length;
                        return (
                          <Box key={i} sx={{ border: '1px solid #e0e0e0', borderRadius: '6px', mb: 2.5, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                            {/* Plan header — Product & Rate Plan side by side */}
                            <Box
                              onClick={() => setCollapsedPlans(prev => ({ ...prev, [i]: !isCollapsed }))}
                              sx={{ p: '18px 24px', bgcolor: '#f8f8f8', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', '&:hover': { bgcolor: '#f0f0f0' }, borderBottom: !isCollapsed ? '1px solid #e0e0e0' : 'none' }}
                            >
                              <Box sx={{ display: 'flex', gap: 8 }}>
                                <Box>
                                  <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#999', letterSpacing: '0.08em' }}>PRODUCT</Typography>
                                  <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: '#1565C0', mt: 0.3 }}>{rp.productName || '—'}</Typography>
                                  {rp.productSku && <Typography sx={{ fontSize: '0.78rem', color: '#999', mt: 0.2 }}>{rp.productSku}</Typography>}
                                </Box>
                                <Box>
                                  <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#999', letterSpacing: '0.08em' }}>RATE PLAN</Typography>
                                  <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: '#1565C0', mt: 0.3 }}>{rp.productRatePlanName || rp.ratePlanName || '—'}</Typography>
                                </Box>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                {chargeCount > 0 && (
                                  <Box sx={{ bgcolor: 'rgba(196,18,48,0.1)', color: '#C41230', fontWeight: 700, fontSize: '0.78rem', borderRadius: '12px', px: 1.8, py: 0.4 }}>
                                    {chargeCount} {chargeCount === 1 ? 'charge' : 'charges'}
                                  </Box>
                                )}
                                <IconButton size="small" onClick={e => { e.stopPropagation(); setCollapsedPlans(prev => ({ ...prev, [i]: !isCollapsed })); }}>
                                  {isCollapsed ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                                </IconButton>
                              </Box>
                            </Box>

                            {/* Charges table */}
                            {!isCollapsed && chargeCount > 0 && (
                              <Box sx={{ overflowX: 'auto' }}>
                                <Table size="small">
                                  <TableHead>
                                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                      {['Charge Name', 'Description', 'Type', 'Model', ...(charges.some(c => /per\s*unit/i.test(c.model || c.chargeModel || '')) ? ['UOM'] : []), 'Unit Price', 'Qty', 'Total', 'Effective Period', ''].map(col => (
                                        <TableCell key={col} sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#555', py: 1.2, px: 2, borderBottom: '2px solid #e0e0e0', whiteSpace: 'nowrap' }}>
                                          {col}
                                        </TableCell>
                                      ))}
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {charges.map((charge, j) => {
                                      const chargeKey = `${i}-${j}`;
                                      const isChargeExpanded = !!expandedCharges[chargeKey];
                                      const unitPrice = charge.price != null ? parseFloat(charge.price) : null;
                                      const qty = charge.quantity != null ? parseFloat(charge.quantity) : null;
                                      const total = charge.total != null
                                        ? parseFloat(charge.total)
                                        : (unitPrice != null && qty != null ? unitPrice * qty : null);
                                      const chargeCurrency = charge.currency || currency;
                                      const isDiscount = (charge.model || charge.chargeModel || '').toLowerCase().includes('discount') || (charge.type || '').toLowerCase().includes('discount');
                                      const isPerUnit = /per\s*unit/i.test(charge.model || charge.chargeModel || '');
                                      const billingPeriod = charge.billingPeriod || charge.period;
                                      const hasUomCol = charges.some(c => /per\s*unit/i.test(c.model || c.chargeModel || ''));
                                      const totalCols = 9 + (hasUomCol ? 1 : 0);

                                      const formatUnitPrice = () => {
                                        if (unitPrice == null) return <Typography sx={{ fontSize: '0.9rem', color: '#aaa' }}>—</Typography>;
                                        if (isDiscount) return (
                                          <Typography sx={{ fontSize: '0.9rem', color: '#C41230', fontWeight: 600 }}>{unitPrice.toFixed(2)} %</Typography>
                                        );
                                        return (
                                          <Box>
                                            <Typography sx={{ fontSize: '0.9rem', color: '#1a1a1a', fontWeight: 600 }}>{unitPrice.toFixed(2)} {chargeCurrency}</Typography>
                                            {billingPeriod && <Typography sx={{ fontSize: '0.78rem', color: '#999', mt: 0.2 }}>/ {billingPeriod}</Typography>}
                                          </Box>
                                        );
                                      };

                                      const formatTotal = () => {
                                        if (total == null) return <Typography sx={{ fontSize: '0.9rem', color: '#aaa' }}>—</Typography>;
                                        return (
                                          <Box>
                                            <Typography sx={{ fontSize: '0.9rem', color: '#1a1a1a', fontWeight: 600 }}>{total.toFixed(2)}</Typography>
                                            <Typography sx={{ fontSize: '0.78rem', color: '#999', mt: 0.2 }}>{chargeCurrency}</Typography>
                                          </Box>
                                        );
                                      };

                                      // Detail panel field helper
                                      const DField = ({ label, value }) => value != null && value !== '' ? (
                                        <Box>
                                          <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: '#999', letterSpacing: '0.07em', mb: 0.3 }}>{label}</Typography>
                                          <Typography sx={{ fontSize: '0.9rem', color: '#1a1a1a', fontWeight: 500 }}>{value}</Typography>
                                        </Box>
                                      ) : null;

                                      const DSection = ({ title }) => (
                                        <Box sx={{ gridColumn: '1 / -1', borderTop: '1px solid #ececec', pt: 1.5, mt: 0.5 }}>
                                          <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#C41230', letterSpacing: '0.08em' }}>{title}</Typography>
                                        </Box>
                                      );

                                      return (
                                        <React.Fragment key={j}>
                                          {/* Summary row — click to expand */}
                                          <TableRow
                                            onClick={() => setExpandedCharges(prev => ({ ...prev, [chargeKey]: !isChargeExpanded }))}
                                            sx={{ cursor: 'pointer', '&:hover': { bgcolor: '#fafafa' }, borderBottom: isChargeExpanded ? 'none' : '1px solid #f0f0f0' }}
                                          >
                                            <TableCell sx={{ py: 1.6, px: 2, minWidth: 160 }}>
                                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                                                {isChargeExpanded ? <ChevronUp size={14} color="#C41230" /> : <ChevronDown size={14} color="#aaa" />}
                                                <Box>
                                                  <Typography sx={{ fontSize: '0.9rem', color: '#1565C0', fontWeight: 600, lineHeight: 1.3 }}>{charge.name || '—'}</Typography>
                                                  <Typography sx={{ fontSize: '0.75rem', color: '#999', mt: 0.3 }}>{charge.number || charge.chargeNumber || ''}</Typography>
                                                </Box>
                                              </Box>
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '0.9rem', color: '#444', py: 1.6, px: 2, maxWidth: 200 }}>{charge.description || '—'}</TableCell>
                                            <TableCell sx={{ fontSize: '0.9rem', color: '#444', py: 1.6, px: 2, whiteSpace: 'nowrap' }}>{charge.type || charge.chargeType || '—'}</TableCell>
                                            <TableCell sx={{ fontSize: '0.9rem', color: '#444', py: 1.6, px: 2, whiteSpace: 'nowrap' }}>{charge.model || charge.chargeModel || '—'}</TableCell>
                                            {hasUomCol && (
                                              <TableCell sx={{ fontSize: '0.9rem', color: '#444', py: 1.6, px: 2 }}>
                                                {isPerUnit ? (charge.uom || charge.unitOfMeasure || '—') : '—'}
                                              </TableCell>
                                            )}
                                            <TableCell sx={{ py: 1.6, px: 2 }}>{formatUnitPrice()}</TableCell>
                                            <TableCell sx={{ fontSize: '0.9rem', color: '#444', py: 1.6, px: 2, fontWeight: 500 }}>{charge.quantity ?? '—'}</TableCell>
                                            <TableCell sx={{ py: 1.6, px: 2 }}>{formatTotal()}</TableCell>
                                            <TableCell sx={{ py: 1.6, px: 2, whiteSpace: 'nowrap' }}>
                                              {charge.effectiveStartDate || charge.effectiveDate ? (
                                                <Box>
                                                  <Typography sx={{ fontSize: '0.9rem', color: '#444' }}>{charge.effectiveStartDate || charge.effectiveDate}</Typography>
                                                  {charge.effectiveEndDate && <Typography sx={{ fontSize: '0.9rem', color: '#444', mt: 0.3 }}>{charge.effectiveEndDate}</Typography>}
                                                </Box>
                                              ) : <Typography sx={{ fontSize: '0.9rem', color: '#aaa' }}>—</Typography>}
                                            </TableCell>
                                            <TableCell sx={{ py: 1.6, px: 1.5, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                                              {isPerUnit && (
                                                <Tooltip title="Update Quantity">
                                                  <IconButton size="small" onClick={() => { setQtyEditCharge({ charge, ratePlan: rp }); setQtyEditValue(String(charge.quantity ?? '')); setQtyEditDate(new Date().toISOString().split('T')[0]); setQtyEditOpen(true); }} sx={{ color: '#C41230', '&:hover': { bgcolor: 'rgba(196,18,48,0.08)' } }}>
                                                    <Pencil size={15} />
                                                  </IconButton>
                                                </Tooltip>
                                              )}
                                            </TableCell>
                                          </TableRow>

                                          {/* Expandable detail row */}
                                          <TableRow sx={{ bgcolor: '#fff' }}>
                                            <TableCell colSpan={totalCols} sx={{ p: 0, border: 0 }}>
                                              <Collapse in={isChargeExpanded} timeout="auto" unmountOnExit>
                                                <Box sx={{ px: 4, py: 2.5, borderBottom: '2px solid #f0e0e0' }}>
                                                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px 40px' }}>
                                                    {/* Name section */}
                                                    <DSection title="Name" />
                                                    <DField label="Charge Number" value={charge.number || charge.chargeNumber} />
                                                    <DField label="Charge Name" value={charge.name} />
                                                    <DField label="Description" value={charge.description || '—'} />
                                                    <DField label="Accounting Code" value={charge.accountingCode || '—'} />

                                                    {/* Charge Amount section */}
                                                    <DSection title="Charge Amount" />
                                                    <DField label="Charge Model" value={charge.model || charge.chargeModel} />
                                                    <DField label="Price" value={unitPrice != null ? `${unitPrice.toFixed(2)} ${chargeCurrency}` : null} />
                                                    {isPerUnit && <DField label="UOM" value={charge.uom || charge.unitOfMeasure} />}
                                                    <DField label="Quantity" value={charge.quantity != null ? String(charge.quantity) : null} />
                                                    <DField label="Total" value={total != null ? `${total.toFixed(2)} ${chargeCurrency}` : null} />
                                                    <DField label="List Price Base" value={charge.listPriceBase} />

                                                    {/* Timing & Frequency section */}
                                                    <DSection title="Timing & Frequency Of Charge" />
                                                    <DField label="Trigger Condition" value={charge.triggerEvent} />
                                                    <DField label="End Date" value={charge.endDateCondition || charge.specificEndDate || charge.effectiveEndDate} />
                                                    <DField label="Billing Period" value={charge.billingPeriod} />
                                                    <DField label="Billing Timing" value={charge.billingTiming} />
                                                    <DField label="Billing Day" value={charge.billingDay} />
                                                    <DField label="Billing Period Alignment" value={charge.billingPeriodAlignment} />

                                                    {/* Finance section */}
                                                    <DSection title="Finance" />
                                                    <DField label="Revenue Recognition Rule" value={charge.revenueRecognitionRule} />
                                                    <DField label="Revenue Recognition Code" value={charge.revenueRecognitionCode} />
                                                    <DField label="Revenue Recognition Trigger" value={charge.revenueRecognitionTrigger} />

                                                    {/* Price Change section */}
                                                    <DSection title="Price Change On Subscription Renewal" />
                                                    <DField label="Price Change to Apply" value={charge.priceChangeOption} />
                                                    <DField label="Price Increase Percentage" value={charge.priceIncreasePercentage != null ? `${charge.priceIncreasePercentage}%` : null} />
                                                  </Box>
                                                </Box>
                                              </Collapse>
                                            </TableCell>
                                          </TableRow>
                                        </React.Fragment>
                                      );
                                    })}
                                  </TableBody>
                                </Table>
                              </Box>
                            )}
                          </Box>
                        );
                      })}
                    </Box>
                  </>
                )}
              </Box>
            );
          })() : (
            <Typography sx={{ color: '#888', textAlign: 'center', py: 6 }}>No details available.</Typography>
          )}
        </DialogContent>

      </Dialog>

      {/* ── Update Quantity Dialog ── */}
      <Dialog open={qtyEditOpen} onClose={() => !qtyEditProcessing && setQtyEditOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '6px', overflow: 'hidden' } }}>
        <Box sx={{ bgcolor: '#C41230', px: 3, py: 2 }}>
          <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '1rem' }}>Update Quantity</Typography>
          {qtyEditCharge && (
            <Typography sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.82rem', mt: 0.3 }}>
              {qtyEditCharge.charge.name} — {qtyEditCharge.charge.number || qtyEditCharge.charge.chargeNumber}
            </Typography>
          )}
        </Box>
        <DialogContent sx={{ pt: 3, pb: 1 }}>
          {qtyEditCharge && (
            <Box sx={{ mb: 2 }}>
              <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#999', mb: 1, letterSpacing: '0.07em' }}>
                Rate Plan
              </Typography>
              <Typography sx={{ fontSize: '0.95rem', color: '#1565C0', fontWeight: 600 }}>
                {qtyEditCharge.ratePlan.productRatePlanName || qtyEditCharge.ratePlan.ratePlanName}
              </Typography>
            </Box>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
              <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#999', mb: 1, letterSpacing: '0.07em' }}>
                Effective Date
              </Typography>
              <input
                type="date"
                value={qtyEditDate}
                onChange={e => setQtyEditDate(e.target.value)}
                disabled={qtyEditProcessing}
                style={{
                  width: '100%', padding: '10px 14px', fontSize: '1rem', fontWeight: 500,
                  border: '1.5px solid #ddd', borderRadius: '4px', outline: 'none',
                  color: '#1a1a1a', boxSizing: 'border-box', fontFamily: 'inherit'
                }}
                onFocus={e => e.target.style.borderColor = '#C41230'}
                onBlur={e => e.target.style.borderColor = '#ddd'}
              />
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#999', mb: 1, letterSpacing: '0.07em' }}>
                New Quantity
              </Typography>
              <input
                type="number"
                min="1"
                step="1"
                value={qtyEditValue}
                onChange={e => setQtyEditValue(e.target.value)}
                disabled={qtyEditProcessing}
                style={{
                  width: '100%', padding: '10px 14px', fontSize: '1rem', fontWeight: 600,
                  border: '1.5px solid #ddd', borderRadius: '4px', outline: 'none',
                  color: '#1a1a1a', boxSizing: 'border-box'
                }}
                onFocus={e => e.target.style.borderColor = '#C41230'}
                onBlur={e => e.target.style.borderColor = '#ddd'}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button
            onClick={() => setQtyEditOpen(false)}
            disabled={qtyEditProcessing}
            sx={{ color: '#555', fontWeight: 600, textTransform: 'none', fontSize: '0.9rem' }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpdateQuantity}
            disabled={qtyEditProcessing || !qtyEditValue || !qtyEditDate}
            variant="contained"
            sx={{ bgcolor: '#C41230', color: '#fff', fontWeight: 700, textTransform: 'none', fontSize: '0.9rem', px: 3, '&:hover': { bgcolor: '#a00f26' }, '&:disabled': { bgcolor: '#e0a0a8' } }}
          >
            {qtyEditProcessing ? 'Updating...' : 'Update'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box >
  );
};

const inputStyle = {
  width: '100%',
  padding: '12px 16px',
  borderRadius: 'var(--radius-item)',
  border: '1px solid var(--border-glass)',
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  color: '#FFFFFF',
  fontFamily: 'var(--font-body)',
  fontSize: '0.9rem',
  boxSizing: 'border-box',
  outline: 'none',
  transition: 'all 0.2s ease',
  '&:focus': {
    borderColor: 'var(--accent-indigo)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)'
  }
};

const ActionBtn = ({ icon, label, description, color, onClick }) => (
  <Button
    onClick={onClick}
    fullWidth
    sx={{
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
      py: 2.5,
      px: 3,
      borderRadius: 'var(--radius-card)',
      bgcolor: 'rgba(255,255,255,0.03)',
      border: '1px solid var(--border-glass)',
      color: 'var(--text-primary)',
      textTransform: 'none',
      textAlign: 'left',
      transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      '&:hover': {
        bgcolor: `${color}08`,
        border: `1px solid ${color}40`,
        transform: 'translateY(-2px)',
        boxShadow: `0 12px 24px -10px ${color}20`
      }
    }}
  >
    <Box sx={{
      p: 1.5,
      borderRadius: '14px',
      bgcolor: `${color}15`,
      color: color,
      mr: 2.5,
      display: 'flex',
      boxShadow: `0 0 20px -5px ${color}40`
    }}>
      {icon}
    </Box>
    <Box>
      <Typography sx={{ fontWeight: 800, fontSize: '1rem', fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
        {label}
      </Typography>
      {description && (
        <Typography variant="caption" sx={{ color: 'var(--text-secondary)', display: 'block', mt: 0.5, fontWeight: 500 }}>
          {description}
        </Typography>
      )}
    </Box>
    <Box sx={{ ml: 'auto', opacity: 0.3 }}>
      <Layers size={14} />
    </Box>
  </Button>
);

export default CurrentPlan;