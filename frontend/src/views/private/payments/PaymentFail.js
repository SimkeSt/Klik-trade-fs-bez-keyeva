import React, { useState, useEffect } from "react";
import axios, { useRequestConfig, errorHandler } from "../../../axiosConfig";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useLanguage, colors } from "../../../reducers/app";
import { Helmet } from "react-helmet-async";

import Logo from "../../../components/Logo";
import SpinnerLoader from "../../../components/SpinnerLoader";

import { 
    Container, 
    Row,
    Col,
    Button
} from "reactstrap";

import { MdError } from "react-icons/md"

export default function PaymentFail() {
    const locale = useSelector(state => state.app.locale);
    const [requestOptions, abortRequest] = useRequestConfig();
    const [contentVisible, setContentVisible] = useState(false);
    const [popupModal, setPopupModal] = useState(null);

    const { languageData, loading } = useLanguage("payments/payment-fail", contentVisible);

    const navigate = useNavigate();

    const session_id = sessionStorage.getItem("session_id");

    useEffect(() => {
        if (!session_id) {
            return navigate("/");
        }

        setContentVisible(false);

        axios
            .post(
                `${process.env.API_HOST}/account/payment-fail/`, 
                {
                    session_id,
                    locale
                },
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    setContentVisible(true);
                }
            })
            .catch(error => {
                errorHandler(error, { 
                    modal: setPopupModal, 
                    navigate: navigate 
                });
            })
            .finally(() => sessionStorage.removeItem("session_id"));

        return () => abortRequest();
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
                                    <MdError className="error-icon" style={{ fontSize: "60px", color: colors.danger }} />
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
                            </>
                        )}
                    </div>
                    <Row className="d-flex justify-content-center pt-2">
                        {(loading || !contentVisible) ? (
                            <SpinnerLoader size="page" />
                        ) : (
                            <Col className="flex-shrink-0" style={{ maxWidth: "450px" }}>
                                <Row>
                                    <Col className="text-center">
                                        <h5>
                                            {languageData.subheadline}
                                        </h5>
                                    </Col>
                                </Row>
                                <Row className="pt-2">
                                    <Col className="text-center">
                                        <Button 
                                            className="my-3 no-focus"
                                            color="primary"
                                            onClick={() => navigate("/plans")}
                                            style={{
                                                padding: "10px 50px",
                                                borderRadius: "50px",
                                            }}
                                        >
                                            {languageData.backButton}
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
