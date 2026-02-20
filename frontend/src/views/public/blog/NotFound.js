import React from "react";

import { 
    Container,
    Row,
    Col,
    Button
} from "reactstrap";

import { BsBook } from "react-icons/bs";

export default function NotFound() {
    return(
        <section>
            <Container className="py-5 text-center">
                <div className="text-center my-4">
                    <div className="pb-3">
                        <BsBook className="error-icon" style={{ fontSize: "75px", color: "var(--secondary)" }} />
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
                            Oops! Page Not Found
                        </strong>
                    </h3>
                </div>
                <Row className="d-flex justify-content-center pt-2">
                    <Col className="flex-shrink-0">
                        <Row>
                            <Col className="text-center">
                                <h5>
                                    Take a look at some of the other great posts on this blog.
                                </h5>
                            </Col>
                        </Row>
                        <Row className="pt-2">
                            <Col className="text-center">
                                <Button
                                    className="my-3 no-focus"
                                    color="primary"
                                    href="/blog"
                                    style={{
                                        padding: "10px 50px",
                                        borderRadius: "50px",
                                    }}
                                >
                                    Explore All Posts
                                </Button>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </Container>
        </section>
    );
}