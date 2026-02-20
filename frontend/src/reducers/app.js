import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { createSlice, createSelector } from "@reduxjs/toolkit";
import axios from "axios";
import routes from "../routes";

const localStorageName = "kliktrade_app_state";
const languageCache = {};

export const isMobile = window.innerWidth <= 575;
export const isTablet = window.innerWidth <= 768;

const subdomainRoute = routes.find(route => route.subdomain && route.test(window.location.pathname));
export const subdomain = subdomainRoute?.name;

export const inputMaxLengths = {
    username: 25,
    email: 250,
    password: 128,
    verificationCode: 4
}

export const colors = {
    success: "#54B435",
    warning: "#ffc428",
    danger: "#CF0A0A",
    primary: "#0FADCC"
}

export const themes = {
    dark: "dark",
    light: "light",
    system: "system"
}

export const locales = {
    de: ["Deutsch", "DE"],
    en: ["English", "GB"],
    es: ["Español", "ES"],
    fr: ["Français", "FR"],
    it: ["Italiano", "IT"],
    no: ["Norsk", "NO"],
    pl: ["Polski", "PL"],
    pt: ["Português", "PT"],
    fi: ["Suomi", "FI"],
    sv: ["Svenska", "SE"],
    tr: ["Türkçe", "TR"],
    ru: ["Русский", "RU"],
    sr: ["Српски", "RS"],
    ko: ["한국어", "KR"]
}

export const currencies = {
    "USD": "$",
    "EUR": "€",
    "GBP": "£",
    // "JPY": "¥", Stripe ne ucitava vrednosti u ovoj valuti kako treba
    "AUD": "$",
    "CAD": "$",
    "CHF": "CHF",
    "CNY": "¥",
    "SEK": "kr",
    "NZD": "$",
    "SGD": "$",
    "INR": "₹",
    "AED": "د.إ",
    "BRL": "R$",
    "ZAR": "R",
    // "TRY": "₺", takodje i za ovu valutu
}

const getDefaultState = () => ({
    theme: themes.system,
    locale: "en",
    isRegistered: false,
    redirectFrom: null,
    tsCompleted: null,
    csUpdate: null,
    forecast_settings: {
        lastUpdated: null,
        view: null,
        pd: "1",
        fb: false
    }
});

export const logouts = Object.entries(getDefaultState()).map(entry => {
    if (entry[1] === null || typeof entry[1] === "object") {
        return entry[0];
    }
});

const validState = {
    theme: Object.values(themes),
    locale: Object.keys(locales),
    isRegistered: [true, false],
    redirectFrom: [null, "/forecast", "/affiliate", "/settings"],
    tsCompleted: [null, true, false],
    forecast_settings: {
        view: [null, "list", "graph", "graph-focused"],
        pd: ["1", "2", "3", "7", "15"],
        fb: [true, false]
    }
}

const selectLocale = createSelector(
    state => state.app.locale,
    locale => locale
);

const app = createSlice({
    name: "app",
    initialState: Object.assign({}, getDefaultState(), storedState()),
    reducers: {
        setLocalStorageKey: (state, action) => {
            const [key, value] = Object.entries(action.payload)[0];
            state[key] = value;
            localStorage.setItem(localStorageName, JSON.stringify(state));
        },
        removeLocalStorageKey: (state, action) => {
            state[action.payload] = getDefaultState()[action.payload];
            localStorage.setItem(localStorageName, JSON.stringify(state));
        }
    }
});

function storedState() {
    const state = localStorage.getItem(localStorageName);

    if (state && state.trim().length > 0) {
        try {
            const defaultState = getDefaultState();
            const parsedState = JSON.parse(state);

            if (Object.keys(parsedState).length < 1) {
                return null;
            }

            const validateKeys = (currentObject, templateObject, validObject = validState) => {
                for (const key of Object.keys(currentObject)) {
                    if (!templateObject.hasOwnProperty(key)) {
                        return false;
                    }

                    if (currentObject[key] !== null && typeof currentObject[key] === "object" && !validateKeys(currentObject[key], templateObject[key], validObject[key])) {
                        return false;
                    }

                    if (Array.isArray(validState[key])) {
                        if (!validObject[key].includes(currentObject[key])) {
                            return false;
                        }
                    } else if (typeof validState[key] === "object" && typeof currentObject[key] !== "object") {
                        return false
                    }
                }

                return true;
            }

            if (!validateKeys(parsedState, defaultState) || !validateKeys(defaultState, parsedState)) {
                return null;
            }

            return parsedState;
        } catch (error) {
            return null;
        }
    }
    
    return null;
}

export function getLocalStorageKey(key) {
    const state = storedState();

    if (!state) {
        const defaultState = getDefaultState();

        return defaultState[key];
    }

    return state[key];
}

export function removeLocalStorage() {
    localStorage.removeItem(localStorageName);
}

export function useLanguage(page, fetchData = true) {
    const locale = subdomain ? "en" : useSelector(selectLocale);
    const [languageData, setLanguageData] = useState(null);
    const [loading, setLoading] = useState(true);
  
    useMemo(() => {
        if (fetchData) {
            if (languageCache[`${page}_${locale}`]) {
                setLanguageData(languageCache[`${page}_${locale}`]);
                setLoading(false);
            } else {
                axios
                    .get(`${process.env.STATIC_HOST}/_locales/${page}/${locale}.json`)
                    .then(response => {
                        const data = response.data;
    
                        languageCache[`${page}_${locale}`] = data;
    
                        setLanguageData(data);
                        setLoading(false);
                    })
                    .catch(error => {
                        console.log(error);
                        setLoading(false);
                    });

                document.documentElement.lang = locale;
            }
        }

        return () => {
            delete languageCache[`${page}_${locale}`];
        }
    }, [page, locale, fetchData]);

    return { languageData, loading };
}

export function useSSRHydrate(dependency) {
    const ssr_content = document.getElementById("klik-trade_ssr");

    useMemo(() => {
        if (dependency && ssr_content) {
            ssr_content.parentNode.removeChild(ssr_content);
        }
    }, [dependency])
}

export const { setLocalStorageKey, removeLocalStorageKey } = app.actions;

export default app.reducer;