const fs = require('fs');
const path = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const { merge: webpackMerge } = require('webpack-merge');
const baseConfig = require('@splunk/webpack-configs/base.config').default;

// Set up entries for pages
const pageEntries = fs
    .readdirSync(path.join(__dirname, 'src/main/webapp/pages'))
    .filter((pageFile) => !/^\./.test(pageFile))
    .reduce((accum, page) => {
        accum[`pages/${page}`] = path.join(__dirname, 'src/main/webapp/pages', page);
        return accum;
    }, {});

// Set up entries for visualizations - SKIP WEBPACK FOR VISUALIZATIONS
const vizEntries = {};
// Don't process visualization.js through webpack - copy it directly as pure AMD module

// Combine all entries
const entries = { ...pageEntries, ...vizEntries };

module.exports = webpackMerge(baseConfig, {
    entry: entries,
    output: {
        path: path.join(__dirname, 'stage/appserver/static/'),
        filename: '[name].js',
        library: {
            type: 'amd',
        },
    },
    externalsType: 'amd',
    plugins: [
        new CopyWebpackPlugin({
            patterns: [
                {
                    from: path.join(__dirname, 'src/main/resources/splunk'),
                    to: path.join(__dirname, 'stage'),
                },
                {
                    from: path.join(__dirname, 'src/main/webapp/visualizations/mce_funnel_viz/visualization.css'),
                    to: path.join(__dirname, 'stage/appserver/static/visualizations/mce_funnel_viz/visualization.css'),
                },
                {
                    from: path.join(__dirname, 'src/main/webapp/visualizations/mce_funnel_viz/visualization.js'),
                    to: path.join(__dirname, 'stage/appserver/static/visualizations/mce_funnel_viz/visualization.js'),
                },
            ],
        }),
    ],
    devtool: 'eval-source-map',
    module: {
        rules: [
            // Remove CSS loader rule - we're copying CSS files directly
        ],
    },
    resolve: {
        extensions: ['.js', '.jsx', '.ts', '.tsx'],
        alias: {
            'react': path.resolve(__dirname, '../../node_modules/react'),
            'react-dom': path.resolve(__dirname, '../../node_modules/react-dom'),
            'styled-components': path.resolve(__dirname, '../../node_modules/styled-components')
        }
    },
    externals: {
        // Try simpler externals format - let webpack handle AMD properly
        'jquery': 'jquery',
        'underscore': 'underscore', 
        'api/SplunkVisualizationBase': 'api/SplunkVisualizationBase',
        'api/SplunkVisualizationUtils': 'api/SplunkVisualizationUtils',
        'react': 'react',
        'react-dom/client': 'react-dom/client'
    }
});
