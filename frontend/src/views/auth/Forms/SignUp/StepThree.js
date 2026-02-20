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

export default function StepThree({ nextStep, values, setState }){
    const { languageData, loading } = useLanguage("register/step3");
    const [requestOptions, abortRequest] = useRequestConfig();
    const [error, setError] = useState(null);
    const [submitted, setSubmitted] = useState(null);
    const [longWait, setLongWait] = useState(false);
    const [termsAgreed, setTermsAgreed] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState({
        first: -1,
        second: -1,
    });
    
    const passwordRef = useRef(null);

    const { languageData: longWaitData, loading: longWaitLoading } = useLanguage("errors/long-wait", longWait);

    useEffect(() => {
        if (!loading && passwordRef && !isMobile) {
            passwordRef.current?.focus();
        }

        return () => abortRequest();
    }, [loading]);

    const submitFormData = (event, count = 30) => {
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
                    `${process.env.API_HOST}/account/register/step3/`, 
                    {
                        ...values,
                        password: password
                    },
                    requestOptions
                )
                .then(response => {
                    setSubmitted(false);
                    
                    if (response.status === 200) {
                        nextStep();
                    }
                })
                .catch(error => {
                    if (error) {
                        if (error.response) {
                            if (error.response.status === 425) {
                                if (count > 0) {
                                    if (count === 25) {
                                        setLongWait(5);
                                    }

                                    else if (count === 20) {
                                        setLongWait(10);
                                    }
                                    
                                    return setTimeout(() => submitFormData(event, count - 1), 3000);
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
                        {languageData.subheadline.beforeUsernameInsert}{values.username}                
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
                                        {error?.password ?? languageData.form.password.label}
                                        <div style={{ position: "relative" }}>
                                            <Input
                                                innerRef={passwordRef}
                                                type={passwordVisible.first ? "text" : "password"}
                                                name="password"
                                                className="mt-1"
                                                placeholder={languageData.form.password.placeholder}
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
                                        {error?.password2 ?? languageData.form.confirmPassword.label}
                                        <div style={{ position: "relative" }}>
                                            <Input
                                                type={passwordVisible.second ? "text" : "password"}
                                                name="password2"
                                                className="mt-1"
                                                placeholder={languageData.form.confirmPassword.placeholder}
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
                            <Row className="pb-4">
                                <div class="d-flex flex-row column-gap-2 align-items-start">
                                    <input
                                        type="checkbox"
                                        className="form-check-input hoverable"
                                        onChange={event => setTermsAgreed(event.target.checked)}
                                        disabled={submitted}
                                    />
                                    <p className="small text-secondary">
                                        {languageData.termsOfUse.text}{" "}
                                        <a 
                                            className="link-primary"
                                            href="/terms-of-use"
                                            target="_blank"
                                        >
                                            {" "}{languageData.termsOfUse.link}
                                        </a>
                                    </p>
                                </div>
                            </Row>
                            <div className="d-flex justify-content-center pb-lg-2 mb-4">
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
                                        disabled={!termsAgreed}
                                    >
                                        {languageData.form.signupButton}
                                    </Button>
                                )}
                            </div>
                        </Form>
                        {(submitted && !longWaitLoading) && (
                            <p className="d-flex flex-column justify-content-center align-items-center mb-4 pb-lg-2 small text-secondary fs-6 text-center">
                                {longWaitData[longWait].split("\n").map((line, index) => (
                                    <React.Fragment key={index}>
                                        {line}
                                        <br />
                                    </React.Fragment>
                                ))}
                            </p>
                        )}
                    </Col>
                </Row>
            </>
        )
    );
}
