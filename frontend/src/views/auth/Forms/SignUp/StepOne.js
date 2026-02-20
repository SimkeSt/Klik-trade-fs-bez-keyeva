import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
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
    const { languageData, loading } = useLanguage("register/step1");
    const [requestOptions, abortRequest] = useRequestConfig();
    const [error, setError] = useState(null);
    const [submitted, setSubmitted] = useState(null);
    const locale = useSelector(state => state.app.locale);
    const navigate = useNavigate();

    const usernameRef = useRef(null);
    const emailRef = useRef(null);

    useEffect(() => {
        if (!loading && usernameRef && !isMobile) {
            usernameRef.current?.focus();
        }

        return () => abortRequest();
    }, [loading]);

    const validateUsername = name => name.match(/^[a-zA-Z0-9_\-]+$/);

    const validateEmail = email => email.match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    );

    const submitFormData = async event => {
        event.preventDefault();
        
        const username = validateUsername(values.username);
        const email = validateEmail(values.email);

        if (!username || !email) {
            if (!username && !email) {
                setError({
                    username: languageData.form.errors.invalidUsername,
                    email: languageData.form.errors.invalidEmail
                });
            }

            else if (!username) {
                setError({ username: languageData.form.errors.invalidUsername });
            }

            else {
                setError({ email: languageData.form.errors.invalidEmail });
            }
        }

        else if (values.username.length <= inputMaxLengths.username && values.email.length <= inputMaxLengths.email) {
            setError(null);
            setSubmitted(true);

            axios
                .post(
                    `${process.env.API_HOST}/account/register/step1/`, 
                    {
                        username: values.username,
                        email: values.email,
                        locale
                    },
                    requestOptions
                )
                .then(response => {
                    setSubmitted(false);
                    
                    if (response.status === 200) {
                        setValues(prevState => {
                            return { 
                                ...prevState, 
                                user_identifier: response.data.user_identifier,
                                locale: locale
                            }
                        });
                        nextStep();
                    }
                })
                .catch(error => {
                    setSubmitted(false);

                    if (error) {
                        if (error.response && error.response.status === 400) {
                            const type = error.response.data.type;

                            if (type === "username" || type === "email") {
                                if (type === "username" && type === "email") {
                                    return setError({ 
                                        username: languageData.form.errors.usernameExists,
                                        email: languageData.form.errors.emailExists
                                    });
                                } 
                                
                                else if (type === "username") {
                                    return setError({ username: languageData.form.errors.usernameExists });
                                } 
                                
                                else {
                                    return setError({ email: languageData.form.errors.emailExists });
                                }
                            }
                        }

                        else if (error.code === "ERR_NETWORK") {
                            return setError({ subheadline: languageData.form.errors.network });
                        }
                    }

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
                        <p style={{ color: colors.danger }}>{error.subheadline}</p>
                    )}
                </div>
                <Row className="d-flex justify-content-center align-items-center pt-4">
                    <Col className="flex-shrink-0">
                        <Form onSubmit={submitFormData}>
                            <Row className="pb-4">
                                <Col>
                                    <Label {...error?.username && { className: "error" }}>
                                        {error?.username ?? languageData.form.username.label}
                                        <Input
                                            innerRef={usernameRef}
                                            type="text"
                                            name="username"
                                            className="mt-1"
                                            value={values.username}
                                            maxLength={inputMaxLengths.username}
                                            onChange={handleFormData("username")}
                                            onKeyDown={event => {
                                                if (event.key === "Enter" && values.username.trim().length > 0 && values.email.trim().length === 0) {
                                                    event.preventDefault();
                                                    emailRef.current.focus();
                                                }    
                                                if (error) {
                                                    setError(prevState => ({
                                                        ...prevState,
                                                        username: null
                                                    }));
                                                }
                                            }}
                                            placeholder={languageData.form.username.placeholder}
                                            autoComplete="on"
                                            disabled={submitted}
                                        />
                                    </Label>
                                </Col>
                            </Row>
                            <Row className="pb-4">
                                <Col> 
                                    <Label {...error?.email && { className: "error" }}>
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
                                        className="my-3 text-white"
                                        color="success" 
                                        style={{
                                            padding: "10px 50px",
                                            letterSpacing: "1px",
                                            borderRadius: "50px",
                                        }}
                                        disabled={values.username.trim().length < 1 || values.email.trim().length < 1}
                                    >
                                        {languageData.form.continueButton}
                                    </Button>
                                )}
                            </div>
                        </Form>
                        {!submitted && (
                            <>
                                <div className="d-flex flex-column justify-content-center align-items-center mb-4 pb-lg-2">
                                    <p className="small text-secondary">
                                        {languageData.yesAccount}
                                    </p>
                                    <p 
                                        className="fs-6 mt-2 link-primary hoverable"
                                        onClick={() => navigate("/login")}
                                    >
                                        {languageData.loginButton}
                                    </p>
                                </div>
                                <p className="text-center small text-secondary">
                                    {languageData.termsOfUse.text}
                                    <a 
                                        className="d-flex justify-content-center align-items-center small text-secondary"
                                        href="/terms-of-use"
                                        target="_blank"
                                        style={{ textDecoration: "underline" }}
                                    >
                                        {languageData.termsOfUse.link}
                                    </a>
                                </p>
                            </>
                        )}
                    </Col>
                </Row>
            </>
        )
    );
}
