import React, { lazy, Suspense, useState, useEffect, useMemo, useRef } from "react";
import axios, { useRequestConfig } from "../../axiosConfig.js";
import { useDispatch, useSelector } from "react-redux";
import { useLanguage, setLocalStorageKey, removeLocalStorageKey, isMobile, themes, colors } from "../../reducers/app.js";
import { getCookie } from "../../scripts/cookieParser.js";
import format from "../../scripts/formatter";

import { Helmet } from "react-helmet-async";
import { BeatLoader } from "react-spinners";

import NavBar from "../../components/NavBar.js";
import Footer from "../../components/Footer.js";
import SpinnerLoader from "../../components/SpinnerLoader";

import particlesJS from "particles.js";
import particlesConfig from "../../assets/particles/landing/note-section/config.json";

import {
	Container,
	Collapse,
	Card,
	CardHeader,
	CardBody,
	CardFooter,
	Row,
	Col,
	Button,
	CardText
} from "reactstrap";

import { 
	faLightbulb,
	faMoneyCheckAlt,
	faChartLine
} from "@fortawesome/free-solid-svg-icons";

import {
	BsChevronUp,
	BsChevronDown,
	BsChevronLeft,
	BsChevronRight,
	BsStopwatchFill
} from "react-icons/bs";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { BsPlusLg, BsDashLg  } from "react-icons/bs";

import affiliate_program_user_overview from "../../assets/img/klik-trade-affiliate-program-user-overview.webp";

import JD from "../../assets/img/JD.webp";
import ND from "../../assets/img/ND.webp";
import JP from "../../assets/img/JP.webp";

const CookieBanner = lazy(() => import("../../components/CookieBanner.js"));

const barColors = {
    barelyRaising: "#4ba361", // Dark Green
    mildlyRaising: "#03fc56", // Green
    stronglyRaising: "#03fc56", // Light Green
    barelyDropping: "#B81823", // Dark Red
    mildlyDropping: "#C62828", // Red
    stronglyDropping: "#f51422", // Light Red
    neutral: "#808080", // G(r)ay
}

const review_images = [
	JD,
	ND,
	JP
];

const benefits_icons = {
	faLightbulb: faLightbulb,
	faMoneyCheckAlt: faMoneyCheckAlt,
	faChartLine: faChartLine
}

let icon_cache = {};

