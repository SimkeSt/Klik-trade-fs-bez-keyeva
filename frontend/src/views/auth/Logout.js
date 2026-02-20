import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../actions/auth";
import { Navigate } from "react-router-dom";

export default function Logout() {
    const user = useSelector(state => state.auth.user);
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(logout());
    }, [dispatch]);

    if (!user) {
        return <Navigate to="/login" replace />;
    }
}