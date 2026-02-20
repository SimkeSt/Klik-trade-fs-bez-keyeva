import React, { useState, useEffect, lazy, Suspense } from "react";
import { useSelector } from "react-redux";
import { useLanguage, colors } from "../../../../reducers/app";
import format from "../../../../scripts/formatter";
import { BeatLoader } from "react-spinners";

import { searchableCoins, barColors } from "./Forecast";

import SpinnerLoader from "../../../../components/SpinnerLoader";

import {
    Card,
    CardBody,
    Button,
    CardFooter,
    UncontrolledTooltip
} from "reactstrap";

import Search from "./Search";

const icon_cache = {}

export default function List({ data, states, functions }) {
    const { languageData, loading } = useLanguage("forecast/list");
    
    const settings = useSelector(state => state.app.forecast_settings);
    const locale = useSelector(state => state.app.locale);

    const [expandedIndex, setExpandedIndex] = useState(null);

    const [searchSigns, setSearchSigns] = useState(null);
    const [searchProfits, setSearchProfits] = useState(null);
    const [searchPrices, setSearchPrices] = useState(null);

    const { signs, prices, profits } = data;
    const { predictionDays, currency } = states;
    const { formatPercent, getArrowAndColorByValue } = functions;

    useEffect(() => {
        setSearchPrices(null);

        return () => Object.keys(icon_cache).forEach(key => delete icon_cache[key]);
    }, [predictionDays]);

    const Icon = React.memo(({ sign }) => {
        if (!sign || typeof sign !== "string") {
            return null;
        }

        if (icon_cache[sign]) {
            return icon_cache[sign];
        }
        
        const IconComponent = lazy(() => import(`../../../../assets/icons/crypto/${sign.toLowerCase()}.svg`).catch(() => ({ default: () => null })));

        icon_cache[sign] = <IconComponent width="64px" height="64px" />;

        return(
            <Suspense fallback={<SpinnerLoader color={colors.primary} size="64px" />}>
                {icon_cache[sign]}
            </Suspense>
        );
    });

    return(
        <>
            <Search
                signs={signs}
                profits={profits}
                prices={prices}
                setSearchSigns={setSearchSigns}
                setSearchProfits={setSearchProfits}
                setSearchPrices={setSearchPrices}
                setExpandedIndex={setExpandedIndex}
            />
            {!loading && (
                <div 
                    className="coin-list" 
                    onClick={event => {
                        if (event.target === event.currentTarget || event.target.className === "shrinked") {
                            setExpandedIndex(null);
                        }
                    }}
                >
                    {(searchSigns ?? signs).map((sign, index) => {
                        // const isHidden = index > 1 && !isPremiumUser;
                        const isExpanded = expandedIndex === index;
                        const percent = formatPercent((searchProfits ?? profits)[index]);

                        return(
                            <div 
                                key={index} 
                                className="shrinked"
                                style={{
                                    maxWidth: "450px",
                                    height: "auto",
                                }}
                            >
                                <Card className={`card-mini p-4 mb-4 overflow-hidden${isExpanded ? " expanded" : ""}`}>
                                    <CardBody className={`d-flex flex-column ${!isExpanded ? "flex-lg-row justify-content-lg-between " : ""}justify-content-around align-items-center`}>
                                        <div className="d-flex flex-column text-center">
                                            <p className={`fw-bold${isExpanded ? " mt-0" : ""}`}>
                                                {isExpanded ? searchableCoins[Object.keys(searchableCoins).filter(key => key === sign)] : sign}
                                            </p>
                                            <span className="my-1">
                                                <Icon sign={sign} />
                                            </span>
                                        </div>
                                        {isExpanded && (
                                            <div className="d-flex flex-column text-center">
                                                <p className="fw-bold mt-3">
                                                    {languageData.price}
                                                </p>
                                                <h3 className="fw-bold">
                                                    {format.price((searchPrices ?? prices)?.[index], currency, locale) ?? <BeatLoader color={barColors.neutral} />}
                                                </h3>
                                            </div>
                                        )}
                                        {(() => {
                                            const { arrow, color } = getArrowAndColorByValue(percent);

                                            return(
                                                <div className="d-flex flex-column text-center">
                                                    <p 
                                                        className={`fw-bold${!isExpanded ? "d-flex align-items-center mt-4 mt-lg-2" : ""}`}
                                                        style={{ fontWeight: 700 }}
                                                    >
                                                        {languageData.predictions[predictionDays ?? settings.pd]}
                                                    </p>
                                                    {isExpanded ? (
                                                        <h3 
                                                            className="fw-bold my-lg-1"
                                                            {...(prices && { 
                                                                style: { 
                                                                    color: color
                                                                } 
                                                            })}
                                                        >
                                                            {!prices ? (
                                                                <BeatLoader color={barColors.neutral} />
                                                            ) : (
                                                                <span id="profit-percent" className="d-flex flex-row align-items-center justify-content-center column-gap-1">
                                                                    {arrow}
                                                                    {percent} %
                                                                    <UncontrolledTooltip 
                                                                        target="profit-percent"
                                                                        placement="right"
                                                                    >
                                                                        {format.price((searchProfits || profits)[index], currency, locale)}
                                                                    </UncontrolledTooltip>
                                                                </span>
                                                            )}
                                                        </h3>
                                                    ) : (
                                                        <>
                                                            <h3 className="my-1" style={{ color }}>
                                                                {!prices ? (
                                                                    <BeatLoader color={barColors.neutral} />
                                                                ) : (
                                                                    arrow
                                                                )}
                                                                {/* {isHidden ? (
                                                                    <BsLockFill size={32} color={barColors.neutral} />
                                                                ) : (
                                                                    !prices ? (
                                                                        <BeatLoader color={barColors.neutral} />
                                                                    ) : (
                                                                        arrow
                                                                    )
                                                                )} */}
                                                            </h3>
                                                            <Button 
                                                                className="no-focus d-flex justify-content-center align-items-center mt-3"
                                                                // color={isHidden ? "success" : "primary"}
                                                                color="primary"
                                                                onClick={() => setExpandedIndex(index)}
                                                                // onClick={() => {
                                                                //     if (isHidden) {
                                                                //         setState.navigate("/plans");
                                                                //     } else {
                                                                //         setExpandedIndex(index);
                                                                //     }
                                                                // }}
                                                            >
                                                                <span>
                                                                    {languageData.detailsButton}
                                                                    {/* {isHidden ? languageData.unlockButton : languageData.detailsButton} */}
                                                                </span>
                                                            </Button>
                                                        </>
                                                    )}
                                                </div>
                                            )
                                        })()}
                                    </CardBody>
                                    {isExpanded && (
                                        <CardFooter 
                                            className="d-flex flex-row justify-content-center align-items-center"
                                            style={{ border: "none", backgroundColor: "transparent" }}
                                        >
                                            <Button 
                                                className="no-focus d-flex justify-content-center align-items-center" 
                                                color="secondary"
                                                onClick={() => setExpandedIndex(null)}
                                            >
                                                <span>
                                                    {languageData.closeButton}
                                                </span>
                                            </Button>
                                        </CardFooter>
                                    )}
                                </Card>
                                {/* {(index === 1 && !isPremiumUser) && (
                                    <p className="my-5 text-center small text-secondary">
                                        {languageData.disclaimer}
                                    </p>
                                )} */}
                            </div>
                        );
                    })}
                    {!searchSigns && (
                        <p className="my-5 text-center small text-secondary">
                            {languageData.disclaimer}
                        </p>
                    )}
                </div>
            )}
        </>
    );
}