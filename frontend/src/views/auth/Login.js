import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { connect } from "react-redux";
import { errorHandler } from "../../axiosConfig";
import { login } from "../../actions/auth";
import { useLanguage, isMobile, colors, inputMaxLengths } from "../../reducers/app";
import { Helmet } from "react-helmet-async";

import Logo from "../../components/Logo";

import SpinnerLoader from "../../components/SpinnerLoader";

import {
    Container,
    Row,
    Col,
    Form,
    Input,
    Label,
    Button,
    UncontrolledTooltip
} from "reactstrap";

import { BsEye, BsEyeSlash } from "react-icons/bs";

import PopupModal from "../../components/PopupModal";

const Login = ({ login }) => {
    const { languageData, loading } = useLanguage("login");
    const [popupModal, setPopupModal] = useState(null);
    const [animate, setAnimate] = useState(true);
    const [error, setError] = useState(null);
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [submitted, setSubmitted] = useState(null);
    const [formData, setFormData] = useState({
        username: "",
        password: ""
    });
        
    const usernameRef = useRef();
    const passwordRef = useRef();

    const navigate = useNavigate();
    
    useEffect(() => {
        if (!loading) {
            setTimeout(() => {
                setAnimate(false);
            }, 400);

            if (usernameRef && !isMobile) {
                usernameRef.current?.focus();
            }
        }
    }, [loading]);

    const handleChange = event => {
        if (error) {
            setError(prevState => ({
                ...prevState,
                [event.target.name]: null
            }));
        }
        
        setFormData(prevState => ({
            ...prevState, 
            [event.target.name]: event.target.value
        }));
    }

    const handleSubmit = async event => {
        event.preventDefault();

        const { username, password } = formData;

        if (username.length > inputMaxLengths.username || password.length > inputMaxLengths.password) {
            return;
        }

        setError(null);
        setSubmitted(true);
        
        try {
            await login(username, password);
        } catch(error) {
            setSubmitted(false);

            if (error) {
                if (error.response && error.response.status === 401) {
                    return setError({ subheadline: languageData.form.errors.invalidCredentials });
                }
    
                else if (error.code === "ERR_NETWORK") {
                    return setError({ subheadline: languageData.form.errors.network });
                } 
            }

            errorHandler(error, { modal: setPopupModal, navigate: navigate });
        }
    }    
    
    return(
        <>
            <Helmet>
                {!loading && (
                    <title>{`${languageData.title} | Klik-Trade`}</title>
                )}
            </Helmet>
            {popupModal && (
                <PopupModal 
                    data={popupModal} 
                    setData={setPopupModal}
                />
            )}
            <div className="p-3">
                <Logo />
            </div>
            <Container className={`px-3 py-5 text-lg-start ${animate ? "animated fadeIn" : ""} `}>
                <div className="text-center">
                    {!loading && (
                        <>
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
                            <h4 style={{fontWeight: "300"}}>
                                {languageData.subheadline}
                            </h4>
                            {error?.subheadline && (
                                <p style={{ color: colors.danger }}>
                                    {error.subheadline}
                                </p>
                            )}
                        </>
                    )}
                </div>
                <Row className="d-flex justify-content-center align-items-center pt-4">
                    {loading ? (
                        <SpinnerLoader size="page" />
                    ) : (
                        <Col className="flex-shrink-0" style={{ maxWidth: "350px" }}>
                            <Form onSubmit={handleSubmit}>
                                <Row className="pb-4">
                                    <Col>
                                        <Label {...error?.username && { className: "error" }}>
                                            {error?.username ?? languageData.form.username.label}
                                            <Input
                                                innerRef={usernameRef}
                                                type="text"
                                                name="username"
                                                className="mt-1"
                                                value={formData.username}
                                                maxLength={inputMaxLengths.username}
                                                onChange={handleChange}
                                                onKeyDown={event => {
                                                    if (event.key === "Enter" && formData.username.trim().length > 0 && formData.password.trim().length === 0) {
                                                        event.preventDefault();
                                                        passwordRef.current.focus();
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
                                        <Label {...error?.password && { className: "error" }}>
                                            {error?.password ?? languageData.form.password.label}
                                            <div style={{ position: "relative" }}>
                                                <Input
                                                    innerRef={passwordRef}
                                                    type={passwordVisible ? "text" : "password"}
                                                    name="password"
                                                    className="mt-1"
                                                    placeholder={languageData.form.password.placeholder}
                                                    value={formData.password}
                                                    maxLength={inputMaxLengths.password}
                                                    onChange={handleChange}
                                                    disabled={submitted}
                                                />
                                                {formData.password.length > 0 && (
                                                    <span
                                                        className="password-eye"
                                                        {...(submitted && { style: { display: "none" } })}
                                                        onClick={() => setPasswordVisible(prevState => !prevState)}
                                                    >
                                                        {passwordVisible ? <BsEye /> : <BsEyeSlash />}
                                                        <UncontrolledTooltip
                                                            target=".password-eye"
                                                            placement="right"
                                                            {...((isMobile || submitted) && {
                                                                isOpen: false
                                                            })}
                                                        >
                                                            {passwordVisible ? languageData.form.tooltip.hidePassword : languageData.form.tooltip.showPassword}
                                                        </UncontrolledTooltip>
                                                    </span>
                                                )}
                                            </div>
                                        </Label>
                                        {!submitted && (
                                            <div className="pt-2 d-flex justify-content-end">
                                                <p 
                                                    className="small link-secondary text-decoration-none hoverable"
                                                    onClick={() => navigate("/password-reset")}
                                                >
                                                    {languageData.forgotPassword}
                                                </p>
                                            </div>
                                        )}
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
                                            disabled={formData.username.trim().length < 1 || formData.password.trim().length < 1}
                                        >
                                            {languageData.form.loginButton}
                                        </Button>
                                    )}
                                </div>
                            </Form>
                            {!submitted && (
                                <>
                                    <div className="d-flex flex-column justify-content-center align-items-center mb-4 pb-lg-2">
                                        <p className="small text-secondary">
                                            {languageData.noAccount}
                                        </p>
                                        <p 
                                            className="fs-6 mt-2 link-primary hoverable"
                                            onClick={() => navigate("/register")}
                                        >
                                            {languageData.signupButton}
                                        </p>
                                    </div>
                                    <a 
                                        className="d-flex justify-content-center align-items-center small text-secondary"
                                        href="/terms-of-use"
                                        target="_blank"
                                        style={{ textDecoration: "underline" }}
                                    >
                                        {languageData.termsOfUse}
                                    </a>
                                </>
                            )}
                        </Col>
                    )}
                </Row>
            </Container>
        </>
    );
}

export default connect(null, { login })(Login);