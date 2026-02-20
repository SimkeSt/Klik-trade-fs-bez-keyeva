const getCookie = cname => {
    const name = cname + "=";
    const decodedCookie = decodeURIComponent(document.cookie);
    const cookieArray = decodedCookie.split(";");

    for (let cookie of cookieArray) {
        while (cookie.charAt(0) === ' '){
            cookie = cookie.substring(1);
        }

        if (cookie.indexOf(name) === 0) {
            return cookie.substring(name.length, cookie.length);
        }
    }
}

const setCookie = (cname, cvalue, expires) => {
    document.cookie = `${cname}=${cvalue}; path=/; expires=${expires || "Tue, 19 Jan 2038 04:14:07 GMT"};`
}

const checkCookie = () => {

}

const removeCookie = cname => {
    document.cookie = `${cname}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;`;
}

const removeAllCookies = () => {
    const cookies = document.cookie.split(";");

    for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i];
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
        document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;`;
    }
}

export {
    getCookie,
    setCookie,
    checkCookie,
    removeCookie,
    removeAllCookies
}