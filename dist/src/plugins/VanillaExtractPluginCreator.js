"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VanillaExtractPluginCreator = void 0;
const integration_1 = require("@vanilla-extract/integration");
const node_path_1 = require("node:path");
const LoaderHelper_1 = require("../helpers/LoaderHelper");
const staticAssetRegexp = new RegExp(`(${Object.keys(LoaderHelper_1.LoaderHelper.getLoaders())
    .filter((ext) => ext !== '.css' && LoaderHelper_1.LoaderHelper.getLoaders()[ext] === 'file')
    .join('|')})$`);
class VanillaExtractPluginCreator {
    constructor(config, outputCss) {
        this.config = config;
        this.outputCss = outputCss;
        this.pluginName = 'vanilla-extract-plugin';
        this.namespace = `${this.pluginName}-ns`;
        this.virtualCssFileFilter = /\.vanilla.css$/;
    }
    createPlugin() {
        return {
            name: this.pluginName,
            setup: (build) => {
                const root = this.config.appDirectory;
                build.onResolve({ filter: this.virtualCssFileFilter }, (args) => {
                    return {
                        path: args.path,
                        namespace: this.namespace,
                    };
                });
                const preventInfiniteLoop = {};
                build.onResolve({ filter: /\.css(\.(j|t)sx?)?(\?.*)?$/, namespace: 'file' }, async (args) => {
                    if (args.pluginData === preventInfiniteLoop) {
                        return null;
                    }
                    const result = await build.resolve(args.path, {
                        resolveDir: args.resolveDir,
                        kind: args.kind,
                        pluginData: preventInfiniteLoop,
                    });
                    if (!integration_1.cssFileFilter.test(result.path)) {
                        return null;
                    }
                    return {
                        path: result.path,
                        sideEffects: true,
                    };
                });
                build.onLoad({ filter: this.virtualCssFileFilter, namespace: this.namespace }, async ({ path }) => {
                    const [relativeFilePath] = path.split('.vanilla.css');
                    const compiler = this.getCompiler(root, 'production');
                    const { css, filePath } = compiler.getCssForFile(relativeFilePath);
                    const resolveDir = (0, node_path_1.dirname)((0, node_path_1.resolve)(root, filePath));
                    return {
                        contents: css,
                        loader: 'css',
                        resolveDir,
                    };
                });
                build.onLoad({ filter: integration_1.cssFileFilter }, async ({ path: filePath }) => {
                    let compiler = this.getCompiler(root, 'production');
                    let { source } = await compiler.processVanillaFile(filePath, { outputCss: this.outputCss });
                    return {
                        contents: source,
                        resolveDir: (0, node_path_1.dirname)(filePath),
                        loader: 'js',
                    };
                });
            },
        };
    }
    getCompiler(root, mode) {
        if (!this.compiler) {
            this.compiler = (0, integration_1.createCompiler)({
                root,
                identifiers: mode === 'production' ? 'short' : 'debug',
                vitePlugins: [
                    {
                        name: 'os-assets',
                        enforce: 'pre',
                        async resolveId(source) {
                            if (source.startsWith('~')) {
                                return await this.resolve(source.replace('~', ''));
                            }
                            if (source.startsWith('/') && staticAssetRegexp.test(source)) {
                                return {
                                    external: true,
                                    id: '~' + source,
                                };
                            }
                        },
                        transform(code) {
                            return code.replace(/\/@fs\/~\//g, '~/');
                        },
                    },
                ],
            });
        }
        return this.compiler;
    }
}
exports.VanillaExtractPluginCreator = VanillaExtractPluginCreator;
//# sourceMappingURL=VanillaExtractPluginCreator.js.map