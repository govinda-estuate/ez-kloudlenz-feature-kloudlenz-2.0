const defaultState = {
    
   msg:'',
   user:'',
   isUserLoading:false
}

export default (state = defaultState, action) => {
    switch (action.type) {


        case 'LOGIN_USER': {
            // const user = action.user;
            // if (user == null) {
            //     return {
            //         ...state,
            //     }
            // } else {
              
            //     return {
            //         ...state,
            //         user:action.payload
            //     }
            // }
                return {
                    ...state,
                    user:action.payload,
                    isUserLoading:true,
                }
            
        }
        case 'GET_ALL_USERS': {
            return {
                ...state,
                msg: action.payload
            }
        }
        default:
            return state;
    }
}



