import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../reducers/app";

import { Container, Collapse } from "reactstrap";

import { 
    BsChevronDown,
    BsChevronUp,
    BsFacebook,
    BsInstagram,
    BsTwitterX,
    BsLinkedin
} from "react-icons/bs";

export default function Footer() {
    const { languageData, loading } = useLanguage("components/footer");
    const [open, setOpen] = useState(false);
    const location = useLocation()

    const isLanding = location.pathname === "/"; // na landingu je samo light mode

    const stopPropagation = event => event.stopPropagation();

    const SocialLinks = () => {
        const socials = {
            "https://www.facebook.com/klik_trade": BsFacebook,
            "https://www.instagram.com/klik_trade": BsInstagram,
            "https://twitter.com/klik_trade": BsTwitterX,
            "https://www.linkedin.com/company/klik-trade-ltd": BsLinkedin
        }

        return(
            <div className="d-flex flex-row column-gap-4 align-items-center m-0">
                {Object.entries(socials).map(([href, Icon]) => (
                    <a 
                        key={href}
                        href={href}
                        target="_blank" 
                        onClick={stopPropagation}
                    >
                        <Icon className={`text-${isLanding ? "black" : "primary"} hoverable`} size={16} />
                    </a>
                ))}
            </div>
        );
    }

    return(
        <footer 
            className={`footer m-0 px-0 ${isLanding ? "bg-light" : ""}`}
            style={{ backgroundColor: "var(--card-background)", marginTop: "100px" }}
        >
            <Container 
                className="d-flex flex-column-reverse flex-md-row justify-content-end align-items-center align-items-md-start row-gap-3 p-3 my-3"
                style={{ 
                    borderBottom: "1px solid var(--secondary)"
                }}
            >
                <div className="d-flex flex-column justify-content-center align-items-center align-items-lg-start row-gap-3">
                    <ul 
                        className="p-0"
                        style={{ width: 150, listStyleType: "none" }}
                    >
                        <li className="d-flex flex-row justify-content-center justify-content-md-start align-items-center column-gap-2 mb-2">
                            {!loading && (
                                <p className={`text-${isLanding ? "black" : "primary"} fw-normal m-0`}>
                                    <span className="d-none d-md-block">
                                        {languageData.ul.company.title}
                                    </span>
                                    <span 
                                        className="d-md-none hoverable" 
                                        onClick={() => setOpen(!open)}
                                    >
                                        {languageData.ul.company.title}
                                    </span>
                                </p>
                            )}
                            <div className={`d-block d-md-none text-${isLanding ? "black" : "primary"}`}>
                                {open ? <BsChevronUp size={16} /> : <BsChevronDown size={16} />}
                            </div>
                        </li>
                        {!loading && (
                            <Collapse
                                isOpen={open}
                                className="row-collapsing d-md-block"
                            >
                                {Object.entries(languageData.ul.company.li).map(([text, href]) => (
                                    <li 
                                        key={href}
                                        className="d-flex justify-content-center justify-content-md-start py-3 py-md-2"
                                    >
                                        <a
                                            className="text-decoration-none"
                                            href={href}
                                            target="_blank"
                                            onClick={event => {
                                                event.stopPropagation();
                                                event.target.classList.remove("link-primary");

                                                if (location.pathname === href) {
                                                    event.preventDefault();
                                                }
                                            }}
                                            onMouseOver={event => event.target.classList.add("link-primary")}
                                            onMouseLeave={event => event.target.classList.remove("link-primary")}
                                            style={{ fontWeight: 400 }}
                                        >
                                            <small className={`d-none d-md-block text-${isLanding ? "black" : "primary"}`}>
                                                {text}
                                            </small>
                                            <span className={`d-block d-md-none text-${isLanding ? "black" : "primary"}`}>
                                                {text}
                                            </span>
                                        </a>
                                    </li>
                                ))}
                            </Collapse>
                        )}
                    </ul>
                </div>
                <div className="d-flex flex-column justify-content-center align-items-center align-items-lg-start row-gap-3">
                    <a href="/">
                        <img
                            src={`${process.env.STATIC_HOST}/static/img/klik-trade_logo_grayscale_compact-48x48.png`}
                            alt="Klik-Trade Logo"
                            draggable={false}
                        />
                    </a>
                    <ul 
                        className="p-0"
                        style={{ width: 250, listStyleType: "none" }}
                    >
                        <li>
                            <p className={`py-3 small text-${isLanding ? "dark" : "secondary"}`}>
                                {!loading && languageData.ul.about.description}
                            </p>
                        </li>
                        {!loading && (
                            Object.entries(languageData.ul.about.li).map(([text, href]) => (
                                <li 
                                    key={href}
                                    className="d-flex justify-content-center justify-content-md-start py-3 py-md-2"
                                >
                                    <a
                                        className="text-decoration-none"
                                        href={href}
                                        target="_blank"
                                        onClick={event => {
                                            event.stopPropagation();
                                            event.target.classList.remove("link-primary");

                                            if (location.pathname === href) {
                                                event.preventDefault();
                                            }
                                        }}
                                        onMouseOver={event => event.target.classList.add("link-primary")}
                                        onMouseLeave={event => event.target.classList.remove("link-primary")}
                                        style={{ fontWeight: 400 }}
                                    >
                                        <small className={`d-none d-md-block text-${isLanding ? "black" : "primary"}`}>
                                            {text}
                                        </small>
                                        <span className={`d-block d-md-none text-${isLanding ? "black" : "primary"}`}>
                                            {text}
                                        </span>
                                    </a>
                                </li>
                            ))
                        )}
                    </ul>
                </div>
            </Container>
            <Container className="d-flex flex-column flex-md-row gap-5 justify-content-between align-items-center p-3">
                <SocialLinks />
                <div className="d-flex flex-md-row gap-4 flex-wrap justify-content-center">
                    {!loading && (
                        Object.entries(languageData.legal).map(([text, href]) => (
                            <a
                                key={href}
                                href={href}
                                target="_blank"
                                className={`text-${isLanding ? "black" : "primary"} text-decoration-none small`}
                                onMouseOver={event => event.target.classList.add("link-primary")}
                                onMouseLeave={event => event.target.classList.remove("link-primary")}
                                onClick={event => event.target.classList.remove("link-primary")}
                                style={{ fontWeight: 400 }}
                             >
                                {text}
                            </a>
                        ))
                    )}
                    <p className={`align-self-center small text-${isLanding ? "black" : "primary"}`} style={{ fontWeight: 400 }}>
                        © 2023-{new Date().getFullYear()} Klik-Trade, Ltd
                    </p>
                </div>
            </Container>
        </footer>
    );
}