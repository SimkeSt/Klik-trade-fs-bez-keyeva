import React, { lazy, Suspense, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../reducers/app";
import { Helmet } from "react-helmet-async";
import {
    Container,
    Row,
    Col,
} from "reactstrap";

import Logo from "../../components/Logo.js";
import PopupModal from "../../components/PopupModal";
import SpinnerLoader from "../../components/SpinnerLoader.js";

const StepOne = lazy(() => import("./Forms/SignUp/StepOne.js"));
const StepTwo = lazy(() => import("./Forms/SignUp/StepTwo.js"));
const StepThree = lazy(() => import("./Forms/SignUp/StepThree.js"));
const Final = lazy(() => import("./Forms/SignUp/Final.js"));

export default function SignUp(){
    const { languageData, loading } = useLanguage("register");
    const [popupModal, setPopupModal] = useState(null);
    const [animate, setAnimate] = useState(true);
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        error: null
    });
    const navigate = useNavigate();
    
    useEffect(() => {
        if (!loading) {
            setTimeout(() => {
                setAnimate(false);
            }, 400);
        }
    }, [loading]);

    const nextStep = () => setStep(prevState => prevState + 1);
    const prevStep = () => setStep(prevState => prevState - 1);

    const handleInputData = input => event => {
        const { value } = event.target;

        setFormData(prevState => ({ ...prevState, [input]: value }));
    }
    
    const renderSteps = () => {  
        switch (step) {
            case 2: 
                return(
                    <StepTwo
                        nextStep={nextStep} 
                        prevStep={prevStep} 
                        values={formData} 
                        setValues={setFormData}
                        setState={{
                            modal: setPopupModal,
                            navigate: navigate
                        }}
                    />
                );

            case 3: 
                return(
                    <StepThree 
                        nextStep={nextStep}
                        handleFormData={handleInputData} 
                        values={formData}
                        setState={{
                            modal: setPopupModal,
                            navigate: navigate
                        }}
                    />
                );

            default: 
                return(
                    <StepOne 
                        nextStep={nextStep} 
                        handleFormData={handleInputData} 
                        values={formData}
                        setValues={setFormData}
                        setState={{
                            modal: setPopupModal,
                            navigate: navigate
                        }}
                    />
                );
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
                {step === 4 ? (
                    <Final />
                ) : (
                    <>
                        <h3
                            className="display-6 text-center"
                            style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                letterSpacing: "-1px"
                            }}>
                            {!loading && (
                                <strong>
                                    {languageData.headline.left}
                                    <span style={{color: "hsl(218, 81%, 75%)"}}>
                                        {languageData.headline.middle}
                                    </span>
                                    <br />{languageData.headline.right}
                                </strong>
                            )}
                        </h3>
                        <Row className="d-flex justify-content-center align-items-center">
                            <Col 
                                className="flex-shrink-0" 
                                style={{
                                    ...(step === 2 ? { maxWidth: "500px" } : { maxWidth: "350px", }),
                                }}
                            >
                                <Suspense 
                                    fallback={
                                        <SpinnerLoader size="page" />
                                    }
                                >
                                    {renderSteps()}
                                </Suspense>
                            </Col>
                        </Row>
                    </>
                )}
            </Container>
        </>
    );
}