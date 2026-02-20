import React, { useState } from "react";
import axios, { useRequestConfig } from "../../../axiosConfig";
import { setCookie } from "../../../scripts/cookieParser";
import { isMobile } from "../../../reducers/app";

import SpinnerLoader from "../../../components/SpinnerLoader";

import {
    Container,
    Collapse,
    Row,
    Col,
    Form,
    Button,
    FormGroup
} from "reactstrap";

export default function SubscribeNotify() {
    const [requestOptions, abortRequest] = useRequestConfig();
    const [responseLoading, setResponseLoading] = useState(null);
    const [responseMessage, setResponseMessage] = useState(null);
    const [submitted, setSubmitted] = useState(false);
    const [email, setEmail] = useState("");

    const validateEmail = email => email.match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    );

    const handleSubmit = event => {
        event.preventDefault();

        setSubmitted(true);
        setResponseLoading(true);

        axios
            .post(
                `${process.env.API_HOST}/blog/subscribe/`,
                { email },
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    setCookie("blog:sub-mail-sent", Date.now());
                    setResponseMessage(response.data.message);
                }
            })
            .catch(() => {
                setResponseMessage("Something went wrong. Please try again later");
                setSubmitted(false);
            })
            .finally(() => setResponseLoading(false));

        return () => abortRequest();
    }
    return(
        <Collapse 
            isOpen={responseLoading !== 0}
            className="row-collapsing"
        >
            <aside className="section section-lg bg-black" style={{ marginTop: 100, minHeight: 375 }}>
                <Container className="p-3">
                    <Row className="justify-content-center align-items-center row-gap-4">
                        <Col 
                            className="d-flex justify-content-center" 
                            {...(submitted && { className: "fade-away" })}
                            {...(responseLoading !== null && { style: { opacity: 1 } })}
                        >
                            <h4 
                                className="display-4 text-white" 
                                style={{ textAlign: (isMobile || responseLoading !== null) ? "center" : "left" }}
                            >
                                <strong>
                                    {responseLoading !== null ? (
                                        responseLoading ? (
                                            <>
                                                Please wait...
                                                <br/><br/>
                                            </>
                                        ) : responseMessage
                                    ) : "Be the first to know about our newest articles"}
                                </strong>
                            </h4>
                        </Col>
                        <Col 
                            xs={12}
                            md={6}
                            className="d-flex flex-row column-gap-4 justify-content-center align-items-center"
                        >
                            {submitted ? (
                                <>
                                    {!responseMessage ? (
                                        <SpinnerLoader size="5em" color="white" />
                                    ) : (
                                        <Button
                                            className="btn-light text-black"
                                            size="lg"
                                            style={{
                                                padding: "15px 35px",
                                                borderRadius: "50px"
                                            }}
                                            onClick={() => setResponseLoading(0)}
                                        >
                                            <h3 className="m-0">
                                                Done
                                            </h3>
                                        </Button>
                                    )}
                                </>
                            ) : (
                                <Form onSubmit={handleSubmit}>
                                    <FormGroup className="d-flex justify-content-between align-items-center">
                                        <input
                                            type="text"
                                            value={email}
                                            onChange={event => setEmail(event.target.value)}
                                            placeholder="Enter your email here"
                                            disabled={submitted}
                                            style={{
                                                width: "280px",
                                                height: "50px",
                                                outline: "none",
                                                border: "none",
                                                borderBottom: "1px solid var(--border-color)",
                                                ...(email.trim().length > 0 && {
                                                    borderBottom: `1px solid var(${validateEmail(email) ? "--primary" : "--danger"})`
                                                }),
                                                color: "#ffffff",
                                                backgroundColor: "transparent",
                                            }}
                                        />
                                            <Button
                                                type="submit"
                                                className="btn-light text-black"
                                                style={{
                                                    padding: "10px 25px",
                                                    borderRadius: "50px"
                                                }}
                                                disabled={!validateEmail(email)}
                                            >
                                                Join
                                            </Button>
                                    </FormGroup>
                                </Form>
                            )}
                        </Col>
                    </Row>
                </Container>
            </aside>
        </Collapse>
    );
}