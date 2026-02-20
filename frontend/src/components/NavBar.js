import React, { useState, useEffect, lazy, Suspense } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setLocalStorageKey, useLanguage, locales, subdomain } from "../reducers/app";
import Logo from "./Logo";

const NavBarDropdown = lazy(() => import("./NavBarDropdown.js"));

import { 
    Container,
    Navbar,
    Nav,
    NavbarToggler,
    Collapse,
    ListGroup,
    ListGroupItem,
    Row,
    Col,
    Button
} from "reactstrap";

import { BsChevronUp, BsChevronDown } from "react-icons/bs";
import { MdClose } from "react-icons/md";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGlobe } from "@fortawesome/free-solid-svg-icons";

export default function NavBar({ setContentVisible, items }) {
    const { languageData, loading } = useLanguage("components/navbar");
    const user = useSelector(state => state.auth.user);
    const locale = useSelector(state => state.app.locale);
    
    const [localeOverlayVisible, setLocaleOverlayVisible] = useState(false);
	const [localeListVisible, setLocaleListVisible] = useState(false);
	const [collapsed, setCollapsed] = useState(true);

    const dispatch = useDispatch();

    const expand = items && items.length > 1 ? "md" : "sm";

	const toggleNavbar = () => {
		setLocaleListVisible(false);
		setCollapsed(!collapsed);
        setContentVisible(prev => !prev);
	}

    const toggleLocaleOverlay = () => {
		setLocaleOverlayVisible(!localeOverlayVisible);
        setContentVisible(prev => !prev);
	}

    const changeLocale = newLocale => {
        dispatch(setLocalStorageKey({
            locale: newLocale
        }));

        if (!collapsed) {
            toggleNavbar();
        } else {
            toggleLocaleOverlay();
        }
    }

    useEffect(() => {
		const handleResizeEvent = event => {
			if (event.target.innerWidth <= 575) {
				if (localeOverlayVisible) {
					toggleLocaleOverlay();
				}
			} 
			
			else if (!collapsed) {
				toggleNavbar();
			}
		}

		if (localeOverlayVisible || !collapsed) {
			window.addEventListener("resize", handleResizeEvent);
		} else {
			window.removeEventListener("resize", handleResizeEvent);
		}

		return () => window.removeEventListener("resize", handleResizeEvent);
	}, [localeOverlayVisible, collapsed]);

    return(
        !loading && (
            <header>
                <div 
                    className={`${localeOverlayVisible ? "d-flex" : "d-none"} position-fixed align-items-center justify-content-center p-5 vh-100 vw-100`}
                >
                    <span
                        className="hoverable text-muted"
                        onClick={toggleLocaleOverlay}
                        style={{
                            position: "absolute",
                            top: 35,
                            right: 50
                        }}
                    >
                        <MdClose size={48} />
                    </span>
                    <Row className="text-center row-gap-4">
                        {Object.entries(locales).map(([locale, [language, _]]) => (
                            <Col
                                key={locale}
                                xl={4}
                                md={4}
                                sm={4}
                                className="d-flex justify-content-center"
                            >
                                <h4
                                    className="hoverable" 
                                    onMouseOver={event => event.target.classList.add("link-primary")}
                                    onMouseLeave={event => event.target.classList.remove("link-primary")}
                                    onClick={() => changeLocale(locale)}
                                    style={{ 
                                        fontWeight: "500",
                                        width: "max-content",
                                        userSelect: "none"
                                    }}
                                >
                                    {language}
                                </h4>
                            </Col>
                        ))}
                    </Row>
                </div>
                <section>
                    <Navbar
                        expand={expand}
                        {...localeOverlayVisible && {
                            className: "d-none"
                        }}
                        {...!collapsed && {
                            style: {
                                zIndex: 999,
                                overflowY: "scroll",
                                display: "block",
                                position: "fixed",
                                top: 0,
                                left: 0,
                                width: "100%",
                                height: "100%"
                            }
                        }}
                    >
                        <Container className="d-flex justify-content-between column-gap-4 align-items-center px-0 py-2">
                            <Logo />
                            {items && (
                                <div
                                    className={`d-none d-${expand}-flex flex-column flex-${expand}-row column-gap-4`}
                                    {...(!collapsed && {
                                        className: "d-block",
                                        style: {
                                            position: "absolute",
                                            top: "50%",
                                            left: "50%",
                                            transform: "translate(-50%, -50%)"
                                        }
                                    })}
                                >
                                    <Suspense fallback={null}>
                                        <NavBarDropdown
                                            items={items}
                                            isCollapsed={collapsed}
                                        />
                                    </Suspense>
                                </div>
                            )}
                            <NavbarToggler
                                onClick={toggleNavbar}
                                style={{
                                    position: "absolute",
                                    right: "1em",
                                    margin: 0,
                                    padding: 0,
                                    border: "none",
                                }}
                            />
                            <Collapse
                                navbar
                                isOpen={!collapsed}
                                {...(collapsed && {
                                    className: "justify-content-end"
                                })}
                            >
                                <Nav
                                    navbar
                                    vertical={!collapsed}
                                    className="d-flex justify-content-end align-items-center ml-auto"
                                    {...(!collapsed && {
                                        style: {
                                            position: "absolute",
                                            bottom: 0,
                                            left: 0,
                                            left: "50%",
                                            transform: "translateX(-50%)"
                                        }
                                    })}
                                >
                                    <div
                                        className="d-flex justify-content-between align-items-center"
                                        {...((subdomain || user) && { className: "d-none" })}
                                        {...(!collapsed && {
                                            style: {
                                                cursor: "pointer",
                                                width: "90vw"
                                            }
                                        })}
                                        onClick={() => setLocaleListVisible(!localeListVisible)}
                                    >
                                        <span className="d-flex justify-content-between align-items-center column-gap-2">
                                            <FontAwesomeIcon
                                                icon={faGlobe}
                                                className="hoverable text-primary"
                                                {...(collapsed) && {
                                                    onClick: toggleLocaleOverlay
                                                }}
                                            />
                                            {collapsed ? (
                                                <span className="text-primary">
                                                    |
                                                </span>
                                            ) : (
                                                <h5 className="m-0 fw-bold text-primary">
                                                    {locales[locale][0]}
                                                </h5>
                                            )}
                                        </span>
                                        {!collapsed && (
                                            <span className="text-primary">
                                                {localeListVisible ? (
                                                    <BsChevronUp />
                                                ) : (
                                                    <BsChevronDown />
                                                )}
                                            </span>
                                        )}
                                    </div>
                                    <div 
                                        {...(collapsed ? {
                                            className: "d-flex flex-row align-items-center"
                                        } : {
                                            style: {
                                                position: "relative",
                                                width: "95vw",
                                                maxHeight: 200
                                            }
                                        })}
                                    >
                                        <ListGroup className="pb-4">
                                            <Collapse
                                                isOpen={!user && !collapsed && localeListVisible}
                                                className="row-collapsing mt-3"
                                                {...collapsed && {
                                                    className: "d-none"
                                                }}
                                            >
                                                {Object.entries(locales).map(([locale, [language, _]]) => (
                                                    <ListGroupItem
                                                        key={locale}
                                                        className="hoverable mt-1"
                                                        style={{
                                                            border: "none",
                                                            backgroundColor: "transparent",
                                                            userSelect: "none"
                                                        }}
                                                    >
                                                        <h5
                                                            className="m-0"
                                                            onClick={() => changeLocale(locale)}
                                                        >
                                                            {language}
                                                        </h5>
                                                    </ListGroupItem>
                                                ))}
                                            </Collapse>
                                        </ListGroup>
                                        {!user && (
                                            <Button
                                                className={`no-focus ${collapsed ? "btn-link text-primary" : "text-white"} fw-normal`}
                                                {...!collapsed && {
                                                    color: "primary",
                                                    style: {
                                                        padding: "10px 20px",
                                                        borderRadius: "50px",
                                                        width: "100%"
                                                    }
                                                }}
                                                href="/login"
                                            >
                                                {languageData.login}
                                            </Button>
                                        )}
                                        <Button
                                            className={"no-focus text-white fw-normal" + (!collapsed ? " mb-3" : "")}
                                            color={!user ? "success" : "primary"}
                                            href={!user ? "/register" : "/"}
                                            style={{
                                                padding: "10px 20px",
                                                borderRadius: "50px",
                                                ...(!collapsed && {
                                                    width: "100%"
                                                })
                                            }}
                                        >
                                            {!user ? languageData.register : languageData.home}
                                        </Button>
                                    </div>
                                </Nav>
                            </Collapse>
                        </Container>
                    </Navbar>
                </section>
            </header>
        )
    );
}