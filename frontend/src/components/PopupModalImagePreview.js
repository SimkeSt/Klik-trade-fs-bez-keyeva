import React from "react";
import { useLanguage } from "../reducers/app";
import { 
    Row, 
    Col
} from "reactstrap";

const generateRandomFilename = file => {
    const length = 30;
    const characters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const extension = file.name.split(".").pop().toLowerCase();

    let filename = "";

    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);

        filename += characters[randomIndex];
    }

    return `${filename}.${extension}`;
}

const appendEntries = file => {
    file.randomName = generateRandomFilename(file);
    file.srcURL = URL.createObjectURL(file);
    file.alt = file.name.split(".")[0].toLowerCase();
}

export default function ImagePreview({ file, multiple }) {
    if (!file || !file[0].name) return;

    if (multiple) {
        const { languageData, loading } = useLanguage("components/modal/admin/blog/_image-preview");

        if (!loading) {
            return(
                <div onClick={event => event.preventDefault()}>
                    <Row className="mt-3">
                        <Col>
                            <h4>
                                {languageData.title}
                            </h4>
                        </Col>
                    </Row>
                    {Object.keys(file).map((fileNumber, index) => {
                        if (!file[fileNumber].randomName) {
                            appendEntries(file[fileNumber]);
                        }

                        return(
                            <Row key={index} className="mb-2">
                                <Col className="d-flex flex-row justify-content-start column-gap-2 align-items-center">
                                    <img
                                        src={file[fileNumber].srcURL}
                                        alt={file[fileNumber].alt}
                                        onClick={event => event.preventDefault()}
                                        height={50}
                                        draggable={false}
                                    />
                                    <p>
                                        {`![${file[fileNumber].alt}](${process.env.STATIC_HOST}/static/img/blog/${file[fileNumber].randomName})`}
                                    </p>
                                </Col>
                            </Row>
                        );
                    })}
                </div>
            );
        }
    }

    if (!file[0].randomName) {
        appendEntries(file[0]);
    }

    return(
        <img
            src={file[0].srcURL}
            alt={file[0].alt}
            onClick={event => event.preventDefault()}
            style={{ maxWidth: "100%", height: "auto" }}
            draggable={false}
        />
    );
}