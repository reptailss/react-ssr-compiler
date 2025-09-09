"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerCompilerConfigCreator = void 0;
const LoaderHelper_1 = require("../../helpers/LoaderHelper");
const AliasPluginCreator_1 = require("../../plugins/AliasPluginCreator");
const RegexHelper_1 = require("../../helpers/RegexHelper");
const CssBundlePluginCreator_1 = require("../../plugins/CssBundlePluginCreator");
const CssModulesPluginCreator_1 = require("../../plugins/CssModulesPluginCreator");
const VanillaExtractPluginCreator_1 = require("../../plugins/VanillaExtractPluginCreator");
const CssSideEffectImportsPluginCreator_1 = require("../../plugins/CssSideEffectImportsPluginCreator");
const CssFilePluginCreator_1 = require("../../plugins/CssFilePluginCreator");
const AbsoluteCssUrlsPluginCreator_1 = require("../../plugins/AbsoluteCssUrlsPluginCreator");
const ExternalPluginCreator_1 = require("../../plugins/ExternalPluginCreator");
const EmptyModulesPluginCreator_1 = require("../../plugins/EmptyModulesPluginCreator");
const ServerRouteModulesPluginCreator_1 = require("../../plugins/ServerRouteModulesPluginCreator");
const ServerEntryModulePluginCreator_1 = require("../../plugins/ServerEntryModulePluginCreator");
const ServerAssetsManifestPluginCreator_1 = require("../../plugins/ServerAssetsManifestPluginCreator");
const ServerBareModulesPluginCreator_1 = require("../../plugins/ServerBareModulesPluginCreator");
class ServerCompilerConfigCreator {
    constructor(config, routes) {
        this.config = config;
        this.routes = routes;
    }
    createEsbuildConfig(getManifestValueCb, getCssBundleHrefCb, mode, hasWrite) {
        return {
            write: typeof hasWrite !== 'undefined' ? hasWrite : false,
            metafile: true,
            absWorkingDir: this.config.rootDirectory,
            stdin: {
                contents: this.config.serverBuildTargetEntryModule,
                resolveDir: this.config.rootDirectory,
                loader: 'ts',
            },
            entryPoints: [],
            outfile: this.config.serverMainFileBuildPath,
            conditions: this.config.serverConditions,
            platform: 'node',
            format: this.config.serverModuleFormat,
            treeShaking: true,
            minifySyntax: true,
            minify: mode === 'production',
            mainFields: this.config.serverMainFields,
            target: 'node18',
            loader: LoaderHelper_1.LoaderHelper.getLoaders(),
            bundle: true,
            logLevel: 'silent',
            tsconfig: this.config.tsconfigPath,
            sourcemap: true,
            assetNames: '_assets/[name]-[hash]',
            publicPath: this.config.publicPath,
            define: {
                'process.env.NODE_ENV': `"${mode}"`,
                'process.env.HMR_SERVER_PORT': `"${this.config.hmrServerPort}"`,
            },
            jsx: 'automatic',
            jsxDev: mode === 'dev',
            plugins: [
                new AliasPluginCreator_1.AliasPluginCreator(this.config).createPlugin(),
                new CssBundlePluginCreator_1.CssBundlePluginCreator(getCssBundleHrefCb).createPlugin(),
                new CssModulesPluginCreator_1.CssModulesPluginCreator(this.config, false).createPlugin(),
                new VanillaExtractPluginCreator_1.VanillaExtractPluginCreator(this.config, false).createPlugin(),
                new CssSideEffectImportsPluginCreator_1.CssSideEffectImportsPluginCreator(this.config).createPlugin(),
                new CssFilePluginCreator_1.CssFilePluginCreator(this.config).createPlugin(),
                new AbsoluteCssUrlsPluginCreator_1.AbsoluteCssUrlsPluginCreator().createPlugin(),
                new ExternalPluginCreator_1.ExternalPluginCreator(RegexHelper_1.RegexHelper.getHttpRegex(), false).createPlugin(),
                new EmptyModulesPluginCreator_1.EmptyModulesPluginCreator(this.config, RegexHelper_1.RegexHelper.getClientRegex()).createPlugin(),
                new ServerRouteModulesPluginCreator_1.ServerRouteModulesPluginCreator(this.config, this.routes).createPlugin(),
                new ServerEntryModulePluginCreator_1.ServerEntryModulePluginCreator(this.config, this.routes, mode).createPlugin(),
                new ServerAssetsManifestPluginCreator_1.ServerAssetsManifestPluginCreator(getManifestValueCb).createPlugin(),
                new ServerBareModulesPluginCreator_1.ServerBareModulesPluginCreator(this.config).createPlugin(),
                new ExternalPluginCreator_1.ExternalPluginCreator(RegexHelper_1.RegexHelper.getNodeRegex(), false).createPlugin(),
            ],
        };
    }
}
exports.ServerCompilerConfigCreator = ServerCompilerConfigCreator;
//# sourceMappingURL=ServerCompilerConfigCreator.js.map