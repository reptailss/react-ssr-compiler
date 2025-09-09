"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CssSideEffectImportsPluginCreator = void 0;
const fs_extra_1 = __importDefault(require("fs-extra"));
const node_path_1 = __importDefault(require("node:path"));
const parser_1 = require("@babel/parser");
//@ts-ignore
const traverse_1 = __importDefault(require("@babel/traverse"));
//@ts-ignore
const generator_1 = __importDefault(require("@babel/generator"));
const CssSideEffectsHelper_1 = require("../helpers/CssSideEffectsHelper");
class CssSideEffectImportsPluginCreator {
    constructor(config) {
        this.config = config;
        this.pluginName = 'css-side-effects-plugin';
        this.namespace = `${this.pluginName}-ns`;
        this.cssSideEffectFilter = CssSideEffectsHelper_1.CssSideEffectsHelper.getCssSideEffectFilter();
        this.extensions = ['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs'];
        this.allJsFilesFilter = new RegExp(`\\.(${this.extensions.join('|')})$`);
        this.loaderForExtension = {
            '.js': 'jsx',
            '.jsx': 'jsx',
            '.ts': 'ts',
            '.tsx': 'tsx',
            '.mjs': 'js',
            '.cjs': 'js',
        };
        this.additionalLanguageFeatures = ['decorators'];
        this.babelPluginsForLoader = {
            js: ['jsx', ...this.additionalLanguageFeatures],
            jsx: ['jsx', ...this.additionalLanguageFeatures],
            ts: ['typescript', ...this.additionalLanguageFeatures],
            tsx: ['typescript', 'jsx', ...this.additionalLanguageFeatures],
        };
    }
    createPlugin() {
        return {
            name: this.pluginName,
            setup: (build) => {
                build.onLoad({ filter: this.allJsFilesFilter, namespace: 'file' }, async (args) => {
                    const res = await this.getResult(args.path);
                    if (!res) {
                        return null;
                    }
                    return {
                        contents: res.contents,
                        loader: res.loader,
                    };
                });
                build.onResolve({ filter: this.cssSideEffectFilter, namespace: 'file' }, async (args) => {
                    const result = await build.resolve(args.path, {
                        resolveDir: args.resolveDir,
                        kind: args.kind,
                    });
                    if (!result.path.split('?')[0].endsWith('.css')) {
                        return null;
                    }
                    return {
                        path: node_path_1.default.relative(this.config.rootDirectory, result.path),
                        namespace: this.namespace,
                    };
                });
                build.onLoad({ filter: /\.css$/, namespace: this.namespace }, async (args) => {
                    const absolutePath = node_path_1.default.resolve(this.config.rootDirectory, args.path);
                    return {
                        contents: await fs_extra_1.default.readFile(absolutePath, 'utf8'),
                        resolveDir: node_path_1.default.dirname(absolutePath),
                        loader: 'css',
                    };
                });
            },
        };
    }
    async getResult(argPath) {
        const code = await fs_extra_1.default.readFile(argPath, 'utf8');
        if (!code.includes('.css')) {
            return null;
        }
        const loader = this.loaderForExtension[node_path_1.default.extname(argPath)];
        const contents = this.addSuffixToCssSideEffectImports(loader, code);
        return {
            contents,
            loader,
        };
    }
    addSuffixToCssSideEffectImports(loader, code) {
        const ast = (0, parser_1.parse)(code, {
            sourceType: 'module',
            plugins: this.babelPluginsForLoader[loader],
        });
        (0, traverse_1.default)(ast, {
            ImportDeclaration(path) {
                if (path.node.specifiers.length === 0 && // i.e. nothing was imported
                    path.node.source.value.endsWith('.css')) {
                    path.node.source.value += this.cssSideEffectSuffix;
                }
            },
            CallExpression(path) {
                if (path.node.callee.type === 'Identifier' &&
                    path.node.callee.name === 'require' &&
                    (path.parent.type === 'ExpressionStatement' ||
                        ((path.parent.type === 'ConditionalExpression' ||
                            path.parent.type === 'LogicalExpression') &&
                            path.parentPath.parent.type === 'ExpressionStatement'))) {
                    let specifier = path.node.arguments[0];
                    if (specifier &&
                        specifier.type === 'StringLiteral' &&
                        specifier.value.endsWith('.css')) {
                        specifier.value += this.cssSideEffectSuffix;
                    }
                }
            },
        });
        return (0, generator_1.default)(ast, {
            retainLines: true,
            compact: false,
        }).code;
    }
}
exports.CssSideEffectImportsPluginCreator = CssSideEffectImportsPluginCreator;
//# sourceMappingURL=CssSideEffectImportsPluginCreator.js.map