import React, { useState, useEffect, lazy, Suspense } from "react";
import axios, { useRequestConfig, errorHandler } from "../../../../axiosConfig";
import { useLanguage } from "../../../../reducers/app.js";

import SpinnerLoader from "../../../../components/SpinnerLoader.js";

import {
    Card,
    CardHeader,
    CardTitle,
    CardBody,
    ButtonGroup,
    Button
} from "reactstrap";

const UsersOverview = lazy(() => import("./UsersOverview.js"));
const PlansOverview = lazy(() => import("./PlansOverview.js"));
const CareersOverview = lazy(() => import("./CareersOverview.js"));
const BlogOverview = lazy(() => import("./BlogOverview.js"));
const AnalyticsOverview = lazy(() => import("./AnalyticsOverview.js"));

export default function Admin({ setState }){
    const { languageData, loading } = useLanguage("admin");
    const [requestOptions, abortRequest] = useRequestConfig();
    const [isModerator, setIsModerator] = useState(JSON.parse(sessionStorage.getItem("mod")) ?? null);
    const [currentView, setCurrentView] = useState(sessionStorage.getItem("admin-view") ?? "users");

    const switchView = view => () => {
        setCurrentView(view);
        sessionStorage.setItem("admin-view", view);
    }

    const switchViewMod = () => switchView(currentView !== "users" && currentView !== "plans" ? currentView : "careers")();
    
    const renderViews = () => {  
        switch (currentView) {
            case "plans": 
                return(
                    <PlansOverview setState={setState} />
                );

            case "careers":
                return(
                    <CareersOverview setState={setState} />
                );

            case "blog":
                return (
                    <BlogOverview setState={setState} />
                )

            case "analytics":
                return (
                    <AnalyticsOverview setState={setState} />
                )

            default:
                return(
                    <UsersOverview setState={setState} />
                );
        }
    }

    useEffect(() => {
        if (isModerator) {
            return switchViewMod();
        }

        axios
            .get(
                `${process.env.API_HOST}/account/moderator/`, 
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    const moderator = response.data.moderator

                    if (moderator) {
                        switchViewMod();
                    }

                    setIsModerator(moderator);
                    sessionStorage.setItem("mod", JSON.stringify(moderator));
                }
            })
            .catch(error => errorHandler(error, setState))

        return () => abortRequest();
    }, []);

    return(
        <div className="content">
            <Card>
                {loading || isModerator === null ? (
                    <SpinnerLoader size="card" />
                ) : (
                    <>
                        <CardHeader className="text-center">
                            <ButtonGroup>
                                {!isModerator && (
                                    <>
                                        <Button
                                            tag="label"
                                            className={`btn-primary${currentView === "users" ? " active" : ""}`}
                                            onClick={switchView("users")}
                                        >
                                            {languageData.card.usersButton}
                                        </Button>
                                        <Button
                                            tag="label"
                                            className={`btn-primary${currentView === "plans" ? " active" : ""}`}
                                            onClick={switchView("plans")}
                                        >
                                            {languageData.card.plansButton}
                                        </Button>
                                    </>
                                )}
                                <Button
                                    tag="label"
                                    className={`btn-primary${currentView === "careers" ? " active" : ""}`}
                                    onClick={switchView("careers")}
                                >
                                    {languageData.card.careersButton}
                                </Button>
                                <Button
                                    tag="label"
                                    className={`btn-primary${currentView === "blog" ? " active" : ""}`}
                                    onClick={switchView("blog")}
                                >
                                    {languageData.card.blogButton}
                                </Button>
                                <Button
                                    tag="label"
                                    className={`btn-primary${currentView === "analytics" ? " active" : ""}`}
                                    onClick={switchView("analytics")}
                                >
                                    Analytics
                                </Button>
                            </ButtonGroup>
                        </CardHeader>
                        <CardBody>
                            <Suspense 
                                fallback={
                                    <SpinnerLoader size="page" />
                                }
                            >
                                {renderViews()}
                            </Suspense>
                        </CardBody>
                    </>
                )}
            </Card>
        </div>
    );
}