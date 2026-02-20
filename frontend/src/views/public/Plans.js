import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios, { useRequestConfig, errorHandler } from "../../axiosConfig";
import { useSelector } from "react-redux";
import { loadStripe } from "@stripe/stripe-js";
import { useLanguage, useSSRHydrate, colors, isMobile } from "../../reducers/app";
import format from "../../scripts/formatter";
import { Helmet } from "react-helmet-async";

import NavBar from "../../components/NavBar";
import PopupModal from "../../components/PopupModal";
import SpinnerLoader from "../../components/SpinnerLoader";
import Footer from "../../components/Footer";

import {
    Button,
    Container,
    Card,
    CardBody,
    CardText,
    CardTitle,
    Row,
    Col
} from "reactstrap";

import { BsCheckCircleFill } from "react-icons/bs";

export default function Plans() {
    const { languageData, loading } = useLanguage("payments/plans");
    const [requestOptions, abortRequest] = useRequestConfig();
    const user = useSelector(state => state.auth.user);
    const locale = useSelector(state => state.app.locale);
    const [popupModal, setPopupModal] = useState(null);
    const [contentVisible, setContentVisible] = useState(true);
    const [showSubheadline, setShowSubheadline] = useState(false);
    const [currency, setCurrency] = useState(null);
    const [coefficient, setCoefficient] = useState(1);
    const [plans, setPlans] = useState(null);
    // za testiralje
    // const [plans, setPlans] = useState([
    //     {
    //         duration: 1,
    //         price: 9.99
    //     },
    //     {
    //         duration: 6,
    //         price: 24.99
    //     },
    //     {
    //         duration: 12,
    //         price: 89.99
    //     },
    // ]);
    const [plan, setPlan] = useState(null);
    const [checkoutButtonText, setCheckoutButtonText] = useState(null);

    const navigate = useNavigate();

    const { languageData: subheadlineData, loading: subheadlineLoading } = useLanguage("payments/plans/subheadline", showSubheadline);

    useSSRHydrate(plans);

    useEffect(() => {
        if (languageData) {
            if (!user) {
                setShowSubheadline(true);
            }

            setCheckoutButtonText(languageData.checkout.checkoutButton);

            axios
                .get(
                    !user ? (
                        `${process.env.API_HOST}/plans/`
                    ) : (
                        `${process.env.API_HOST}/account/plans/`
                    ),
                    requestOptions
                )
                .then(response => {
                    if (response.status === 200) {
                        setCoefficient(response.data.koeficijent);

                        let plans_array = [...response.data.plans];
                        const cheapestPlan = response.data.plans.sort((a, b) => a.duration < b.duration)[0];

                        if (isMobile) {
                            plans_array = plans_array.sort((a, b) => (a.duration === 12 ? -1 : b.duration === 12 ? 1 : 0));
                        } else {
                            const index12 = plans_array.findIndex(plan => plan.duration === 12);
                            if (index12 !== -1) {
                                const [plan12] = plans_array.splice(index12, 1);
                                plans_array.splice(1, 0, plan12);
                            }
                        }
    
                        setPlans(plans_array.map(plan => {
                            let savings = 0;

                            if (plan.duration && plan.duration > 1) {
                                const totalCostForDuration = cheapestPlan.price * plan.duration;
                                savings = ((totalCostForDuration - plan.price) / totalCostForDuration) * 100;
                            }

                            return {
                                ...plan,
                                ...(plan.duration > cheapestPlan.duration && {
                                    savings: 
                                        ((locale === "de" || locale === "tr")) ? (
                                            `${Math.abs(savings.toFixed(1))}% ${languageData.card.saveLabel}!`
                                        ) : (
                                            `${languageData.card.saveLabel} ${Math.abs(savings.toFixed(1))}%!`
                                        )
                                })
                            }
                        }));
                    }
                })
                .catch(error => errorHandler(error, { 
                    modal: setPopupModal, 
                    navigate: navigate 
                }));
        }

        return () => abortRequest();
    }, [languageData]);

    useEffect(() => {
        if (plans) {
            if (!user) {
                return setCurrency({
                    code: "USD",
                    rate: 1.0
                });
            }

            axios
                .get(
                    `${process.env.API_HOST}/account/currency-rate/`,
                    requestOptions
                )
                .then(response => setCurrency(response.data))
                .catch(error => errorHandler(error, {
                    modal: setPopupModal,
                    navigate: navigate
                }));
        }
    }, [plans]);

    const handleCheckout = async () => {
        setCheckoutButtonText(languageData.checkout.processingButton);

        try {
            const response = await axios.post(
                `${process.env.API_HOST}/account/api/checkout-session/${plan.id}/`, 
                {
                    plan: languageData.checkout.durations[plan.duration],
                    price: plan.price * coefficient * currency.rate,
                    amount: format.price(plan.price * coefficient, currency, locale),
                    currency,
                    locale
                },
                requestOptions
            );
      
            const data = response.data;

            sessionStorage.setItem("session_id", data.sessionId);
      
            // Redirect to Stripe checkout
            const stripe = await loadStripe(data.stripeKey);
            const result = await stripe.redirectToCheckout({
                sessionId: data.sessionId,
            });

            setCheckoutButtonText(languageData.checkout.checkoutButton);
      
            if (result.error) {
                console.error("Stripe checkout error:", result.error);
                setPopupModal({
                    path: "errors/checkout",
                    action: null,
                    actionButtonColor: "primary"
                });
            }
        } catch(error) {
            console.error("Checkout error:", error);
            setCheckoutButtonText(languageData.checkout.checkoutButton);
            setPopupModal({
                path: "errors/checkout",
                action: null,
                actionButtonColor: "primary"
            });
        }
    }

    return(
        <>
            <Helmet>
                {!loading && (
                    <title>{`${languageData.title} | Klik-Trade`}</title>
                )}
            </Helmet>
            {popupModal && (
                <PopupModal 
                    data={popupModal} 
                    setData={setPopupModal}
                />
            )}
            <NavBar setContentVisible={setContentVisible} />
            <main  {...(!contentVisible && { className: "d-none" })}>
                <Container className="px-3 my-5">
                    <div className="text-center">
                        {!loading && (
                            <>
                                <h3
                                    className="display-6 text-center"
                                    style={{
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        letterSpacing: "-1px"
                                    }}>
                                    <strong>
                                        {languageData.headline}
                                    </strong>
                                </h3>
                                {!subheadlineLoading && (
                                    <div className="animated">
                                        <p>
                                            {subheadlineData.text}
                                        </p>
                                        <Button
                                            className="mt-4 mb-5"
                                            size="md"
                                            color="info"
                                            href="/register"
                                            style={{
                                                padding: "10px 20px",
                                                borderRadius: "50px",
                                                color: "var(--default)"
                                            }}
                                        >
                                            {subheadlineData.getStartedButton}
                                        </Button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                    <Row className="d-flex justify-content-center py-5">
                        {(loading || !currency) ? (
                            <SpinnerLoader size="page" />
                        ) : (
                            plan ? (
                                <Col className="flex-shrink-0" style={{ maxWidth: "450px" }}>
                                    <Row className="mb-3 text-center">
                                        <Col>
                                            <h4 style={{ fontWeight: "300", textAlign: "left" }}>
                                                {languageData.checkout.title}
                                            </h4>
                                        </Col>
                                    </Row>
                                    <Row className="mb-2">
                                        <Col>
                                            <p>
                                                {languageData.checkout.selectedPlan}: 
                                                <strong>
                                                    {" "}{languageData.checkout.durations[plan.duration]}
                                                </strong>
                                            </p>
                                        </Col>
                                    </Row>
                                    <Row className="mb-4">
                                        <Col>
                                            <p>
                                                {languageData.checkout.planPrice}: 
                                                <strong>
                                                    {" "}{format.price(plan.price * coefficient, currency, locale)}
                                                </strong>
                                            </p>
                                        </Col>
                                    </Row>
                                    <div className="d-flex justify-content-between">
                                        <Button 
                                            className="my-3"
                                            size="md" 
                                            color="secondary" 
                                            onClick={() => setPlan(null)}
                                        >
                                            {languageData.checkout.backButton}
                                        </Button>
                                        <Button
                                            className="my-3"
                                            size="md"
                                            color="success" 
                                            onClick={handleCheckout}
                                            disabled={checkoutButtonText === languageData.checkout.processingButton}
                                        >
                                            {checkoutButtonText}
                                        </Button>
                                    </div>
                                </Col>
                            ) : (
                                <>
                                    {plans.map((plan, index) => (
                                        <Col  
                                            key={index}
                                            xl={3}
                                            lg={4}
                                            md={5}
                                            className="mb-4"
                                        >
                                            <Card 
                                                className="plans h-100"
                                                {...(plan.duration === 12 && {
                                                    style: {
                                                        overflow: "visible",
                                                        ...(!isMobile && {
                                                            marginTop: -25
                                                        })
                                                    }
                                                })}
                                            >
                                                {plan.duration === 12 && (
                                                    <p className="mp-badge">
                                                        {languageData.card.mostPopularBadge}
                                                    </p>
                                                )}
                                                <CardBody
                                                    {...(isMobile ? {
                                                        className: "d-flex justify-content-between align-items-center"
                                                    } : {
                                                        className: "text-center"
                                                    })}
                                                >
                                                    <div className="d-flex flex-column">
                                                        <CardTitle className={isMobile ? "m-0" : "mb-5"}>
                                                            <h5 className="mb-1 text-secondary">
                                                                {languageData.checkout.durations[plan.duration]}
                                                            </h5>
                                                        </CardTitle>
                                                        {coefficient < 1 && (
                                                            <CardText className={"m-0" + (isMobile ? " mt-3" : "")}>
                                                                <p
                                                                    className={"m-0 fw-bold" + (isMobile ? " small" : "")}
                                                                    style={{ textDecoration: "line-through", color: "var(--secondary)" }}
                                                                >
                                                                    {format.price(plan.price, currency, locale)}
                                                                </p>
                                                            </CardText>
                                                        )}
                                                        {(() => {
                                                            const formattedPrice = format.price(plan.price * coefficient, currency, locale);
                                                            const [currencySymbol, amount] = formattedPrice.match(/([^0-9]+)([0-9.]+)/).slice(1);
                                                            
                                                            const Price = () => (
                                                                <>
                                                                    <span
                                                                        className="fw-light"
                                                                        style={{ 
                                                                            verticalAlign: isMobile ? "baseline" : "super",
                                                                            marginRight: 5, 
                                                                            fontSize: isMobile ? "1rem" : "1.5rem" 
                                                                        }}
                                                                    >
                                                                        {currencySymbol}
                                                                    </span>
                                                                    <span>
                                                                        {amount}
                                                                    </span>
                                                                </>
                                                            );
                                                            return(
                                                                plan.duration === 12 ? (
                                                                    <h1 className="display-5 fw-bold">
                                                                        <Price />
                                                                    </h1>
                                                                ) : (
                                                                    <h2 className="display-6">
                                                                        <Price />
                                                                    </h2>
                                                                )
                                                            );
                                                        })()}
                                                    </div>
                                                    <div {...(isMobile && {
                                                        className: "d-flex flex-column-reverse align-items-center small row-gap-2"
                                                    })}>
                                                        {plan.savings && (
                                                            <CardText {...(!user && { className: "my-4" })}>
                                                                {plan.savings}
                                                            </CardText>
                                                        )}
                                                        {user && (
                                                            <Button
                                                                size="md"
                                                                color="success"
                                                                {...(!isMobile && {
                                                                    className: "my-4"
                                                                })}
                                                                onClick={() => setPlan(plans[index])}
                                                            >
                                                                {languageData.card.subscribeButton}
                                                            </Button>
                                                        )}
                                                    </div>
                                                </CardBody>
                                            </Card>
                                        </Col>
                                    ))}
                                    <Row className="mt-5">
                                        <Col className="text-center">
                                            <h4>
                                                {languageData.benefits.title}
                                            </h4>
                                        </Col>
                                    </Row>
                                    <Row className="flex-column flex-xl-row mt-4">
                                        {languageData.benefits.list.map((benefit, index) => (
                                            <Col 
                                                key={index}
                                                className="d-flex flex-row flex-xl-column justify-content-center align-items-center gap-2 mb-3"
                                            >
                                                <BsCheckCircleFill size={24} color={colors.primary} />
                                                <p className="m-0">
                                                    {" "}{benefit}
                                                </p>
                                            </Col>
                                        ))}
                                    </Row>
                                </>
                            )
                        )}
                    </Row>
                </Container>
            </main>
            {contentVisible && (
                <Footer />
            )}
        </>
    );
}
