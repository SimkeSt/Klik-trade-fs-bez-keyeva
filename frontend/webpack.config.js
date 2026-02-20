const path = require("path");
const webpack = require("webpack");
const Dotenv = require("dotenv-webpack");
const HTMLWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const JSONMinifyPlugin = require("node-json-minify");

const app_name = "Klik-Trade";
const package_json = require("./package.json");
const version = package_json.version;

module.exports = ({ ENV_MODE }) => ({
    entry: {
        main: ["./src/index.js", "./src/assets/scss/klik-trade.scss"]
    },
    output: {
        filename: `static/js/${app_name}.[name]?v=${version}.js`,
        path: path.join(__dirname, "/build"),
        publicPath: "/"
    },
    module: {
        rules: [
            {
                test: /\.(js|jsx)$/,
                exclude: /node_modules/,
                use: {
                    loader: "babel-loader",
                    options: {
                        presets: ["@babel/preset-env", "@babel/preset-react"]
                    }
                }
            },
            {
                test: /\.(css|scss)$/,
                use: [
                   (ENV_MODE !== "frontend" ?  MiniCssExtractPlugin.loader : "style-loader"),
                    "css-loader",
                    "sass-loader"
                ]
            },
            {
                test: /\.(png|jpe?g|gif|webp)$/i,
                use: 
                {
                    loader: "file-loader",
                    options: {
                        name: "[name].[ext]",
                        outputPath: "static/img/",
                    },
                },
            },
            {
                test: /\.svg$/,
                use: ["react-svg-loader"]
            }
        ]
    },
    plugins: [
        new Dotenv({
            path: `./.env.${ENV_MODE}`
        }),
        new HTMLWebpackPlugin({
            template: "./src/index.html"
        }),
        new MiniCssExtractPlugin({
            filename: `static/css/${app_name}.[name].css`,
        }),
        new CopyWebpackPlugin({
            patterns: [
                {
                    from: "public",
                    to: ".",
                    filter: resourcePath => {
                        return !resourcePath.startsWith(path.resolve(__dirname, "public", "_locales")) || !resourcePath.endsWith(".json");
                    },
                },
                {
                    from: "public/_locales",
                    to: "_locales",
                    filter: resourcePath => {
                        return resourcePath.startsWith(path.resolve(__dirname, "public", "_locales")) && resourcePath.endsWith(".json");
                    },
                    transform: content => JSONMinifyPlugin(content.toString())
                }
            ]
        }),
        new webpack.BannerPlugin({
            banner: `
            /*!======================================================
                ${app_name} - All rights reserved.
                -------------------------------------------------------
                All code, content, and assets in this application are protected by copyright law. This is a closed-source application, and you do not have the right to modify, distribute, or create derivative works based on this code without explicit permission from the copyright holder.
                Copyright (c) 2022-present ${app_name}.
                For licensing and usage inquiries, visit https://www.klik-trade.com for more information.
            ======================================================*/
            `,
            entryOnly: true,
        }),
    ],
    devServer: {
        port: 3000,
        historyApiFallback: true,
    }
});