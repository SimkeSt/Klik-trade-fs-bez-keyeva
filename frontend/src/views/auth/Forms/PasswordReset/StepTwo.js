import React from "react";
import { useLanguage } from "../../../../reducers/app";

import {
    Button,
    Row,
    Col,
} from "reactstrap";

export default function StepTwo({ values, setState }){
    const { languageData, loading } = useLanguage("password-reset/step2");     

    const obscureEmail = email => {
        const [name, domain] = email.split('@');

        return `${name[0]}${name[1] ? name[1] : ''}${new Array(name[1] ? name.length - 1 : name.length).join('*')}@${domain}`;
    }
    
    return(
        !loading && (
            <>
                <div className="text-center">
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
                    <p
                        className="py-2"
                        style={{
                            textAlign: "left",
                            fontWeight: "300"
                        }}
                    >
                        {languageData.text?.beforeEmailInsert}
                        {obscureEmail(values.email)}
                        <br/><br/>
                        {languageData.text?.afterEmailInsert}                
                    </p>
                </div>
                <Row className="d-flex justify-content-center align-items-center text-white pt-5">
                    <Col className="flex-shrink-0 text-center">
                        <Button 
                            className="text-white"
                            color="primary" 
                            style={{
                                padding: "10px 50px",
                                borderRadius: "50px",
                            }}
                            onClick={() => setState.navigate("/login")}
                        >
                            {languageData.backButton}
                        </Button>
                    </Col>
                </Row>
            </>
        )
    );
}
