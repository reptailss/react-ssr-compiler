"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CssBundleEntryModulePluginCreator = void 0;
const node_path_1 = __importDefault(require("node:path"));
const CssSideEffectsHelper_1 = require("../helpers/CssSideEffectsHelper");
class CssBundleEntryModulePluginCreator {
    constructor(config, routes) {
        this.config = config;
        this.routes = routes;
        this.filter = CssSideEffectsHelper_1.CssSideEffectsHelper.getCssBundleEntryModuleIdRegex();
    }
    createPlugin() {
        return {
            name: 'css-bundle-entry-module',
            setup: (build) => {
                build.onResolve({ filter: this.filter }, ({ path }) => {
                    return {
                        path,
                        namespace: 'css-bundle-entry-module',
                    };
                });
                build.onLoad({ filter: this.filter }, async () => {
                    return {
                        resolveDir: this.config.appDirectory,
                        loader: 'js',
                        contents: [
                            `export * as entryClient from ${JSON.stringify(node_path_1.default.resolve(this.config.rootDirectory, this.config.entryClientFilePath))};`,
                            ...Object.keys(this.routes).map((key, index) => {
                                const route = this.routes[key];
                                return `export * as route${index} from ${JSON.stringify(`./${route.file}`)};`;
                            }),
                        ].join('\n'),
                    };
                });
            },
        };
    }
}
exports.CssBundleEntryModulePluginCreator = CssBundleEntryModulePluginCreator;
//# sourceMappingURL=CssBundleEntryModulePluginCreator.js.map