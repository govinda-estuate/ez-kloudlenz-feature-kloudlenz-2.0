import { client } from './index';


  
  export function getProductList() {
    return function (dispatch) {
      client.get('products/getPricingDetails')
        .then((response) => {
          console.log('from action pricing',response)
          dispatch({
            type: 'GET_ALL_PRODUCTS',
            payload: response.data,
          })
        })
    }
    
  }

  export function getProductRatePlanDetails(product,ratePlan) {
    return function (dispatch) {
      client.get('products/getProductRatePlanDetails', {
        params: {
           product: product,
           ratePlan: ratePlan
        }
      })
        .then((response) => {
          console.log(response)
          dispatch({
            type: 'GET_PRODUCT_RATEPLAN_DETAILS',
            payload: response.data,
          })
        })
    }
    
  }

  export function getOrderPreview(product,ratePlan,quantity) {
    return function (dispatch) {
      client.get('products/getPreviewOrders', {
        params: {
           product: product,
           ratePlan: ratePlan,
           quantity:quantity
        }
      })
        .then((response) => {
           console.log(response)
           dispatch({
            type: 'GET_ORDER_PREVIEW',
            payload: response.data,
          })
        })
    }
    
  }

  