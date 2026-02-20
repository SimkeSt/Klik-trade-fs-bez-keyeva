import React, { useState, useEffect } from "react";
import { useCachedFetch } from "../../../axiosConfig";
import { useLanguage } from "../../../reducers/app";

import SpinnerLoader from "../../../components/SpinnerLoader";

import {
    Button,
    Card,
    CardBody,
    Row,
    Col,
    Input,
    UncontrolledTooltip
} from "reactstrap";

import { BsClipboard, BsCheckLg, BsInfoCircleFill } from "react-icons/bs";

export default function Affiliate({ setState }) {
    const { languageData, loading } = useLanguage("affiliate");
    const affiliateData = useCachedFetch("affiliatedata", setState)[0];
    // za testiralje
    // const affiliateData = {
    //     username: "kurva",
    //     totalpaid: 254,
    //     count: 2,
    //     tobepaid: 25
    // }

    const [currentTime, setCurrentTime] = useState(new Date());
    const [copyButtonIcon, setCopyButtonIcon] = useState(<BsClipboard />);
    const [showNote, setShowNote] = useState(false);

    const sanitizedHost = process.env.API_HOST.replace(/https?:\/\/(www\.)?/, "");
    const affiliateLink = `${sanitizedHost}/ref/${affiliateData?.username}`;
    const affiliateLinkCopy = `${process.env.API_HOST}/ref/${affiliateData?.username}`;

    const { languageData: noteData, loading: noteLoading } = useLanguage("affiliate/note", showNote);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (affiliateData && affiliateData.count < 5) {
            setShowNote(true);
        }
    }, [affiliateData]);

    const getGreeting = () => {
        const hour = currentTime.getHours();

        if (hour < 12) {
            return languageData.greet.morning;
        } else if (hour < 18) {
            return languageData.greet.noon;
        } else {
            return languageData.greet.night;
        }
    }

    const notifyURLCopy = () => {
        setCopyButtonIcon(<BsCheckLg />);

        window.getSelection().removeAllRanges();

        setTimeout(() => setCopyButtonIcon(<BsClipboard />), 1000);
    }

    const fallbackCopyToClipboard = () => {
        const textArea = document.createElement("textarea");
        textArea.value = affiliateLinkCopy

        document.body.appendChild(textArea);

        textArea.focus();
        textArea.select();
        document.execCommand("copy");

        document.body.removeChild(textArea);

        notifyURLCopy();
    }

    const copyToClipboard = () => {
        event.preventDefault();

        try {
            navigator.clipboard.writeText(affiliateLinkCopy)
                .then(() => notifyURLCopy())
                .catch(() => fallbackCopyToClipboard());
        } catch(error) {
            fallbackCopyToClipboard();
        }
    }

    return(
        <div className="content">
            <Card className="card-user">
                {(loading || !affiliateData) ? (
                    <SpinnerLoader size="card" />
                ) : (
                    <CardBody>
                        <div className="d-none d-md-block author">
                            <div className="block block-one" />
                            <div className="block block-two" />
                            <div className="block block-three" />
                            <div className="block block-four" />
                        </div>
                        <div className="card-description d-flex flex-column justify-content-center align-items-center text-center">
                            <Row className="justify-content-center">
                                <h1 className="display-6 text-center">
                                    {(!loading && languageData) && getGreeting()},
                                    <br className="d-sm-none" />
                                    {" "}{affiliateData.username}
                                </h1>
                            </Row>
                            <Row className="align-items-center mt-0 mt-sm-5">
                                <Col>
                                    <Card
                                        className="card-mini p-3"
                                        style={{ width: "fit-content", maxWidth: 400 }}
                                    >
                                        <CardBody className="d-flex flex-column row-gap-3">
                                            <div 
                                                id="total-earnings"
                                                className="d-flex justify-content-between align-items-center"
                                            >
                                                <p className="small text-uppercase text-secondary">
                                                    {languageData.totalEarnings}
                                                </p>
                                                <h5 className="title m-0">
                                                    ${affiliateData.totalpaid}
                                                </h5>
                                            </div>
                                            <div
                                                id="to-be-paid"
                                                className="d-flex justify-content-between align-items-center"
                                            >
                                                <p className="small text-uppercase text-secondary">
                                                    {languageData.toBePaid}
                                                </p>
                                                <h5 className="title m-0">
                                                    ${affiliateData.tobepaid}
                                                </h5>
                                            </div>
                                            <div
                                                id="referal-count"
                                                className="d-flex justify-content-between align-items-center"
                                            >
                                                <p className="small text-uppercase text-secondary">
                                                    {languageData.referalCount}
                                                </p>
                                                <h5 className="title m-0">
                                                    {affiliateData.count}
                                                </h5>
                                            </div>
                                            <div className="mt-3">
                                                <h5 className="title mb-2">
                                                    {languageData.shareLinkText}
                                                </h5>
                                                <div className="d-flex justify-content-center mx-auto">
                                                    <div style={{ display: "inline-flex" }}>
                                                        <Input
                                                            type="text"
                                                            value={affiliateLink}
                                                            style={{
                                                                borderTopRightRadius: 0,
                                                                borderBottomRightRadius: 0,
                                                                height: "50px",
                                                                ...(affiliateData.username.length <= 12 ? {
                                                                    width: `${Math.max((affiliateLink.length * 7.5), (affiliateLink).length * 7.5)}px`,
                                                                } : {
                                                                    width: `${Math.max(((affiliateLink.length - affiliateData.username.length + 12) * 7.5), (affiliateLink.length - affiliateData.username.length + 12) * 7.5)}px`
                                                                }),
                                                                textAlign: "center"
                                                            }}
                                                            disabled
                                                        />
                                                        <Button
                                                            className="w-auto no-focus"
                                                            color="secondary"
                                                            style={{
                                                                whiteSpace: "nowrap",
                                                                margin: "0",
                                                                padding: "10px 15px",
                                                                height: "50px",
                                                                borderTopLeftRadius: 0,
                                                                borderBottomLeftRadius: 0,
                                                            }}
                                                            onClick={copyToClipboard}
                                                        >
                                                            {copyButtonIcon}
                                                        </Button>
                                                    </div>
                                                </div>
                                                <p className="mt-3 text-center small text-secondary">
                                                    {languageData.benefit}
                                                </p>
                                                {!noteLoading && (
                                                    <p className="d-flex flex-row justify-content-between align-items-center column-gap-2 mt-3 small text-secondary">
                                                        {noteData.note}
                                                        <BsInfoCircleFill 
                                                            id="noteInfo" 
                                                            size={24} 
                                                        />
                                                        <UncontrolledTooltip
                                                            target="noteInfo"
                                                            placement="right"
                                                        >
                                                            {noteData.tooltip}
                                                        </UncontrolledTooltip>
                                                    </p>
                                                )}
                                            </div>
                                        </CardBody>
                                    </Card>
                                </Col>
                            </Row>
                        </div>
                    </CardBody>
                )}
            </Card>
        </div>
    );
}