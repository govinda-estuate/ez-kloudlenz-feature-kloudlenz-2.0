import { client } from './index';
import axios from 'axios';

export  function login(userDto) {
    return  function (dispatch) {
      client.post('users/checkUsersLogin',userDto)
        .then((response) => {
          dispatch({
            type: 'LOGIN_USER',
            payload: response.data,
          })
        })
    }
  }
// export function getEmployeeList() {
//   console.log("Action file");

//     return dispatch => {
//       axios.get('http://localhost:8080/users/getAllUsers').then(res => {
//         console.log("data --> ", res.data);
//         dispatch({
//           type: 'GET_ALL_USERS',
//           payload: res.data
//         })
//       })
//     }

//   }
  
  export function getEmployeeList() {
    return function (dispatch) {
      client.get('users/getAllUsers')
        .then((response) => {
          dispatch({
            type: 'GET_ALL_USERS',
            payload: response.data,
          })
        })
    }
  }