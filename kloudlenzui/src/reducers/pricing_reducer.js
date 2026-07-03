const defaultState = {
    
    msg:'',
    user:'',
    isUserLoading:true,
    productList: [],
    productRatePlan:[],
    total:''
 }
 
 export default (state = defaultState, action) => {
     switch (action.type) {

         case 'GET_ALL_PRODUCTS': {
             return {
                 ...state,
                 productList: action.payload
             }
         }
        //  case 'GET_PRODUCT_RATEPLAN_DETAILS_PENDING': {
        //     return {
        //         ...state,
        //         isUserLoading:true
        //     }
        // }
         case 'GET_PRODUCT_RATEPLAN_DETAILS': {
            return {
                ...state,
                productRatePlan: action.payload,
                isUserLoading:false
            }
        }
        
        case 'GET_ORDER_PREVIEW': {
            return {
                ...state,
                total: action.payload,
            }
        }
        // case 'GET_PRODUCT_RATEPLAN_DETAILS_REJECTED': {
        //     return {
        //         ...state,
        //         isUserLoading:true
        //     }
        // }
         default:
             return state;
     }
 }
 
 
 
 