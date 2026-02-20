import React from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage, colors } from "../../reducers/app";
import { Helmet } from "react-helmet-async";

import Logo from "../../components/Logo";
import SpinnerLoader from "../../components/SpinnerLoader";

import { 
    Container, 
    Row,
    Col,
    Button
} from "reactstrap";

import { MdError } from "react-icons/md";

export default function PageNotFound() {
    const { languageData, loading } = useLanguage("errors/404");
    const navigate = useNavigate();

    return(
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
                                <MdError className="error-icon" style={{ fontSize: "75px", color: colors.danger }} />
                            </div>
                            <h3
                                className="display-6 text-center"
                                style={{
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    letterSpacing: "-1px"
                                }}
                            >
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
                                        {languageData.subheadline}
                                    </h5>
                                </Col>
                            </Row>
                            <Row className="pt-2">
                                <Col className="text-center">
                                    <Button 
                                        className="my-3 no-focus"
                                        color="primary"
                                        onClick={() => navigate("/")}
                                        style={{
                                            padding: "10px 50px",
                                            borderRadius: "50px",
                                        }}
                                    >
                                        {languageData.homeButton}
                                    </Button>
                                </Col>
                            </Row>
                        </Col>
                    )}
                </Row>
            </Container>
        </>
    );
}