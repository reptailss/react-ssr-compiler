"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AliasPluginCreator = void 0;
const node_path_1 = require("node:path");
const esbuild_plugin_alias_1 = __importDefault(require("esbuild-plugin-alias"));
const node_process_1 = __importDefault(require("node:process"));
class AliasPluginCreator {
    constructor(config) {
        this.config = config;
    }
    createPlugin() {
        const res = {};
        for (const key in this.config.alias) {
            res[key] = (0, node_path_1.resolve)(node_process_1.default.cwd(), ...this.config.alias[key].split('/'));
        }
        return (0, esbuild_plugin_alias_1.default)(res);
    }
}
exports.AliasPluginCreator = AliasPluginCreator;
//# sourceMappingURL=AliasPluginCreator.js.map