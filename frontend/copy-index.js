const fs = require("fs");

const src = "build/index.html";
const dest_django = "../users/templates/SEO/base.html";

const content = fs.readFileSync(src, "utf-8");

fs.writeFileSync(dest_django, content);
fs.writeFileSync(src, content.replace("{% include head %}", "").replace("{% include page %}", ""));