import { client } from './index';


  
  export function getmyAccountInfo() {
    return function (dispatch) {
      client.get('products/getPricingDetails')
        .then((response) => {
          dispatch({
            type: 'GET_ACCOUNT_INFO',
            payload: response.data,
          })
        })
    }
    
  }