import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios, { useRequestConfig, errorHandler } from "../../axiosConfig";
import { useLanguage } from "../../reducers/app";
import { Helmet } from "react-helmet-async";

import Logo from "../../components/Logo";
import SpinnerLoader from "../../components/SpinnerLoader";

import {
    Container,
    Card,
    CardBody,
    Row,
    Col,
    Label,
    Button,
    Input,
} from "reactstrap";

export default function CryptoSelection() {
    const [requestOptions, abortRequest] = useRequestConfig();
    // za testiralje
    // const [cryptos, setCryptos] = useState([
    //     "BTC",
    //     "ETH",
    //     "LINK",
    //     "LTC"
    // ])
    const [cryptos, setCryptos] = useState(null);
    const [selectedCryptos, setSelectedCryptos] = useState([]);
    const [popupModal, setPopupModal] = useState(null);
    const navigate = useNavigate();

    const { languageData, loading } = useLanguage("payments/crypto-selection", cryptos);

    const isSubmitDisabled = selectedCryptos.length !== 2;

    useEffect(() => {
        axios
            .get(
                `${process.env.API_HOST}/account/crypto-selection/`,
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    const values = JSON.parse(response.data.context);

                    const signValues = Object.values(values.Sign).map(value => {
                        const matches = value.match(/(\w+)\//);
                        return matches ? matches[1].trim() : '';
                    });
            
                    setCryptos(signValues);
                }
            })
            .catch(error => errorHandler(error, {
                modal: setPopupModal,
                navigate: navigate
            }));

        return () => abortRequest();
    }, []);

    const handleCryptoSelection = crypto => {
        if (selectedCryptos.includes(crypto)) {
            setSelectedCryptos(selectedCryptos.filter(c => c !== crypto));
        } else if (selectedCryptos.length < 2) {
            setSelectedCryptos([...selectedCryptos, crypto]);
        }
    }
    

    const handleSubmit = () => {
        const indexes = selectedCryptos.map(selectedCrypto => cryptos.indexOf(selectedCrypto));

        axios
            .post(
                `${process.env.API_HOST}/account/crypto-selection/`, 
                {
                    firstFreeId: indexes[0],
                    secondFreeId: indexes[1]
                },
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    navigate("/forecast");
                }
            })
            .catch(error => errorHandler(error, setPopupModal));
    }

    return(
        cryptos && (
            <>
                <Helmet>
                    {!loading && (
                        <title>{`${languageData.title} | Klik-Trade`}</title>
                    )}
                </Helmet>
                <div className="p-3">
                    <Logo />
                </div>
                <Container className="py-5 text-lg-start">
                    <div className="text-center">
                        {!loading && (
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
                        )}
                    </div>
                    <Row className="d-flex justify-content-center pt-4">
                        {loading ? (
                            <SpinnerLoader size="page" />
                        ) : (
                            <Col className="flex-shrink-0" style={{ maxWidth: "450px" }}>
                                <Card className="crypto h-100 d-flex justify-content-center text-center">
                                    <CardBody style={{ overflowY: "scroll", paddingRight: 0 }}>
                                        {cryptos.map(crypto => (
                                            <Label 
                                                key={crypto}
                                                check 
                                                className="d-flex justify-content-between align-items-center p-3 radio-option" 
                                            >
                                                <div className="d-flex align-items-center justify-content-between gap-2">
                                                    <img
                                                        src={`https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${crypto.split(" ")[0].toLowerCase()}.png`}
                                                        width={32}
                                                        height={32}
                                                        alt={crypto}
                                                    />
                                                    <h5 className="m-0">
                                                        {crypto}
                                                    </h5>
                                                </div>
                                                <Input
                                                    type="checkbox"
                                                    checked={selectedCryptos.includes(crypto)}
                                                    onChange={() => handleCryptoSelection(crypto)}
                                                />
                                            </Label>
                                        ))}
                                        <Button
                                            className="no-focus mt-4 mb-3"
                                            size="md"
                                            color="primary"
                                            onClick={handleSubmit}
                                            disabled={isSubmitDisabled}
                                            style={{
                                                padding: "10px 50px",
                                                letterSpacing: "1px",
                                                borderRadius: "50px",
                                            }}
                                        >
                                            {languageData.card.submitButton}
                                        </Button>
                                    </CardBody>
                                </Card>
                            </Col>
                        )}
                    </Row>
                </Container>
            </>
        )
    );
}
