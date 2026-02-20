import React, { useState, useEffect, lazy, Suspense } from "react";
import axios, { useRequestConfig, errorHandler } from "../../../../axiosConfig";
import { useSelector, useDispatch } from "react-redux";
import { useLanguage, setLocalStorageKey, currencies, isMobile } from "../../../../reducers/app";

import SpinnerLoader from "../../../../components/SpinnerLoader";

import { 
    BsChevronRight,
    BsChevronUp, 
    BsChevronDown, 
    BsQuestionLg
} from "react-icons/bs";

import {
    Card,
    CardHeader,
    CardBody,
    Row,
    Col,
    ButtonGroup,
    Button
} from "reactstrap";

export const views = {
    list: "list",
    graph: "graph",
    graph_focused: "graph_focused" 
}

export const searchableCoins = {
    "BTC": "Bitcoin",
    "ETH": "Ethereum",
    "LTC": "Litecoin",
    "LINK": "Chainlink",
    "BNB": "Binance Coin",
    "XRP": "XRP",
    "EOS": "EOS",
    "TRX": "TRON",
    "NEO": "NEO",
    "XLM": "Stellar",
    "MATIC": "Polygon",
    "SOL": "Solana",
    "EGLD": "MultiversX",
    "DOT": "Polkadot",
    "CAKE": "PancakeSwap",
    "AVAX": "Avalanche",
    "ALGO": "Algorand",
    "ADA": "Cardano",
    "ETC": "Ethereum Classic",
    "BCH": "Bitcoin Cash",
    "DOGE": "Dogecoin",
    "UNI": "Uniswap",
    "ATOM": "Cosmos",
    "XMR": "Monero",
    "SHIB": "Shiba Inu"
}

export const barColors = {
    barelyRaising: "#4ba361", // Dark Green
    mildlyRaising: "#03fc56", // Green
    stronglyRaising: "#03fc56", // Light Green
    barelyDropping: "#B81823", // Dark Red
    mildlyDropping: "#C62828", // Red
    stronglyDropping: "#f51422", // Light Red
    neutral: "#808080", // G(r)ay
}

import List from "./List.js";
const Graph = lazy(() => import("./Graph.js"));

