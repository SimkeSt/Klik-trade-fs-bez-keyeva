import React, { useState, useEffect } from "react";
import axios, { useRequestConfig, errorHandler } from "../../../../axiosConfig";
import "chart.js/auto";
import { Chart } from "react-chartjs-2";
import { Chart as ChartJS, BarController, BarElement, LineController, LineElement, PointElement, LinearScale, Title } from "chart.js";
import { useSelector } from "react-redux";
import { themes, isMobile } from "../../../../reducers/app";
import format from "../../../../scripts/formatter";

import SpinnerLoader from "../../../../components/SpinnerLoader";

import { views } from "./Forecast";

ChartJS.register(BarController, BarElement, LineController, LineElement, PointElement, LinearScale, Title);

export default function Graph({ data, states, functions, setState }) {
    const [requestOptions, abortRequest] = useRequestConfig();

    const settings = useSelector(state => state.app.forecast_settings);
    const locale = useSelector(state => state.app.locale);
    const theme = useSelector(state => state.app.theme);

    const [coinHistoryDates, setCoinHistoryDates] = useState(null);
    const [coinHistoryPrices, setCoinHistoryPrices] = useState(null);

    const { signs, prices, profits } = data;
    const { currentView, setCurrentView, coinHistoryCoin, predictionDays, currency } = states;
    const { formatPercent, formatUnixTimestamp, getArrowAndColorByValue } = functions;

    const isDarkTheme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const useDarkTheme = theme === themes.dark || (theme === themes.system && isDarkTheme);

    useEffect(() => {
        if (coinHistoryCoin === "all") {
            if (currentView !== views.graph_focused) {
                return;
            }

            return setCurrentView(views.graph);
        }

        setCoinHistoryPrices(null);

        if (!prices) {
            return;
        }

        axios
            .get(
                `${process.env.API_HOST}/account/cryptohistorydata/${coinHistoryCoin}/`,
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    const context = JSON.parse(response.data.context)["https://www.CryptoDataDownload.com"];
                    const data = 
                        Object.keys(context)
                        .slice(1, 31) // 30 elemenata = 30 dana unazad
                        .map(entry => entry.trim().substring(1, entry.length - 1).replace(/'/g, ""))
                        .reverse();

                    const dateValues = data.map(entry => { // datum je index 0
                        const list = entry.split(",");

                        return formatUnixTimestamp(parseInt(list[0]));
                    });
                    
                    const priceValues = data.map(entry => { // cena je index 6
                        const list = entry.split(",");

                        return parseFloat(list[6]); // cena je usd
                    });

                    const currentDate = new Date();
                    const tomorrowDate = new Date();

                    tomorrowDate.setDate(currentDate.getDate() + parseInt(predictionDays ?? settings.pd));

                    setCoinHistoryDates([
                        ...(isMobile ? dateValues.slice(20) : dateValues),
                        formatUnixTimestamp(currentDate.getTime()), 
                        formatUnixTimestamp(tomorrowDate.getTime())
                    ]);

                    const signIndex = signs.findIndex(sign => sign === coinHistoryCoin);

                    setCoinHistoryPrices([
                        ...(isMobile ? priceValues.slice(20) : priceValues),
                        prices[signIndex], 
                        profits[signIndex]
                    ]);
                    
                    setCurrentView(views.graph_focused);
                }
            })
            .catch(error => errorHandler(error, setState));
    }, [coinHistoryCoin, prices]);

    const barChart = {        
        data: () => {
            const bgColors = profits.map(profit => {
                const { color } = getArrowAndColorByValue(formatPercent(profit));
    
                if (color === null) {
                    return useDarkTheme ? "#ced4da" : "#1d253b";
                }
    
                return color;
            });
    
            const normalizeBars = array => array.map(value => {
                const factor = 0.5;
    
                if (value >= -factor && value <= factor) {
                    if (value < 0) {
                        return -factor;
                    }
    
                    return factor;
                }
    
                return value;
            });
        
            return {
                labels: signs,
                datasets: [
                    {
                        fill: true,
                        backgroundColor: bgColors,
                        borderColor: null,
                        data: normalizeBars(profits.map(profit => formatPercent(profit)))
                    }
                ]
            }
        },
        options: {
            ...(isMobile && {
                indexAxis: "y"
            }),
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: yDatapoint => formatPercent(profits[yDatapoint.dataIndex]) + "%"
                    }
                }
            },
            tooltips: {
                backgroundColor: useDarkTheme ? "#1e1e2f" : "#f5f6fa",
                titleFontColor: useDarkTheme ? "#525f7f" : "#adb5bd",
                bodyFontColor: useDarkTheme ? "#6c757d" : "#525f7f",
                bodySpacing: 4,
                xPadding: 12,
                mode: "nearest",
                intersect: 0,
                position: "nearest"
            },
            scales: {
                y: {
                    grid: {
                        drawBorder: false,
                        color: useDarkTheme ? "#525f7f" : "#adb5bd",
                        zeroLineColor: "transparet"
                    },
                    ticks: {
                        suggestedMin: 60,
                        suggestedMax: 120,
                        padding: 20,
                        color: useDarkTheme ? "#ced4da" : "#1d253b",
                        callback: (value, index) => isMobile ? signs[index] : value + "%"
                    }
                },
                x: {
                    grid: {
                        drawBorder: false,
                        color: useDarkTheme ? "#525f7f" : "#adb5bd",
                        zeroLineColor: "transparent"
                    },
                    ticks: {
                        padding: 20,
                        color: useDarkTheme ? "#ced4da" : "#1d253b",
                        ...(isMobile && {
                            callback: value => value + "%"
                        })
                    }
                }
            }
        }
    }
    
    const lineChart = {
        data: () => {
            const lastIndex = coinHistoryPrices.length - 1;
            const { color } = getArrowAndColorByValue(formatPercent(coinHistoryPrices[lastIndex]));
    
            function hexToRGBA(hex, alpha) {
                const r = parseInt(hex.slice(1, 3), 16);
                const g = parseInt(hex.slice(3, 5), 16);
                const b = parseInt(hex.slice(5, 7), 16);
              
                return `rgba(${r}, ${g}, ${b}, ${alpha})`;
            }
    
            const lastSegment = ({ p0DataIndex, p1DataIndex }, bg) => {
                if (p0DataIndex === lastIndex - 1 && p1DataIndex === lastIndex) {
                    return bg ? hexToRGBA(color, "0.1") : color;
                }
    
                return `rgba(75, 192, 192, ${bg ? "0.1" : "1"})`;
            }
    
            return {
                labels: coinHistoryDates,
                datasets: [
                    {
                        label: coinHistoryCoin,
                        data: coinHistoryPrices,
                        fill: true,
                        borderColor: ctx => (ctx.dataIndex === lastIndex ? color : "rgba(75, 192, 192, 1)"),
                        backgroundColor: ctx => (ctx.dataIndex === lastIndex ? color : "rgba(75, 192, 192, 0.1)"),
                        borderWidth: 2,
                        segment: {
                            borderColor: ctx => lastSegment(ctx, false),
                            backgroundColor: ctx => lastSegment(ctx, true),
                            borderDash: ({ p0DataIndex, p1DataIndex }) => (p0DataIndex === lastIndex - 1 && p1DataIndex === lastIndex ? [6, 6] : undefined)
                        }
                    }
                ],
            }
        },
        options: {
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false,
                },
                tooltip: {
                    mode: "index",
                    intersect: false,
                    callbacks: {
                        label: yDatapoint => format.price(yDatapoint.raw, currency, locale)
                    }
                }
            },
            interaction: {
                mode: "index",
                intersect: false
            },
            hover: {
                mode: "index",
                intersect: false
            },
            scales: {
                y: {
                    grid: {
                        drawBorder: false,
                        color: useDarkTheme ? "#525f7f" : "#adb5bd",
                        zeroLineColor: "transparet"
                    },
                    ticks: {
                        suggestedMin: 60,
                        suggestedMax: 120,
                        padding: 20,
                        color: useDarkTheme ? "#ced4da" : "#1d253b",
                        callback: value => format.price(value, currency, locale)
                    }
                },
                x: {
                    grid: {
                        drawBorder: false,
                        color: useDarkTheme ? "#525f7f" : "#adb5bd",
                        zeroLineColor: "transparent"
                    },
                    ticks: {
                        padding: 20,
                        color: useDarkTheme ? "#ced4da" : "#1d253b"
                    }
                }
            },
            onHover: (event, chartElement) => {
                if (chartElement.length) {
                    const chart = chartElement[0].element.$context.chart;
                    const ctx = chart.ctx;
                    const x = chartElement[0].element.x;
        
                    ctx.save();
                    ctx.beginPath();
                    ctx.moveTo(x, chart.scales.y.top);
                    ctx.lineTo(x, chart.scales.y.bottom);
                    ctx.lineWidth = 1;
                    ctx.strokeStyle = "#0fadcc";
                    ctx.stroke();
                    ctx.restore();
                }
            },
        }
    }

    return(
        currentView === views.graph ? (
            !prices ? (
                <SpinnerLoader size="card" />
            ) : (
                <Chart
                    type="bar"
                    data={barChart.data()}
                    options={barChart.options}
                    redraw={coinHistoryCoin === "all"}
                    {...(isMobile && {
                        style: {
                            aspectRatio: 1,
                            height: `calc(100vh - ${(() => {
                                if (window.innerWidth < 528) {
                                    return 255;
                                } else if (window.innerWidth < 417) {
                                    return 285;
                                } else if (window.innerWidth < 293) {
                                    return 315;
                                } else if (window.innerWidth < 281) {
                                    return 345;
                                } else return 225;
                            })()}px)`
                        }
                    })}
                />
            )
        ) : (
            !coinHistoryPrices ? (
                <SpinnerLoader size="card" />
            ) : (
                <Chart
                    type="line"
                    data={lineChart.data()}
                    options={lineChart.options}
                    {...(isMobile && {
                        style: {
                            aspectRatio: 1,
                            height: `calc(100vh - ${(() => {
                                if (window.innerWidth < 528) {
                                    return 255;
                                } else if (window.innerWidth < 417) {
                                    return 285;
                                } else if (window.innerWidth < 293) {
                                    return 315;
                                } else if (window.innerWidth < 281) {
                                    return 345;
                                } else return 225;
                            })()}px)`
                        }
                    })}
                />
            )
        )
    );
}