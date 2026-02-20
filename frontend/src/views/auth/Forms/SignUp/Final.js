import React from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage, colors } from "../../../../reducers/app";
import { Helmet } from "react-helmet-async";

import SpinnerLoader from "../../../../components/SpinnerLoader";

import { 
    Row,
    Col,
    Button
} from "reactstrap";

import { MdCheckCircle } from "react-icons/md";

export default function RegistrationSuccess() {
    const { languageData, loading } = useLanguage("register/final");
    const navigate = useNavigate();

    return (
        <>
            <Helmet>
                <title>Registration Successful | Klik-Trade</title>
            </Helmet>
            <div className="text-center mb-4">
                {!loading && (
                    <>
                        <div className="pb-3">
                            <MdCheckCircle className="success-icon" style={{ fontSize: "60px", color: colors.success }} />
                        </div>
                        <h3
                            className="display-6 ls-1 text-center"
                            style={{
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis"
                            }}>
                            <strong>
                                {languageData.headline}
                            </strong>
                        </h3>
                    </>
                )}
            </div>
            <Row className="d-flex justify-content-center pt-2">
                {loading ? (
                    <SpinnerLoader size="page" />
                ) : (
                    <Col className="flex-shrink-0" style={{ maxWidth: "450px" }}>
                        <Row>
                            <Col className="text-center">
                                <h5>
                                    {languageData.message}
                                </h5>
                            </Col>
                        </Row>
                        <Row className="pt-2">
                            <Col className="text-center">
                                <Button 
                                    className="my-3 text-white no-focus"
                                    color="primary"
                                    onClick={() => navigate("/login")}
                                    style={{
                                        padding: "10px 50px",
                                        letterSpacing: "1px",
                                        borderRadius: "50px",
                                    }}
                                >
                                    {languageData.loginButton}
                                </Button>
                            </Col>
                        </Row>
                    </Col>
                )}
            </Row>
        </>
    );
}