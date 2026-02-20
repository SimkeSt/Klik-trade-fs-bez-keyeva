import React from "react";
import { colors } from "../reducers/app";
import { Spinner } from "reactstrap";

export default function SpinnerLoader({ size, color }) {
    switch (size) {
        case "card":
            return(
                <div 
                    style={{
                        position: "absolute",
                        top: "35%",
                        left: "50%",
                        transform: "translate(-35%, 50%)"
                    }}
                >
                    <Spinner
                        style={{ 
                            width: "5rem", 
                            height: "5rem", 
                            color: colors.primary
                        }} 
                    />
                </div>
            );
        
        case "button":
            return(
                <Spinner 
                    className="my-3" 
                    style={{ 
                        width: "2.75rem", 
                        height: "2.75rem",
                        color: colors[color]
                    }} 
                />
            );

        case "modal-button":
            return(
                <Spinner 
                    style={{ 
                        width: "1.75rem", 
                        height: "1.75rem",
                        color: colors[color]
                    }} 
                />
            );
        
        case "page":
            return(
                <div className="d-flex justify-content-center align-items-center pt-5 mt-5">
                    <Spinner 
                        style={{ 
                            width: "5rem", 
                            height: "5rem", 
                            color: colors.primary
                        }} 
                    />
                </div>
            );

        default:
            return(
                <Spinner 
                    style={{ 
                        width: size, 
                        height: size, 
                        color: color
                    }} 
                />
            );
    }
}