import { getCookie, setCookie, removeAllCookies } from "../scripts/cookieParser";    
import {
    LOGIN_SUCCESS,
    AUTH_TOKENS_ROTATION_SUCCESS,
    LOGIN_FAIL,
    LOGOUT
} from "../actions/types";

const initialState = {
    isAuthenticated: false,
    accessToken: null,
    // user: {
    //     isSuperUser: true,
    // }
    user: decodeSidInfo(getCookie("SID"), getCookie("SID_INFO"))
}

function decodeSidInfo(sid, sidInfoRaw) {
    if (!sid || !sidInfoRaw) {
        return null;
    }

    const [data, encodedSid] = sidInfoRaw.split(":");

    if ((!data || !encodedSid) || (encodedSid !== sid)) {
        return null;
    }

    try {
        const decodedData = JSON.parse(atob(data));

        return decodedData;
    } catch (error) {
        return null;
    }
}

export default function (state = initialState, action) {
    const { type, payload } = action;

    switch(type) {
        case LOGIN_SUCCESS:
            const { access, sid, sid_info } = payload;
            
            setCookie("SID", sid, null);
            setCookie("SID_INFO", sid_info, null);

            return {
                ...state,
                isAuthenticated: true,
                accessToken: access,
                user: decodeSidInfo(sid, sid_info)
            }

        case AUTH_TOKENS_ROTATION_SUCCESS:
            return {
                ...state,
                accessToken: payload.access
            }

        case LOGIN_FAIL:
            removeAllCookies();

            return {
                ...state,
                isAuthenticated: false,
                accessToken: null,
                user: null
            }

        case LOGOUT:
            removeAllCookies();
            sessionStorage.clear();
            
            return {
                ...state,
                isAuthenticated: false,
                accessToken: null,
                user: null
            }

        default: return state;
    }
}