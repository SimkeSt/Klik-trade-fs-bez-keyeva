import React from "react";
import ReactMarkdown from "react-markdown";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { subdomain } from "../reducers/app";

const media_cache = {};

const copyToClipboard = text => event => {
    event.preventDefault();

    const fallbackCopyToClipboard = () => {
        const textArea = document.createElement("textarea");
        textArea.value = text;

        document.body.appendChild(textArea);

        textArea.focus();
        textArea.select();
        document.execCommand("copy");

        document.body.removeChild(textArea);
    }

    try {
        navigator.clipboard.writeText(text).catch(() => fallbackCopyToClipboard());
    } catch(error) {
        fallbackCopyToClipboard();
    }

}

const img = (data, media = null) => {
    const size = data.alt?.match(/\{(\d+)kmica(\d+)\}/);
    const alignment = data.alt?.match(/\{skarabudzi=(centar|levo|desno)\}/);
    const alt = data.alt?.split(size?.[0] ?? alignment?.[0])[0];

    const getAltImageSrc = imageSrc => imageSrc.replace("blog/", "blog/alt_").replace(/\.[^.]+$/, ".webp")

    if (media && !media_cache[data.src]) {
        Object.keys(media).forEach(file => {
            if (data.src.includes(media[file].name) || data.src.includes(media[file].randomName)) {
                if (!media_cache[data.src]) {
                    media_cache[data.src] = media[file].srcURL ?? URL.createObjectURL(media[file]);
                }
            }
        });
    }

    return(
        <LazyLoadImage
            effect="blur"
            src={media_cache[data.src] ?? data.src}
            placeholderSrc={getAltImageSrc(media_cache[data.src] ?? data.src)}
            alt={alt}
            loading="lazy"
            useIntersectionObserver
            {...(size && {
                width: size[1],
                height: size[2]
            })}
            style={{
                ...(alignment && {
                    display: "block",
                    ...(alignment[1] !== "centar" ? {
                        float: alignment[1] === "levo" ? "left" : "right"
                    } : {
                        marginLeft: "auto",
                        marginRight: "auto"
                    })
                }),
                ...(!size && {
                    maxWidth: "100%",
                    height: "auto"
                })
            }}
        />
    );
}

const heading = ({ node }) => {
    const H = node.tagName;
    const rawText = node.children?.[0]?.value ?? "";
    const idMatch = rawText?.match(/\{budak\}/);
    const text = rawText?.split(idMatch?.[0])[0];
    const idText = text?.trim().toLowerCase().replace(/[^\w\s]/g, "").replace(/\s+/g, "-");
    
    return(
        <H 
            {...(idMatch && {
                id: idText,
                onMouseOver: event => event.currentTarget.querySelector("a").className = "d-inline-block",
                onMouseLeave: event => event.currentTarget.querySelector("a").className = "d-none"
            })}
        >
            {idMatch && (
                <>
                    <a 
                        href={`#${idText}`}
                        {...(!subdomain && {
                            onClick: copyToClipboard(`[${text}](#${idText})`)
                        })}
                        className="d-none"
                    >
                        #
                    </a>
                    {" "}
                </>
            )}
            {text}
        </H>
    );
}

export default function Markdown({ children, ...props }) {
    return(
        <ReactMarkdown components={{
            h1: heading,
            h2: heading,
            h3: heading,
            img: data => img(data, props?.media) 
        }}>
            {children}
        </ReactMarkdown>
    );
}