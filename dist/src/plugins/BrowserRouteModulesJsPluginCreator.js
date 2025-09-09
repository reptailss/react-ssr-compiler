"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserRouteModulesJsPluginCreator = void 0;
const ExportsHelper_1 = require("../helpers/ExportsHelper");
class BrowserRouteModulesJsPluginCreator {
    constructor(config, routes, suffixMatcher) {
        this.config = config;
        this.routes = routes;
        this.suffixMatcher = suffixMatcher;
        this.browserSafeRouteExports = {
            clientAction: true,
            clientLoader: true,
            ErrorBoundary: true,
            HydrateFallback: true,
            Layout: true,
            default: true,
            handle: true,
            links: true,
            meta: true,
            shouldRevalidate: true,
        };
    }
    createPlugin() {
        return {
            name: 'browser-route-modules',
            setup: (build) => {
                const routesByFile = Object.keys(this.routes).reduce((map, key) => {
                    const route = this.routes[key];
                    map.set(route.file, route);
                    return map;
                }, new Map());
                build.onResolve({ filter: this.suffixMatcher }, (args) => {
                    return {
                        path: args.path,
                        namespace: 'browser-route-module',
                    };
                });
                build.onLoad({ filter: this.suffixMatcher, namespace: 'browser-route-module' }, async (args) => {
                    let theExports;
                    const file = args.path.replace(this.suffixMatcher, '');
                    const route = routesByFile.get(file);
                    try {
                        const sourceExports = await ExportsHelper_1.ExportsHelper.getRouteModuleExports(this.config, this.routes, route.id);
                        theExports = sourceExports.filter((ex) => this.browserSafeRouteExports[ex]);
                    }
                    catch (error) {
                        return {
                            errors: [
                                {
                                    text: error.message,
                                    pluginName: 'browser-route-module',
                                },
                            ],
                        };
                    }
                    let contents = 'module.exports = {};';
                    if (theExports.length !== 0) {
                        const spec = `{ ${theExports.join(', ')} }`;
                        contents = `export ${spec} from ${JSON.stringify(`./${file}`)};`;
                    }
                    return {
                        contents,
                        resolveDir: this.config.appDirectory,
                        loader: 'js',
                    };
                });
            },
        };
    }
}
exports.BrowserRouteModulesJsPluginCreator = BrowserRouteModulesJsPluginCreator;
//# sourceMappingURL=BrowserRouteModulesJsPluginCreator.js.map