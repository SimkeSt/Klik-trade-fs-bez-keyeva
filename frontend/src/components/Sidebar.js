import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage, colors } from "../reducers/app";
import { Helmet } from "react-helmet-async";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { BarLoader } from "react-spinners";
import { Nav } from "reactstrap";

import Logo from "./Logo";

export default function Sidebar({ routes, setState }) {
    const { languageData, loading } = useLanguage("components/sidebar");
    const location = useLocation();
    const [width, setWidth] = useState(window.innerWidth);

    const isMobile = width <= 991;

    useEffect(() => {
        function handleWindowSizeChange() {
            setWidth(window.innerWidth);
        }

        window.addEventListener("resize", handleWindowSizeChange);

        return () => window.removeEventListener("resize", handleWindowSizeChange);
    }, []);

    return(
        <div className="sidebar">
            <div className="sidebar-wrapper">
                <div className={isMobile ? "d-none" : "p-4"}>
                    <Logo compact={true} />
                </div>
                <Nav>
                    {routes.map((route, key) => (
                        <li key={key}>
                            {(!loading && (route.path === location.pathname)) && (
                                <Helmet>
                                    <title>{`${languageData[route.name]} | Klik-Trade`}</title>
                                </Helmet>
                            )}
                            <span
                                className={"nav-link" + ((!loading && (route.path === location.pathname)) ? " nav-link-selected" : "")}
                                {...location.pathname !== route.path && (
                                    {onClick: () => {
                                        if (route.path === "/logout") {
                                            setState.modal({
                                                path: "logout",
                                                action: () => setState.navigate("/logout")
                                            });
                                        }
    
                                        else if (location.pathname !== route.path) {
                                            setState.navigate(route.path);
                                        }
                                    }}   
                                )}
                            >
                                <i>
                                    <FontAwesomeIcon icon={route.icon} {...(loading && { style: { opacity: "0" } })} />
                                </i>
                                {!isMobile && (
                                    loading ? (
                                        <p style={{ width: "100%", minHeight: "1rem" }}>
                                            <BarLoader width="100%" color={colors.primary} />
                                        </p>
                                    ) : (
                                        <p>
                                            {languageData[`${route.name}`]}
                                        </p>
                                    )
                                )}
                            </span>
                        </li>
                    ))}
                </Nav>
            </div>
        </div>
    );
}