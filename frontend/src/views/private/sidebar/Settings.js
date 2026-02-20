import React, { useEffect, useState } from "react";
import axios, { useRequestConfig, useCachedFetch, errorHandler } from "../../../axiosConfig";
import { useSelector, useDispatch } from "react-redux";
import { setLocalStorageKey, removeLocalStorage, useLanguage, locales, themes, inputMaxLengths, currencies } from "../../../reducers/app";
import { removeAllCookies } from "../../../scripts/cookieParser.js";
import format from "../../../scripts/formatter.js";

import SpinnerLoader from "../../../components/SpinnerLoader";

import {
    Card,
    CardHeader,
    CardTitle,
    CardBody,
    Row,
    Col,
    Button,
    UncontrolledTooltip
} from "reactstrap";

import {
    BsQuestion,
    BsBrightnessHighFill,
    BsMoonFill, 
    BsArrowRepeat,
    BsCashCoin,
    BsEnvelope
} from "react-icons/bs";

import ReactCountryFlag from "react-country-flag";

export default function Settings({ setState }) {
    const { languageData, loading } = useLanguage("settings");
    const [requestOptions, abortRequest] = useRequestConfig();
    const [userData, setUserData] = useCachedFetch("userdata", setState);
    const [pdfGenerated, setPdfGenerated] = useState(true);
    const [showTooltip, setShowTooltip] = useState(false);
    const theme = useSelector(state => state.app.theme);
    const locale = useSelector(state => state.app.locale);
    const dispatch = useDispatch();
    // za testiralje
    // const userData = {
    //     username: "kurvetina",
    //     email: "kurva@raspala.com",
    //     currency: "RSD",
    //     datejoined: "2023-05-17",
    //     plan: "3",
    //     paiddate: "2023-05-17",
    //     validuntill: "2023-05-17",
    //     transactions: [
    //         {
    //             pk: "cs_test_a1BwwSabwwgrh3T1qhLmLJzKLZ1C9IZCI5d2yDxlJqHa8NhXtIovvHigpu",
    //             fields: {
    //                 ammount: "29.9",
    //                 paiddate: "2023-11-12",
    //                 duration: "3"
    //             }
    //         }
    //     ]
    // }

    const { languageData: tooltipText, loading: tooltipLoading } = useLanguage("settings/tooltip", showTooltip);

    useEffect(() => {
        if (userData && userData.plan && userData.transactions.length > 0) {
            setShowTooltip(true);
        }
    }, [userData]);

    useEffect(() => {    
        if (window.location.hash) {                        
            setTimeout(() => {
                const element = document.querySelector(window.location.hash);
                
                history.pushState("", document.title, window.location.pathname);

                if (element) {
                    element.scrollIntoView({ behavior: "smooth", block: "center" });

                    const originalStyles = {
                        boxShadow: element.style.boxShadow,
                        borderRadius: element.style.borderRadius,
                    };

                    element.style.boxShadow = "0 0 5px var(--primary)";
                    element.style.borderRadius = "5px";
                    element.style.transition = "box-shadow 1s ease, border-radius 1s ease";

                    setTimeout(() => {
                        element.style.boxShadow = originalStyles.boxShadow;
                        element.style.borderRadius = originalStyles.borderRadius;
                    }, 3000);
                }
            }, 250);
        }

        return () => abortRequest();
    }, []);

    const changeLocale = newLocale => {
        dispatch(setLocalStorageKey({
            locale: newLocale
        }));
    }

    const changeTheme = newTheme => {
        dispatch(setLocalStorageKey({
            theme: newTheme
        }));
    }

    const validateEmail = email => email.match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    );

    function changeEmailStep1(data, setFormErrors) {
        const email = validateEmail(data.email);

        if (!email) {
            return setFormErrors(formErrors => {
                return {
                    ...formErrors,
                    email: "invalidEmail"
                }
            });
        }

        if (data.email === userData.email) {
            return setFormErrors(formErrors => {
                return {
                    ...formErrors,
                    email: "sameEmail"
                }
            });
        }

        axios
            .post(
                `${process.env.API_HOST}/account/email-change/step1/`, 
                {
                    new_email: data.email,
                    password: data.password,
                    locale
                },
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    const obscureEmail = emailString => {
                        const [name, domain] = emailString.split('@');
                
                        return `${name[0]}${name[1] ? name[1] : ''}${new Array(name[1] ? name.length - 1 : name.length).join('*')}@${domain}`;
                    }

                    setState.modal({
                        path: "settings/email/step2",
                        textInsert: obscureEmail(data.email),
                        form: [
                            {
                                label: "verification_code",
                                input: {
                                    type: "text",
                                    autoComplete: "off",
                                    maxLength: inputMaxLengths.verificationCode
                                }
                            }
                        ],
                        actionData: {
                            user_identifier: response.data.user_identifier
                        },
                        next: changeEmailStep2,
                    })
                }
            })
            .catch(error => {
                if (error && error.response && error.response.status === 400) {
                    const type = error.response.data.type;

                    if (type === "password") {
                        setFormErrors(formErrors => {
                            return {
                                ...formErrors,
                                password: "wrongPassword"
                            }
                        });
                    }

                    else if (type === "email") {
                        setFormErrors(formErrors => {
                            return {
                                ...formErrors,
                                email: "emailExists"
                            }
                        });
                    }
                }

                else errorHandler(error, setState);
            });
    }    

    function changeEmailStep2(data, setFormErrors, actionData) {
        axios
            .post(
                `${process.env.API_HOST}/account/email-change/step2/`, 
                {
                    verification_code: data.verification_code,
                    user_identifier: actionData.user_identifier
                },
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    setUserData({ email: response.data.new_email });

                    setState.modal({
                        path: "settings/email/final",
                    });
                }
            })
            .catch(error => {
                if (error.response?.status === 400) {
                    return setFormErrors(formErrors => {
                        return {
                            ...formErrors,
                            verification_code: "wrongCode"
                        }
                    });
                }

                else errorHandler(error, setState);
            });
    }

    const changeCurrency = event => 
        axios
            .post(
                `${process.env.API_HOST}/account/currency-change/`, 
                {
                    new_currency: event.target.value
                },
                requestOptions
            )
            .then(() => setUserData({ currency: event.target.value }))
            .catch(error => errorHandler(error, setState)
    );

    const changePassword = (data, setFormErrors) => {

        const { password1, password2, password3 } = data;

        if (password2.length < 8) {
            setFormErrors(formErrors => {
                return {
                    ...formErrors,
                    password2: "passwordNoCharacter"
                }
            });
        } 

        else if (!password2.match(/\d/)) {
            setFormErrors(formErrors => {
                return {
                    ...formErrors,
                    password2: "passwordNoNumber"
                }
            });
        } 

        else if (!password2.match(/[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/)) {
            setFormErrors(formErrors => {
                return {
                    ...formErrors,
                    password2: "passwordNoSpecialCharacter"
                }
            });
        } 

        else if (password3 !== password2) {
            setFormErrors(formErrors => {
                return {
                    ...formErrors,
                    password3: "passwordsNoMatch"
                }
            });
        }

        else {
            axios
                .post(
                    `${process.env.API_HOST}/account/password-change/`, 
                    {
                        old_password: password1,
                        new_password: password3,
                    },
                    requestOptions
                )
                .then(response => {
                    if (response.status === 200) {
                        removeAllCookies();
                        
                        setState.modal({
                            type: "alert",
                            path: "settings/password/final",
                            onClosed: () => setState.navigate("/logout")
                        });
                    }
                })
                .catch(error => {
                    if (error.response?.status === 400) {
                        setFormErrors(formErrors => {
                            return {
                                ...formErrors,
                                password1: "wrongPassword"
                            }
                        });
                    }

                    else errorHandler(error, setState);
                });
        }
    }

    const removeAccount = (data, setFormErrors) => {
        axios
            .post(
                `${process.env.API_HOST}/account/remove-account/`, 
                {
                    password: data.password,
                },
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {                    
                    setState.modal({
                        type: "alert",
                        path: "settings/account/final",
                    });

                    removeAllCookies();
                    removeLocalStorage();
                    
                    setTimeout(() => {
                        window.location.href = "/";
                    }, 10000);
                }
            })
            .catch(error => {
                if (error.response?.status === 400) {
                    setFormErrors(formErrors => {
                        return {
                            ...formErrors,
                            password: "wrongPassword"
                        }
                    });
                }

                else errorHandler(error, setState);
            });
    }

    return(
        <div className="content">
            <Card className="shrinked">
                {loading || !userData ? (
                    <SpinnerLoader size="card" />
                ) : (
                    <>
                        <CardHeader className="shrinked">
                            <CardTitle className="text-center text-muted">
                                {languageData.userSettings.title.toUpperCase()}
                            </CardTitle>
                        </CardHeader>
                        <CardBody className="shrinked">
                            <h3 className="title">
                                {languageData.userSettings.myAccount.title}
                            </h3>
                            <Row>
                                <Col>
                                    <p className="small text-muted text-uppercase">
                                        {languageData.userSettings.myAccount.username}
                                    </p>
                                    <p>
                                        {userData.username}
                                    </p>
                                </Col>
                            </Row>
                            <Row>
                                <Col>
                                    <p className="small text-muted text-uppercase">
                                        {languageData.userSettings.myAccount.email}
                                    </p>
                                    <p>
                                        {userData.email}
                                    </p>
                                </Col>
                                <Col className="d-flex justify-content-end">
                                    <Button 
                                        color="secondary" 
                                        onClick={() => setState.modal({
                                            path: "settings/email/step1",
                                            form: [
                                                {
                                                    label: "email",
                                                    input: {
                                                        type: "text",
                                                        defaultValue: userData.email,
                                                        autoComplete: "on",
                                                        maxLength: inputMaxLengths.email
                                                    }
                                                },
                                                {
                                                    label: "password",
                                                    input: {
                                                        type: "password",
                                                        maxLength: inputMaxLengths.password
                                                    }
                                                }
                                            ],
                                            next: changeEmailStep1
                                    })}>
                                        {languageData.userSettings.editButton}
                                    </Button>
                                </Col>
                            </Row>
                            <Row>
                                <Col>
                                    <p className="small text-muted text-uppercase">
                                        {languageData.userSettings.myAccount.defaultCurrency}
                                    </p>
                                    <select 
                                        className="form-select custom-select mt-1 mb-2" 
                                        defaultValue={userData.currency}
                                        onChange={changeCurrency}
                                    >
                                        {Object.entries(currencies).map((entry, index) => (
                                            <option
                                                key={index}
                                                value={entry[0]}
                                            >
                                                {`${entry[0]} ${entry[1]}`}
                                            </option>
                                        ))}
                                    </select>
                                </Col>
                            </Row>
                            <Row>
                                <Col>
                                    <p className="small text-muted text-uppercase">
                                        {languageData.userSettings.myAccount.dateJoined}
                                    </p>
                                    <p>
                                        {format.date(userData.datejoined, locale)}
                                    </p>
                                </Col>
                            </Row>
                        </CardBody>
                        <CardBody className="shrinked" id="subscriptionAndPurchases">
                            <h3 className="title">
                                {languageData.userSettings.subscription.title}{" "}
                                <a className="small text-secondary" href="/terms-of-use" target="_blank">
                                    ({languageData.userSettings.subscription.termsOfUse})
                                </a>
                            </h3>
                            <Row>
                                <Col>
                                    <p className="small text-muted text-uppercase">
                                        {languageData.userSettings.subscription.plan}
                                    </p>
                                    <p>
                                        {userData.plan ? 
                                            languageData.userSettings.transactionHistory.plans[userData.plan] ?? userData.plan
                                        : 
                                            languageData.userSettings.subscription.freePlan}
                                    </p>
                                </Col>
                            </Row>
                            {userData.plan && (
                                <>
                                    <Row>
                                        <Col>
                                            <p className="small text-muted text-uppercase">
                                                {languageData.userSettings.subscription.date}
                                            </p>
                                            <p>
                                                {format.date(userData.paiddate, locale)}
                                            </p>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col>
                                            <p className="small text-muted text-uppercase">
                                                {languageData.userSettings.subscription.end}
                                            </p>
                                            <p>
                                                {format.date(userData.validuntill, locale)}
                                            </p>
                                        </Col>
                                    </Row>
                                </>
                            )}
                            <Row>
                                <Col 
                                    {...((userData.plan && userData.transactions.length > 0) && {
                                        className: "d-flex flex-row align-items-center column-gap-1"
                                    })}
                                >
                                    <Button
                                        color="success"
                                        onClick={() => setState.navigate("/plans")}
                                        {...((userData.plan && userData.transactions.length > 0) && { disabled: true })}
                                    >
                                        {languageData.userSettings.subscription[userData.transactions.length > 0 ? "updatePlanButton" : "getPremiumButton"]}
                                    </Button>
                                    {(!tooltipLoading && userData.plan && userData.transactions.length > 0) && (
                                        <p className="m-0 small text-secondary">
                                            <BsQuestion 
                                                id="questionMarkTooltipTrigger" 
                                                size={24} 
                                            />
                                            <UncontrolledTooltip
                                                target="questionMarkTooltipTrigger"
                                                placement="right"
                                            >
                                                {tooltipText}
                                            </UncontrolledTooltip>
                                        </p>
                                    )}
                                </Col>
                            </Row>
                            {(userData.plan && userData.transactions.length > 0) && (
                                <Row>
                                    <Col>
                                        <Button
                                            color="danger"
                                            onClick={() => setState.modal({
                                                path: "settings/cancel-subscription/step1",
                                                next: () => 
                                                    axios.post(
                                                        `${process.env.API_HOST}/account/cancelsub/`,
                                                        {
                                                            locale
                                                        },
                                                        requestOptions
                                                    )
                                                    .then(() => setState.modal({
                                                        type: "alert",
                                                        path: "settings/cancel-subscription/final",
                                                        onClosed: () => window.location.reload()
                                                    }))
                                                    .catch(error => errorHandler(error, setState)),
                                                actionButtonColor: "danger"
                                            })}
                                        >
                                            {languageData.userSettings.subscription.cancelSubscriptionButton}
                                        </Button>
                                    </Col>
                                </Row>
                            )}
                        </CardBody>
                        <CardBody className="shrinked" id="transactionHistory">
                            <h3 className="title">
                                {languageData.userSettings.transactionHistory.title}
                            </h3>
                            <Row>
                                <Col>
                                    <Card className="card-mini w-100 px-0 py-4">
                                        <CardBody className="px-0 text-center d-flex flex-column row-gap-3" style={{ overflowX: "scroll" }}>
                                            <Row>
                                                <Col>
                                                    <span className="text-muted">
                                                        <BsCashCoin size={96} style={{ transform: "rotate(180deg)" }} />
                                                    </span>
                                                </Col>
                                            </Row>
                                            {(userData.transactions && userData.transactions.length > 0) ? (
                                                <table className="my-3 small">
                                                    <thead className="text-uppercase">
                                                        <tr>
                                                            <th>
                                                                <p>
                                                                    {languageData.userSettings.transactionHistory.table.name}
                                                                </p>
                                                            </th>
                                                            <th>
                                                                <p>
                                                                    {languageData.userSettings.transactionHistory.table.date}
                                                                </p>
                                                            </th>
                                                            <th>
                                                                <p>
                                                                    {languageData.userSettings.transactionHistory.table.amount}
                                                                </p>
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {userData.transactions.slice().reverse().map((transaction, index) => index <= 2 && (
                                                            <tr key={index}>
                                                                <td>
                                                                    <p className="fw-bold">
                                                                        {languageData.userSettings.transactionHistory.plans[transaction.fields.duration]}
                                                                    </p>
                                                                </td>
                                                                <td>
                                                                    <p className="fw-bold">
                                                                        {format.date(transaction.fields.paiddate, locale)}
                                                                    </p>
                                                                </td>
                                                                <td>
                                                                    <p className="fw-bold">
                                                                        {format.price(
                                                                            transaction.fields.ammount,
                                                                            {
                                                                                code: transaction.fields.currenci,
                                                                                rate: transaction.fields.currencyrate
                                                                            },
                                                                            locale
                                                                        )}
                                                                    </p>
                                                                </td>
                                                            </tr> 
                                                        ))}
                                                        <tr>
                                                            <td colSpan={3} className="pt-5">
                                                                {!pdfGenerated ? (
                                                                    <SpinnerLoader size="2.5rem" color="var(--secondary)" />
                                                                ) : (
                                                                    <Button
                                                                        color="secondary"
                                                                        className="no-focus"
                                                                        onClick={async () => {
                                                                            setPdfGenerated(false);
                                                                            
                                                                            const { generateTransactionHistoryPDF } = await import("../../../scripts/pdfGenerator.js").catch(error => errorHandler(error, setState));

                                                                            generateTransactionHistoryPDF(
                                                                                { username: userData.username, email: userData.email },
                                                                                userData.transactions, 
                                                                                languageData.userSettings.transactionHistory,
                                                                                locale,
                                                                                () => setPdfGenerated(true)
                                                                            );
                                                                        }}
                                                                    >
                                                                        {languageData.userSettings.transactionHistory.report}
                                                                    </Button>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            ) : (
                                                <Row className="mb-0">
                                                    <Col>
                                                        <p>
                                                            {languageData.userSettings.transactionHistory.noTransactions}
                                                        </p>
                                                    </Col>
                                                </Row>
                                            )}
                                        </CardBody>
                                    </Card>
                                </Col>
                            </Row>
                        </CardBody>
                        <CardBody className="shrinked">
                            <h3 className="title">
                                {languageData.userSettings.security.title}
                            </h3>
                            <Row>
                                <Col>
                                    <Button 
                                        color="primary"
                                        className="no-focus"
                                        onClick={() => setState.modal({
                                            path: "settings/password",
                                            form: [
                                                {
                                                    label: "password1",
                                                    input: {
                                                        type: "password",
                                                        maxLength: inputMaxLengths.password
                                                    }
                                                },
                                                {
                                                    label: "password2",
                                                    input: {
                                                        type: "password",
                                                        maxLength: inputMaxLengths.password
                                                    }
                                                },
                                                {
                                                    label: "password3",
                                                    input: {
                                                        type: "password",
                                                        maxLength: inputMaxLengths.password
                                                    }
                                                }
                                            ],
                                            next: changePassword
                                    })}>
                                        {languageData.userSettings.security.changePasswordButton}
                                    </Button>
                                </Col>
                            </Row>
                        </CardBody>
                        <CardHeader className="shrinked">
                            <CardTitle className="text-center text-muted">
                                {languageData.websiteSettings.title.toUpperCase()}
                            </CardTitle>
                        </CardHeader>
                        <CardBody className="shrinked">
                            <h3 className="title">
                                {languageData.websiteSettings.appearance.title}
                            </h3>
                            <p className="subtitle small text-muted">
                                {languageData.websiteSettings.appearance.theme.title}
                            </p>
                            <div className="radio-select">
                                <label className={`radio-option${theme === themes.light ? " selected" : ""}`}>
                                    <div className="d-flex align-items-center column-gap-1">
                                        <input 
                                            type="radio" 
                                            name="light"
                                            className="form-check-input"
                                            checked={theme === themes.light}
                                            onChange={() => changeTheme(themes.light)}
                                        />
                                        <span>
                                            {languageData.websiteSettings.appearance.theme.light}
                                        </span>
                                    </div>
                                    <span className="text-secondary">
                                        <BsBrightnessHighFill size={20} />
                                    </span>
                                </label>
                                <label className={`radio-option${theme === themes.dark ? " selected" : ""}`}>
                                    <div className="d-flex align-items-center column-gap-1">
                                        <input 
                                            type="radio" 
                                            name="dark"
                                            className="form-check-input"
                                            checked={theme === themes.dark}
                                            onChange={() => changeTheme(themes.dark)}
                                        />
                                        <span>
                                            {languageData.websiteSettings.appearance.theme.dark}
                                        </span>
                                    </div>
                                    <span className="text-secondary">
                                        <BsMoonFill size={20}/>
                                    </span>
                                </label>
                                <label className={`radio-option${theme === themes.system ? " selected" : ""}`}>
                                    <div className="d-flex align-items-center column-gap-1">
                                        <input 
                                            type="radio" 
                                            name="system"
                                            className="form-check-input"
                                            checked={theme === themes.system}
                                            onChange={() => changeTheme(themes.system)}
                                        />
                                        <span>
                                            {languageData.websiteSettings.appearance.theme.system}
                                        </span>
                                    </div>
                                    <span className="text-secondary">
                                        <BsArrowRepeat size={20}/>
                                    </span>
                                </label>
                            </div>
                        </CardBody>
                        <CardBody className="shrinked">
                            <h3 className="title">
                                {languageData.websiteSettings.language.title}
                            </h3>
                            <p className="subtitle small text-muted">
                                {languageData.websiteSettings.language.selectLanguage.title}
                            </p>
                            <div className="radio-select">
                                {Object.entries(locales).map(entry => (
                                    <label
                                        key={entry[0]}
                                        className={`radio-option${locale === entry[0] ? " selected" : ""}`}
                                    >
                                        <div className="d-flex align-items-center column-gap-1">
                                            <input 
                                                type="radio"
                                                name="en"
                                                className="form-check-input"
                                                checked={locale === entry[0]}
                                                onChange={() => changeLocale(entry[0])}
                                            />
                                            <span>
                                                {entry[1][0]}
                                            </span>
                                        </div>
                                        <span className="d-flex align-items-center column-gap-1">
                                            {languageData.websiteSettings.language.selectLanguage[entry[0]]}
                                            <ReactCountryFlag 
                                                countryCode={entry[1][1]} 
                                                svg
                                                style={{
                                                    width: "1.5em",
                                                    height: "1.5em"
                                                }}
                                                draggable={false}
                                            />
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </CardBody>
                        <CardHeader className="shrinked">
                            <CardTitle className="text-center text-muted">
                                {languageData.about.title.toUpperCase()}
                            </CardTitle>
                        </CardHeader>
                        <CardBody className="shrinked mt-3">
                            <Row>
                                <Col>
                                    <p className="small text-muted text-uppercase">
                                        {languageData.about.version}
                                    </p>
                                    <p>
                                        {process.env.VERSION ?? `DEVELOPMENT [${process.env.STATIC_HOST}]`}
                                    </p>
                                </Col>
                            </Row>
                            <Row>
                                <Col>
                                    <p className="small text-muted text-uppercase">
                                        {languageData.about.supportEmail}
                                    </p>
                                    <p>
                                        <a 
                                            className="link-primary d-flex flex-row align-items-center column-gap-1" 
                                            href="mailto:info@klik-trade.com"
                                            style={{ textDecoration: "none" }}
                                        >
                                            <BsEnvelope className="text-secondary" />
                                            {" "}info@klik-trade.com
                                        </a>
                                    </p>
                                </Col>
                            </Row>
                            <Row>
                                <Col>
                                    <p className="small text-muted text-uppercase">
                                        {languageData.about.about.label}
                                    </p>
                                    <p>
                                        {languageData.about.about.text}
                                        <a 
                                            className="link-primary" 
                                            href="/about"
                                            target="_blank"
                                        >
                                            {" "}{languageData.about.about.link}
                                        </a>
                                    </p>
                                </Col>
                            </Row>
                            <Row>
                                <Col>
                                    <p className="small text-muted text-uppercase">
                                        {languageData.about.terms.label}
                                    </p>
                                    <p>
                                        {languageData.about.terms.text}
                                        <a 
                                            className="link-primary" 
                                            href="/terms-of-use"
                                            target="_blank"
                                        >
                                            {" "}{languageData.about.terms.link}
                                        </a>
                                    </p>
                                </Col>
                            </Row>
                            <Row>
                                <Col>
                                    <p className="small text-muted text-uppercase">
                                        {languageData.about.faq.label}
                                    </p>
                                    <p>
                                        {languageData.about.faq.text}
                                        <a 
                                            className="link-primary" 
                                            href="/faq"
                                            target="_blank"
                                        >
                                            {" "}{languageData.about.faq.link}
                                        </a>
                                    </p>
                                </Col>
                            </Row>
                            <Row>
                                <Col>   
                                    <p className="small text-muted text-uppercase">
                                        {languageData.about.accountRemoval}
                                    </p>
                                    <p>
                                        {languageData.about.accountRemovalText}
                                    </p>
                                </Col>
                            </Row>
                            <Row>
                                <Col>
                                    <Button 
                                        color="danger" 
                                        onClick={() => setState.modal({
                                            path: "settings/account/step1",
                                            next: () => setState.modal({
                                                path: "settings/account/step2",
                                                form: [
                                                    {
                                                        label: "password",
                                                        input: {
                                                            type: "password",
                                                            maxLength: inputMaxLengths.password
                                                        }
                                                    }
                                                ],
                                                next: removeAccount,
                                                actionButtonColor: "danger"
                                            }),
                                            actionButtonColor: "danger"
                                    })}>
                                        {languageData.about.accountRemovalButton}
                                    </Button>
                                </Col>
                            </Row>
                        </CardBody>
                    </>
                )}
            </Card>
        </div>
    );
}