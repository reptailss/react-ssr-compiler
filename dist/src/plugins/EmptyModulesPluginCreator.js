"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmptyModulesPluginCreator = void 0;
const node_path_1 = __importDefault(require("node:path"));
class EmptyModulesPluginCreator {
    constructor(config, filter, includeNodeModules) {
        this.config = config;
        this.filter = filter;
        this.includeNodeModules = includeNodeModules;
    }
    createPlugin() {
        return {
            name: "empty-modules",
            setup: (build) => {
                build.onResolve({ filter: this.filter }, (args) => {
                    if (this.includeNodeModules || node_path_1.default
                        .resolve(args.resolveDir, args.path)
                        .startsWith(this.config.appDirectory)) {
                        return { path: args.path, namespace: "empty-module" };
                    }
                });
                build.onLoad({ filter: /.*/, namespace: "empty-module" }, () => {
                    return {
                        contents: "module.exports = {};",
                        loader: "js",
                    };
                });
            },
        };
    }
}
exports.EmptyModulesPluginCreator = EmptyModulesPluginCreator;
//# sourceMappingURL=EmptyModulesPluginCreator.js.map