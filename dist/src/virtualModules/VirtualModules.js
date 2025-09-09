"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VirtualModules = void 0;
class VirtualModules {
    static getServerBuild() {
        return {
            id: '@os-core/dev/server-build',
            filter: /^@os-core\/dev\/server-build$/,
        };
    }
    static getAssetsManifest() {
        return {
            id: '@os-core/dev/assets-manifest',
            filter: /^@os-core\/dev\/assets-manifest$/,
        };
    }
    static getCssBundle() {
        return {
            id: 'os-react-ssr-css',
            filter: /^os-react-ssr-css$/,
        };
    }
    static getRoot() {
        return {
            id: 'os-core-ssr',
            filter: /^@os-core-ssr$/,
        };
    }
    static getReactClient() {
        return {
            id: '@os-core-ssr/react',
            filter: /^(@os-core-ssr|react|react-dom)(\/.*)?$/,
        };
    }
    static getNode() {
        return {
            id: '@os-ssr/node',
            filter: /^@os-ssr\/(node)(\/.*)?$/,
        };
    }
}
exports.VirtualModules = VirtualModules;
//# sourceMappingURL=VirtualModules.js.map