"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerBareModulesPluginCreator = void 0;
const node_path_1 = require("node:path");
const VirtualModules_1 = require("../virtualModules/VirtualModules");
const LoaderHelper_1 = require("../helpers/LoaderHelper");
const TsConfigHelper_1 = require("../helpers/TsConfigHelper");
const CssSideEffectsHelper_1 = require("../helpers/CssSideEffectsHelper");
class ServerBareModulesPluginCreator {
    constructor(config) {
        this.config = config;
        this.cssSideEffectFilter = CssSideEffectsHelper_1.CssSideEffectsHelper.getCssSideEffectFilter();
    }
    createPlugin() {
        return {
            name: 'server-bare-modules',
            setup: (build) => {
                build.onResolve({ filter: /.*/ }, ({ importer, path }) => {
                    if (!this.isBareModuleId(this.resolvePath(path))) {
                        return undefined;
                    }
                    if (path === VirtualModules_1.VirtualModules.getCssBundle().id) {
                        return undefined;
                    }
                    if (path === VirtualModules_1.VirtualModules.getRoot().id) {
                        return undefined;
                    }
                    if (path === VirtualModules_1.VirtualModules.getServerBuild().id ||
                        path === VirtualModules_1.VirtualModules.getAssetsManifest().id) {
                        return undefined;
                    }
                    let loader;
                    try {
                        loader = LoaderHelper_1.LoaderHelper.getLoaderForFile(path);
                    }
                    catch (e) {
                        if (!(e instanceof Error &&
                            e.message.startsWith('Cannot get loader for file'))) {
                            throw e;
                        }
                    }
                    if (loader === 'file') {
                        return undefined;
                    }
                    if (this.isCssSideEffectImportPath(path)) {
                        return undefined;
                    }
                    if (this.config.serverDependenciesToBundle === 'all') {
                        return undefined;
                    }
                    for (let pattern of this.config.serverDependenciesToBundle) {
                        if (typeof pattern === 'string' ? path === pattern : pattern.test(path)) {
                            return undefined;
                        }
                    }
                    return {
                        path,
                        external: true,
                    };
                });
            },
        };
    }
    isBareModuleId(id) {
        return !id.startsWith('node:') && !id.startsWith('.') && !(0, node_path_1.isAbsolute)(id);
    }
    isCssSideEffectImportPath(path) {
        return this.cssSideEffectFilter.test(path);
    }
    resolvePath(id) {
        let matchPath = this.config.tsconfigPath ? TsConfigHelper_1.TsConfigHelper.createMatchPath(this.config.tsconfigPath) : undefined;
        if (!matchPath) {
            return id;
        }
        return (matchPath(id, undefined, undefined, ['.ts', '.tsx', '.js', '.jsx']) || id);
    }
}
exports.ServerBareModulesPluginCreator = ServerBareModulesPluginCreator;
//# sourceMappingURL=ServerBareModulesPluginCreator.js.map