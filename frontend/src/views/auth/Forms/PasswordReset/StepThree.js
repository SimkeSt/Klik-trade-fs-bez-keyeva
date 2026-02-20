import React, { useState, useEffect, useRef } from "react";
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
    UncontrolledTooltip
} from "reactstrap";

import { BsEye, BsEyeSlash } from "react-icons/bs";

export default function StepThree({ uuid, setStep, setState }){
    const [requestOptions, abortRequest] = useRequestConfig();
    const [contentVisible, setContentVisible] = useState(false);
    const [error, setError] = useState(null);
    const [submitted, setSubmitted] = useState(null);
    const [passwordVisible, setPasswordVisible] = useState({
        first: -1,
        second: -1,
    });
    
    const passwordRef = useRef(null);

    const { languageData, loading } = useLanguage("password-reset/step3", contentVisible);

    useEffect(() => {
        axios
            .post(
                `${process.env.API_HOST}/account/password-reset/step2/`, 
                {
                    uuid
                },
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    setContentVisible(true);
                }
            })
            .catch(error => errorHandler(error, setState));

        return () => abortRequest();
    }, []);

    useEffect(() => {
        if (!loading && passwordRef && !isMobile) {
            passwordRef.current?.focus();
        }
    }, [loading]);

    const submitFormData = event => {
        event.preventDefault();

        const password = event.target.password.value;
        const password2 = event.target.password2.value;

        if (password.length < 1) {
            setError({ password: languageData.form.errors.passwordEmpty });
        } 

        else if (password.length < 8) {
            setError({ password: languageData.form.errors.passwordNoCharacter });
        } 

        else if (!password.match(/\d/)) {
            setError({ password: languageData.form.errors.passwordNoNumber });
        } 

        else if (!password.match(/[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/)) {
            setError({ password: languageData.form.errors.passwordNoSpecialCharacter });
        } 

        else if (password2.length < 1) {
            setError({ password2: languageData.form.errors.confirmPasswordEmpty });
        } 

        else if (password2 !== password) {
            setError({ password2: languageData.form.errors.passwordsNoMatch });
        }

        else if (password.length <= inputMaxLengths.password) {
            setError(null);
            setSubmitted(true)

            axios
                .post(
                    `${process.env.API_HOST}/account/password-reset/step3/`,
                    {
                        uuid,
                        password
                    },
                    requestOptions
                )
                .then(response => {
                    setSubmitted(false);
                    
                    if (response.status === 200) {
                        setState.navigate("/login");
                    }
                })
                .catch(error => {
                    setSubmitted(false)

                    if (error && error.code === "ERR_NETWORK") {
                        return setError({ subheadline: languageData.form.errors.network });
                    }

                    errorHandler(error, setState);
                });
        }
    }
    return(
        (contentVisible && !loading) && (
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
                    <Col className="flex-shrink-0" style={{ maxWidth: "350px" }}>
                        <Form onSubmit={submitFormData}>
                            <Row className="pb-4">
                                <Col>
                                    <Label {...error?.password && { className: "error" }}>
                                        {error?.password ?? languageData.form.newPassword.label}
                                        <div style={{ position: "relative" }}>
                                            <Input
                                                innerRef={passwordRef}
                                                type={passwordVisible.first ? "text" : "password"}
                                                name="password"
                                                className="mt-1"
                                                placeholder={languageData.form.newPassword.placeholder}
                                                onChange={event => {
                                                    if (event.target.value.length === 0) {
                                                        return setPasswordVisible(prevState => {
                                                            return {
                                                                ...prevState,
                                                                first: -1
                                                            }
                                                        });
                                                    }

                                                    if (passwordVisible.first === -1 && event.target.value.length > 0) {
                                                        setPasswordVisible(prevState => {
                                                            return {
                                                                ...prevState,
                                                                first: 0
                                                            }
                                                        });
                                                    }
                                                }}
                                                maxLength={inputMaxLengths.password}
                                                disabled={submitted}
                                            />
                                            {passwordVisible.first !== -1 && (
                                                <span
                                                    className="password-eye _0_"
                                                    {...(submitted && { style: { display: "none" } })}
                                                    onClick={() => setPasswordVisible(prevState => {
                                                        return {
                                                            ...prevState,
                                                            first: !prevState.first
                                                        }
                                                    })}
                                                >
                                                    {passwordVisible.first ? <BsEye /> : <BsEyeSlash />}
                                                    <UncontrolledTooltip
                                                        target=".password-eye._0_"
                                                        placement="right"
                                                        {...((isMobile || submitted) && {
                                                            isOpen: false
                                                        })}
                                                    >
                                                        {passwordVisible.first ? languageData.form.tooltip.hidePassword : languageData.form.tooltip.showPassword}
                                                    </UncontrolledTooltip>
                                                </span>
                                            )}
                                        </div>
                                    </Label>
                                </Col>
                            </Row>
                            <Row className="pb-4">
                                <Col>
                                    <Label {...error?.password2 && { className: "error" }}>
                                        {error?.password2 ?? languageData.form.confirmNewPassword.label}
                                        <div style={{ position: "relative" }}>
                                            <Input
                                                type={passwordVisible.second ? "text" : "password"}
                                                name="password2"
                                                className="mt-1"
                                                placeholder={languageData.form.confirmNewPassword.placeholder}
                                                onChange={event => {
                                                    if (event.target.value.length === 0) {
                                                        return setPasswordVisible(prevState => {
                                                            return {
                                                                ...prevState,
                                                                second: -1
                                                            }
                                                        });
                                                    }

                                                    if (passwordVisible.second === -1 && event.target.value.length > 0) {
                                                        setPasswordVisible(prevState => {
                                                            return {
                                                                ...prevState,
                                                                second: 0
                                                            }
                                                        });
                                                    }
                                                }}
                                                maxLength={inputMaxLengths.password}
                                                disabled={submitted}
                                            />
                                            {passwordVisible.second !== -1 && (
                                                <span
                                                    className="password-eye _1_"
                                                    {...(submitted && { style: { display: "none" } })}
                                                    onClick={() => setPasswordVisible(prevState => {
                                                        return {
                                                            ...prevState,
                                                            second: !prevState.second
                                                        }
                                                    })}
                                                >
                                                    {passwordVisible.second ? <BsEye /> : <BsEyeSlash />}
                                                    <UncontrolledTooltip
                                                        target=".password-eye._1_"
                                                        placement="right"
                                                        {...((isMobile || submitted) && {
                                                            isOpen: false
                                                        })}
                                                    >
                                                        {passwordVisible.second ? languageData.form.tooltip.hidePassword : languageData.form.tooltip.showPassword}
                                                    </UncontrolledTooltip>
                                                </span>
                                            )}
                                        </div>
                                    </Label>
                                </Col>
                            </Row>
                            <div className="d-flex justify-content-center pb-lg-2 mb-4">
                                {submitted ? (
                                    <SpinnerLoader size="button" color="success" />
                                ) : (
                                    <Button 
                                        type="submit"
                                        className="my-3"
                                        size="md" 
                                        color="primary" 
                                        style={{
                                            padding: "10px 50px",
                                            letterSpacing: "1px",
                                            borderRadius: "50px",
                                        }}
                                    >
                                        {languageData.form.doneButton}
                                    </Button>
                                )}
                            </div>
                        </Form>
                    </Col>
                </Row>
            </>
        )
    );
}
