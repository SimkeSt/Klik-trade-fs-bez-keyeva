import React, { useState, useMemo } from "react";
import { useLanguage } from "../../reducers/app";
import { Helmet } from "react-helmet-async";

import NavBar from "../../components/NavBar";
import Footer from "../../components/Footer";
import SpinnerLoader from "../../components/SpinnerLoader";

import {
    Container,
    Row,
    Col,
    Collapse,
} from "reactstrap";

import { 
    BsPlusLg, 
    BsDashLg
} from "react-icons/bs";

export default function FAQ() {
    const { languageData, loading } = useLanguage("faq");
    const [contentVisible, setContentVisible] = useState(true);
    const [expanded, setExpanded] = useState([]);
    
    useMemo(() => {
        if (!loading) {
            setExpanded(Array(Object.keys(languageData["Q-A"]).length).fill(false));
        }
    }, [loading]);    

    const toggleAnswer = index => {
        const updatedExpanded = [...expanded];
        updatedExpanded[index] = !updatedExpanded[index];
        setExpanded(updatedExpanded);
    }

    return(
        <>
            <Helmet>
                {!loading && (
                    <title>{`${languageData.title} | Klik-Trade`}</title>
                )}
            </Helmet>
            <NavBar setContentVisible={setContentVisible} />
            {loading ? (                    
                <SpinnerLoader size="page" />
            ) :  (
                <main {...(!contentVisible && { className: "d-none" })}>
                    <Container className="p-3 my-5">
                        <Row className="d-flex justify-content-center align-items-center mb-4">
                            <div className="text-left">
                                <h1 className="display-4" style={{ letterSpacing: "-1px" }}>
                                    <strong>
                                        {languageData.headline}
                                    </strong>
                                </h1>
                                <h5>
                                    {languageData.subheadline}
                                </h5>
                            </div>
                        </Row>
                        {Object.entries(languageData["Q-A"]).map((entry, index) => (
                            <Row 
                                key={index} 
                                style={{ 
                                    border: "1px solid var(--border-color)", 
                                    margin: 0,
                                    padding: "25px 15px", 
                                    paddingBottom: "0",
                                    borderBottom: "none",
                                    ...(index === Object.keys(languageData["Q-A"]).length - 1) && {
                                        borderBottom: "1px solid var(--border-color)"
                                    }
                                }}
                            >
                                <Col className="text-left">
                                    <h3
                                        style={{
                                            cursor: "pointer",
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            fontWeight: "600"
                                        }}
                                        onClick={() => toggleAnswer(index)}
                                    >
                                        <span style={{ width: "80%" }}>
                                            {entry[0]}
                                        </span>
                                        <span style={{ width: 32, height: 32 }}>
                                            {expanded[index] ? (
                                                <BsDashLg />
                                            ) : (
                                                <BsPlusLg />
                                            )}
                                        </span>
                                    </h3>
                                    <Collapse
                                        className="row-collapsing"
                                        isOpen={expanded[index]}
                                    >
                                        <h5>
                                            {entry[1]}
                                        </h5>
                                    </Collapse>
                                </Col>
                            </Row>
                        ))}
                    </Container>
                    <Footer />
                </main>
            )}
        </>
    );
}
