import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import store from "./store";
import axios from "axios";
import { setLocalStorageKey } from "./reducers/app";
import { getCookie, setCookie, removeAllCookies } from "./scripts/cookieParser";
import { AUTH_TOKENS_ROTATION_SUCCESS } from "./actions/types";

const cacheName = "klik-trade_cache";

export const credentials = process.env.API_HOST !== process.env.STATIC_HOST ? { withCredentials: true } : {};

// let refreshTimeoutId = null;
let isRefreshing = false;
let refreshSubscribers = [];

// function clearRefreshTimeout() {
//     if (refreshTimeoutId) {
//         clearInterval(refreshTimeoutId);
//         refreshTimeoutId = null;
//     }
// }

function onRefreshed(accessToken) {
    store.dispatch({ type: AUTH_TOKENS_ROTATION_SUCCESS, payload: { access: accessToken } });

    refreshSubscribers.forEach(callback => callback(accessToken));
    refreshSubscribers = [];
    isRefreshing = false;
}

async function refreshToken() {
    try {
        const response = await axios.post(
            `${process.env.API_HOST}/account/token/refresh/`, 
            null,
            { 
                ...credentials, 
                headers: {    
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCookie("csrf")
                }
            }
        );
        
        onRefreshed(response.data.access);
    } catch (error) {
        removeAllCookies();
        sessionStorage.clear();
        window.location.reload();
    }
}

async function fetchCSRF() {
    try {
        const response = await axios.get(`${process.env.API_HOST}/account/csrf/`);
        const csrfToken = response.data.csrfToken;

        setCookie("csrf", csrfToken, null);

        return csrfToken
    } catch (error) {
        return error;
    }
}

function useRequestConfig() {
    // const user = useSelector(state => state.auth.user);
    const accessToken = useSelector(state => state.auth.accessToken);
    const controller = new AbortController();
    const csrfCookie = getCookie("csrf");

    const options = {
        signal: controller.signal,
        ...credentials,
        headers: {    
            "Content-Type": "application/json",
            ...(accessToken && {
                "Authorization": `Bearer ${accessToken}`
            }),
            "X-CSRFToken": csrfCookie
        }
    }

    if (!csrfCookie) {
        fetchCSRF().then(token => {
            options.headers["X-CSRFToken"] = token;
        });
    } else {
        options.headers["X-CSRFToken"] = csrfCookie;
    }

    // if (user && user.hasOwnProperty("exp")) {
    //     const expirationTime = user.exp * 1000; // MS
    //     const currentTime = Date.now();
    //     const timeToExpiration = expirationTime - currentTime;

    //     const refreshThreshold = 0.9 * timeToExpiration; // 90% od vremena do kog token vazi

    //     clearRefreshTimeout(); // uklanja prethodni scheduler ako ga ima

    //     refreshTimeoutId = setInterval(() => refreshToken(), refreshThreshold);
    // }

    return [options, () => {
        controller.abort();
        // clearRefreshTimeout();
    }];
}

