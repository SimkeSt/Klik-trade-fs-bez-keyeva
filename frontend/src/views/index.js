import React, { useState, lazy, Suspense } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import Sidebar from "../components/Sidebar.js";
const PopupModal = lazy(() => import("../components/PopupModal.js"));
const Tutorial = lazy(() => import("../components/Tutorial.js"));

export default function View({ Component, sidebarRoutes }) {
    const tsCompleted = useSelector(state => state.app.tsCompleted);
    const [popupModal, setPopupModal] = useState(null);

    const location = useLocation();
    const navigate = useNavigate();

    return(
        <div className="wrapper">
            <Suspense fallback={null}>
                {popupModal && (
                    <PopupModal
                        data={popupModal}
                        setData={setPopupModal}
                    />
                )}
                {!tsCompleted && (
                    <Tutorial
                        page={location.pathname}
                        setState={{
                            modal: setPopupModal,
                            navigate: navigate,
                        }}
                    />
                )}
            </Suspense>
            <Sidebar 
                routes={sidebarRoutes} 
                setState={{
                    modal: setPopupModal,
                    navigate: navigate
                }} 
            />
            <div className="main-panel">
                <Component 
                    setState={{
                        modal: setPopupModal,
                        navigate: navigate
                    }}  
                />
            </div>
        </div>
    );
}