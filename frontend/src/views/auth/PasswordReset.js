import React, { lazy, Suspense, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLanguage, colors } from "../../reducers/app";
import { Helmet } from "react-helmet-async";
import {
    Container,
    Row,
    Col,
} from "reactstrap";

import Logo from "../../components/Logo.js";
import PopupModal from "../../components/PopupModal";
import SpinnerLoader from "../../components/SpinnerLoader.js";

const StepOne = lazy(() => import("./Forms/PasswordReset/StepOne.js"));
const StepTwo = lazy(() => import("./Forms/PasswordReset/StepTwo.js"));
const StepThree = lazy(() => import("./Forms/PasswordReset/StepThree.js"));

export default function PasswordReset(){
    const { languageData, loading } = useLanguage("password-reset");
    const [popupModal, setPopupModal] = useState(null);
    const [animate, setAnimate] = useState(true);
    const [error, setError] = useState(null);
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        email: "",
        error: null
    });

    const { uuid } = useParams();
    const navigate = useNavigate();
    
    useEffect(() => {
        if (!loading) {
            setTimeout(() => {
                setAnimate(false);
            }, 400);
        }
    }, [loading]);

    useEffect(() => {
        if (uuid && uuid.length === 43 && uuid.includes("-") && uuid.split("-").length === 6) {
            setStep(3);
        }
    }, [uuid]);

    const nextStep = () => setStep(prevState => prevState + 1);

    const handleInputData = input => event => {
        const { value } = event.target;

        setFormData(prevState => ({ ...prevState, [input]: value }));
    }
    
    const renderSteps = () => {  
        switch (step) {
            case 2: 
                return (
                    <StepTwo 
                        values={formData} 
                        setState={{ 
                            modal: setPopupModal,
                            navigate: navigate
                        }}
                    />
                );

            case 3: 
                return (
                    <StepThree 
                        uuid={uuid}
                        setStep={setStep}
                        handleFormData={handleInputData} 
                        setState={{ 
                            modal: setPopupModal,
                            navigate: navigate
                        }}
                    />
                );

            default: 
                return (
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
                <div className="text-center">
                    {(!loading && step !== 2) && (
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
                <Row className="d-flex justify-content-center align-items-center">
                    <Col 
                        className="flex-shrink-0" 
                        style={{ maxWidth: step === 2 ? "500px" : "350px" }}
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
            </Container>
        </>
    );
}