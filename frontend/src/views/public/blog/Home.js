import React, { useState, useEffect, useMemo, lazy, Suspense } from "react";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { useSSRHydrate } from "../../../reducers/app.js";
import { getAltImageSrc } from "./Blog.js";

import Search from "./Search.js";
import SpinnerLoader from "../../../components/SpinnerLoader";

import {
    Container,
    Row,
    Col
} from "reactstrap";

const Post = lazy(() => import("./Post.js"));
const Empty = lazy(() => import("./Empty.js"));

const breakpoints = {
    xs: 12,
    sm: 6,
    md: 4,
    lg: 3
}

const ktbBlog = document.getElementById("ktb-blog");

export default function Home({ Meta, CATEGORIES, SubscribeNotify }) {
    const blogData = useMemo(() => ktbBlog ? JSON.parse(ktbBlog.innerText) : null, []);

    const [mounted, setMounted] = useState(false);
    const [images, setImages] = useState({});
    const [post, setPost] = useState(null);
    const posts = ktbBlog ? blogData : null;
    // za testiralje
    // const posts = [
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

    useSSRHydrate(mounted);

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

    const SectionLinks = ({ category }) => {
        return(
            <div className="d-flex justify-content-between align-items-center">
                <a href={"/blog/categories/" + category} className="link-primary">
                    <h3 className="display-6 mb-3">
                        {CATEGORIES[category]}
                    </h3>
                </a>
                <a href={"/blog/categories/" + category} className="link-primary">
                    <p>
                        SEE ALL
                    </p>
                </a>
            </div>
        );
    }

    const renderPost = data => event => {
        event.preventDefault();

        history.pushState(null, data.title, `/blog/${data.slug}`);

        setPost(data);
    }

    return(
        !posts ? (
            <SpinnerLoader size="page" />
        ) : post ? (
            <Post 
                data={post} 
                setData={setPost}
                SubscribeNotify={SubscribeNotify} 
            />
        ) : posts.length ? (
            <>
                <Search />
                <section>
                    <Container className="p-3">
                        <SectionLinks category="latest" />
                        <Row>
                            {posts.slice(0, 3).map((post, index) => {
                                const content = (
                                    <div 
                                        key={"latest" + post.slug + index} 
                                        className={
                                            [
                                                "card-mini shadow shadow-sm--hover transform-y--hover",
                                                ...(index === 0 ? ["d-flex flex-column flex-md-row align-items-center"] : []),
                                                "m-0 p-0 mb-5 w-auto overflow-hidden"
                                            ].join(" ")
                                        }
                                    >
                                        {post.background_img && (
                                            <a 
                                                className="w-100" 
                                                href={"/blog/" + post.slug}
                                                onClick={renderPost(post)}
                                            >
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
                                        <div {...(index === 0 && {
                                            className: "d-flex flex-column"
                                        })}>
                                            <Meta post={{
                                                ...post,
                                                titleClass: {
                                                    className: `display-${index === 0 ? "4" : "6"}`
                                                },
                                                onClick: renderPost(post),
                                                showDescription: true
                                            }} />
                                        </div>
                                    </div>
                                );
    
                                return index === 0 ? (
                                    content
                                ) : (
                                    <Col 
                                        key={post.slug + index} 
                                        sm={12} 
                                        md={6}
                                    >
                                        {content}
                                    </Col>
                                );
                            })}
                        </Row>
                    </Container>
                </section>
                {Object.keys(CATEGORIES).map(category => {
                    const categoryExists = posts.some(post => post.category === category);

                    if (categoryExists) {
                        return(
                            <section>
                                <Container className="p-3">
                                    <SectionLinks category={category} />
                                    <Row>
                                        {posts
                                            .filter(post => post.category === category)
                                            .map((post, index) => (
                                                <Col key={post.slug + index} {...breakpoints}>
                                                    <div className="card-mini shadow shadow-sm--hover transform-y--hover m-0 p-0 mb-5 w-auto overflow-hidden">
                                                        {post.background_img && (
                                                            <a 
                                                                className="w-100" 
                                                                href={"/blog/" + post.slug}
                                                                onClick={renderPost(post)}
                                                            >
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
                                                        <Meta post={{...post, onClick: renderPost(post)}} />
                                                    </div>
                                                </Col>
                                            ))
                                        }
                                    </Row>
                                </Container>
                            </section>
                        );
                    }
                })}
                <SubscribeNotify />
            </>
        ) : (
            <Suspense fallback={null}>
                <Empty />
            </Suspense>
        )
    );
}