import React, { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { setLocalStorageKey, useSSRHydrate, colors } from "./reducers/app";
import { BarLoader } from "react-spinners";
import routes from "./routes.js";

const View = lazy(() => import("./views/index.js"));
const Landing = lazy(() => import("./views/public/Landing.js"));

export default function App() {
    const user = useSelector(state => state.auth.user);
    const isRegistered = useSelector(state => state.app.isRegistered);
    const redirectFrom = useSelector(state => state.app.redirectFrom);
    
    const dispatch = useDispatch();
    const location = useLocation();

    const superuser = user && user.isSuperUser;

    const homeRoute = routes.findIndex(route => route.default && route.default(superuser));
    const ssrRoute = routes.find(route => route.ssr && route.test && route.test(location.pathname)) ?? {};

    const sidebarRoutes = routes.filter(route => (route.sidebar && (!route.path.startsWith("/administrator") || (route.path.startsWith("/administrator") && superuser))));
    const publicRoutes = routes.filter(route => route.public);
    const privateRoutes = [ ...routes.filter(route => !route.public), ...sidebarRoutes ];
    const redirectableRoutes = privateRoutes.filter(route => route.redirect);

    useSSRHydrate(!ssrRoute.path)

    useEffect(() => {
        console.log('\
_   ___ _ _         _____             _                           \n\
| | / | (_| |       |_   _|           | |                          \n\
| |/ /| |_| | ________| |_ __ __ _  __| | ___   ___ ___  _ __ ___  \n\
|    \\| | | |/ |______| | \'__/ _` |/ _` |/ _ \\ / __/ _ \\| \'_ ` _ \\ \n\
| |\\  | | |   <       | | | | (_| | (_| |  __/| (_| (_) | | | | | |\n\
\\_| \\_|_|_|_|\\_\\      \\_|_|  \\__,_|\\__,_|\\___(_)\\___\\___/|_| |_| |_|\
        ');
    }, []);

    useEffect(() => {
        if (user) {
            const cachedRoute = routes.find(route => route.cached && route.path === location.pathname);

            if (cachedRoute) {
                dispatch(setLocalStorageKey({ csUpdate: cachedRoute.path }));
            }
        }
    }, [user]);

    const ProtectRoutes = ({ children }) => {
        const isPublicRoute = publicRoutes.some(route => route.test && route.test(location.pathname));
        const isPrivateRoute = privateRoutes.some(route => route.path === location.pathname);
        const isRedirectableRoute = redirectableRoutes.some(route => route.path === location.pathname);

        if (user) {
            if (isPublicRoute || isPrivateRoute) {
                return children;
            } else {
                return <Navigate to={redirectFrom ?? routes[homeRoute].path} replace />;
            }
        } else if (isPrivateRoute) {
            if (isRedirectableRoute) {
                dispatch(setLocalStorageKey({
                    redirectFrom: location.pathname
                }));
            }

            return <Navigate to="/login" replace />;
        }

        return children;
    }

    return(
        <Suspense fallback={<BarLoader width="100%" color={colors.primary} />}>
            <ProtectRoutes>
                <Routes>
                    <Route 
                        exact 
                        index 
                        element={
                            user ? (
                                <Navigate to={routes[homeRoute].path} replace /> 
                            ) : (
                                <Landing />
                            )
                        } 
                    />
                    {routes.map((route, index) => {
                        const Element = route.element;

                        return(
                            <Route
                                key={index}
                                exact={route.exact}
                                path={route.path}
                                element={
                                    route.sidebar ? (
                                        <View 
                                            Component={Element} 
                                            sidebarRoutes={sidebarRoutes}
                                        />
                                    ) : (
                                        <Element />
                                    )
                                }
                            />
                        );
                    })}
                </Routes>
            </ProtectRoutes>
        </Suspense>
    );
}