const fs = require("fs");
const readlineSync = require("readline-sync");

const readFile = (path) => {
    try {
        return fs.readFileSync(path, "utf-8");
    } catch (error) {
        console.error(`Error reading ${path}:`, error);
        process.exit(1);
    }
};

const writeFile = (path, data) => {
    try {
        fs.writeFileSync(path, data, "utf-8");
    } catch (error) {
        console.error(`Error writing ${path}:`, error);
        process.exit(1);
    }
};

const paths = {
    packageJson: "./package.json",
    readme: "../README.md",
    envProduction: "./.env.production"
};

const packageJson = JSON.parse(readFile(paths.packageJson));
const readme = readFile(paths.readme);
const envProduction = readFile(paths.envProduction);

const currentVersion = packageJson.version;
const newVersion = readlineSync.question(`New version (press Enter for current version ${currentVersion}): `).trim() || currentVersion;

packageJson.version = newVersion;

writeFile(paths.packageJson, JSON.stringify(packageJson, null, 4));
writeFile(paths.readme, readme.replace(currentVersion, newVersion));
writeFile(paths.envProduction, envProduction.replace(currentVersion, newVersion));

console.log(`${newVersion !== currentVersion ? "Version updated to: " + newVersion : "No version change"}\nbuilding...`);