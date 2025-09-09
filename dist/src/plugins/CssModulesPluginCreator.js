"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CssModulesPluginCreator = void 0;
const node_path_1 = __importDefault(require("node:path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const postcss_1 = __importDefault(require("postcss"));
const postcss_modules_1 = __importDefault(require("postcss-modules"));
class CssModulesPluginCreator {
    constructor(config, outputCss) {
        this.config = config;
        this.outputCss = outputCss;
        this.pluginName = 'css-modules-plugin';
        this.namespace = `${this.pluginName}-ns`;
        this.cssModulesFilter = /\.module\.css$/;
        this.compiledCssQuery = '?css-modules-plugin-compiled-css';
        this.compiledCssFilter = /\?css-modules-plugin-compiled-css$/;
    }
    createPlugin() {
        return {
            name: this.pluginName,
            setup: (build) => {
                build.onResolve({ filter: this.cssModulesFilter, namespace: 'file' }, async (args) => {
                    const result = await build.resolve(args.path, {
                        resolveDir: args.resolveDir,
                        kind: args.kind,
                    });
                    return {
                        path: result.path,
                    };
                });
                build.onLoad({ filter: this.cssModulesFilter }, async (args) => {
                    const { path: absolutePath } = args;
                    const resolveDir = node_path_1.default.dirname(absolutePath);
                    const { compiledJsWithCssImport, compiledJsWithoutCssImport, compiledCss, } = await this.getCompiledResult(build, absolutePath);
                    const pluginData = {
                        resolveDir,
                        compiledCss,
                    };
                    return {
                        contents: this.outputCss
                            ? compiledJsWithCssImport
                            : compiledJsWithoutCssImport,
                        loader: 'js',
                        pluginData,
                    };
                });
                build.onResolve({ filter: this.compiledCssFilter }, async (args) => {
                    let pluginData = args.pluginData;
                    let absolutePath = node_path_1.default.resolve(args.resolveDir, args.path);
                    return {
                        namespace: this.namespace,
                        path: node_path_1.default.relative(this.config.rootDirectory, absolutePath),
                        pluginData,
                    };
                });
                build.onLoad({ filter: this.compiledCssFilter, namespace: this.namespace }, async (args) => {
                    let pluginData = args.pluginData;
                    let { resolveDir, compiledCss } = pluginData;
                    return {
                        resolveDir,
                        contents: compiledCss,
                        loader: 'css',
                    };
                });
            },
        };
    }
    async getCompiledResult(build, absolutePath) {
        let fileContents = await fs_extra_1.default.readFile(absolutePath, 'utf8');
        let exports = {};
        let fileDependencies = new Set([absolutePath]);
        let globDependencies = new Set();
        const { css: compiledCss, messages } = await (0, postcss_1.default)([
            (0, postcss_modules_1.default)({
                generateScopedName: '[hash:base64:5]',
                getJSON: function (_, json) {
                    exports = json;
                },
                async resolve(id, importer) {
                    let resolvedPath = (await build.resolve(id, {
                        resolveDir: node_path_1.default.dirname(importer),
                        kind: 'require-resolve',
                    })).path;
                    fileDependencies.add(resolvedPath);
                    return resolvedPath;
                },
            }),
        ]).process(fileContents, {
            from: absolutePath,
            to: absolutePath,
        });
        this.populateDependenciesFromMessages({
            messages,
            fileDependencies,
            globDependencies,
        });
        const compiledJsWithoutCssImport = `export default ${JSON.stringify(exports)};`;
        const compiledJsWithCssImport = [
            `import "./${node_path_1.default.basename(absolutePath)}${this.compiledCssQuery}";`,
            compiledJsWithoutCssImport,
        ].join('\n');
        return {
            compiledJsWithCssImport,
            compiledJsWithoutCssImport,
            compiledCss,
        };
    }
    populateDependenciesFromMessages({ messages, fileDependencies, globDependencies, }) {
        for (let message of messages) {
            if (message.type === 'dependency' && typeof message.file === 'string') {
                fileDependencies.add(message.file);
                continue;
            }
            if (message.type === 'dir-dependency' &&
                typeof message.dir === 'string' &&
                typeof message.glob === 'string') {
                globDependencies.add(node_path_1.default.join(message.dir, message.glob));
            }
        }
    }
}
exports.CssModulesPluginCreator = CssModulesPluginCreator;
//# sourceMappingURL=CssModulesPluginCreator.js.map