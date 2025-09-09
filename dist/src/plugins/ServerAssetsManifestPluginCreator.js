"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerAssetsManifestPluginCreator = void 0;
const jsesc_1 = __importDefault(require("jsesc"));
const VirtualModules_1 = require("../virtualModules/VirtualModules");
class ServerAssetsManifestPluginCreator {
    constructor(getManifestValue) {
        this.getManifestValue = getManifestValue;
        this.filter = VirtualModules_1.VirtualModules.getAssetsManifest().filter;
    }
    createPlugin() {
        return {
            name: 'server-assets-manifest',
            setup: (build) => {
                build.onResolve({ filter: this.filter }, ({ path }) => {
                    return {
                        path,
                        namespace: 'server-assets-manifest',
                    };
                });
                build.onLoad({ filter: this.filter }, async () => {
                    return {
                        contents: `export default ${(0, jsesc_1.default)(this.getManifestValue(), {
                            es6: true,
                        })};`,
                        loader: 'js',
                    };
                });
            },
        };
    }
}
exports.ServerAssetsManifestPluginCreator = ServerAssetsManifestPluginCreator;
//# sourceMappingURL=ServerAssetsManifestPluginCreator.js.map