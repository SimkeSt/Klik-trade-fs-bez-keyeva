import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { useRequestConfig, errorHandler } from "../../../../axiosConfig";
import { useLanguage, isMobile, colors } from "../../../../reducers/app";

import SpinnerLoader from "../../../../components/SpinnerLoader";

import {
    Button,
    Row,
    Col,
    Form,
    Input,
} from "reactstrap";

export default function StepTwo({ nextStep, prevStep, values, setValues, setState }){
    const { languageData, loading } = useLanguage("register/step2");
    const [requestOptions, abortRequest] = useRequestConfig();
    const [error, setError] = useState(null);
    const [submitted, setSubmitted] = useState(null);
    const [longWait, setLongWait] = useState(false);
    const [totalSeconds, setTotalSeconds] = useState(299);
    const codeField = useRef(null);

    const { languageData: longWaitData, loading: longWaitLoading } = useLanguage("errors/long-wait", longWait);

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    useEffect(() => {
        let interval = setInterval(() => {
            setTotalSeconds(prevSeconds => {
                if (prevSeconds > 0) {
                    return prevSeconds - 1;
                } else {
                    clearInterval(interval);
                    return prevSeconds; // To prevent negative values
                }
            });
        }, 1000);
    
        return () => clearInterval(interval);
    }, [values.user_identifier]);

    useEffect(() => {
        if (!loading && codeField.current && !isMobile) {
            codeField.current.getElementsByTagName("input")[0].focus();
            window.addEventListener("paste", handlePaste);
        }

        return () => abortRequest();
    }, [loading]);

    const toggleField = (event, cur) => {
        if (!codeField.current) {
            return;
        }

        if (event.which === 8 && cur > 0) {
            if (codeField.current.getElementsByTagName("input")[cur].value.length < 1) {
                codeField.current.getElementsByTagName("input")[cur - 1].focus();
            }
        } else if (cur < 3) {
            if (codeField.current.getElementsByTagName("input")[cur].value.length > 0) {
                codeField.current.getElementsByTagName("input")[cur + 1].focus();
            }
        }
    }

    function handlePaste(event) {
        event.preventDefault();
      
        const pastedText = (event.clipboardData || window.clipboardData).getData("text");
        const inputs = codeField.current.getElementsByTagName("input");
            
        for (let i = 0; i < inputs.length; i++) {
            inputs[i].value = pastedText[i];
        }

        inputs[inputs.length - 1].focus();
    }

    const allFilled = () => {
        if (!codeField.current) {
            return false;
        }
      
        const inputs = codeField.current.getElementsByTagName("input");
        
        for (let i = 0; i < inputs.length; i++) {
            if (inputs[i].value.trim() === "") {
                return false;
            }
        }
      
        return true;
    };       

    const obscureEmail = email => {
        const [name, domain] = email.split('@');

        return `${name[0]}${name[1] ? name[1] : ''}${new Array(name[1] ? name.length - 1 : name.length).join('*')}@${domain}`;
    }

    const submitFormData = (event, count = 30) => {
        event.preventDefault();

        setError(null);
        setSubmitted(true);

        const inputs = Object.values(codeField.current?.getElementsByTagName("input"));
        const verification_code = inputs.map(el => el.value).join('');

        axios
            .post(
                `${process.env.API_HOST}/account/register/step2/`,
                { 
                    verification_code: verification_code,
                    user_identifier: values.user_identifier
                },
                requestOptions
            )
            .then(response => {
                setSubmitted(false);
                
                if (response.status === 200) {
                    setValues(prevState => {
                        return {
                            ...prevState, 
                            uuid: response.data.uuid,
                            verification_code
                        }
                    });
                    nextStep();
                }
            })
            .catch(error => {
                if (error) {
                    if (error.response) {
                        if (error.response.status === 400) {
                            setSubmitted(false);
                            return setError({ label: languageData.form.errors.codeInvalid });
                        }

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
                        return setError({ label: languageData.form.errors.network });
                    }
                }

                setSubmitted(false);
                errorHandler(error, setState);
            });
    }

    const getNewCode = () => {
        setTotalSeconds(null);

        axios
            .post(
                `${process.env.API_HOST}/account/register/step1/`, 
                {
                    username: values.username,
                    email: values.email,
                    locale: values.locale
                },
                requestOptions
            )
            .then(response => {                
                if (response.status === 200) {
                    setTotalSeconds(299);

                    setValues(prevState => {
                        return { 
                            ...prevState, 
                            user_identifier: response.data.user_identifier 
                        }
                    });
                }
            })
            .catch(error => {
                setTotalSeconds(0);

                if (error && error.code === "ERR_NETWORK") {
                    return setError({ subheadline: languageData.form.errors.network });
                }

                errorHandler(error, setState);
            });
    }
    
    return(
        !loading && (
            <>
                <div className="text-center">
                    <h4 style={{fontWeight: "300"}}>
                        {languageData.subheadline}                
                    </h4>
                    <p
                        className="pt-4 pb-2"
                        style={{
                            textAlign: "left",
                            fontWeight: "300"
                        }}
                    >
                        {languageData.text?.beforeEmailInsert}
                        {obscureEmail(values.email)}
                        {languageData.text?.afterEmailInsert}                
                    </p>
                </div>
                <Row className="d-flex justify-content-center align-items-center text-white pt-4">
                    {totalSeconds === null ? (
                        <SpinnerLoader size="page" />
                    ) : (
                        <Col className="flex-shrink-0" style={{ maxWidth: "400px" }}>
                            <Form onSubmit={submitFormData}>
                                <Row className="pb-3">
                                    <Col className="text-center">
                                        <h1 className="display-4" {...totalSeconds === 0 && { style: { color: colors.danger } }}>
                                            {minutes}:{seconds < 10 ? `0${seconds}` : seconds}
                                        </h1>
                                        <p {...error && { style: { color: colors.danger } }}>
                                            {error?.label ?? languageData.form.label}
                                        </p>
                                    </Col>
                                </Row>
                                <div ref={codeField} className="code-field pb-4">
                                    <Row>
                                        <Col>
                                            <Input 
                                                type="text"
                                                name="one"
                                                className="text-center"
                                                onInput={(e) => toggleField(e, 0)}
                                                onKeyDown={(e) => toggleField(e, 0)}
                                                onPaste={handlePaste}
                                                maxLength={1}
                                                disabled={totalSeconds === 0 || submitted}
                                            />
                                        </Col>
                                        <Col>
                                            <Input 
                                                type="text"
                                                name="two"
                                                className="text-center"
                                                onInput={(e) => toggleField(e, 1)}
                                                onKeyDown={(e) => toggleField(e, 1)}
                                                onPaste={handlePaste}
                                                maxLength={1}
                                                disabled={totalSeconds === 0 || submitted}
                                            />
                                        </Col>
                                        <Col>
                                            <Input 
                                                type="text"
                                                name="three"
                                                className="text-center"
                                                onInput={(e) => toggleField(e, 2)}
                                                onKeyDown={(e) => toggleField(e, 2)}
                                                onPaste={handlePaste}
                                                maxLength={1}
                                                disabled={totalSeconds === 0 || submitted}
                                            />
                                        </Col>
                                        <Col>
                                            <Input 
                                                type="text"
                                                name="four"
                                                className="text-center"
                                                onInput={(e) => toggleField(e, 3)}
                                                onKeyDown={(e) => toggleField(e, 3)}
                                                onPaste={handlePaste}
                                                maxLength={1}
                                                disabled={totalSeconds === 0 || submitted}
                                            />
                                        </Col>
                                    </Row>
                                </div>
                                <p className="d-flex flex-column justify-content-center align-items-center text-secondary text-center mt-4 mb-4 pb-lg-2">
                                    {totalSeconds === 0 ? (
                                        languageData.form.errors.codeExpired
                                    ) : (
                                        <>
                                            {!submitted ? (
                                                <span>
                                                    {languageData.noCode.beforeBreak}
                                                    <br />
                                                    {languageData.noCode.afterBreak}
                                                </span>
                                            ) : !longWaitLoading && longWaitData[longWait].split("\n").map((line, index) => (
                                                <React.Fragment key={index}>
                                                    {line}
                                                    <br />
                                                </React.Fragment>
                                            ))}
                                        </>
                                    )}
                                    {totalSeconds === 0 && (
                                        <span 
                                            className="link-primary text-decoration-none hoverable"
                                            onClick={getNewCode}
                                        >
                                            {languageData.getNewCode}
                                        </span>
                                    )}
                                </p>
                                <div className={`d-flex flex-column-reverse flex-sm-row justify-content-${submitted ? "center" : "between"} gap-3 my-3`}>
                                    {submitted ? (
                                        <SpinnerLoader size="button" color="primary" />
                                    ) : (
                                        <>
                                            <Button 
                                                className="text-white"
                                                color="secondary" 
                                                style={{
                                                    padding: "10px 50px",
                                                    borderRadius: "50px",
                                                }}
                                                onClick={prevStep}
                                            >
                                                {languageData.form.backButton}
                                            </Button>
                                            <Button 
                                                type="submit"
                                                className="text-white no-focus"
                                                color="primary" 
                                                style={{
                                                    padding: "10px 50px",
                                                    borderRadius: "50px",
                                                }}
                                                disabled={!allFilled() || totalSeconds === 0}
                                            >
                                                {languageData.form.continueButton}
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </Form>
                        </Col>
                    )}
                </Row>
            </>
        )
    );
}
