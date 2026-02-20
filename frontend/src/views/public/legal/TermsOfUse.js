import React, { useState } from "react";
import { useLanguage } from "../../../reducers/app";
import { Helmet } from "react-helmet-async";
import { faCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import NavBar from "../../../components/NavBar";
import Footer from "../../../components/Footer";
import SpinnerLoader from "../../../components/SpinnerLoader";

import {
    Container,
    Row
} from "reactstrap";

export default function TermsOfUse(){
    const { languageData, loading } = useLanguage("terms-of-use");
    const [contentVisible, setContentVisible] = useState(true);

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
                        <Row className="d-flex justify-content-center align-items-center">
                            <div className="text-left text-white">
                                <h1 className="display-4" style={{ letterSpacing: "-1px" }}>
                                    <strong>
                                        {languageData.headline}
                                    </strong>
                                </h1>
                                <h5>
                                    {(() => {
                                        const [above, below] = languageData.subheadline.split("\n\n");

                                        return(
                                            <>
                                                {above}
                                                <br/><br/>
                                                {below}
                                            </>
                                        )
                                    })()}
                                </h5>
                            </div>
                        </Row>
                        {Object.entries(languageData.terms).map((entry, index) => (
                            <Row
                                key={index}
                                className="pt-5"
                            >
                                <h2 style={{ fontWeight: 300 }}>
                                    <strong>
                                        {`${index + 1 }. ${entry[0]}`}
                                    </strong>
                                </h2>
                                {(() => {
                                    const breaks = entry[1].includes("\n\n") && entry[1].split("\n\n");

                                    return(
                                        <>
                                            {breaks ? (
                                                breaks.map((line, index) => (
                                                    <div key={`line_${index}`}>
                                                        {line.includes("\n") ? (
                                                            <ul className="list-unstyled">
                                                                {line.split("\n").map((point, index) => (
                                                                    <li 
                                                                        key={`point_${index}`}
                                                                        className="pt-3"
                                                                    >
                                                                        <p>
                                                                            <FontAwesomeIcon style={{marginRight: "10px"}} width="5px" icon={faCircle} />
                                                                            {point}
                                                                        </p>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        ) : (
                                                            <p>
                                                                {line}
                                                            </p>
                                                        )}
                                                        {index !== breaks.length - 1 && (
                                                            <>
                                                                <br/>
                                                            </>
                                                        )}
                                                    </div>
                                                ))
                                            ) : (
                                                <p>
                                                    {entry[1]}
                                                </p>
                                            )}
                                        </>
                                    )
                                })()}
                            </Row>
                        ))}
                    </Container>
                    <Footer />
                </main>
            )}
        </>
    );
}