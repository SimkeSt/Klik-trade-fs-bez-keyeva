import React, { useState, useEffect, lazy, Suspense } from "react";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { useSSRHydrate } from "../../../reducers/app.js";
import { getAltImageSrc } from "./Blog.js";
import format from "../../../scripts/formatter";
import Markdown from "../../../components/Markdown";

import SpinnerLoader from "../../../components/SpinnerLoader";

import { Container } from "reactstrap";

const NotFound = lazy(() => import("./NotFound.js"));

const formatRelativeDate = dateString => {
    const date = new Date(dateString);
    const now = new Date();

    const diffInMilliseconds = now - date;
    const diffInSeconds = Math.floor(diffInMilliseconds / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInWeeks = Math.floor(diffInDays / 7);
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInDays / 365);

    if (diffInSeconds < 60) {
        return "just now";
    } else if (diffInMinutes < 60) {
        return `${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""} ago`;
    } else if (diffInHours < 24) {
        return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
    } else if (diffInDays < 7) {
        return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
    } else if (diffInWeeks < 4) {
        return `${diffInWeeks} week${diffInWeeks > 1 ? "s" : ""} ago`;
    } else if (diffInMonths < 12) {
        return `${diffInMonths} month${diffInMonths > 1 ? "s" : ""} ago`;
    } else {
        return `${diffInYears} year${diffInYears > 1 ? "s" : ""} ago`;
    }
}

const meta_format = {
    author: author => author.toUpperCase(),
    date: formatRelativeDate,
    content: format.readTime
}

const ktbPost = document.getElementById("ktb-post");

export default function Post({ data, setData, SubscribeNotify }) {
    const [postNotFound, setPostNotFound] = useState(false);
    const [image, setImage] = useState(data?.background_img ?? null);
    const [mounted, setMounted] = useState(false);
    const post = data ?? (ktbPost ? JSON.parse(ktbPost.innerText) : null);
    // za testiralje
    // const post = {
    //     category: "featured",
    //     author: "velickovicdj",
    //     date: "2024-02-02",
    //     title: "The Importance of Sleep for Mental Health",
    //     description: "In this article, we explore the crucial link between sleep and mental well-being.",
    //     content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod magna eu metus volutpat, at interdum odio ultricies. Duis ut odio nec purus volutpat bibendum. Nulla facilisi. Nunc porta ipsum vel eros varius lacinia. Vivamus euismod odio et libero posuere, at pulvinar nulla vulputate. Maecenas sit amet urna quis risus dignissim dignissim vel ac dui. Nullam non sapien neque.",
    //     slug: "the-importance-of-sleep-for-mental-health",
    //     background_img: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTR8fHJhbmRvbXxlbnwwfHwwfHx8MA%3D%3D"
    // }

    if (!data) {
        useSSRHydrate(mounted);
        
        useEffect(() => {
            if (!post) return setPostNotFound(true);

            if (!image) {
                const img = new Image();

                img.onload = event => setImage(event.target.src);
                img.src = post.background_img;

                if (img.complete) {
                    setImage(img.src);
                }
            }

            if (window.location.hash) {                        
                setTimeout(() => {
                    const element = document.querySelector(window.location.hash);
    
                    if (element) {
                        element.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                }, 250);
            }

            setMounted(true);
        }, [post]);
    } else {
        useEffect(() => {
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });

            const handlePopState = () => {
                if (window.location.pathname !== `/blog/${data.slug}`) {
                    setData(null);
                }
            }

            const handleHashLinkClick = event => {
                if (event.target.tagName === "A") {
                    const href = event.target.getAttribute("href");

                    if (href && href.startsWith("#")) {
                        event.preventDefault();

                        const targetId = href.substring(1);
                        const targetElement = document.getElementById(targetId);

                        if (targetElement) {
                            targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
                        }
                    }
                }
            }
    
            window.addEventListener("popstate", handlePopState);
            document.body.addEventListener("click", handleHashLinkClick);
    
            return () => {
                window.removeEventListener("popstate", handlePopState);
                document.body.removeEventListener("click", handleHashLinkClick);
            }
        }, []);
    }

    return(
        <section>
            {postNotFound ? (
                <Suspense fallback={<SpinnerLoader size="page" />}>
                    <NotFound />
                </Suspense>
            ) : post && (
                <article>
                    <Container className="ktb-post-container p-3 p-lg-5">
                        <div className="d-flex flex-column row-gap-4 justify-content-center align-items-start mb-5">
                            <a href={"/blog/categories/" + post.category} className="link-primary text-uppercase">
                                <p className="mb-3">
                                    {post.category}
                                </p>
                            </a>
                            <h1>
                                {post.title}
                            </h1>
                        </div>
                        <div className="d-flex flex-column row-gap-4 justify-content-center align-items-start mb-3">
                            <p className="d-flex flex-row flex-wrap justify-content-start align-items-center row-gap-2 column-gap-4 pb-0 small text-primary fw-light">
                                {post.author ? Object.keys(meta_format).map(key => (
                                    <span
                                        key={key}
                                        className="d-flex flex-row justify-content-between align-items-center column-gap-2"
                                    >
                                        {meta_format[key](post[key])}
                                    </span>
                                )) : (
                                    <>&nbsp;</>
                                )}
                            </p>
                            {post.background_img && (
                                <LazyLoadImage
                                    effect="blur"
                                    src={image ?? getAltImageSrc(post.background_img)}
                                    alt={post.title}
                                    className="w-100"
                                    loading="lazy"
                                    draggable={false}
                                    visibleByDefault
                                />
                            )}
                        </div>
                        <div className="markdown-rendered mt-5">
                            <Markdown>
                                {post.content}
                            </Markdown>
                        </div>
                    </Container>
                    <SubscribeNotify />
                </article>
            )}
        </section>
    );
}