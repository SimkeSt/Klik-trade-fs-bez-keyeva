import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { useRequestConfig, errorHandler } from "../../../../axiosConfig";
import { useLanguage, isMobile, colors, inputMaxLengths } from "../../../../reducers/app";

import SpinnerLoader from "../../../../components/SpinnerLoader";

import {
    Button,
    Row,
    Col,
    Form,
    Input,
    Label,
} from "reactstrap";

export default function StepOne({ nextStep, handleFormData, values, setValues, setState }){
    const { languageData, loading } = useLanguage("password-reset/step1");
    const [requestOptions, abortRequest] = useRequestConfig();
    const locale = useSelector(state => state.app.locale);
    const [error, setError] = useState(null);
    const [submitted, setSubmitted] = useState(null);
    const [longWait, setLongWait] = useState(false);
    const navigate = useNavigate();

    const emailRef = useRef(null);

    const { languageData: longWaitData, loading: longWaitLoading } = useLanguage("errors/long-wait", longWait);

    useEffect(() => {
        if (!loading && emailRef && !isMobile) {
            emailRef.current?.focus();
        }

        return () => abortRequest();
    }, [loading]);

    const validateEmail = email => email.match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zAZ]{2,}))$/
    );

    const submitFormData = async (event, kmica = null, count = 30) => {
        event.preventDefault();

        const email = validateEmail(values.email);

        if (!email) {
            setError({ email: languageData.form.errors.invalidEmail });
        } 
        
        else if (values.email.length <= inputMaxLengths.email) {
            setError(null);
            setSubmitted(true);

            axios
                .post(
                    `${process.env.API_HOST}/account/password-reset/step1/`, 
                    {
                        email: values.email,
                        kmica,
                        locale
                    },
                    requestOptions
                )
                .then(response => {                    
                    if (response.status === 200) {
                        if (response.data.kmica) {
                            return setTimeout(() => submitFormData(event, response.data.kmica, count - 1), 3000);
                        }

                        setSubmitted(false);

                        nextStep();
                    }
                })
                .catch(error => {
                    if (error) {
                        if (error.response) {
                            if (error.response.status === 400 && error.response.data.type === "email") {
                                setSubmitted(false);
                                return setError({ email: languageData.form.errors.emailNotFound });
                            }
                            
                            if (error.response.status === 425) {
                                if (count > 0) {
                                    if (count === 25) {
                                        setLongWait(5);
                                    }

                                    else if (count === 20) {
                                        setLongWait(10);
                                    }

                                    return setTimeout(() => submitFormData(event, kmica, count - 1), 3000);
                                }
    
                                setSubmitted(false);
                                return errorHandler(error, setState);
                            }
                        }

                        else if (error.code === "ERR_NETWORK") {
                            setSubmitted(false);
                            return setError({ subheadline: languageData.form.errors.network });
                        }
                    }

                    setSubmitted(false);
                    errorHandler(error, setState);
                });
        }
    }

    return(
        !loading && (
            <>
                <div className="text-center">
                    <h4 style={{ fontWeight: "300" }}>
                        {languageData.subheadline}               
                    </h4>
                    {error?.subheadline && (
                        <p style={{ color: colors.danger }}>
                            {error.subheadline}
                        </p>
                    )}
                </div>
                <Row className="d-flex justify-content-center align-items-center pt-4">
                    <Col className="flex-shrink-0">
                        <Form onSubmit={submitFormData}>
                            <Row className="pb-4">
                                <Col> 
                                    <Label style={error?.email && { className: "error" }}>
                                        {error?.email ?? languageData.form.email.label}
                                        <Input
                                            innerRef={emailRef}
                                            type="text"
                                            name="email"
                                            className="mt-1"
                                            value={values.email}
                                            maxLength={inputMaxLengths.email}
                                            onChange={handleFormData("email")}
                                            onKeyDown={() => {  
                                                if (error) {
                                                    setError(prevState => ({
                                                        ...prevState,
                                                        email: null
                                                    }));
                                                }
                                            }}
                                            placeholder={languageData.form.email.placeholder}
                                            autoComplete="on"
                                            disabled={submitted}
                                        />
                                    </Label>
                                </Col>
                            </Row>
                            <div className="d-flex justify-content-center">
                                {submitted ? (
                                    <SpinnerLoader size="button" color="success" />
                                ) : (
                                    <Button 
                                        type="submit"
                                        className="my-3 text-white no-focus"
                                        color="success" 
                                        style={{
                                            padding: "10px 50px",
                                            letterSpacing: "1px",
                                            borderRadius: "50px",
                                        }}
                                        disabled={values.email.trim().length < 1}
                                    >
                                        {languageData.form.continueButton}
                                    </Button>
                                )}
                            </div>
                        </Form>
                        <p className="d-flex flex-column justify-content-center align-items-center mt-2 mb-4 pb-lg-2 small text-center text-secondary fs-6">
                            {!submitted ? (
                                <span
                                    className="link-primary hoverable"
                                    onClick={() => navigate("/login")}
                                >
                                    {languageData.loginButton}
                                </span>
                            ) : !longWaitLoading && longWaitData[longWait].split("\n").map((line, index) => (
                                <React.Fragment key={index}>
                                    {line}
                                    <br />
                                </React.Fragment>
                            ))}
                        </p>
                    </Col>
                </Row>
            </>
        )
    );
}
