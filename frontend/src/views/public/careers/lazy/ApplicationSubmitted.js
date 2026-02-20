import React from "react";
import { colors } from "../../../../reducers/app";

import { 
    Row,
    Col,
    Button
} from "reactstrap";

import { MdCheckCircle } from "react-icons/md"

export default function ApplicationSubmitted() {
    return(
        <section>
            <div className="text-center">
                <div className="pb-3">
                    <MdCheckCircle className="success-icon" style={{ fontSize: "120px", color: colors.success }} />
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
                        Your application has been sent!
                    </strong>
                </h3>
            </div>
            <Row className="d-flex justify-content-center pt-2">
                <Col className="flex-shrink-0" style={{ maxWidth: "450px" }}>
                    <Row>
                        <Col className="text-center">
                            <h5>
                                We'll be in touch soon.
                            </h5>
                        </Col>
                    </Row>
                    <Row className="pt-2">
                        <Col className="text-center">
                            <Button 
                                className="my-3 no-focus"
                                color="primary"
                                href="/"
                                style={{
                                    padding: "10px 50px",
                                    borderRadius: "50px",
                                }}
                            >
                                Home
                            </Button>
                        </Col>
                    </Row>
                </Col>
            </Row>
        </section>
    );
}