export default function Forecast({ setState }) {
    const { languageData, loading } = useLanguage("forecast");
    const [requestOptions, abortRequest] = useRequestConfig();
    const locale = useSelector(state => state.app.locale);
    const settings = useSelector(state => state.app.forecast_settings);
    
    const [currentView, setCurrentView] = useState(null);
    const [predictionDays, setPredictionDays] = useState(null);
    const [sortOrder, setSortOrder] = useState(null);
    const [currency, setCurrency] = useState(null);
    const [coinHistoryCoin, setCoinHistoryCoin] = useState("all");

    const [isPremiumUser, setIsPremiumUser] = useState(null);
    const [signs, setSigns] = useState([]);
    const [profits, setProfits] = useState([]);
    const [prices, setPrices] = useState(null);
    // // za testiralje
    // const [isPremiumUser, setIsPremiumUser] = useState(true);
    // const [signs, setSigns] = useState(["BTC", "ETH", "AVAX", "DOGE", "SHIB", "ADA"]);
    // const [profits, setProfits] = useState([56.1, 58.9, 43, 65, 34, 92]);
    // const [prices, setPrices] = useState([90.1, 45, 42, 70, 30, 88]);

    const dispatch = useDispatch();

    const switchView = view => () => {
        if (!currentView.includes(view)) {
            if (!isPremiumUser && view.includes(views.graph)) {
                return setState.navigate("/plans");
            }

            if (view !== views.graph_focused) {
                setCoinHistoryCoin("all");
            }
            
            setCurrentView(view);
            
            dispatch(setLocalStorageKey({ 
                forecast_settings: { 
                    ...settings, 
                    view: view 
                } 
            }));

            abortRequest();
        }
    }

    const formatExp = percent => {
        const result = (25 * (1 - Math.exp(-0.0426 * Math.abs(percent))));

        if (Math.sign(percent) === -1) {
            return -result;
        }

        return result;
    }

    const formatPercent = (profit, arrays) => {
        const index = (arrays?.profitValues ?? profits).findIndex(element => element === profit);
        
        if (!(arrays?.priceValues ?? prices) || isNaN((arrays?.priceValues ?? prices)[index])) {
            return null;
        }

        const formattedPercent = parseFloat((((arrays?.profitValues ?? profits)[index] - (arrays?.priceValues ?? prices)[index]) / Math.abs((arrays?.priceValues ?? prices)[index])) * 100);

        if (formattedPercent < -3 || formattedPercent > 3) {
            return formatExp(formattedPercent).toFixed(2);
        }

        return formattedPercent.toFixed(2);
    }

    const formatLastUpdated = () => {
        if (!settings.lastUpdated) {
            return null;
        }

        const now = new Date();
        const lastUpdated = new Date(settings.lastUpdated);
        const diffInMilliseconds = now - lastUpdated;
        const diffInMinutes = Math.floor(diffInMilliseconds / (1000 * 60));
        const diffInHours = Math.floor(diffInMinutes / 60);
        const diffInDays = Math.floor(diffInHours / 24);
        const diffInWeeks = Math.floor(diffInDays / 7);
        const diffInMonths = Math.floor(diffInDays / 30);
        const diffInYears = Math.floor(diffInDays / 365);

        const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

        if (diffInMinutes === 0) {
            return languageData.infoLabel.now;
        } else if (diffInMinutes < 60) {
            return rtf.format(-diffInMinutes, "minute");
        } else if (diffInHours < 24) {
            return rtf.format(-diffInHours, "hour");
        } else if (diffInDays < 7) {
            return rtf.format(-diffInDays, "day");
        } else if (diffInWeeks < 4) {
            return rtf.format(-diffInWeeks, "week");
        } else if (diffInMonths < 12) {
            return rtf.format(-diffInMonths, "month");
        } else if (diffInYears < 1) {
            return rtf.format(-diffInYears, "year");
        } else {
            return rtf.format(-diffInYears, "year");
        }
    }

    const formatUnixTimestamp = timestamp => {
        const formattedDate = new Intl.DateTimeFormat(locale, {
            month: "short",
            day: "numeric"
        }).format(new Date(timestamp));

        return formattedDate;
    }

    function fetchPriceData(signValues, profitValues) { 
        axios({
            method: currency ? "post" : "get",
            url: `${process.env.API_HOST}/account/currency-rate/`,
            data: currency ? { code: currency.code } : null,
            ...requestOptions
        })
        .then(response => {
            const { code, rate } = response.data;

            let fb = settings.fb;

            async function fallbackFetchBackend(sign) {
                if (!fb) {
                    fb = true;
                }

                try {
                    const response = await axios.get(`${process.env.API_HOST}/account/binancepull/${sign}/`, requestOptions);

                    return ({ data: { price: response.data.value } });
                } catch (error) {
                    console.log(error);
                    return ({ data: { price: null } });
                }
            }

            const requests = signValues.map(sign => {
                if (fb) {
                    return fallbackFetchBackend(sign);
                }

                return axios
                    .get(`https://api.binance.com/api/v3/avgPrice?symbol=${sign}USDT`, { signal: requestOptions.signal })
                    .catch(() => fallbackFetchBackend(sign));
            });

            Promise
                .all(requests)
                .then(responses => {
                    const priceValues = responses.map(response => {
                        const price = response.data.price;

                        return !price ? "currently unavailable" : parseFloat(price);
                    });

                    setCurrency({
                        code, 
                        rate 
                    });

                    if (profitValues) {
                        sort(
                            { target: { value: sortOrder } }, 
                            {
                                signValues,
                                profitValues,
                                priceValues
                            }
                        );
                    } else {
                        setPrices(priceValues);
                    }

                    dispatch(setLocalStorageKey({
                        forecast_settings: {
                            ...settings,
                            lastUpdated: new Date().toISOString(),
                            fb: fb
                        }
                    }));
                })
                .catch(() => console.clear());
        })
        .catch(error => errorHandler(error, setState));
    }

    useEffect(() => {
        if (signs.length === 0) {
            return;
        }

        if (currentView !== views.list) {
            return;
        }

        const intervalID = setInterval(() => {
            fetchPriceData(signs);
        }, 15000);

        return () => clearInterval(intervalID);
    }, [signs, currency, currentView]);

    useEffect(() => {
        const fetchForecastData = () => {
            axios
                .get(
                    `${process.env.API_HOST}/account/cryptodata/${predictionDays ?? settings.pd}/`,
                    requestOptions
                )
                .then(response => {
                    if (response.status === 200) {
                        const context = JSON.parse(response.data.context);
            
                        const profitValues = Object.values(context.Profit).map(value => {
                            const matches = value.match(/(-?\d+\.\d+)/);
                            const parsedValue = matches ? parseFloat(matches[1]) : 0;
    
                            return parseFloat(isNaN(parsedValue) ? 0 : parsedValue);
                        });

                        if (!sortOrder) {
                            setProfits(profitValues);
    
                            if (currentView) {
                                return fetchPriceData(signs);
                            }
                        }

                        const isPremium = response.data.isPremium;

                        const signValues = Object.values(context.Sign).map(value => {
                            const matches = value.match(/(\w+)\//);
    
                            return matches ? matches[1].trim() : "";
                        });

                        if (sortOrder) {
                            return fetchPriceData(signValues, profitValues);
                        }

                        setIsPremiumUser(isPremium);
                        setSigns(signValues);
                        fetchPriceData(signValues);

                        if (isPremium) {
                            setCurrentView(settings.view ?? views.list);
                        } else {
                            setCurrentView(views.list);
                
                            setSigns(prevSigns => [
                                ...prevSigns,
                                ...Object.keys(searchableCoins).filter(sign => !prevSigns.includes(sign))
                            ]);
                        }
                    }
                })
                .catch(error => errorHandler(error, setState));
        }

        fetchForecastData();

        const intervalID = setInterval(fetchForecastData, 6 * 60 * 60 * 1000);

        return () => {
            clearInterval(intervalID)
            abortRequest();
        }
    }, [predictionDays]);
      
    const sort = (event, arrays) => {
        const array = signs.map((sign, index) => ({ 
            sign: arrays?.signValues[index] ?? sign, 
            profit: (arrays?.profitValues ?? profits)[index], 
            price: (arrays?.priceValues ?? prices)[index], 
            percent: formatPercent((arrays?.profitValues ?? profits)[index], arrays) 
        }));

        array.sort((a, b) => {
            if (event.target.value === "ascend") {
                return a.percent - b.percent;
            }

            return b.percent - a.percent;
        });

        setSigns(array.map(item => item.sign));
        setProfits(array.map(item => item.profit));
        setPrices(array.map(item => item.price));
        
        if (sortOrder !== event.target.value) {
            setSortOrder(event.target.value);
        }
    }

    const changeCurrency = event => 
        axios
            .post(
                `${process.env.API_HOST}/account/currency-rate/`,
                {
                    code: event.target.value
                },
                requestOptions
            )
            .then(response => {
                const { code, rate } = response.data;

                setCurrency({ 
                    code, 
                    rate 
                });
            })
            .catch(error => errorHandler(error, setState));

    const getArrowAndColorByValue = value => {
        const floatValue = parseFloat(value);
        let arrow = <BsQuestionLg size={32} />;
        let color = barColors.neutral;

        if (!Number.isNaN(floatValue)) {
            if (floatValue > 0.3) {
                arrow = <BsChevronUp size={32} />;
                color = floatValue > 2.5 ? barColors.stronglyRaising : barColors.barelyRaising;
            } 
            
            else if (-floatValue > 0.3) {
                arrow = <BsChevronDown size={32} />;
                color = -floatValue > 2.5 ? barColors.stronglyDropping : barColors.barelyDropping;
            } 
            
            else {
                arrow = <BsChevronRight size={32} />;
                color = barColors.neutral;
            }
        }

        return { arrow, color };
    }

    return(
        <div className="content">
            <Card className="card-chart">
                {(loading || isPremiumUser === null || !currentView) ? (
                    <SpinnerLoader size="card" />
                ) : (
                    <>
                        <CardHeader>
                            <Row className="flex-column flex-sm-row">
                                <Col className="d-flex justify-content-start align-items-center flex-column flex-sm-row">
                                    <ButtonGroup id="view-buttons">
                                        <Button
                                            tag="label"
                                            {...(isMobile && {
                                                size: "lg"
                                            })}
                                            className={`btn-primary${currentView === views.list ? " active" : ""}`}
                                            onClick={switchView(views.list)}
                                        >
                                            <span className="d-xl-block">
                                                {languageData.views.list}
                                            </span>
                                        </Button>
                                        <Button
                                            tag="label"
                                            {...(isMobile && {
                                                size: "lg"
                                            })}
                                            className={`btn-primary${currentView.includes(views.graph) ? " active" : ""}`}
                                            onClick={switchView(views.graph)}
                                        >
                                            <span 
                                                className="d-xl-block"
                                                {...(!isPremiumUser && { style: { paddingRight: "45px" } })}
                                            >
                                                {languageData.views.graph}
                                            </span>
                                            {!isPremiumUser && (
                                                <span className="premium-badge">
                                                    Premium
                                                </span>
                                            )}
                                        </Button>
                                    </ButtonGroup>
                                </Col>
                                <Col className="d-none d-lg-flex justify-content-center align-items-center">
                                    <p className="small text-secondary">
                                        {(() => {
                                            const lastUpdated = formatLastUpdated();

                                            if (lastUpdated) {
                                                return languageData.infoLabel.title + " " + lastUpdated;
                                            }
                                        })()}
                                    </p>
                                </Col>
                                <Col className="d-flex justify-content-center justify-content-sm-end align-items-center">
                                    <div className="d-flex flex-wrap flex-sm-nowrap justify-content-center justify-content-sm-end align-items-center gap-2 my-3 my-sm-0">
                                        {(isPremiumUser && currentView !== views.list) && (
                                            <select
                                                className="form-select custom-select"
                                                defaultValue={coinHistoryCoin}
                                                onChange={event => setCoinHistoryCoin(event.target.value)}
                                            >
                                                <option value="all">
                                                    {languageData.select.coins.all}
                                                </option>
                                                {Object.keys(searchableCoins).map(sign => (
                                                    <option 
                                                        key={sign}
                                                        value={sign}
                                                    >
                                                        {sign}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                        {(isPremiumUser && currentView !== views.graph_focused && prices) && (
                                            <select
                                                className="form-select custom-select" 
                                                defaultValue="default"
                                                onChange={sort}
                                            >
                                                <option value="default" disabled>
                                                    {languageData.select.sort.placeholder}
                                                </option>
                                                <option value="ascend">
                                                    {languageData.select.sort.ascending}
                                                </option>
                                                <option value="descend">
                                                    {languageData.select.sort.descending}
                                                </option>
                                            </select>
                                        )}
                                        {currency && (
                                            <select
                                                id="currency-select"
                                                className="form-select custom-select"
                                                defaultValue={currency.code}
                                                onChange={changeCurrency}
                                            >
                                                {Object.entries(currencies).map((entry, index) => (
                                                    <option
                                                        key={index}
                                                        value={entry[0]}
                                                    >
                                                        {`${entry[0]} ${entry[1]}`}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                        <select
                                            id="predict-select"
                                            className="form-select custom-select"
                                            defaultValue={isPremiumUser ? settings.pd ?? "1" : "1"}
                                            onChange={event => {
                                                setPrices(null);
                                                setPredictionDays(event.target.value);

                                                dispatch(setLocalStorageKey({ 
                                                    forecast_settings: { 
                                                        ...settings, 
                                                        pd: event.target.value 
                                                    } 
                                                }));
                                            }}
                                        >
                                            <option 
                                                value="1"
                                            >
                                                {languageData.select.days["1"]}
                                            </option>
                                            <option
                                                value="2"
                                                disabled={!isPremiumUser}
                                            >
                                                {languageData.select.days["2"]}
                                                {!isPremiumUser && " (PREMIUM)" }
                                            </option>
                                            <option
                                                value="3"
                                                disabled={!isPremiumUser}
                                            >
                                                {languageData.select.days["3"]}
                                                {!isPremiumUser && " (PREMIUM)" }
                                            </option>
                                            <option
                                                value="7"
                                                disabled={!isPremiumUser}
                                            >
                                                {languageData.select.days["7"]}
                                                {!isPremiumUser && " (PREMIUM)" }
                                            </option>
                                            <option
                                                value="15"
                                                disabled={!isPremiumUser}
                                            >
                                                {languageData.select.days["15"]}
                                                {!isPremiumUser && " (PREMIUM)" }
                                            </option>
                                        </select>
                                    </div>
                                </Col>
                            </Row>
                        </CardHeader>
                        <CardBody>
                            {(isPremiumUser && currentView.includes(views.graph)) ? (
                                <div className="graph-container">
                                    <Suspense fallback={<SpinnerLoader size="card" />}>
                                        <Graph
                                            data={{ 
                                                signs,
                                                prices,
                                                profits
                                            }}
                                            functions={{
                                                formatPercent,
                                                formatUnixTimestamp,
                                                getArrowAndColorByValue
                                            }}
                                            states={{
                                                currentView,
                                                setCurrentView,
                                                coinHistoryCoin,
                                                predictionDays,
                                                currency
                                            }}
                                            setState={setState}
                                        />
                                    </Suspense>
                                </div>
                            ) : (
                                <div className="list-container">
                                    <List
                                        data={{ 
                                            signs,
                                            prices,
                                            profits
                                        }}
                                        functions={{
                                            formatPercent,
                                            getArrowAndColorByValue
                                        }}
                                        states={{
                                            predictionDays,
                                            currency
                                        }}
                                    />
                                </div>
                            )}
                        </CardBody>
                    </>
                )}
            </Card>
        </div> 
    );
}