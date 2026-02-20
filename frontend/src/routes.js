import { lazy } from "react";
import { 
    faUserGear, 
    faChartSimple, 
    faHandHoldingDollar, 
    faGear,
    faRightFromBracket
} from "@fortawesome/free-solid-svg-icons";

import Layout from "./components/Layout.js";

// public views
const Plans = lazy(() => import("./views/public/Plans.js"));
const TermsOfUse = lazy(() => import("./views/public/legal/TermsOfUse.js"));
const FAQ = lazy(() => import("./views/public/FAQ.js"));
const About = lazy(() => import("./views/public/About.js"));
const Blog = lazy(() => import("./views/public/blog/Blog.js"));
const Careers = lazy(() => import("./views/public/careers/Careers.js"));
const PageNotFound = lazy(() => import("./views/public/PageNotFound.js"));

// private views
// const CryptoSelection = lazy(() => import("./views/private/CryptoSelection.js"));
const PaymentSuccess = lazy(() => import("./views/private/payments/PaymentSuccess.js"))
const PaymentFail = lazy(() => import("./views/private/payments/PaymentFail.js"));

// private views (sidebar)
const Admin = lazy(() => import("./views/private/sidebar/admin/Admin.js"));
const Forecast = lazy(() => import("./views/private/sidebar/forecast/Forecast.js"));
const Affiliate = lazy(() => import("./views/private/sidebar/Affiliate.js"));
const Settings = lazy(() => import("./views/private/sidebar/Settings.js"));

// auth
const Login = lazy(() => import("./views/auth/Login.js"));
const SignUp = lazy(() => import("./views/auth/SignUp.js"));
const Logout = lazy(() => import("./views/auth/Logout.js"));
const PasswordReset = lazy(() => import("./views/auth/PasswordReset.js"));

const routes = [
    {
        path: "/",
        exact: true,
        public: true,
        element: Layout
    },
    {
        path: "/login",
        exact: true,
        public: true,
        element: Login
    },
    {
        path: "/register",
        exact: true,
        public: true,
        element: SignUp
    },
    {
        path: "/password-reset/:uuid?",
        exact: true,
        public: true,
        element: PasswordReset
    },
    {
        path: "/administrator",
        name: "admin",
        sidebar: true,
        default: superuser => superuser,
        element: Admin,
        icon: faUserGear
    },
    {
        path: "/forecast",
        name: "forecast",
        redirect: true,
        sidebar: true,
        tutorial: true,
        default: superuser => !superuser,
        element: Forecast,
        icon: faChartSimple,
    },
    {
        path: "/affiliate",
        name: "affiliate",
        redirect: true,
        sidebar: true,
        tutorial: true,
        cached: true,
        element: Affiliate,
        icon: faHandHoldingDollar,
    },
    {
        path: "/settings",
        name: "settings",
        redirect: true,
        sidebar: true,
        cached: true,
        element: Settings,
        icon: faGear,
    },
    {
        path: "/logout",
        name: "logout",
        sidebar: true,
        element: Logout,
        icon: faRightFromBracket
    },
    // {
    //     path: "/crypto-selection",
    //     element: CryptoSelection
    // },
    {
        path: "/plans",
        exact: true,
        public: true,
        ssr: true,
        test: pathname => /^\/plans\/?$/.test(pathname),
        element: Plans
    },
    {
        path: "/payment-success",
        element: PaymentSuccess
    },
    {
        path: "/payment-fail",
        element: PaymentFail
    },
    {
        path: "/terms-of-use",
        exact: true,
        public: true,
        ssr: false,
        test: pathname => /^\/terms-of-use\/?$/.test(pathname),
        element: TermsOfUse
    },
    {
        path: "/faq",
        exact: true,
        public: true,
        ssr: false,
        test: pathname => /^\/faq\/?$/.test(pathname),
        element: FAQ
    },
    {
        path: "/about",
        exact: true,
        public: true,
        ssr: false,
        test: pathname => /^\/about\/?$/.test(pathname),
        element: About
    },
    {
        path: "/blog/:slug?/:category?/:page?/:pageNumber?",
        name: "blog",
        exact: true,
        public: true,
        ssr: true,
        subdomain: true,
        test: pathname => /^\/blog\/?(?:\/[^\/]+)*(?:\/[^\/]+\/?)?$/.test(pathname),
        element: Blog
    },
    {
        path: "/careers",
        name: "careers",
        exact: true,
        public: true,
        ssr: true,
        subdomain: true,
        test: pathname => /^\/careers\/?$/.test(pathname),
        element: Careers
    },
    {
        path: "*",
        exact: false,
        public: true,
        element: PageNotFound
    }
];

export default routes;