function useCachedFetch(endpoint, setState) {
    const dispatch = useDispatch();
    const user = useSelector(state => state.auth.user);
    const accessToken = useSelector(state => state.auth.accessToken);
    const csUpdate = useSelector(state => state.app.csUpdate);
    const [data, setData] = useState(null);

    const currentLocation = window.location.pathname;
  
    useEffect(() => {
        (async () => {
            try {
                if ("caches" in window) {
                    if (csUpdate !== currentLocation) {
                        const cache = await caches.open(cacheName);
                        const cachedResponse = await cache.match(endpoint);
                
                        if (cachedResponse) {
                            const jsonData = await cachedResponse.json();
                            const cache_id = cachedResponse.headers.get("Cache-ID");
    
                            if (cache_id == user.user_id) {
                                const expires = cachedResponse.headers.get("Cache-Control");

                                if (expires) {
                                    const maxAgeSeconds = parseInt(expires.split("=")[1]);

                                    if (maxAgeSeconds > 0) {
                                        const expirationTimestamp = Date.now() + maxAgeSeconds * 1000;

                                        if (Date.now() < expirationTimestamp) {
                                            setData(jsonData);
                                            return dispatch(setLocalStorageKey({ csUpdate: null }));
                                        }

                                        await cache.delete(endpoint);
                                    }
                                }
                            }
                        }
                    }
                }
      
                const response = await axios.get(`${process.env.API_HOST}/account/${endpoint}/`, 
                {
                    ...credentials, 
                    headers: {    
                        "Content-Type": "application/json",
                        ...(accessToken && {
                            "Authorization": `Bearer ${accessToken}`
                        }),
                        "X-CSRFToken": getCookie("csrf")
                    }
                });
      
                if ("caches" in window) {
                    const cache = await caches.open(cacheName);

                    const { 
                        status, 
                        statusText, 
                        headers, 
                        ...responseOptions 
                    } = response;

                    const expires = Date.now() + 24 * 60 * 60 * 1000;

                    responseOptions.headers = {
                        ...responseOptions.headers, 
                        "Cache-ID": user.user_id,
                        "Cache-Control": `max-age=${Math.floor((expires - Date.now()) / 1000)}`
                    }

                    await cache.put(endpoint, new Response(
                        JSON.stringify(response.data),
                        responseOptions
                    ));
                }

                setData(response.data);
                dispatch(setLocalStorageKey({ csUpdate: null }));
                
                } catch(error) {
                    errorHandler(error, setState)
                }
        })();
    }, [endpoint, cacheName]);

    async function updateCache(item) {
        setData(prevData => ({
            ...prevData,
            ...item
        }));

        try {
            if ("caches" in window) {
                const cache = await caches.open(cacheName);
                const cachedResponse = await caches.match(endpoint);
    
                if (cachedResponse) {
                    const jsonData = await cachedResponse.json();
    
                    return await cache.put(endpoint, new Response(
                        JSON.stringify({ ...jsonData, ...item }),
                        cachedResponse
                    ));
                }
            }

            throw new Error();
        } catch(error) {
            return;
        }
    }
  
    return [data, updateCache];
}

function errorHandler(error, setState, attempt=1) {
    if (error) {
        if (error.response) {
            switch (error.response.status) {
                case 302:
                    return setState.navigate("/logout");

                case 303:
                    return setState.navigate(error.response.data.redirect);

                case 403:
                    if (attempt < 5) {
                        return fetchCSRF().finally(() => window.location.reload());
                    }

                    return setState.modal({ path: "errors/request/unknown" });

                case 409:
                    try {
                        return setState.modal({
                            type: error.response.data.type,
                            path: `errors/request/409/${error.response.data.path}`,
                            onClosed: () => setState.navigate(error.response.data.returnURL),
                            action: () => setState.navigate(error.response.data.returnURL)
                        });
                    } catch (error) {
                        break;
                    }

                case 419:
                    removeAllCookies();

                    return setState.modal({ 
                        type: "alert", 
                        path: "errors/request/419",
                        onClosed: () => setState.navigate("/logout"),
                        action: () => setState.navigate("/logout")
                    });

                case 429:
                    return setState.modal({ path: "errors/request/429" });

                case 500:
                    return setState.modal({ path: "errors/request/500" });

                default:
                    return setState.modal({ path: "errors/request/unknown" });
            }
        } 

        else if (error.code === "ERR_NETWORK" || error.request) {
            setState.modal({ path: "errors/request/network" });
        } 

        else if (error.code === "ERR_CANCELED") {
            return;
        }

        else {
            setState.modal({ path: "errors/request/unknown" });
        }
    }
}

axios.interceptors.response.use(response => response, async error => {
    const { config, response } = error;

    // if (process.env.API_HOST === process.env.STATIC_HOST) { // produkcija
    //     console.clear();
    // }

    if (response && response.status === 401) {
        if (!getCookie("SID") || !getCookie("SID_INFO")) {
            return Promise.reject(error);
        }

        if (!isRefreshing) {
            isRefreshing = true;
            refreshToken();

            return new Promise(resolve => {
                refreshSubscribers.push(accessToken => {
                    config.headers["Authorization"] = `Bearer ${accessToken}`;
                    resolve(axios(config));
                });
            });
        } else {
            return new Promise((resolve) => {
                refreshSubscribers.push(accessToken => {
                    config.headers["Authorization"] = `Bearer ${accessToken}`;
                    resolve(axios(config));
                });
            });
        }
    }

    return Promise.reject(error);
});

export { 
    fetchCSRF,
    useRequestConfig,
    useCachedFetch, 
    errorHandler 
}
export default axios;