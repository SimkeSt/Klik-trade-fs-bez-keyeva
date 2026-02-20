import React, { useEffect, useState } from "react";
import ReactDOMServer from "react-dom/server";
import axios, { useRequestConfig, errorHandler } from "../../../../axiosConfig";
import { useSelector } from "react-redux";
import { useLanguage } from "../../../../reducers/app";
import { titleCase } from "title-case";
import format from "../../../../scripts/formatter";
import { useImageCompressor } from "../../../../scripts/imageCompressor";

import {
    ButtonGroup,
    Button,
} from "reactstrap";

import { BsPlus, BsPencil, BsTrash } from "react-icons/bs";

const CATEGORIES = [
    "featured",
    "tips",
    "news"
]

export default function BlogOverview({ setState }) {
    const { languageData, loading } = useLanguage("admin/blog");
    const locale = useSelector(state => state.app.locale);
    const [requestOptions, abortRequest] = useRequestConfig();
    const [totalPosts, setTotalPosts] = useState(null);
    const [totalSubscribers, setTotalSubscribers] = useState(null);
    const [posts, setPosts] = useState(null);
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
    //         category: "tips",
    //         author: "beremboca",
    //         date: "2024-02-05",
    //         title: "Exploring the Wonders of Underwater Life",
    //         description: "",
    //         content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod magna eu metus volutpat, at interdum odio ultricies. Duis ut odio nec purus volutpat bibendum. Nulla facilisi. Nunc porta ipsum vel eros varius lacinia. Vivamus euismod odio et libero posuere, at pulvinar nulla vulputate. Maecenas sit amet urna quis risus dignissim dignissim vel ac dui. Nullam non sapien neque.",
    //         slug: "exploring-the-wonders-of-underwater-life",
    //         background_img: "https://images.unsplash.com/photo-1550686041-366ad85a1355?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjB8fHJhbmRvbXxlbnwwfHwwfHx8MA%3D%3D"
    //     },
    //     {
    //         category: "news",
    //         author: "spele",
    //         date: "2024-01-29",
    //         title: "The Art of Cooking: A Culinary Journey",
    //         description: "Join us as we delve into the world of culinary arts and discover the magic of cooking.",
    //         content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod magna eu metus volutpat, at interdum odio ultricies. Duis ut odio nec purus volutpat bibendum. Nulla facilisi. Nunc porta ipsum vel eros varius lacinia. Vivamus euismod odio et libero posuere, at pulvinar nulla vulputate. Maecenas sit amet urna quis risus dignissim dignissim vel ac dui. Nullam non sapien neque.",
    //         slug: "the-art-of-cooking-a-culinary-journey",
    //         background_img: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8cmFuZG9tfGVufDB8fDB8fHww"
    //     }
    // ]);

    useEffect(() => {
        axios
            .get(
                `${process.env.API_HOST}/account/blog/?page=1`, 
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    if (!totalPosts || !totalSubscribers) {
                        setTotalPosts(response.data.total_posts);
                        setTotalSubscribers(response.data.total_subscribers);
                    }

                    return setPosts(response.data.posts);
                }

                setPosts([]);
            })
            .catch(error => {
                if (error) {
                    if (error.response && error.response.status === 404) {
                        return setPosts([]);
                    }
                }

                errorHandler(error, setState);
            });

        return () => abortRequest();
    }, []);

    // asinhrona operacija na backendu
    const notifySubscribers = (slug, count = 1) => {
        axios
            .post(
                `${process.env.API_HOST}/account/blog/notify-subscribers/${slug}/`, 
                null,
                requestOptions
            )
            .catch(error => {
                if (count < 10) {
                    setTimeout(() => {
                        notifySubscribers(slug, count + 1);
                    }, 1000);
                } 
                
                else {
                    console.log(error);
    
                    alert("Није могуће обавестити кориснике о новој објави. Погледај конзолу за детаље грешке.");
                }
            });
    }

    const updatePosts = async (data, actionData) => {
        const formData = new FormData();

        formData.append("type", actionData.type);

        if (actionData.type !== "delete") {
            await Promise.all(Object.entries(data).map(async ([key, value]) => {
                if (typeof value === "string") {
                    formData.append(key, value);
                    return;
                }
    
                await Promise.all(Object.values(value).map(async (file, index) => {
                    file.srcURL = null;
                    file.alt = null;
    
                    const alt_image = await useImageCompressor(file);
    
                    formData.append(
                        `${key}[${index}]`, 
                        new File(
                            [file],
                            file.randomName,
                            {
                                type: file.type,
                                lastModified: file.lastModified
                            }
                        )
                    );
    
                    formData.append(`${key}-alt[${index}]`, alt_image);
                }));
            }));

            const Post = (await import("../../../public/blog/Post.js")).default;
            const background = data.background?.[0]?.randomName;

            formData.append("title", titleCase(data.title))
            formData.append("bg-name", background);
            // HTML tekst koji ce se koristiti za kreiranje templata na serveru u SEO svrhe
            formData.append(
                "content-html",
                ReactDOMServer.renderToStaticMarkup(
                    <main class="content-min-vh mt-5">
                        <Post
                            data={{
                                ...data,
                                background_img: background ? `${process.env.STATIC_HOST}/static/img/blog/alt_${background.replace(".png", ".webp")}` : null
                            }}
                            SubscribeNotify={() => null}
                        />
                    </main>
                )
            );
        }

        axios
            .post(
                `${process.env.API_HOST}/account/blog/${actionData.slug}/`, 
                formData,
                {
                    ...requestOptions,
                    headers: {
                        ...requestOptions.headers,
                        "Content-Type": "multpart/form-data"
                    }
                }
            )
            .then(response => {
                if (response.status === 200) {
                    switch (actionData.type) {
                        case "create":
                            setPosts([
                                { 
                                    ...data, 
                                    date: new Date(), 
                                    author: response.data.author,
                                    slug: response.data.slug,
                                },
                                ...posts
                            ]);

                            notifySubscribers(response.data.slug);
                            break;

                        case "edit":
                            setPosts(posts.map(post => post.slug === actionData.slug ? { ...post, ...data } : post));
                            break;

                        case "delete":
                            setPosts(posts.filter(post => post.slug !== actionData.slug));
                            break;

                        default:
                            break;
                    }
                } 
            })
            .catch(error => errorHandler(error, setState));
    }

    return(
        (!loading && posts) && (
            <>
                <div className="d-flex justify-content-between align-items-center pt-5">
                    <h3 className="title m-0 p-0">
                        {languageData.table.title}
                        {" "}
                        {"("}{totalPosts && `${totalPosts}`}{")"}
                    </h3>
                    <Button
                        color="secondary"
                        className="no-focus d-flex justify-content-between align-items-center text-white"
                        onClick={() => setState.modal({
                            type: "post",
                            safeClose: true,
                            path: "admin/blog/create",
                            form: [
                                {
                                    label: "category",
                                    input: {
                                        type: "select",
                                        defaultValue: CATEGORIES[0],
                                        childNodes: CATEGORIES.map(category => (
                                            <option key={category}>
                                                {category}
                                            </option>
                                        ))
                                    }
                                },
                                {
                                    label: "background",
                                    input: {
                                        type: "file",
                                        accept: "image/*"
                                    }
                                },
                                {
                                    label: "title",
                                    input: {
                                        type: "text",
                                        autoComplete: "off"
                                    }
                                },
                                {
                                    label: "description",
                                    input: {
                                        type: "text",
                                        autoComplete: "off",
                                        maxLength: 128
                                    }
                                },
                                {
                                    label: "media",
                                    input: {
                                        type: "file",
                                        accept: "image/*",
                                        multiple: true
                                    }
                                },
                                {
                                    label: "content",
                                    input: {
                                        type: "textarea",
                                        onChangeInputType: "html",
                                        autoComplete: "off",
                                    }
                                }
                            ],
                            action: updatePosts,
                            actionData: {
                                slug: -1,
                                type: "create"
                            },
                            actionButtonColor: "primary"
                    })}>
                        <span>
                            {languageData.table.createPostButton}
                        </span>
                        <BsPlus size={25} />
                    </Button>
                </div>
                <div className="table-area" style={{ overflowX: "scroll" }}>
                    <div className="d-flex justify-content-center align-items-center py-3">
                        <h5 className="title m-0 p-0">
                            {languageData.table.subscribers}
                            {" "}
                            {totalSubscribers && `${totalSubscribers}`}
                        </h5>
                    </div>
                    {posts.length ? (
                        <table className="table table-bordered text-center fw-bold">
                            <thead>
                                <tr>
                                    <th className="border-start border-end">
                                        {languageData.table.postTitle}
                                    </th>
                                    <th className="border-start border-end">
                                        {languageData.table.postAuthor}
                                    </th>
                                    <th className="border-start border-end">
                                        {languageData.table.postCategory}
                                    </th>
                                    <th className="border-start border-end">
                                        {languageData.table.postDate}
                                    </th>
                                    <th className="border-start border-end">
                                        {languageData.table.actions}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {posts.map((post, index) => (
                                    <tr key={index}>
                                        <td>
                                            <a 
                                                href={`/blog/${post.slug}`}
                                                target="_blank"
                                                className="text-primary text-decoration-none"
                                                style={{ fontWeight: 400 }}
                                                onMouseOver={event => event.target.classList.add("link-primary")}
                                                onMouseLeave={event => event.target.classList.remove("link-primary")}
                                            >
                                                {post.title}
                                            </a>
                                        </td>
                                        <td>
                                            {post.author}
                                        </td>
                                        <td>
                                            {post.category}
                                        </td>
                                        <td>
                                            {format.date(post.date, locale)}
                                        </td>
                                        <td>
                                            <ButtonGroup>
                                                <Button
                                                    tag="label"
                                                    color="primary"
                                                    className="text-white no-focus"
                                                    onClick={() => setState.modal({
                                                        type: "post",
                                                        safeClose: true,
                                                        path: "admin/blog/edit",
                                                        form: [
                                                            {
                                                                label: "category",
                                                                input: {
                                                                    type: "select",
                                                                    defaultValue: post.category,
                                                                    childNodes: CATEGORIES.map(category => (
                                                                        <option key={category}>
                                                                            {category}
                                                                        </option>
                                                                    ))
                                                                }
                                                            },
                                                            {
                                                                label: "background",
                                                                input: {
                                                                    type: "file",
                                                                    accept: "image/*",
                                                                    defaultValue: {
                                                                        "0": {
                                                                            name: post.background_img,
                                                                            randomName: post.background_img,
                                                                            srcURL: post.background_img,
                                                                            alt: post.title
                                                                        }
                                                                    }
                                                                }
                                                            },
                                                            {
                                                                label: "title",
                                                                input: {
                                                                    type: "text",
                                                                    defaultValue: post.title,
                                                                    autoComplete: "off"
                                                                }
                                                            },
                                                            {
                                                                label: "description",
                                                                input: {
                                                                    type: "text",
                                                                    autoComplete: "off",
                                                                    maxLength: 128
                                                                }
                                                            },
                                                            {
                                                                label: "media",
                                                                input: {
                                                                    type: "file",
                                                                    accept: "image/*",
                                                                    multiple: true
                                                                }
                                                            },
                                                            {
                                                                label: "content",
                                                                input: {
                                                                    type: "textarea",
                                                                    defaultValue: post.content,
                                                                    onChangeInputType: "html",
                                                                    autoComplete: "off",
                                                                }
                                                            }
                                                        ],
                                                        action: updatePosts,
                                                        actionData: {
                                                            slug: post.slug,
                                                            type: "edit"
                                                        },
                                                        actionButtonColor: "primary"
                                                })}>
                                                    <BsPencil />
                                                </Button>
                                                <Button
                                                    tag="label"
                                                    color="danger"
                                                    className="text-white"
                                                    onClick={() => setState.modal({
                                                        path: "admin/blog/delete",
                                                        action: updatePosts,
                                                        actionData: {
                                                            slug: post.slug,
                                                            type: "delete"
                                                        },
                                                        actionButtonColor: "danger"
                                                })}>
                                                    <BsTrash />
                                                </Button>
                                            </ButtonGroup>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div class="d-flex justify-content-center align-items-center pb-5">
                            <h3 className="mt-5 pt-5">
                                {languageData.table.noPosts}
                            </h3>
                        </div>
                    )}
                </div>
            </>
        )
    );
}