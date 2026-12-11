const webpack = require('webpack');
const path = require('path');

module.exports = function (config) {
    config.set({
        frameworks: ['jasmine', 'webpack'],

        files: [
            'src/test/setupTests.js',
            'src/test/**/*.spec.jsx'
        ],

        preprocessors: {
            'src/test/setupTests.js': ['webpack'],
            'src/test/**/*.spec.jsx': ['webpack']
        },

        webpack: {
            mode: 'development',

            devtool: 'inline-source-map',

            plugins: [
                new webpack.DefinePlugin({
                    'import.meta.env.VITE_API_URL':
                        JSON.stringify('https://api.test.invalid')
                })
            ],

            module: {
                rules: [
                    {
                        test: /\.jsx?$/,
                        exclude: /node_modules/,
                        use: {
                            loader: 'babel-loader',
                            options: {
                                presets: [
                                    '@babel/preset-env',
                                    [
                                        '@babel/preset-react',
                                        { runtime: 'automatic' }
                                    ]
                                ]
                            }
                        }
                    },
                    {
                        test: /\.jsx?$/,
                        include: path.resolve(__dirname, 'src'),
                        exclude: [
                            /node_modules/,
                            /[\\/]src[\\/]test[\\/]/
                        ],
                        enforce: 'post',
                        use: {
                            loader: path.resolve(
                                __dirname,
                                'testing/istanbul-loader.cjs'
                            )
                        }
                    },
                    {
                        test: /\.css$/,
                        use: ['style-loader', 'css-loader']
                    },
                    {
                        test: /\.(png|jpe?g|gif|svg|webp)$/i,
                        type: 'asset/inline'
                    }
                ]
            },

            resolve: {
                extensions: ['.js', '.jsx']
            }
        },

        reporters: [
            'progress',
            'kjhtml',
            'coverage'
        ],

        coverageReporter: {
            dir: path.join(__dirname, 'coverage'),

            reporters: [
                {
                    type: 'html',
                    subdir: 'html'
                },
                {
                    type: 'text-summary'
                },
                {
                    type: 'json-summary',
                    subdir: '.'
                },
                {
                    type: 'json',
                    subdir: '.',
                    file: 'coverage-final.json'
                },
                {
                    type: 'lcovonly',
                    subdir: '.'
                }
            ]
        },

        browsers: ['ChromeHeadless'],
        singleRun: true,
        restartOnFileChange: true,

        plugins: [
            'karma-jasmine',
            'karma-webpack',
            'karma-chrome-launcher',
            'karma-coverage',
            'karma-jasmine-html-reporter'
        ]
    });
};