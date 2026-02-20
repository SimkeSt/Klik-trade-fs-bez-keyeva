import React, { useState, useEffect, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import axios, { useRequestConfig, errorHandler } from "../../../axiosConfig.js";
import { useSSRHydrate } from "../../../reducers/app.js";

import SpinnerLoader from "../../../components/SpinnerLoader.js";
import NavBar from "../../../components/NavBar.js";
import Footer from "../../../components/Footer.js";

const Positions = lazy(() => import("./lazy/Positions.js"));
const ApplicationSubmitted = lazy(() => import("./lazy/ApplicationSubmitted.js"));

import {
    Container,
    Row
} from "reactstrap";

export default function Careers() {
    const [requestOptions, abortRequest] = useRequestConfig();
    const [contentVisible, setContentVisible] = useState(true);
    const [submitted, setSubmitted] = useState(false);
    const [popupModal, setPopupModal] = useState(null);
    const [positions, setPositions] = useState(null);
    // za testiralje
    // const [positions, setPositions] = useState([
    //     {
    //         "title": "Marketing Manager Intern",
    //         "description": "We are seeking a Marketing Manager Intern to assist in developing and implementing marketing strategies.",
    //         "location": "Remote",
    //         "deadline": "2024-02-29",
    //         "body": "##### What you get:\n- An internship opportunity to work on a real project for our clients.\n- A chance to gain insights into the inner workings of a startup and contribute meaningfully.\n- Flexible remote work.\n- Networking opportunities with professionals from various fields.\n##### Experience/Skills required:\n- Fluency in English.\n- Strong organizational skills.\n##### Experience/Skills desired:\n- Experience working with social media platforms (Facebook, Instagram, etc.).\n- Experience with SEO and digital marketing.",
    //         "applications": 2
    //     }
    // ]);

    const navigate = useNavigate();

    useSSRHydrate(positions);

    useEffect(() => {
        axios
            .get(
                `${process.env.API_HOST}/career/positions/`, 
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    return setPositions(response.data.positions.filter(position => new Date(position.deadline) > new Date()));
                }

                setPositions([]);
            })
            .catch(error => {
                if (error) {
                    if (error.response && error.response.status === 404) {
                        return setPositions([]);
                    }
                }

                errorHandler(error, {
                    modal: setPopupModal,
                    navigate
                });
            });

        return () => abortRequest();
    }, []);

    return (
        <>
            <Helmet>
                <title>Careers | Klik-Trade</title>
            </Helmet>
            <NavBar setContentVisible={setContentVisible} />
            <main {...(!contentVisible && { className: "d-none" })}>
                <Container className="content-min-vh py-5">
                    {!submitted && (
                        <section className="text-center mb-5">
                            <h1 className="display-4">
                                Shape the Future with AI-driven Crypto Insights
                            </h1>
                            <p className="lead">
                                Explore exciting opportunities to grow with us
                            </p>
                        </section>
                    )}
                    <Row>
                        <Suspense fallback={<SpinnerLoader size="page" />}>
                            {!positions ? (
                                <SpinnerLoader size="page" />
                            ) : (
                                positions.length ? (
                                    submitted ? (
                                        <ApplicationSubmitted />
                                    ) : (
                                        <Positions 
                                            positions={positions} 
                                            setPositions={setPositions}
                                            setApplicationSubmitted={setSubmitted}
                                            setState={{
                                                modal: setPopupModal,
                                                navigate
                                            }}
                                        />
                                    )
                                ) : (
                                    <h4 className="mt-5 text-center">
                                        We currently don't have any open positions. Please check back later for updates!
                                    </h4>
                                )
                            )}
                        </Suspense>
                    </Row>
                </Container>
                <Footer />
            </main>
        </>
    );
}
