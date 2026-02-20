import axios, { fetchCSRF, credentials } from "../axiosConfig";
import { setLocalStorageKey, removeLocalStorageKey, logouts } from "../reducers/app";
import { getCookie } from "../scripts/cookieParser";
import{
    LOGIN_SUCCESS,
    LOGIN_FAIL,
    LOGOUT
} from "./types";

export const login = (email, password) => dispatch => {
    return new Promise(async (resolve, reject) => {
        try {
            let csrfToken = getCookie("csrf");

            if (!csrfToken) {
                csrfToken = await fetchCSRF();
            }

            const response = await axios.post(
                `${process.env.API_HOST}/account/token/`, 
                {
                    username: email,
                    password: password
                },
                { 
                    ...credentials,
                    headers: {    
                        "Content-Type": "application/json",
                        "X-CSRFToken": csrfToken
                    }
                }
            );

            if (response.status === 200) {                        
                dispatch({
                    type: LOGIN_SUCCESS,
                    payload: response.data
                });
                
                dispatch(setLocalStorageKey({
                    isRegistered: true
                }));

                resolve();
            } else {
                dispatch({ type: LOGIN_FAIL });
                dispatch(setLocalStorageKey({
                    isRegistered: false
                }));
                
                reject(response);
            }
        } catch (error) {
            dispatch({ type: LOGIN_FAIL });
            dispatch(setLocalStorageKey({
                isRegistered: false
            }));
            reject(error);
        }
    }).catch(error => {
        return Promise.reject(error);
    });
}

export const logout = () => dispatch => {
    logouts.forEach(key => dispatch(removeLocalStorageKey(key)));

    dispatch({ type: LOGOUT });
}
