import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useLanguage } from "../../reducers/app";
import { Helmet } from "react-helmet-async";

import NavBar from "../../components/NavBar";
import Footer from "../../components/Footer";
import SpinnerLoader from "../../components/SpinnerLoader";

import {
    Container,
    Row,
    Col,
    Button
} from "reactstrap";

export default function About() {
    const { languageData, loading } = useLanguage("about");
    const user = useSelector(state => state.auth.user);
    const [contentVisible, setContentVisible] = useState(true);
    const [view, setView] = useState(null);

    const View = () => Object.keys(languageData.nav).map(key => {
        if (key === view) {
            return(
                <div className="transitioned">
                    {Object.entries(languageData.nav[key]).map(entry => (
                        <Row className="mt-5">
                            <h3>
                                {entry[0]}
                            </h3>
                            <p>
                                {entry[1]}
                            </p>
                        </Row>
                    ))}
                </div>
            );
        }
    });

    useEffect(() => {
        if (languageData) {
            setView(Object.keys(languageData.nav)[0]);
        }
    }, [languageData]);

    return(
        <>
            <Helmet>
                {!loading && (
                    <title>{`${languageData.title} | Klik-Trade`}</title>
                )}
            </Helmet>
            <NavBar setContentVisible={setContentVisible} />
            {!view ? (
                <SpinnerLoader size="page" />
            ) : (
                <main {...(!contentVisible && { className: "d-none" })}>
                    <Container className="p-3 my-5">
                        <section>
                            <Row className="d-flex justify-content-center align-items-center">
                                <div className="text-center">
                                    <h1 
                                        className="display-4" 
                                        style={{ 
                                            letterSpacing: "-1px"
                                        }}
                                    >
                                        <strong>
                                            {(() => {
                                                const [above, below] = languageData.headline.split("\n");

                                                return(
                                                    <>
                                                        {above}
                                                        <br />
                                                        {below}
                                                    </>
                                                );
                                            })()}
                                        </strong>
                                    </h1>
                                </div>
                            </Row>
                        </section>
                        <section className="my-5">
                            <Row className="about-nav text-center text-uppercase">
                                {Object.keys(languageData.nav).map((title, index) => (
                                    <Col
                                        key={index}
                                        onClick={() => setView(title)}
                                        {...(view === title && {
                                            className: "active"
                                        })}
                                    >
                                        <p className="small">
                                            {title}
                                        </p>
                                    </Col>
                                ))}
                            </Row>
                        </section>
                        <section>
                            <Row className="justify-content-center">
                                <div className="text-left lh-lg" style={{ maxWidth: 750 }}>
                                    <View />
                                </div>
                            </Row>
                        </section>
                        <section style={{ marginTop: "100px" }}>
                            <Row className="d-flex justify-content-center align-items-center">
                                <div className="text-center" style={{ maxWidth: 750 }}>
                                    <h1 className="display-4" style={{ letterSpacing: "-1px" }}>
                                        <strong>
                                            {languageData.benefits.title}
                                        </strong>
                                    </h1>
                                </div>
                                <div className="text-left lh-lg" style={{ maxWidth: 750 }}>
                                    {Object.entries(languageData.benefits.content).map((entry, index) => (
                                        <Row className="mt-5">
                                            <h2>
                                                <strong>
                                                    {entry[0]}
                                                </strong>
                                            </h2>
                                            <h5>
                                                {entry[1]}
                                            </h5>
                                        </Row>
                                    ))}
                                </div>
                            </Row>
                        </section>
                        {!user && (
                            <section style={{ marginTop: "100px" }}>
                                <Row className="d-flex justify-content-center align-items-center">
                                    <div className="text-center">
                                        <h1 className="display-4" style={{ letterSpacing: "-1px" }}>
                                            <strong>
                                                {languageData.join.title}
                                            </strong>
                                        </h1>
                                    </div>
                                </Row>
                                <Row className="align-items-center">
                                    <Col className="d-flex justify-content-center">
                                        <Button
                                            className="mt-1"
                                            color="success"
                                            href="/register"
                                            style={{
                                                padding: "15px 35px",
                                                borderRadius: "50px"
                                            }}
                                        >
                                            <h5 className="m-0 text-white">
                                                {languageData.join.button}
                                            </h5>
                                        </Button>
                                    </Col>
                                </Row>
                            </section>
                        )}
                    </Container>
                    <Footer />
                </main>
            )}
        </>
    );
}
