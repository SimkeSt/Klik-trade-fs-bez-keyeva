import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { themes, subdomain } from "../reducers/app";

export default function Logo({ compact }) {
    const theme = useSelector(state => state.app.theme);
    const [logo, setLogo] = useState(null);

    const paths = window.location.pathname.split("/");
    const pathname = paths[paths.length - 1];

    const fullLogo = !subdomain && !compact;
    
    useEffect(() => {
        const updateTheme = () => {
            const isDarkTheme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
            const useDarkTheme = theme === themes.dark || (theme === themes.system && isDarkTheme);
        
            document.body.classList.toggle(themes.dark, useDarkTheme);
            document.body.classList.toggle(themes.light, !useDarkTheme);

            setLogo(
                <g>
                    <path d="m5 3.2v74.4c0 1.6 1.5 2.7 2.9 2.1l23-10.8q0.6-0.2 1.2-0.1l49 10.6c2 0.5 3.3-2.3 1.7-3.9l-74.4-74c-1.3-1.3-3.4-0.3-3.4 1.7z" fill={useDarkTheme ? "#ffffff" : "#1d253b"} fillRule="nonzero" opacity="1" stroke="none" />
                    <path d="m65 35.4c-9.8 0-17.8-7.9-17.8-17.7 0-9.8 8-17.7 17.8-17.7 9.8 0 17.8 7.9 17.8 17.7 0 9.8-8 17.7-17.8 17.7z" fill="#0fadcc" fillRule="nonzero" opacity="1" stroke="none" />
                    {fullLogo && (
                        <path d="m133.2 58h-10.2q-1.2-1.9-2.8-4-1.5-2.2-3.4-4.4-1.8-2.2-3.8-4.2-2-2-4-3.6v16.2h-8.6v-38.3h8.6v14.5q3.4-3.5 6.8-7.3 3.4-3.9 6.3-7.2h10.2q-3.9 4.7-7.9 9-3.9 4.3-8.3 8.7 4.6 3.8 8.9 9 4.3 5.3 8.2 11.6zm17.2-6.2l-1.2 6.8q-3.6-0.1-5.8-0.8-2.2-0.7-3.6-2-1.2-1.3-1.7-3.2-0.5-1.8-0.5-4.1v-32l8.2-1.3v31.6q0 1.1 0.2 2 0.2 0.9 0.6 1.5 0.5 0.6 1.4 1 0.9 0.4 2.4 0.5zm12.9-22.8v29h-8.2v-29zm0.7-8.4q0 2.2-1.5 3.6-1.4 1.2-3.4 1.2-2 0-3.5-1.2-1.4-1.4-1.4-3.6 0-2.3 1.4-3.6 1.5-1.3 3.5-1.3 2 0 3.4 1.3 1.5 1.3 1.5 3.6zm15.2-5.4v24.3q1.2-1.4 2.5-2.8 1.3-1.4 2.5-2.8 1.3-1.5 2.3-2.7 1.1-1.3 1.9-2.2h9.8q-3 3.3-5.8 6.4-2.8 3.1-6.1 6.3 1.7 1.5 3.5 3.6 1.7 2 3.4 4.3 1.6 2.2 3 4.4 1.4 2.2 2.3 4h-9.4q-0.9-1.4-2-3.1-1.1-1.8-2.4-3.5-1.3-1.8-2.7-3.4-1.4-1.6-2.8-2.7v12.7h-8.2v-41.5zm18.8 30.1v-7.5h16v7.5zm15.5-25.5h31.7v7.3h-11.6v30.9h-8.6v-30.9h-11.5zm51.7 9.7l-1.4 6.8q-1.1-0.3-2.6-0.5-1.5-0.4-3.2-0.4-0.7 0-1.9 0.2-1 0.1-1.6 0.3v22.2h-8.2v-27.5q2.2-0.8 5.2-1.5 3-0.7 6.7-0.7 0.7 0 1.6 0.1 1 0.1 1.9 0.3 1 0.1 1.9 0.3 0.9 0.2 1.6 0.4zm15 22.8q1.2 0 2.3 0 1.1-0.1 1.7-0.2v-6.2q-0.5-0.1-1.4-0.3-1-0.1-1.9-0.1-1.1 0-2.2 0.2-1 0.1-1.7 0.5-0.8 0.4-1.3 1-0.4 0.7-0.4 1.7 0 1.9 1.3 2.7 1.3 0.7 3.6 0.7zm-0.7-24q3.6 0 6.1 0.8 2.4 0.8 3.8 2.4 1.5 1.5 2.1 3.7 0.6 2.2 0.6 4.9v17.1q-1.7 0.4-4.9 1-3.1 0.5-7.6 0.5-2.8 0-5.1-0.5-2.3-0.5-3.9-1.6-1.7-1.2-2.6-3-0.9-1.8-0.9-4.5 0-2.5 1-4.3 1.1-1.7 2.8-2.8 1.7-1 3.9-1.5 2.2-0.5 4.6-0.5 1.6 0 2.8 0.2 1.3 0.1 2 0.3v-0.8q0-2.1-1.2-3.3-1.3-1.3-4.4-1.3-2.1 0-4.2 0.3-2 0.3-3.5 0.9l-1.1-6.7q0.8-0.2 1.8-0.4 1.1-0.3 2.4-0.4 1.2-0.3 2.6-0.4 1.5-0.1 2.9-0.1zm27.1 15q0 3.8 1.7 6.2 1.7 2.3 5.1 2.3 1.1 0 2-0.1 1-0.1 1.6-0.2v-15q-0.8-0.5-2.1-0.8-1.2-0.3-2.4-0.3-5.9 0-5.9 7.9zm18.6-28.1v41.9q-1.1 0.4-2.5 0.7-1.5 0.3-3.1 0.5-1.5 0.2-3.2 0.4-1.6 0.1-3.1 0.1-3.6 0-6.4-1.1-2.8-1-4.7-2.9-1.9-2-3-4.8-1-2.8-1-6.3 0-3.5 0.9-6.3 0.9-2.9 2.5-4.9 1.7-2 4.1-3 2.4-1.1 5.5-1.1 1.7 0 3 0.4 1.4 0.3 2.8 0.9v-13.1zm6.3 28.5q0-3.9 1.2-6.7 1.2-3 3.1-4.9 2-1.9 4.4-2.9 2.6-1 5.2-1 6.2 0 9.8 3.8 3.6 3.7 3.6 11.1 0 0.7-0.1 1.6 0 0.8-0.1 1.5h-18.6q0.2 2.5 2.3 4 2.1 1.5 5.7 1.5 2.2 0 4.4-0.4 2.2-0.4 3.6-1l1.1 6.6q-0.7 0.4-1.8 0.7-1.1 0.3-2.5 0.6-1.3 0.2-2.8 0.4-1.6 0.2-3.1 0.2-3.9 0-6.9-1.2-2.8-1.2-4.8-3.1-1.9-2.1-2.8-4.8-0.9-2.8-0.9-6zm8.5-3.2h10.8q0-1-0.3-2-0.3-1-1-1.8-0.6-0.7-1.6-1.2-0.9-0.5-2.4-0.5-1.3 0-2.3 0.5-1 0.4-1.7 1.2-0.6 0.8-1 1.8-0.4 1-0.5 2z" fill={useDarkTheme ? "#ffffff" : "#1d253b"} fillRule="nonzero" opacity="1" stroke="none" />
                    )}
                </g>
            );
        }

        updateTheme();

        ["dark", "light"].forEach(theme => window.matchMedia(`(prefers-color-scheme: ${theme})`).addEventListener("change", updateTheme));

        return () => {
            ["dark", "light"].forEach(theme => window.matchMedia(`(prefers-color-scheme: ${theme})`).removeEventListener("change", updateTheme));
        }
    }, [theme]);

    return(
        <div className="logo-img">
            <a 
                href={"/" + (subdomain ?? "")} 
                {...(subdomain && {
                    className: "logo-img d-flex flex-row align-items-center hoverable",
                    ...(pathname === subdomain && {
                        onClick: event => event.preventDefault()
                    })
                })}
                style={{ textDecoration: "none" }}
            >
                <svg
                    viewBox={`0 0 ${fullLogo ? "364 80" : "90 90"}`}
                    className="hoverable"
                    {...(fullLogo ? {
                        height: 30
                    } : {
                        width: subdomain ? 30 : 40
                    })}
                >
                    {logo}
                </svg>
                {subdomain && (
                    <h2 
                        className="mb-1" 
                        style={{ 
                            marginLeft: 2.5,
                            userSelect: "none" 
                        }}
                    >
                        {subdomain.charAt(0).toUpperCase() + subdomain.slice(1)}
                    </h2>
                )}
            </a>
        </div>
    );
}