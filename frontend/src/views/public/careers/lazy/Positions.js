import React, { useRef, useState } from "react";
import axios, { useRequestConfig, errorHandler } from "../../../../axiosConfig";
import { inputMaxLengths, isMobile, colors } from "../../../../reducers/app";
import format from "../../../../scripts/formatter";
import Markdown from "../../../../components/Markdown.js";

import SpinnerLoader from "../../../../components/SpinnerLoader";

import {
    Row,
    Col,
    Collapse,
    Button,
    Form,
    FormGroup,
    Label,
    Input,
    FormText
} from "reactstrap";

import {
    BsGeoAlt,
    BsClock,
    BsFiletypePdf, 
    BsXLg 
} from "react-icons/bs"

const defaultErrorState = {
    fullname: false,
    email: false,
    file: false,
    note: false
}

export default function Positions({ positions, setPositions, setApplicationSubmitted, setState }) {
    const [requestOptions, abortRequest] = useRequestConfig();
    const [error, setError] = useState(defaultErrorState);
    const [submitted, setSubmitted] = useState(null);
    const [formData, setFormData] = useState({
        fullname: "",
        email: "",
        message: "",
        files: []
    });

    const inputFileRef = useRef(null);

    const checkValidExtension = file => file.name.match(/\.[0-9a-z]+$/i);

    const handleChange = event => {
        setFormData(prevState => ({
            ...prevState,
            [event.target.name]: event.target.value
        }));
    }

    const togglePosition = (index, key) => {
        const updatedPositions = [...positions];
        const closingIndex = updatedPositions.findIndex(position => position.isOpen || position.isExpanded);

        updatedPositions[index][key] = !updatedPositions[index][key];

        if (index !== closingIndex && closingIndex !== -1) {
            updatedPositions[closingIndex].isOpen = false;
            updatedPositions[closingIndex].isExpanded = false;
        }

        setPositions(updatedPositions);
    }

    const validateEmail = email => email.match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    );

    const validateFullName = fullname => fullname.match(/^[a-zA-Z]+(?:\s[a-zA-Z]+)?(?:\s[a-zA-Z]+)?$/);

    const storeData = files => {
        if (files.length > 3 || formData.files.length === 3) {
            return setError(prevErrors => ({ ...prevErrors, file: true }));
        }

        Object.keys(files).forEach(key => {
            const isValidExtension = checkValidExtension(files[key]);

            if (!isValidExtension || isValidExtension[0] !== ".pdf") {
                return setError(prevErrors => ({ ...prevErrors, note: true }));
            } else if (error.note) {
                setError(prevErrors => ({ ...prevErrors, note: false }));
            }

            if (formData.files.some(file => file.name === files[key].name)) {
                return;
            }

            setFormData(prevFormData => ({
                ...prevFormData,
                files: [
                    ...prevFormData.files,
                    {
                        name:  files[key].name,
                        file: files[key]
                    }
                ]
            }));
        });
    }

    const handleSubmit = event => {
        event.preventDefault();

        const email = validateEmail(formData.email);
        const fullname = validateFullName(formData.fullname);

        if (!email) {
            return setError(prevErrors => ({ ...prevErrors, email: true }));
        }

        if (!fullname || !email) {
            setError({
                email: !email,
                fullname: !fullname
            });
        }

        else if (formData.email.length  <= inputMaxLengths.email) {
            setError(defaultErrorState);
            setSubmitted(true);

            const data = new FormData();

            data.append("email", formData.email);
            data.append("fullname", formData.fullname);
            data.append("position", formData.position);

            if (formData.message.trim().length > 0) {
                data.append("message", formData.message);
            }

            formData.files.forEach((fileData, index) => {
                data.append(`file${index}`, fileData.file, fileData.name);
            });

            axios
                .post(
                    `${process.env.API_HOST}/career/positions/apply/`,
                    data,
                    {
                        ...requestOptions,
                        headers: {
                            ...requestOptions.headers,
                            'Content-Type': 'multpart/form-data'
                        }
                    }
                )
                .then(response => {
                    setSubmitted(false);
                    
                    if (response.status === 200) {
                        setApplicationSubmitted(true);
                    }
                })
                .catch(error => {
                    setSubmitted(false);

                    errorHandler(error, setState);
                });
        }
    }

    return(
        <article>
            <Row>
                {positions.map((position, index) => (
                    <Col key={index} md={6} lg={5} xl={4} className="my-4">
                        <div className="position-card p-4">
                            <h3 className="mb-1">
                                {position.title}
                            </h3>
                            <div className="d-flex flex-row column-gap-3 justify-content-start align-items-center small text-muted">
                                <p className="d-flex flex-row column-gap-1 justify-content-between align-items-center">
                                    <BsGeoAlt />
                                    {position.location}
                                </p>
                                <p className="d-flex flex-row column-gap-1 justify-content-between align-items-center">
                                    <BsClock />
                                    {format.date(position.deadline, "en")}
                                </p>
                            </div>
                            <p className="my-4">
                                {position.description}
                            </p>
                            {!position.isExpanded && (
                                <h5
                                    className="hoverable"
                                    onClick={() => togglePosition(index, "isExpanded")}
                                >
                                    Read more
                                    {" "}
                                    <span className="small text-secondary">
                                        &#9660;
                                    </span>
                                </h5>
                            )}
                            <Collapse
                                isOpen={position.isExpanded}
                                className="row-collapsing"
                            >
                                <div className="markdown-rendered">
                                    <Markdown>
                                        {position.body}
                                    </Markdown>
                                </div>
                            </Collapse>
                            {position.isExpanded && (
                                <h5
                                    className="hoverable"
                                    onClick={() => togglePosition(index, "isExpanded")}
                                >
                                    Less
                                    {" "}
                                    <span className="small text-secondary">
                                        &#9650;
                                    </span>
                                </h5>
                            )}
                            <Button
                                className="mt-3 no-focus"
                                color={position.isOpen ? "secondary" : "primary"}
                                onClick={() => togglePosition(index, "isOpen")}
                            >
                                {position.isOpen ? "Close" : "Apply Now"}
                            </Button>
                            <Collapse
                                isOpen={position.isOpen}
                                className="row-collapsing mt-5"
                            >
                                <Form onSubmit={handleSubmit}>
                                    <FormGroup>
                                        <Label>
                                            Full Name
                                            <Input
                                                type="text"
                                                className="mt-1"
                                                name="fullname"
                                                value={formData.fullname}
                                                onChange={handleChange}
                                                disabled={submitted}
                                            />
                                            {error.fullname && (
                                                <FormText color="danger">
                                                    Please enter a valid Full Name using only English Latin characters.
                                                </FormText>
                                            )}
                                        </Label>
                                    </FormGroup>
                                    <FormGroup>
                                        <Label>
                                            Email
                                            <Input
                                                type="text"
                                                className="mt-1"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                disabled={submitted}
                                            />
                                            {error.email && (
                                                <FormText color="danger">
                                                    Please enter a valid email address.
                                                </FormText>
                                            )}
                                        </Label>
                                    </FormGroup>
                                    <FormGroup>
                                        <Input
                                            innerRef={inputFileRef}
                                            type="file"
                                            style={{ scale: 0 }}
                                            onChange={event => storeData(event.currentTarget.files)}
                                            accept=".pdf"
                                            multiple
                                            hidden
                                            disabled={submitted}
                                        />
                                        <Label>
                                            Resume, Cover Letter & References
                                            <div
                                                className="d-flex flex-column justify-content-center align-items-center row-gap-3 mt-1 px-2 py-4 text-secondary small"
                                                style={{
                                                    border: "1px solid var(--secondary)",
                                                    borderRadius: 5,
                                                    borderStyle: "dashed",
                                                }}
                                                onDragOver={event => event.preventDefault()}
                                                onDrop={event => {
                                                    event.preventDefault();
                                                    storeData(event.dataTransfer.files);
                                                }}
                                            >
                                                <div
                                                    className="d-flex flex-column row-gap-3 justify-content-center align-items-center"
                                                    {...((formData.files.length < 3 && !submitted) && {
                                                        style: { cursor: "pointer" },
                                                        onClick: () => inputFileRef.current?.click()
                                                    })}
                                                >
                                                    <BsFiletypePdf size={32} />
                                                    <p className="text-center">
                                                        {isMobile ? "Click here to upload" : "Click or Drag & Drop files to this area to upload"}
                                                    </p>
                                                </div>
                                                <div className="d-flex flex-column row-gap-2 align-items-center justify-content-center">
                                                    {formData.files.map((file, index) => (
                                                        <div
                                                            key={`${file.name}_${index}`}
                                                            className="d-flex flex-row column-gap-3 justify-content-between align-items-center"
                                                        >
                                                            <p className="d-flex flex-row justify-content-between m-0 p-0 fw-bold">
                                                                {file.name.length >= 25 ? (
                                                                    file.name.slice(0, 24) + "..."
                                                                ) : (
                                                                    file.name
                                                                )}
                                                            </p>
                                                            <BsXLg
                                                                {...(!submitted && {
                                                                    className: "hoverable",
                                                                    onClick: () => setFormData(prevFormData => ({
                                                                        ...prevFormData,
                                                                        files:  prevFormData.files.filter(f => f.name !== file.name),
                                                                    }))
                                                                })}
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                                <p
                                                    {...(error.file ? {
                                                        style: { color: colors.danger }
                                                    } : {
                                                        className: "text-muted"
                                                    })}
                                                >
                                                    You can upload up to 3 files
                                                </p>
                                            </div>
                                            <FormText color={error.note ? "danger" : "muted"}>
                                                Only PDF documents can be attached.
                                            </FormText>
                                        </Label>
                                    </FormGroup>
                                    <FormGroup>
                                        <Label>
                                            Message to Hiring Manager (Optional)
                                            <Input
                                                type="textarea"
                                                className="mt-1"
                                                name="message"
                                                value={formData.message}
                                                onChange={handleChange}
                                                disabled={submitted}
                                            />
                                        </Label>
                                    </FormGroup>
                                    {submitted ? (
                                        <SpinnerLoader size="button" color="success" />
                                    ) : (
                                        <Button
                                            color="success"
                                            type="submit"
                                            className="my-3"
                                            onClick={() => setFormData(prevFormData => ({ ...prevFormData, position: position.title }))}
                                            disabled={formData.fullname.trim().length < 1 || formData.email.trim().length < 1 || formData.files.length < 1}
                                        >
                                            Submit
                                        </Button>
                                    )}
                                </Form>
                            </Collapse>
                        </div>
                    </Col>
                ))}
            </Row>
        </article>
    );
}