"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ManifestBuilder = void 0;
const node_path_1 = __importDefault(require("node:path"));
const node_crypto_1 = require("node:crypto");
class ManifestBuilder {
    constructor(config) {
        this.config = config;
    }
    async build(routesManifestEntrySsr, metafile) {
        let routesByFile = Object.keys(routesManifestEntrySsr).reduce((map, key) => {
            let route = routesManifestEntrySsr[key];
            map.set(route.file, map.has(route.file) ? [...map.get(route.file), route] : [route]);
            return map;
        }, new Map());
        let entry;
        let routes = {};
        for (const key of Object.keys(metafile.outputs).sort()) {
            const output = metafile.outputs[key];
            if (!output.entryPoint) {
                continue;
            }
            if (node_path_1.default.resolve(output.entryPoint) === this.config.entryClientFilePath) {
                entry = {
                    module: this.resolveUrl(key),
                    imports: this.resolveImports(output.imports),
                };
            }
            else if (output.entryPoint.startsWith('browser-route-module:')) {
                let entryPointFile = output.entryPoint.replace(/(^browser-route-module:|\?browser$)/g, '');
                const groupedRoute = routesByFile.get(entryPointFile) || [];
                for (const route of groupedRoute) {
                    routes[route.id] = {
                        id: route.id,
                        parentId: route.parentId,
                        path: route.path,
                        index: route.index,
                        caseSensitive: route.caseSensitive,
                        module: this.resolveUrl(key),
                        imports: this.resolveImports(output.imports),
                    };
                }
            }
        }
        this.optimizeRoutes(routes, (entry === null || entry === void 0 ? void 0 : entry.imports) || []);
        const version = this.getHash(JSON.stringify({
            entry,
            routes,
        })).slice(0, 8);
        const filename = `manifest-${version.toUpperCase()}.js`;
        return {
            version,
            entry: entry,
            routes,
            url: this.config.publicPath + filename,
        };
    }
    resolveUrl(outputPath) {
        return this.createUrl(this.config.publicPath, node_path_1.default.relative(this.config.assetsBuildDirectory, node_path_1.default.resolve(outputPath)));
    }
    resolveImports(imports) {
        return imports
            .filter((im) => im.kind === 'import-statement')
            .map((im) => this.resolveUrl(im.path));
    }
    createUrl(publicPath, file) {
        return publicPath + file.split(node_path_1.default.win32.sep).join('/');
    }
    getHash(source) {
        return (0, node_crypto_1.createHash)('sha256').update(source).digest('hex');
    }
    optimizeRoutes(routes, entryImports) {
        for (let key in routes) {
            this.optimizeRouteImports(key, routes, entryImports);
        }
    }
    optimizeRouteImports(routeId, routes, parentImports) {
        const route = routes[routeId];
        if (route.parentId) {
            parentImports = parentImports.concat(this.optimizeRouteImports(route.parentId, routes, parentImports));
        }
        let routeImports = (route.imports || []).filter((url) => !parentImports.includes(url));
        route.imports = routeImports.length > 0 ? routeImports : undefined;
        return routeImports;
    }
}
exports.ManifestBuilder = ManifestBuilder;
//# sourceMappingURL=ManifestBuilder.js.map