export default function Landing() {
	const { languageData, loading } = useLanguage("landing");
	
	const [contentVisible, setContentVisible] = useState(true);
	const [cookieBannerVisible, setCookieBannerVisible] = useState(true);
	
    const [expanded, setExpanded] = useState([]);

	const [typedText, setTypedText] = useState("");
	const [textAnimated, setTextAnimated] = useState(isMobile);

	const [liveForecastVisible, setLiveForecastVisible] = useState(true);
	const [customerReviewsVisible, setCustomerReviewsVisible] = useState(false);
	const [discoverVisible, setDiscoverVisible] = useState(false);

	const [customerReviewIndex, setCustomerReviewIndex] = useState(0);

	const liveForecastRef = useRef(null);
	const customerReviewsRef = useRef(null);
	const discoverRef = useRef(null);

	const { languageData: faqData, loading: faqLoading } = useLanguage("faq", discoverVisible);
	
	const dispatch = useDispatch();

    const toggleAnswer = index => {
        const updatedExpanded = [...expanded];
        updatedExpanded[index] = !updatedExpanded[index];
        setExpanded(updatedExpanded);
    }
	
	useMemo(() => {
        if (!faqLoading && faqData) {
            setExpanded(Array(Object.keys(faqData["Q-A"]).length).fill(false));
        }
    }, [faqLoading]); 

	useEffect(() => {
		dispatch(setLocalStorageKey({ theme: themes.dark }));
		
		if (loading) {
			return;
		}

		const observer = new IntersectionObserver(entries => {
			entries.forEach(entry => {
				const isElementVisible = entry.isIntersecting;

				if (entry.target.classList.contains("invisible") && isElementVisible) {
					entry.target.classList.remove("invisible");
			
					const updatedClasses = Array.from(entry.target.classList).map(className => {
						return className.includes("animated_blurred") ? className.replace("_", " ") : className;
					});
			
					entry.target.className = updatedClasses.join(" ");
				}
				
				else if (entry.target === liveForecastRef.current) {
					setLiveForecastVisible(isElementVisible);
				} 
				
				else if (entry.target === customerReviewsRef.current) {
					setCustomerReviewsVisible(isElementVisible);
				}

				else if (entry.target === discoverRef.current) {
					setDiscoverVisible(isElementVisible);

					window.particlesJS("note-particles", particlesConfig);
				}
			});
		});

		[customerReviewsRef, liveForecastRef, discoverRef].forEach(elementRef => {
			if (elementRef.current) {
				observer.observe(elementRef.current);
			}
		});

		document.querySelectorAll(".invisible").forEach(element => {
			new IntersectionObserver(
				entries => {
					entries.forEach(entry => {	
						if (entry.target.classList.contains("invisible") && entry.isIntersecting) {
							entry.target.classList.remove("invisible");
					
							const updatedClasses = Array.from(entry.target.classList).map(className => {
								return className.includes("animated_blurred") ? className.replace("_", " ") : className;
							});
					
							entry.target.className = updatedClasses.join(" ");
						}
					});
				},
				{
					threshold: .9
				}
			)
			.observe(element);
		});

		if (!isMobile) {
			let index = 0;
			const targetText = languageData.headline.text;

			const typingInterval = setInterval(() => {
				setTypedText(targetText.slice(0, index));
				index++;
	
				if (index > targetText.length) {
					clearInterval(typingInterval);
					setTextAnimated(true);
				}
			}, 25);
		}

		// cleanup ne treba jer se navigacija vrsi preko <a> tagova
	}, [loading]);

	const LiveForecast = () => {
		const [requestOptions, abortRequest] = useRequestConfig();
		const settings = useSelector(state => state.app.forecast_settings);

		const [coinSign, setCoinSign] = useState(null);
		const [coinPrice, setCoinPrice] = useState(null);
		const [coinData, setCoinData] = useState(null);
		const [count, setCount] = useState(10);
		const [fb, setFb] = useState(settings.fb);

		const liveForecastLoading = !(coinPrice && coinData);

		async function fallbackFetchBackend() {
			if (!fb) {
				setFb(true);
			}

			try {
				const response = await axios.get(`${process.env.API_HOST}/account/binancepull/${coinSign}/`, requestOptions);

				return ({ data: { price: response.data.value } });
			} catch (error) {
				console.log(error);
				return ({ data: { price: null } });
			}
		}

		async function fetchPrice() {
			try {
				const response = fb ? 
					await fallbackFetchBackend() 
				: 
					await axios.get(
						`https://api.binance.com/api/v3/avgPrice?symbol=${coinSign}USDT`, 
						{ signal: requestOptions.signal }
					)
					.catch(() => fallbackFetchBackend());

				setCoinPrice(response.data.price);
			} catch (error) {
				setCoinPrice(null);
			} finally {
				setCount(10);

				if (fb !== settings.fb) {
					dispatch(setLocalStorageKey({
						forecast_settings: {
							...settings,
							fb: fb
						}
					}));
				}
			}
		}

		useEffect(() => {
			if (!coinSign) {
				return;
			}
			
			fetchPrice();

			const intervalID = setInterval(() => {
				fetchPrice();
			}, 10000);

			return () => {
				clearInterval(intervalID);
				Object.keys(icon_cache).forEach(key => delete icon_cache[key]);
				abortRequest();
			}
		}, [coinSign]);

		useEffect(() => {
			if (count > 1) {
				const timer = setTimeout(() => {
					setCount(count - 1);
				}, 1000);

				return () => clearTimeout(timer);
			}
		}, [count]);

		useEffect(() => {
			if (coinData) {
				return;
			}
			
			axios
				.get(`${process.env.API_HOST}/freepull/`)
				.then(response => {
					if (response.status === 200) {
                        const context = JSON.parse(response.data.context);
            
                        const profitValues = Object.values(context.Profit).map(value => {
                            const matches = value.match(/(-?\d+\.\d+)/);
                            const parsedValue = matches ? parseFloat(matches[1]) : 0;
    
                            return parseFloat(isNaN(parsedValue) ? 0 : parsedValue);
                        });

                        const signValues = Object.values(context.Sign).map(value => {
                            const matches = value.match(/(\w+)\//);
    
                            return matches ? matches[1].trim() : "";
                        });

						((keys, values) => {
							const obj = {};

							for (let i = 0; i < keys.length; i++) {
								obj[keys[i]] = values[i];
							}

							setCoinSign(Object.keys(obj)[0]);
							setCoinData(obj);
						})(signValues, profitValues);
                    }
				})
				.catch(error => console.log(error));
		}, []);
	
		const Icon = React.memo(({ sign }) => {
			if (!sign || typeof sign !== "string") {
				return null;
			}
	
			if (icon_cache[sign]) {
				return icon_cache[sign];
			}
			
			const IconComponent = lazy(() => import(`../../assets/icons/crypto/${sign.toLowerCase()}.svg`).catch(() => ({ default: () => null })));
	
			icon_cache[sign] = <IconComponent width="32px" height="32px" />;
	
			return(
				<Suspense fallback={<SpinnerLoader color={colors.primary} size="32px" />}>
					{icon_cache[sign]}
				</Suspense>
			);
		});
	
		const getArrowAndColorByValue = value => {
			const floatValue = parseFloat(value);
			let arrow, color;
	
			if (!Number.isNaN(floatValue)) {
				if (floatValue > 0.3) {
					arrow = <BsChevronUp size={32} />;
					color = floatValue > 2.5 ? barColors.stronglyRaising : barColors.barelyRaising;
				} 
				
				else if (-floatValue > 0.3) {
					arrow = <BsChevronDown size={32} />;
					color = -floatValue > 2.5 ? barColors.stronglyDropping : barColors.barelyDropping;
				} 
				
				else {
					arrow = <BsChevronRight size={32} />;
					color = barColors.neutral;
				}
			}
	
			return { arrow, color };
		}

		const formatExp = percent => {
			const result = (25 * (1 - Math.exp(-0.0426 * Math.abs(percent))));
	
			if (Math.sign(percent) === -1) {
				return -result;
			}
	
			return result;
		}
	
		const formatPercent = coinProfit => {
			const formattedPercent = parseFloat(((coinProfit - coinPrice) / Math.abs(coinPrice)) * 100);
	
			if (formattedPercent < -3 || formattedPercent > 3) {
				return formatExp(formattedPercent).toFixed(2);
			}
	
			return formattedPercent.toFixed(2);
		}
	
		return(
			<Card 
				innerRef={liveForecastRef}
				className="card-mini shadow shadow-sm--hover px-1 pt-3 pb-1 overflow-hidden"
				style={{
					marginTop: "-228px",
					width: isMobile ? (window.innerWidth - 50) : 564,
					height: 282
				}}
			>
				<CardHeader className="d-flex justify-content-center align-items-center text-uppercase">
					{!liveForecastLoading && (
						<Row className="w-100">
							<Col className="d-flex flex-row align-items-center column-gap-2 fw-bold">
								<Icon sign={coinSign} />
								<select
									className="form-select custom-select"
									defaultValue={coinSign}
									onChange={event => {
										setCoinPrice(null);
										setCoinSign(event.target.value);
									}}
								>
									{Object.keys(coinData).map((sign, index) => (
										<option 
											key={index}
											value={sign}
										>
											{sign}
										</option>
									))}
								</select>
							</Col>
							<Col className="d-flex justify-content-end">
							<select
								className="form-select custom-select"
								onChange={event => {
									if (event.target.value != 1) {
										return window.location.href = process.env.STATIC_HOST + "/plans";
									}
								}}
							>
								{Object.entries(languageData.liveForecast.daysButtonGroup).map(([key, value]) => (
									<option key={key}>
										{value}
									</option>
								))}
							</select>
							</Col>
						</Row>
					)}
				</CardHeader>
				<CardBody className="d-flex flex-column justify-content-center align-items-center">
					{liveForecastLoading ? (
						<BeatLoader color={colors.primary} />
					) : (
						<div className="d-flex flex-column justify-content-center align-items-center row-gap-1">
							<CardText className="text-uppercase fw-bold small" style={{ color: colors.primary }}>
								{languageData.liveForecast.label}
							</CardText>
							<h2 className="d-flex flex-row align-items-center justify-content-center column-gap-1 m-0">
								{(() => {
									const percent = formatPercent(coinData?.[coinSign]);
									const { arrow, color } = getArrowAndColorByValue(percent);

									return(
										<span
											id="profit-percent"
											className="d-flex flex-row align-items-center justify-content-center column-gap-1"
											{...(coinPrice && {
												style: { color }
											})}
										>
											{arrow}
											{percent} %
										</span>
									);
								})()}
							</h2>
							{(() => {
								const formattedPrice = format.price(coinPrice, "USD", "en");
								const [currencySymbol, amount] = formattedPrice.match(/([^0-9.,]+)([0-9.,]+)/).slice(1);

								return(
									<div className="d-flex flex-row justify-content-center align-items-center">
										<h5 className="m-0">
											<span
												{...(!isMobile && {
													style: {
														verticalAlign: "super",
														fontSize: "1rem"
													}
												})}
											>
												{currencySymbol}
											</span>
											<span>
												&nbsp;
											</span>
										</h5>
										<h5 className={"m-0" + (count === 10 ? " animated" : "")}>
											{amount}
										</h5>
									</div>
								);
							})()}
						</div>
					)}
				</CardBody>
				<CardFooter 
					style={{
						border: "none",
						backgroundColor: "transparent"
					}}
				>
					{!liveForecastLoading && (
						<Row>
							<Col>
								<p
									className="d-flex align-items-center column-gap-1 m-0"
									style={{ color: barColors.neutral }}
								>
									<BsStopwatchFill />
									<span>
										{count}
									</span>
								</p>
							</Col>
							<Col className="d-flex justify-content-end">
								<p
									className="m-0 small"
									style={{ color: barColors.neutral }}
								>
									<i>
										{languageData.liveForecast.watermark}
									</i>
								</p>
							</Col>
						</Row>
					)}
				</CardFooter>
			</Card>
		);
	}

	const InfiniteScrollText = () => {
		function generateElements(direction) {
			let elements = [];

			for (let i=1; i<10; i++) {
				elements.push(
					<h2 key={i} className="m-0 marquee-text">
						{languageData.sections.hero[0].infiniteTextScroll[direction]}
						<span className="marquee-circle" />
					</h2>
				);
			}

			return elements;
		}

		const rightElements = useMemo(() => generateElements("right"), []);
  		const leftElements = useMemo(() => generateElements("left"), []);

		return(
			<>
				<div className="marquee-box left">
					{rightElements}
				</div>
				<div className="marquee-box right">
					{leftElements}
				</div>
			</>
		);
	}

	return(
		<>
			<Helmet>
				{!loading && (
					<title>
						{languageData.title}
					</title>
				)}
			</Helmet>
			{loading ? (
				<SpinnerLoader size="page" />
			) : (
				<>
					<main onClick={event => {
						event.preventDefault();
						event.stopPropagation();

						if (event.target.tagName === "A") {
							dispatch(removeLocalStorageKey("theme"));
							window.location.href = event.target.getAttribute("href");
						}
					}}>
						<Suspense fallback={null}>
							{(
								!getCookie("__ckgdpr") && 
								contentVisible && 
								customerReviewsRef.current?.getBoundingClientRect().top <= window.innerHeight
							) && (
								<CookieBanner
									visible={cookieBannerVisible}
									setVisible={setCookieBannerVisible}
								/>
							)}
						</Suspense>
						<div className="position-relative">
							<section className={`section section-lg ${contentVisible ? "bg-gradient-default" : ""} pt-0`}>
								<NavBar 
									setContentVisible={setContentVisible} 
									items={[
										{
											"Resources": {
												"/blog": "Blog",
												"/faq": "FAQ"
											}
										},	
										{
											"/plans": "Pricing"
										},
										{
											"": "|"
										},
										{
											"/forecast": "Forecast"
										},
									]} 
								/>
								<Container className={!contentVisible ? "d-none" : "p-3 my-5 d-flex justify-content-center"}>
									<Row>
										<Col lg="7" className="mx-auto text-center">
											{isMobile ? (
												<h1 
													className="display-3 text-white d-flex justify-content-center" 
													style={{
														textShadow: "1px 1px 1px rgba(0, 0, 0, 0.75)",
														letterSpacing: "-1px"
													}}
												>
													{((() => {
														const [before, after] = languageData.headline.text.split(languageData.headline.highlight);

														return(
															<strong>
																{before}
																<span style={{ color: "hsl(55, 100%, 70%)", textShadow: "1px 1px 1px rgba(0, 0, 0, 0.75)" }}>
																	{" "}{languageData.headline.highlight}
																</span>
																{after}
															</strong>
														)
													})())}
												</h1>
											) : (
												<h1 
													className="display-3 text-white d-flex justify-content-center" 
													style={{
														textShadow: "1px 1px 1px rgba(0, 0, 0, 0.75)",
														height: "3em",
														whiteSpace: "nowrap",
														letterSpacing: "-1px"
													}}
												>
													{textAnimated ? (
														((() => {
															const [before, after] = languageData.headline.text.split(languageData.headline.highlight);
	
															return(
																<strong>
																	{before}
																	<span style={{ color: "hsl(55, 100%, 70%)", textShadow: "1px 1px 1px rgba(0, 0, 0, 0.75)" }}>
																		{" "}{languageData.headline.highlight}
																	</span>
																	{((() => {
																		const [above, below] = after.split("\n");

																		return(
																			<>
																				{above}
																				<br/>
																				{below}
																			</>
																		)
																	})())}
																</strong>
															)
														})())
													) : (
														<strong>
															{typedText.includes("\n") ? (
																<>
																	{typedText.split("\n")[0]}
																	<br />
																	{typedText.split("\n")[1]}
																</>
															) : (
																typedText
															)}
															{!textAnimated && "|"}
														</strong>
													)}
												</h1>
											)}
												<div 
													{...(!isMobile && {
														...(textAnimated ? {
															className: "animated",
														} : {
															style: { visibility: "hidden" }
														})
													})}
												>	
													<Button 
														className="my-3" 
														color="light fs-4 ls-5 text-black"
														href="/register"
														style={{
															padding: "15px 35px",
															borderRadius: "50px"
														}}
													>
														{languageData.buttons.register}
													</Button>
													<p className="start-caret">
														&#x25BC;
													</p>
												</div>
										</Col>
									</Row>
								</Container>
							</section>
						</div>
						<div {...(!contentVisible && { className: "d-none" })}>
							<section className="section section-lg">
								<Container className="d-flex justify-content-center">
									<Row>
										<Col>
											{(textAnimated && !customerReviewsVisible) && (
												<LiveForecast />
											)}
										</Col>
									</Row>
								</Container>
							</section>
							<section 
								className="section section-lg"
								style={{
									backgroundColor: "var(--body-background)",
									backgroundImage: "linear-gradient(var(--body-background), black)"
								}}
							>
								<Container className="p-3 pb-5 my-5">
									<Row className="my-5 pb-5">
										<InfiniteScrollText />
									</Row>
									<Row className="mt-5">
										<Col 
											md={12}
											className="d-flex justify-content-center"
										>
											<h1 className="display-4 text-center text-white" style={{ letterSpacing: "-1px" }}>
											{languageData.sections.hero[0].title.text.split(languageData.sections.hero[0].title.highlight).map((part, index, array) => (
												<span key={index}>
													<strong>
														{part}
													</strong>
													{index < array.length - 1 && (
														<strong style={{ color: colors.primary }}>
															{languageData.sections.hero[0].title.highlight}
														</strong>
													)}
												</span>
											))}
											</h1>
										</Col>
									</Row>
									<Row className="m-0 p-0">
										<Col 
											md={12}
											className="d-flex justify-content-center"
										>
											<p 
												className="text-center text-white text-left fs-5 mt-5" 
												style={{ maxWidth: "600px", margin: "0 auto" }}
											>
												{languageData.sections.hero[0].description}
											</p>
										</Col>
									</Row>
									<Row>
										<Col
											md={12}
											className="d-flex justify-content-center"
										>
											<Button
												className="mt-5 fs-5 text-white"
												color="info"
												href="/register"
												style={{
													padding: "15px 35px",
													borderRadius: "50px"
												}}
											>
												{languageData.buttons.register}
											</Button>
										</Col>
									</Row>
								</Container>
								<br style={{ height: 100 }} />
								<Container className="p-3 pt-5 my-5">
									<Row className="row-grid align-items-center">
										<Col 
											md="5"
											className="invisible animated_blurred-right"
										>
											<img
												className="img-fluid floating"
												src={affiliate_program_user_overview}
												width={480}
												style={{ borderRadius: "50px" }}
											/>
										</Col>
										<Col 
											md="7"
											className="invisible animated_blurred-left"
										>
											<div className="pr-5">
												<h1 className="display-5 text-white" style={{ letterSpacing: "-1px" }}>
													<strong>
														{languageData.sections.hero[1].title}
													</strong>
												</h1>
												<h3>
													{languageData.sections.hero[1].subtitle}
												</h3>
												<Button
													className="btn-light mt-3 fs-5 ls-5 text-black"
													href="/register"
													style={{
														padding: "15px 35px",
														borderRadius: "50px"
													}}
												>
													{languageData.buttons.register}
												</Button>
											</div>
										</Col>
									</Row>
								</Container>
							</section>
							<section
								ref={customerReviewsRef}
								className="section bg-light"
								{...(!isMobile && {
									style: {
										height: "100vh"
									}
								})}
							>
								<Container
									className="p-3"
									{...(!isMobile && {
										style: {
											position: "absolute",
											top: "50%",
											left: "50%",
											transform: "translate(-50%, -50%)",
										}
									})}
								>
									<Row className="align-items-center mb-5">
										<Col className="d-flex justify-content-center">
											<div className="text-left">
												<h1 className="display-2 text-dark" style={{ letterSpacing: "-1px" }}>
													{languageData.sections.reviews.title}
												</h1>
											</div>
										</Col>
									</Row>
									<Row className={`d-flex flex-row flex-${!isMobile ? "nowrap" : "wrap"} gap-5 position-relative`}>
										<Col className="d-flex justify-content-center align-items-center">
											<div className="mt-5">
												<h2 
													className="m-0 text-dark" 
													style={{ 
														...(!isMobile && {
															width: 700
														}),
														height: 200,
														fontFamily: "Ubuntu" 
													}}
												>
													&#x301D;
													{Object.values(languageData.sections.reviews.comments)[customerReviewIndex]}
													&#x301E;
												</h2>
												<div className="d-flex flex-column flex-sm-row justify-content-start justify-content-sm-between align-items-center column-gap-5 w-100">
													<div className="d-flex flex-row justify-content-start align-items-center column-gap-4 my-5">
														<img
															src={review_images[customerReviewIndex]}
															style={{
																width: 75,
																height: 75,
																borderRadius: "50%"
															}}
															draggable={false}
														/>
														<h5 
															className="m-0 p-0 text-muted fw-bold"
															style={{ 
																width: 100, 
																textAlign: "left" 
															}}
														>
															{Object.keys(languageData.sections.reviews.comments)[customerReviewIndex]}
														</h5>
													</div>
													<div className="d-flex justify-content-end align-items-center column-gap-5">
														<div 
															className={"chevron-container" + (customerReviewIndex === 0 ? " disabled" : "")}
															onClick={() => {
																if (customerReviewIndex > 0) {
																	setCustomerReviewIndex(prevIndex => prevIndex - 1);
																}
															}}
														>
															<BsChevronLeft size={24} />
														</div>
														<div 
															className={"chevron-container" + (customerReviewIndex === 2 ? " disabled" : "")}
															onClick={() => {
																if (customerReviewIndex < 2) {
																	setCustomerReviewIndex(prevIndex => prevIndex + 1);
																}
															}}
														>
															<BsChevronRight size={24} />
														</div>
													</div>
												</div>
											</div>
										</Col>
									</Row>
								</Container>
							</section>
							<section
								ref={discoverRef}
								className="section section-lg bg-gradient-default"
								{...(!isMobile && {
									style: {
										height: "calc(100vh + 250px)"
									}
								})}
							>
								<Container
									className="p-3"
									{...(!isMobile && {
										style: {
											position: (discoverVisible && !customerReviewsVisible) ? "fixed" : "absolute",
											top: "125px",
											left: "50%",
											transform: "translateX(-50%)",
											height: "100vh"
										}
									})}
								>
									<Row className="text-center justify-content-center">
										<Col lg="10">
											<h1 
												className="display-2 text-white" 
												style={{ letterSpacing: "-1px" }}
											>
												{(() => {
													const [above, below] = languageData.sections.benefits.title.split("\n");

													return(
														<>
															{above}
															<br/>
															{below}
														</>
													)
												})()}
											</h1>
										</Col>
									</Row>
									<Row className="row-grid text-center mt-5">
										{Object.entries(languageData.sections.benefits.list).map(entry => (
											<Col 
												key={entry[0]}
												lg="4"
											>
												<h2 className="display-4 text-white">
													<FontAwesomeIcon icon={benefits_icons[entry[0]]} />
												</h2>
												<h4 className="mt-3 text-white">
													{entry[1]}
												</h4>
											</Col>
										))}
									</Row>
									<Row>
										<Col className="text-center mx-auto" md="12">
											<Button
												className="mt-5 fs-5 text-white"
												color="success"
												href="/register"
												style={{
													padding: "15px 35px",
													borderRadius: "50px"
												}}
											>
												{languageData.buttons.register}
											</Button>
										</Col>
									</Row>
								</Container>
							</section>
							<section className="section bg-light">
								<Container className="p-3 my-5">
									{!faqLoading && (
										<>
											<Row className="d-flex justify-content-center align-items-center">
												<div className="text-left">
													<h1 className="display-4 text-black fw-bold" style={{ letterSpacing: "-1px" }}>
														{faqData.headline}
													</h1>
												</div>
											</Row>
											{Object.entries(faqData["Q-A"]).map((entry, index) => (
												<Row
													key={index}
													style={{
														border: "1px solid #9e9e9e",
														margin: 0,
														padding: "25px 15px",
														paddingBottom: "0",
														borderBottom: "none",
														...(index === Object.keys(faqData["Q-A"]).length - 1) && {
															borderBottom: "1px solid #9e9e9e"
														}
													}}
												>
													<Col className="text-left">
														<h3
															className="text-black"
															style={{
																cursor: "pointer",
																display: "flex",
																justifyContent: "space-between",
																alignItems: "center",
																fontWeight: "600"
															}}
															onClick={() => toggleAnswer(index)}
														>
															<span style={{ width: "80%" }}>
																{entry[0]}
															</span>
															<span style={{ width: 32, height: 32 }}>
																{expanded[index] ? (
																	<BsDashLg />
																) : (
																	<BsPlusLg />
																)}
															</span>
														</h3>
														<Collapse
															className="row-collapsing"
															isOpen={expanded[index]}
														>
															<h5 className="text-black">
																{entry[1]}
															</h5>
														</Collapse>
													</Col>
												</Row>
											))}
										</>
									)}
								</Container>
							</section>
							<section className="section section-lg bg-black">
								<div 
									id="note-particles" 
									style={{ 
										position: "absolute", 
										top: 0,
										width: "100%",
										height: "100%" 
									}}
								/>
								<Container className="p-3">
									<Row className="text-center justify-content-center align-items-center">
										<Col className="d-flex justify-content-center">
											<h2 
												className="display-2 text-white" 
												style={{ 
													letterSpacing: "-1px",
													userSelect: "none"
												}}
											>
												<strong>
													{languageData.sections.notify}
												</strong>
											</h2>
										</Col>
									</Row>
									<Row className="align-items-center">
										<Col className="d-flex justify-content-center">
											<Button
												className="btn-light mt-3 fs-5 ls-5 text-black"
												href="/register"
												style={{
													padding: "15px 35px",
													borderRadius: "50px"
												}}
											>
												{languageData.buttons.register}
											</Button>
										</Col>
									</Row>
								</Container>
							</section>
							<Footer />
						</div>
					</main>
				</>
			)}
		</>
	);
}