import React from "react";

import SubscribeNotify from "./SubscribeNotify";

import { 
    Container,
    Row,
    Col,
    Button
} from "reactstrap";

import { BsEyeglasses } from "react-icons/bs";

export default function Empty() {
    return(
        <section>
            <Container className="mb-5 py-5 text-center">
                <div className="text-center my-4">
                    <div className="pb-3">
                        <BsEyeglasses className="error-icon" style={{ fontSize: "75px", color: "var(--secondary)" }} />
                    </div>
                    <h3
                        className="display-6 text-center"
                        style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            letterSpacing: "-1px"
                        }}
                    >
                        <strong>
                            Oh Wow, Nothing to Read!
                        </strong>
                    </h3>
                </div>
                <Row className="d-flex justify-content-center pt-2">
                    <Col className="flex-shrink-0">
                        <Row>
                            <Col className="text-center">
                                <h5>
                                    Thank you for tuning in early! Enter your email below if you'd like to receive updates.
                                </h5>
                            </Col>
                        </Row>
                    </Col>
                </Row>  
            </Container>
            <SubscribeNotify />
        </section>
    );
}