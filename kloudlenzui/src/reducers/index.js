import { combineReducers } from 'redux';
import login from './login_reducer';
import pricing from './pricing_reducer'



export default combineReducers({
    login,
    pricing,
 
  
});
