import React, { useState, useEffect } from "react";
import axios, { useRequestConfig, errorHandler } from "../../../axiosConfig";
import { getAltImageSrc } from "./Blog.js";
import { isMobile } from "../../../reducers/app.js";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { Container, Row, Col } from "reactstrap"

import SpinnerLoader from "../../../components/SpinnerLoader.js";

const MAX_WIDTH_SEARCH = 500;

export default function Search() {
    const [requestOptions, abortRequest] = useRequestConfig();
    const [images, setImages] = useState({});
    const [searchText, setSearchText] = useState("");
    const [searchResults, setSearchResults] = useState(null);
    // za testiralje
    // const [searchResults, setSearchResults] = useState([ 
    //     {
    //         category: "news",
    //         author: "spele",
    //         date: "2024-01-29",
    //         title: "The Future of Space Exploration",
    //         description: "This article highlights the ongoing initiatives worldwide to tackle the pressing issue of climate change.",
    //         content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod magna eu metus volutpat, at interdum odio ultricies. Duis ut odio nec purus volutpat bibendum. Nulla facilisi. Nunc porta ipsum vel eros varius lacinia. Vivamus euismod odio et libero posuere, at pulvinar nulla vulputate. Maecenas sit amet urna quis risus dignissim dignissim vel ac dui. Nullam non sapien neque.",
    //         slug: "the-future-of-space-exploration",
    //         background_img: "https://images.unsplash.com/photo-1496449903678-68ddcb189a24?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fHJhbmRvbXxlbnwwfHwwfHx8MA%3D%3D"
    //     },
    //     {
    //         category: "news",
    //         author: "spele",
    //         date: "2024-01-29",
    //         title: "Recent Advances in Renewable Energy Technologies",
    //         description: "This article highlights the ongoing initiatives worldwide to tackle the pressing issue of climate change.",
    //         content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod magna eu metus volutpat, at interdum odio ultricies. Duis ut odio nec purus volutpat bibendum. Nulla facilisi. Nunc porta ipsum vel eros varius lacinia. Vivamus euismod odio et libero posuere, at pulvinar nulla vulputate. Maecenas sit amet urna quis risus dignissim dignissim vel ac dui. Nullam non sapien neque.",
    //         slug: "recent-advances-in-renewable-energy-technologies",
    //         background_img: "https://images.unsplash.com/photo-1508138221679-760a23a2285b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8cmFuZG9tfGVufDB8fDB8fHww"
    //     },
    // ]);

    useEffect(() => {
        if (searchResults) {
            const updateLoadingStates = image => {
                setImages(prevLoadingStates => ({
                    ...prevLoadingStates,
                    ...image
                }));
            }

            const initialLoadingStates = searchResults.reduce((acc, post) => {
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
        }
    }, [searchResults]);

    return(
        <section>
            <Container 
                className="mb-5 px-4 d-flex justify-content-center"
                style={{ maxWidth: MAX_WIDTH_SEARCH }}
            >
                <Row>
                    <input
                        type="search"
                        placeholder="Search Klik-Trade Blog"
                        className="text-center fs-5"
                        value={searchText}
                        onChange={event => {
                            setSearchText(event.target.value);

                            const searchText = event.target.value.trim();

                            const fetchLocal = () => searchResults.filter(post => post.title.includes(searchText) || post.description.includes(searchText));

                            const fetchBackend = () => {
                                axios
                                    .post(
                                        `${process.env.API_HOST}/blog/?q=${searchText}`,
                                        null,
                                        requestOptions
                                    )
                                    .then(response => {
                                        if (response.status === 200) {
                                            setSearchResults(response.data.posts);
                                        }
                                    })
                                    .catch(error => {
                                        // errorHandler(error, setState)
                                    })
                            }

                            if (searchText.length === 0) {
                                setSearchResults(null);

                                return;
                            }

                            if (!searchResults) {
                                return fetchBackend();
                            }

                            const localResults = fetchLocal();

                            if (!localResults.length) {
                                return fetchBackend();
                            }

                            setSearchResults(localResults);
                        }}
                        style={{
                            height: "40px",
                            outline: "none",
                            border: "none",
                            ...((!searchText.trim().length) ? {
                                borderBottom: "1px solid var(--border-color)"
                            } : {
                                borderBottom: "1px solid transparent"
                            }),
                            color: "var(--title-color)",
                            backgroundColor: "transparent",
                        }}
                    />
                    <div style={{ zIndex: 999, height: "3em" }}>
                        {searchText.trim().length > 0 && (
                            !searchResults ? (
                                <div class="text-center mt-3">
                                    <SpinnerLoader size="3em" color="var(--secondary)" />
                                </div>
                            ) : searchResults.length ? (
                                <div className="mt-3">
                                    {searchResults.map((post, index) => (
                                        <a href={`/blog/${post.slug}`} className="text-decoration-none">
                                            <div className="card-mini m-0 p-0 mb-3 w-auto overflow-hidden">
                                                <Row
                                                    key={index}
                                                    className="h-100"
                                                >
                                                    {post.background_img && (
                                                        <Col xs={4}>
                                                            <LazyLoadImage
                                                                effect="blur"
                                                                src={images[post.slug] ?? getAltImageSrc(post.background_img)}
                                                                alt={post.title}
                                                                className="img-fluid"
                                                                style={{ minHeight: "100%" }}
                                                                loading="lazy"
                                                                draggable={false}
                                                                visibleByDefault
                                                            />
                                                        </Col>
                                                    )}
                                                    <Col
                                                        xs={8}
                                                        className={`d-flex flex-column justify-content-start align-items-start ${!post.background_img ? "py-2 px-4" : "pt-2"}`}
                                                    >
                                                        <h3
                                                            className="d-inline-block mb-2 text-truncate fs-5"
                                                            style={{ maxWidth: MAX_WIDTH_SEARCH / (isMobile ? 3 : 2) }}
                                                        >
                                                            {post.title}
                                                        </h3>
                                                        <p
                                                            className="d-inline-block text-truncate small text-secondary"
                                                            style={{ maxWidth: MAX_WIDTH_SEARCH / (isMobile ? 3 : 2) }}
                                                        >
                                                            {post.description}
                                                        </p>
                                                    </Col>
                                                </Row>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <h3 className="mt-3 fs-6 text-center">
                                    No posts found.
                                </h3>
                            )
                        )}
                    </div>
                </Row>
            </Container>
        </section>
    );
}