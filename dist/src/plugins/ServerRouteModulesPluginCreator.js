"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerRouteModulesPluginCreator = void 0;
const node_path_1 = __importDefault(require("node:path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const LoaderHelper_1 = require("../helpers/LoaderHelper");
class ServerRouteModulesPluginCreator {
    constructor(config, routes) {
        this.config = config;
        this.routes = routes;
    }
    createPlugin() {
        return {
            name: 'server-route-modules',
            setup: (build) => {
                let routeFiles = new Set(Object.keys(this.routes).map((key) => node_path_1.default.resolve(this.config.appDirectory, this.routes[key].file)));
                build.onResolve({ filter: /.*/ }, (args) => {
                    if (routeFiles.has(args.path)) {
                        return { path: args.path, namespace: 'route' };
                    }
                });
                build.onLoad({ filter: /.*/, namespace: 'route' }, async (args) => {
                    let file = args.path;
                    let contents = await fs_extra_1.default.readFile(file, 'utf-8');
                    if (!/\S/.test(contents)) {
                        return { contents: 'export {}', loader: 'js' };
                    }
                    return {
                        contents,
                        resolveDir: node_path_1.default.dirname(file),
                        loader: LoaderHelper_1.LoaderHelper.getLoaderForFile(file),
                    };
                });
            },
        };
    }
}
exports.ServerRouteModulesPluginCreator = ServerRouteModulesPluginCreator;
//# sourceMappingURL=ServerRouteModulesPluginCreator.js.map