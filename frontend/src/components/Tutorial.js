import React, { useEffect, useState } from "react";
import routes from "../routes";
import axios, { useRequestConfig, errorHandler } from "../axiosConfig";
import { useDispatch } from "react-redux";
import { useLanguage, setLocalStorageKey } from "../reducers/app";
import JoyRide from "react-joyride";

export const session_tutoiral_name = "ts-active";

export default function Tutorial({ page, setState }) {
    const [requestOptions, abortRequest] = useRequestConfig();
    const [tutorial, setTutorial] = useState(false);
    const { languageData, loading } = useLanguage(`components/modal/tutorial${page}`, tutorial);

    const dispatch = useDispatch();

    const markCompleted = () => {
        dispatch(setLocalStorageKey({ tsCompleted: true }));
        sessionStorage.removeItem(session_tutoiral_name);
    }

    const showTutorial = async () => {
        try {
            const response = await axios.get(
                `${process.env.API_HOST}/account/tutorial-check/`,
                requestOptions
            );

            return response.data.tutorial;
        } catch(error) {
            errorHandler(error, setState);
        }
    }

    const hideTutorial = () => {
        setTutorial(false);

        axios.post(
            `${process.env.API_HOST}/account/tutorial-set/`,
            null,
            requestOptions
        )
        .then(() => markCompleted())
        .catch(error => errorHandler(error, setState));
    }
    
    useEffect(() => {
        (async () => {
            const tsActive = sessionStorage.getItem(session_tutoiral_name);
            const show = await showTutorial();

            if (tsActive) {
                if (tsActive !== page) {
                    return;
                }

                if (!show) {
                    return markCompleted();
                }

                setTimeout(() => {
                    setTutorial(true);
                }, 250);
            }

            else if (show) {
                const isTutorialRoute = routes.some(route => route.tutorial && route.path === page);

                if (!isTutorialRoute) {
                    return;
                }

                setState.modal({
                    type: "alert",
                    path: "tutorial",
                    actionButtonColor: "success",
                    next: () => setState.modal({
                        type: "alert",
                        path: "tutorial/disclaimer",
                        actionButtonColor: "primary",
                        action: () => {
                            setTutorial(true);
                            sessionStorage.setItem(session_tutoiral_name, page);
                        },
                    }),
                    onCancel: hideTutorial
                });
            }

            else markCompleted();
        })();

        return () => abortRequest();
    }, []);

    const handleCallback = data => {
        const { index, type } = data;

        if (type === "step:after") {
            const currentStep = languageData.steps[index];
        
            if (currentStep.next) {
                sessionStorage.setItem(session_tutoiral_name, currentStep.next);
                setState.navigate(currentStep.next);
            }

            else if (index === languageData.steps.length - 1) {
                hideTutorial();
            }
        }
    }
    
    if (tutorial && !loading) {
        return(
            <JoyRide
                hideBackButton
                hideCloseButton
                disableCloseOnEsc
                disableOverlayClose
                locale={{
                    next: languageData.buttons.next,
                    last: languageData.steps[languageData.steps.length - 1].hasOwnProperty("next") ? languageData.buttons.next : languageData.buttons.last
                }}
                styles={{
                    buttonNext: {
                        position: "relative",
                        bottom: "0",
                        right: "50%",
                        transform: "translateX(50%)",
                        backgroundColor: "var(--info)"
                    },
                }}
                steps={languageData.steps}
                callback={handleCallback}
                continuous
            />
        );
    }
}