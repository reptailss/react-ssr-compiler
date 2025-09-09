"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AbsoluteCssUrlsPluginCreator = void 0;
const node_path_1 = __importDefault(require("node:path"));
class AbsoluteCssUrlsPluginCreator {
    createPlugin() {
        return {
            name: 'absolute-css-urls-plugin',
            setup: (build) => {
                build.onResolve({ filter: /.*/ }, async (args) => {
                    let { kind, path: resolvePath } = args;
                    if (kind === 'url-token' && node_path_1.default.isAbsolute(resolvePath)) {
                        return {
                            path: resolvePath,
                            external: true,
                        };
                    }
                });
            },
        };
    }
}
exports.AbsoluteCssUrlsPluginCreator = AbsoluteCssUrlsPluginCreator;
//# sourceMappingURL=AbsoluteCssUrlsPluginCreator.js.map