import React, { useState, useEffect, lazy, Suspense } from "react";
import { useLanguage, isMobile } from "../reducers/app";

import SpinnerLoader from "./SpinnerLoader";

import {
    Modal,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Row,
    Col,
    Label,
    Input,
    Button,
    UncontrolledTooltip
} from "reactstrap";

import { BsEye, BsEyeSlash } from "react-icons/bs";

const Markdown = lazy(() => import("./Markdown.js"));
const ImagePreview = lazy(() => import("./PopupModalImagePreview.js"));

export default function PopupModal({ data, setData }) {
    let { languageData } = useLanguage(`components/modal/${data.path}`);
    const [open, setOpen] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState({});
    const [dataSubmitted, setDataSubmitted] = useState(false);
    const [formData, setFormData] = useState({});
    const [formErrors, setFormErrors] = useState({});

    const formFilled = !(Object.keys(formData).length === 0 || Object.values(formData).some(value => value === "" || value === null || value === undefined));

    useEffect(() => setOpen(true), []);

    useEffect(() => {
        setDataSubmitted(false);
    }, [formData, formErrors, data.path]);

    const closeModal = async () => {
        setOpen(false);

        await new Promise(resolve => setTimeout(() => resolve(), 500)); // 500ms traje animacija zatvaranja
        
        setData(null);
    };

    function handleSubmit() {
        if (data.next) {
            setDataSubmitted(true);
            data.next(formData, setFormErrors, data.actionData);

            return;
        }

        if (data.action) {
            data.action(formData, data.actionData);
        }

        closeModal();
    }

    return(
        languageData && (
            <Modal 
                isOpen={open}
                {...!data.safeClose && {
                    ...(data.type !== "alert" && {
                        toggle: closeModal,
                        keyboard: true
                    })
                }}
                {...data.type === "post" &&  { size: "xl" }}
                {...data.onClosed && { onClosed: data.onClosed }}
            >
                <ModalHeader
                    {...data.type !== "alert" && { toggle: closeModal }}
                    {...data.type === "alert" && { className: "justify-content-center" }}
                >
                    {languageData.header.title}
                </ModalHeader>
                <ModalBody {...data.type === "alert" && { className: "text-center", style: { whiteSpace: "pre-line" } }}>
                    {languageData.body.text && (
                        <Row className="pb-4">
                            <Col>
                                <h6 style={{ textTransform: "none", fontWeight: "normal" }}>
                                    {data.textInsert ? (
                                        `${languageData.body.text.beforeInsert}${data.textInsert}${languageData.body.text.afterInsert}`
                                    ) : (
                                        `${languageData.body.text}`
                                    )}
                                </h6>
                            </Col>
                        </Row>
                    )}
                    {data.form && 
                        data.form.map((entry, index) => (
                            languageData.body?.form?.[index] && (
                                <Row key={index} className="pb-2">
                                    <Col>
                                        <Label {...formErrors[entry.label] && { className: "error" }}>
                                            {formErrors[entry.label] ? languageData.body.form[index][`${formErrors[entry.label]}`] : languageData.body.form[index].label}
                                            <div style={{ position: "relative" }}>
                                                <Input
                                                    type={passwordVisible[entry.label] ? "text" : entry.input.type}
                                                    name={entry.label}
                                                    {...(entry.input.type === "file" ? {
                                                        accept: entry.input.accept,
                                                        multiple: entry.input.multiple
                                                    } : {
                                                        value: formData[entry.label] !== undefined ? formData[entry.label] :
                                                            "defaultValue" in entry.input ?
                                                                (setFormData(formData => ({
                                                                    ...formData,
                                                                    [entry.label]: entry.input.defaultValue
                                                                })), entry.input.defaultValue)
                                                            :
                                                                (setFormData(formData => ({
                                                                    ...formData,
                                                                    [entry.label]: ""
                                                                })), "")
                                                    })}
                                                    {...(entry.input.type === "checkbox" && {
                                                        checked: formData[entry.label] !== undefined ? formData[entry.label] :
                                                            "checked" in entry.input ?
                                                                (setFormData(formData => ({
                                                                    ...formData,
                                                                    [entry.label]: entry.input.checked
                                                                })), entry.input.checked)
                                                            : 
                                                            (setFormData(formData => ({
                                                                ...formData,
                                                                [entry.label]: ""
                                                            })), ""),
                                                        onClick: () => setFormData({ ...formData, [entry.label]: !formData[entry.label] })
                                                    })}
                                                    {...(entry.input.type === "select" && {
                                                        className: "form-select custom-select"
                                                    })}
                                                    placeholder={languageData.body.form[index].placeholder}
                                                    autoComplete={entry.input.autoComplete}
                                                    maxLength={entry.input.maxLength}
                                                    onChange={event => {
                                                        if (formErrors[entry.label]) {
                                                            setFormErrors({
                                                                ...formErrors,
                                                                [entry.label]: null
                                                            });
                                                        }

                                                        const updatedEntry = { [entry.label]: event.target.files ?? event.target.value };

                                                        if (entry.input.type === "checkbox") {
                                                            updatedEntry[entry.label] = !formData[entry.label];
                                                        }

                                                        setFormData(prevFormData => ({ ...prevFormData, ...updatedEntry }));
                                                    }}
                                                    onKeyDown={event => {
                                                        if (entry.input.type !== "textarea" && event.key === "Enter" && formFilled) {
                                                            handleSubmit();
                                                        }
                                                    }}
                                                    disabled={dataSubmitted}
                                                >
                                                    {entry.input.childNodes}
                                                </Input>
                                                {(entry.input.type === "password" && formData[entry.label]?.length > 0) && (
                                                    <span
                                                        className={`password-eye _${index}_`}
                                                        {...(dataSubmitted && { style: { display: "none" } })}
                                                        onClick={() => setPasswordVisible({
                                                            ...passwordVisible,
                                                            [entry.label]: !passwordVisible[entry.label]
                                                        })}
                                                    >
                                                        {passwordVisible[entry.label] ? <BsEye /> : <BsEyeSlash />}
                                                        <UncontrolledTooltip
                                                            target={`.password-eye._${index}_`} 
                                                            placement="right"
                                                            {...((isMobile || dataSubmitted) && {
                                                                isOpen: false
                                                            })}
                                                        >
                                                            {passwordVisible[entry.label] ? languageData.body.tooltip.hidePassword : languageData.body.tooltip.showPassword}
                                                        </UncontrolledTooltip>
                                                    </span>
                                                )}
                                                {entry.input.type === "file" && (
                                                    <Suspense fallback={null}>
                                                        <ImagePreview 
                                                            file={formData[entry.label] ?? entry.input.defaultValue} 
                                                            multiple={entry.input.multiple}
                                                        />
                                                    </Suspense>
                                                )}
                                                {(entry.input.onChangeInputType === "html") && (
                                                    <Suspense fallback={null}>
                                                        <div className="markdown-rendered mt-4">
                                                            <Markdown media={formData.media}>
                                                                {formData[entry.label]}
                                                            </Markdown>
                                                        </div>
                                                    </Suspense>
                                                )}
                                            </div>
                                        </Label>
                                    </Col>
                                </Row>
                            )
                        )
                    )}
                </ModalBody>
                {languageData.footer && (
                    <ModalFooter className={`p-4 d-flex ${!languageData.footer.cancelButton ? "justify-content-center" : "justify-content-between"} align-items-center`}>
                        {languageData.footer.cancelButton && (
                            <Button 
                                className="no-focus" 
                                color="secondary"
                                onClick={() => {
                                    if (data.onCancel) {
                                        data.onCancel();
                                    }

                                    closeModal();
                                }}
                            >
                                {languageData.footer.cancelButton}
                            </Button>
                        )}
                        {dataSubmitted ? (
                            <SpinnerLoader size="modal-button" color={data.actionButtonColor || "primary"} />
                        ) : (
                            <Button 
                                className="no-focus" 
                                color={data.actionButtonColor || "primary"} 
                                onClick={handleSubmit}
                                disabled={data.form ? !formFilled : false}
                            >
                                {languageData.footer.actionButton}
                            </Button>
                        )}
                    </ModalFooter>
                )}
            </Modal>
        )
    );
}