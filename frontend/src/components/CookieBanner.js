import React from "react";
import { useLanguage, isMobile } from "../reducers/app";
import { setCookie } from "../scripts/cookieParser";

import {
    Row,
    Col,
    Button
} from "reactstrap";

import { MdCookie, MdClose } from "react-icons/md";

export default function CookieBanner({ visible, setVisible }) {
    const { languageData, loading } = useLanguage("components/cookie-consent");
    
    if (visible && !loading) {
        return(
            <div className="gdpr-cookies-consent p-5 text-center bg-white animated">
                <Row>
                    <Col className="text-right text-muted hoverable">
                        <MdClose 
                            size={isMobile ? 48 : 32}
                            onClick={() => setVisible(false)}
                            style={{ 
                                position: "absolute", 
                                top: 15, 
                                right: 15 
                            }}
                        />
                    </Col>
                </Row>
                <Row>
                    <Col className="d-flex flex-column row-gap-3">
                        <span style={{ color: "var(--body-background)" }}>
                            <MdCookie size={96} />
                        </span>
                        <h3 className="m-0 title text-dark" style={{ letterSpacing: "-1px" }}>
                            {languageData.title}
                        </h3>
                    </Col>
                </Row>
                <Row className="my-4">
                    <Col>
                        <p className={`text-dark${isMobile ? " fs-5 pt-4" : ""}`}>
                            {languageData.description}
                        </p>
                    </Col>
                </Row>
                <Row>
                    <Col className="d-flex flex-column row-gap-3">
                        <Button 
                            color="primary"
                            className="no-focus"
                            {...(isMobile && {
                                style: {
                                    padding: "10px 20px"
                                }
                            })}
                            onClick={() => {
                                setCookie("__ckgdpr", Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10));
                                setVisible(false);
                            }}
                        >
                            {languageData.acceptButton}
                        </Button>
                    </Col>
                </Row>
            </div>
        );
    }
}