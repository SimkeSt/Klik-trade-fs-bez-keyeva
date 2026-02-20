import React, { useEffect, useState } from "react";
import axios, { useRequestConfig, errorHandler } from "../../../axiosConfig";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { setLocalStorageKey, useLanguage, colors } from "../../../reducers/app";
import { Helmet } from "react-helmet-async";

import Logo from "../../../components/Logo";
import SpinnerLoader from "../../../components/SpinnerLoader";

import { 
    Container, 
    Row,
    Col,
    Button
} from "reactstrap";

import { MdCheckCircle } from "react-icons/md"

export default function PaymentSuccess() {
    const locale = useSelector(state => state.app.locale);
    const [requestOptions, abortRequest] = useRequestConfig();
    const [shouldAutoRedirect, setShouldAutoRedirect] = useState(false);
    const [contentVisible, setContentVisible] = useState(false);
    const [popupModal, setPopupModal] = useState(null);

    const { languageData, loading } = useLanguage("payments/payment-success", contentVisible);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const session_id = sessionStorage.getItem("session_id");

    const navigateAndUpdateCache = () => {
        dispatch(setLocalStorageKey({ csUpdate: "/settings" }));
        navigate("/");
    }

    useEffect(() => {
        let timeoutId;
    
        if (shouldAutoRedirect) {
            timeoutId = setTimeout(() => {
                if (shouldAutoRedirect) {
                    navigateAndUpdateCache();
                }
            }, 10000);
        }
    
        return () => {
            if (timeoutId) {
                clearTimeout(timeoutId);
            }
        };
    }, [shouldAutoRedirect]);

    useEffect(() => {
        if (!session_id) {
            return navigate("/");
        }

        setContentVisible(false);

        axios
            .post(
                `${process.env.API_HOST}/account/payment-success/`, 
                {
                    session_id,
                    locale
                },
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    setContentVisible(true);
                    setShouldAutoRedirect(true);

                    dispatch(setLocalStorageKey({ csUpdate: "/settings" }));
                }
            })
            .catch(error => {
                errorHandler(error, { 
                    modal: setPopupModal, 
                    navigate: navigate 
                });
            })
            .finally(() => sessionStorage.removeItem("session_id"));

        return () => {
            setShouldAutoRedirect(false);
            abortRequest();
        }
    }, []);

    return(
        contentVisible !== null && (
            <>
                <Helmet>
                    {!loading && (
                        <title>{`${languageData.title} | Klik-Trade`}</title>
                    )}
                </Helmet>
                <div className="p-3">
                    <Logo />
                </div>
                <Container className="py-5 text-center">
                    <div className="text-center mb-4">
                        {!loading && (
                            <>
                                <div className="pb-3">
                                    <MdCheckCircle className="success-icon" style={{ fontSize: "60px", color: colors.success }} />
                                </div>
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
                                <h4 className="fw-normal">
                                    {languageData.subheadline}
                                </h4>
                            </>
                        )}
                    </div>
                    <Row className="d-flex justify-content-center pt-2">
                        {(loading || !contentVisible) ? (
                            <SpinnerLoader size="page" />
                        ) : (
                            <Col className="flex-shrink-0" style={{ maxWidth: "450px" }}>
                                <Row>
                                    <Col className="text-center text-muted">
                                        <p>
                                            {languageData.message}
                                        </p>
                                    </Col>
                                </Row>
                                <Row className="pt-2">
                                    <Col className="text-center">
                                        <Button 
                                            className="my-3 no-focus"
                                            color="primary"
                                            onClick={navigateAndUpdateCache}
                                            style={{
                                                padding: "10px 50px",
                                                letterSpacing: "1px",
                                                borderRadius: "50px",
                                            }}
                                        >
                                            {languageData.doneButton}
                                        </Button>
                                    </Col>
                                </Row>
                            </Col>
                        )}
                    </Row>
                </Container>
            </>
        )
    );
}
