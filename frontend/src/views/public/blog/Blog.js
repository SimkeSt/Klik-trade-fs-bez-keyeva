import React, { useState, lazy, Suspense } from "react";
import { useParams } from "react-router-dom";
import { getCookie } from "../../../scripts/cookieParser.js";
import format from "../../../scripts/formatter";

import NavBar from "../../../components/NavBar";
import Footer from "../../../components/Footer";
import SpinnerLoader from "../../../components/SpinnerLoader";

import { BsVectorPen, BsCalendar, BsClock } from "react-icons/bs";

const Home = lazy(() => import("./Home.js"));
const Category = lazy(() => import ("./Category.js"));
const Post = lazy(() => import("./Post.js"));
const SubscribeNotify = lazy(() => import("./SubscribeNotify.js"));
const NotFound = lazy(() => import("./NotFound.js"));

const CATEGORIES = {
    "latest": "Latest Posts",
    "featured": "Featured",
    "tips": "Tips & Tricks",
    "news": "Klik-Trade News"
}

const meta = {
    author: <BsVectorPen />,
    date: <BsCalendar />,
    content: <BsClock />
}

const meta_format = {
    author: author => author.toUpperCase(),
    date: format.date,
    content: format.readTime
}

const MAX_DESCRIPTION_LENGTH = 20;

export const getAltImageSrc = imageSrc => imageSrc.replace("blog/", "blog/alt_").replace(/\.[^.]+$/, ".webp");

export default function Blog() {
    const [contentVisible, setContentVisible] = useState(true);

    const { slug, category, page, pageNumber } = useParams();

    const Meta = ({ post }) => {
        return(
            <React.Fragment key={"meta" + post.slug}>
                <p className="d-flex flex-row flex-wrap justify-content-start align-items-center row-gap-2 column-gap-4 p-4 pb-0 small text-secondary fw-light">
                    {Object.entries(meta).map(([key, icon], index) => (
                        <span 
                            key={key + index}
                            className={`${key === "date" ? "d-none d-md-flex" : "d-flex"} flex-row justify-content-between align-items-center column-gap-2`}
                        >
                            {icon}
                            {meta_format[key](post[key])}
                        </span>
                    ))}
                </p>
                <div className="p-4 text-break">
                    <a 
                        href={"/blog/" + post.slug} 
                        className="link-primary"
                        onClick={post.onClick}
                    >
                        <h4 {...post.titleClass}>
                            {post.title}
                        </h4>
                    </a>
                    {post.showDescription && (
                        <p className="d-none d-md-block lh-lg">
                            {post.description.length ? post.description : (() => {
                                const words = post.content.split(" ");
                                const truncatedContent = words.slice(0, MAX_DESCRIPTION_LENGTH).join(" ");

                                return truncatedContent + (words.length > MAX_DESCRIPTION_LENGTH ? "..." : "");
                            })()}
                        </p>
                    )}
                </div>
            </React.Fragment>
        );
    }

    const renderSubscribeNotify = () => {
        const subscribed = getCookie("blog:sub-mail-sent");

        if (subscribed) {
            return null;
        }

        return(
            <Suspense fallback={null}>
                <SubscribeNotify />
            </Suspense>
        );
    }

    const View = () => {
        if (slug) {
            if (slug !== "categories") {
                return(
                    <Post 
                        slug={slug}
                        SubscribeNotify={renderSubscribeNotify}
                    />
                );
            }

            if (category) {
                const invalidCategory = !Object.keys(CATEGORIES).includes(category);
                const invalidParams = (page && page !== "page") || (pageNumber && (!parseInt(pageNumber) || (!Number.isInteger(parseInt(pageNumber)) || parseInt(pageNumber) < 1)));

                if (invalidCategory || invalidParams) {
                    return <NotFound />;
                }

                return(
                    <Category
                        Meta={Meta}
                        CATEGORIES={CATEGORIES}
                        params={{ category, currentPage: parseInt(pageNumber ?? "1") }}
                        SubscribeNotify={renderSubscribeNotify}
                    />
                );
            }
        }

        return(
            <Home
                Meta={Meta} 
                CATEGORIES={CATEGORIES}
                SubscribeNotify={renderSubscribeNotify}
            />
        );
    }

    return(
        <>
            <NavBar 
                setContentVisible={setContentVisible}
                items={[
                    {
                        "Categories": Object.fromEntries(
                            Object.entries(CATEGORIES).map(([category, title]) => [
                                "/blog/categories/" + category,
                                title
                            ])
                        )
                    },
                    // {
                    //     "/": "Klik-Trade.com"
                    // }
                ]}
            />
            <Suspense fallback={<SpinnerLoader size="page" />}>
                <main className={!contentVisible ? "d-none" : "content-min-vh mt-5"}>
                    <View />
                </main>
                {contentVisible && (
                    <Footer />
                )}
            </Suspense>
        </>
    );
}