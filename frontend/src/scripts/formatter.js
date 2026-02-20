const format = {
    price: (priceUSD, currency, locale) => {
        if (!priceUSD || isNaN(priceUSD)) {
            return priceUSD;
        }

        const { code, rate } = currency;

        const priceRate = ((!code || code === "USD") || (!rate || isNaN(rate))) ? priceUSD : (priceUSD * rate);
        const decimalCount = priceRate < 1 ? (priceRate.toString().split(".")[1]?.length || 0) : 2;
    
        return new Intl.NumberFormat(locale, {
            style: "currency",
            currency: code ?? "USD",
            notation: "standard",
            minimumFractionDigits: decimalCount,
            maximumFractionDigits: decimalCount
        }).format(priceRate);
    },
    date: (dateString, locale) => {
        const date = new Date(dateString);
        const options = {
            year: "numeric",
            month: "long",
            day: "numeric",
        }
    
        return new Intl.DateTimeFormat(locale, options).format(date);
    },
    readTime: content => {
        const readingSpeed = 183; // prosecna brzina citanja (broj reci u minuti)
        const wordCount = content.trim().split(/\s+/).length;

        return Math.ceil(wordCount / readingSpeed) + " min read";
    }
}

export default format;