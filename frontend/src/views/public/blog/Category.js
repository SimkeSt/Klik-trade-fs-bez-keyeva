import React, { useState, useEffect, useMemo, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { useSSRHydrate } from "../../../reducers/app.js";
import axios, { useRequestConfig, errorHandler } from "../../../axiosConfig";
import { getAltImageSrc } from "./Blog.js";

import Search from "./Search.js";
import SpinnerLoader from "../../../components/SpinnerLoader";

import {
    Container,
    Row
} from "reactstrap";

import { BsChevronLeft, BsChevronRight, BsThreeDots } from "react-icons/bs";

const Empty = lazy(() => import("./Empty.js"));

const ktbCategory = document.getElementById("ktb-category");

export default function Category({ Meta, CATEGORIES, params, SubscribeNotify }) {
    const categoryData = useMemo(() => ktbCategory ? JSON.parse(ktbCategory.innerText) : null, []);

    const [requestOptions, abortRequest] = useRequestConfig();
    const [images, setImages] = useState({});
    const [mounted, setMounted] = useState(false);
    const [totalPages, setTotalPages] = useState(categoryData ? Math.ceil(categoryData.total_posts / categoryData.posts_per_page) : null);
    const [posts, setPosts] = useState(categoryData?.posts);
    // za testiralje
    // const [posts, setPosts] = useState([
    //     {
    //         category: "featured",
    //         author: "velickovicdj",
    //         date: "2024-02-02",
    //         title: "The Importance of Sleep for Mental Health",
    //         description: "In this article, we explore the crucial link between sleep and mental well-being.",
    //         content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod magna eu metus volutpat, at interdum odio ultricies. Duis ut odio nec purus volutpat bibendum. Nulla facilisi. Nunc porta ipsum vel eros varius lacinia. Vivamus euismod odio et libero posuere, at pulvinar nulla vulputate. Maecenas sit amet urna quis risus dignissim dignissim vel ac dui. Nullam non sapien neque.",
    //         slug: "the-importance-of-sleep-for-mental-health",
    //         background_img: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTR8fHJhbmRvbXxlbnwwfHwwfHx8MA%3D%3D"
    //     },
    //     {
    //         category: "featured",
    //         author: "beremboca",
    //         date: "2024-02-05",
    //         title: "Exploring the Wonders of Underwater Life",
    //         description: "",
    //         content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod magna eu metus volutpat, at interdum odio ultricies. Duis ut odio nec purus volutpat bibendum. Nulla facilisi. Nunc porta ipsum vel eros varius lacinia. Vivamus euismod odio et libero posuere, at pulvinar nulla vulputate. Maecenas sit amet urna quis risus dignissim dignissim vel ac dui. Nullam non sapien neque.",
    //         slug: "exploring-the-wonders-of-underwater-life",
    //         background_img: "https://images.unsplash.com/photo-1550686041-366ad85a1355?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjB8fHJhbmRvbXxlbnwwfHwwfHx8MA%3D%3D"
    //     },
    //     {
    //         category: "featured",
    //         author: "spele",
    //         date: "2024-01-29",
    //         title: "The Art of Cooking: A Culinary Journey",
    //         description: "Join us as we delve into the world of culinary arts and discover the magic of cooking.",
    //         content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod magna eu metus volutpat, at interdum odio ultricies. Duis ut odio nec purus volutpat bibendum. Nulla facilisi. Nunc porta ipsum vel eros varius lacinia. Vivamus euismod odio et libero posuere, at pulvinar nulla vulputate. Maecenas sit amet urna quis risus dignissim dignissim vel ac dui. Nullam non sapien neque.",
    //         slug: "the-art-of-cooking-a-culinary-journey",
    //         background_img: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8cmFuZG9tfGVufDB8fDB8fHww"
    //     },
    //     {
    //         category: "news",
    //         author: "spele",
    //         date: "2024-01-29",
    //         title: "Recent Advances in Renewable Energy Technologies",
    //         description: "",
    //         content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod magna eu metus volutpat, at interdum odio ultricies. Duis ut odio nec purus volutpat bibendum. Nulla facilisi. Nunc porta ipsum vel eros varius lacinia. Vivamus euismod odio et libero posuere, at pulvinar nulla vulputate. Maecenas sit amet urna quis risus dignissim dignissim vel ac dui. Nullam non sapien neque.",
    //         slug: "recent-advances-in-renewable-energy-technologies",
    //         background_img: "https://images.unsplash.com/photo-1508138221679-760a23a2285b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8cmFuZG9tfGVufDB8fDB8fHww"
    //     },
    //     {
    //         category: "news",
    //         author: "spele",
    //         date: "2024-01-29",
    //         title: "Global Efforts to Combat Climate Change",
    //         description: "This article highlights the ongoing initiatives worldwide to tackle the pressing issue of climate change.",
    //         content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod magna eu metus volutpat, at interdum odio ultricies. Duis ut odio nec purus volutpat bibendum. Nulla facilisi. Nunc porta ipsum vel eros varius lacinia. Vivamus euismod odio et libero posuere, at pulvinar nulla vulputate. Maecenas sit amet urna quis risus dignissim dignissim vel ac dui. Nullam non sapien neque.",
    //         slug: "global-efforts-to-combat-climate-change",
    //         background_img: "https://plus.unsplash.com/premium_photo-1666900440561-94dcb6865554?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8cmFuZG9tfGVufDB8fDB8fHww"
    //     },
    //     {
    //         category: "news",
    //         author: "spele",
    //         date: "2024-01-29",
    //         title: "The Future of Space Exploration",
    //         description: "",
    //         content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod magna eu metus volutpat, at interdum odio ultricies. Duis ut odio nec purus volutpat bibendum. Nulla facilisi. Nunc porta ipsum vel eros varius lacinia. Vivamus euismod odio et libero posuere, at pulvinar nulla vulputate. Maecenas sit amet urna quis risus dignissim dignissim vel ac dui. Nullam non sapien neque.",
    //         slug: "the-future-of-space-exploration",
    //         background_img: "https://images.unsplash.com/photo-1496449903678-68ddcb189a24?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fHJhbmRvbXxlbnwwfHwwfHx8MA%3D%3D"
    //     }
    // ]);

    const navigate = useNavigate();

    const { category, currentPage } = params;

    if (categoryData) {
        useSSRHydrate(mounted);
    } else {
        useEffect(() => {
            window.scrollTo(0, 0);

            axios
                .post(
                    `${process.env.API_HOST}/blog/categories/${category}/page/${currentPage || 1}/`, 
                    null,
                    requestOptions
                )
                .then(response => {
                    if (response.status === 200) {
                        if (!totalPages) {
                            setTotalPages(Math.ceil(response.data.total_posts / response.data.posts_per_page));
                        }
                        
                        return setPosts(response.data.posts);
                    }

                    setPosts([]);
                })
                .catch(error => {
                    // errorHandler(error, setState);
                });

            return () => abortRequest();
        }, []);
    }

    useEffect(() => {
        if (posts) {
            const updateLoadingStates = image => {
                setImages(prevLoadingStates => ({
                    ...prevLoadingStates,
                    ...image
                }));
            }

            const initialLoadingStates = posts.reduce((acc, post) => {
                const img = new Image();
                img.onload = event => updateLoadingStates({ [post.slug]: event.target.src });
                img.src = post.background_img;

                if (img.complete) {
                    updateLoadingStates({ [post.slug]: img.src });
                }

                return {
                    ...acc,
                    [post.slug]: null
                }
            }, {});

            setImages(initialLoadingStates);
            setMounted(true);
        }
    }, [posts]);

    const switchPage = pageNumber => event => {
        event.preventDefault();

        navigate(`/blog/categories/${category}/page/${pageNumber}/`, { replace: true });
    }

    const LinkPage = (pageNumber, icon = null) => (
        <a
            className="link-primary"
            href={`${process.env.API_HOST}/blog/categories/${category}/page/${pageNumber}/`}
            target="_self"
            onClick={switchPage(pageNumber)}
        >
            <span className="text-primary">
                {icon ?? pageNumber}
            </span>
        </a> 
    );

    return(
        !posts ? (
            <SpinnerLoader size="page" />
        ) : posts.length ? (
            <>
                <Search />
                <section>
                    <Container className="p-3">
                        <div className="d-flex justify-content-start align-items-center">
                            <h3 className="display-4">
                                {CATEGORIES[category]}
                            </h3>
                        </div>
                        {posts.map((post, index) => (
                            <Row key={post.category + index}>
                                <div className="card-mini shadow shadow-sm--hover transform-y--hover d-flex flex-column flex-md-row align-items-center m-0 p-0 mb-5 w-auto overflow-hidden">
                                    {post.background_img && (
                                        <a className="w-100" href={"/blog/" + post.slug}>
                                            <LazyLoadImage
                                                effect="blur"
                                                src={images[post.slug] ?? getAltImageSrc(post.background_img)}
                                                alt={post.title}
                                                className="w-100"
                                                loading="lazy"
                                                draggable={false}
                                                visibleByDefault
                                            />
                                        </a>
                                    )}
                                    <div className="d-flex flex-column">
                                        <Meta post={{
                                            ...post,
                                            titleClass: {
                                                className: "display-4"
                                            },
                                            showDescription: true
                                        }} />
                                    </div>
                                </div>
                            </Row>
                        ))}
                    </Container>
                </section>
                {totalPages > 1 && (
                    <section>
                        <Container className="p-3">
                            <Row>
                                <p className="d-flex flex-row justify-content-center align-items-center column-gap-4 fs-5 text-center text-primary">
                                    {currentPage > 1 && (
                                        <>
                                            {LinkPage(currentPage - 1, <BsChevronLeft size={16} />)}
                                            {LinkPage(1)}
                                        </>
                                    )}
                                    {currentPage >= 3 && (
                                        <>
                                            {currentPage > 3 && (
                                                <BsThreeDots size={16} />
                                            )}
                                            {LinkPage(currentPage - 1)}
                                        </>
                                    )}
                                    <span style={{ fontWeight: 400, color: "var(--primary)" }}>
                                        {currentPage}
                                    </span>
                                    {currentPage <= totalPages - 2 && (
                                        <>
                                            {LinkPage(currentPage + 1)}
                                            {currentPage < totalPages - 2 && (
                                                <BsThreeDots size={16} />
                                            )}
                                        </>
                                    )}
                                    {currentPage < totalPages && (
                                        <>
                                            {LinkPage(totalPages)}
                                            {LinkPage(currentPage + 1, <BsChevronRight size={16} />)}
                                        </>
                                    )}
                                </p>
                            </Row>
                        </Container>
                    </section>
                )}
                <SubscribeNotify />
            </>
        ) : (
            <Suspense fallback={null}>
                <Empty />
            </Suspense>
        )
    );
}