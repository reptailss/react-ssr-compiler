"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JsCompilerConfigCreator = void 0;
const LoaderHelper_1 = require("../../helpers/LoaderHelper");
const AliasPluginCreator_1 = require("../../plugins/AliasPluginCreator");
const BrowserRouteModulesJsPluginCreator_1 = require("../../plugins/BrowserRouteModulesJsPluginCreator");
const RegexHelper_1 = require("../../helpers/RegexHelper");
const CssBundlePluginCreator_1 = require("../../plugins/CssBundlePluginCreator");
const CssModulesPluginCreator_1 = require("../../plugins/CssModulesPluginCreator");
const VanillaExtractPluginCreator_1 = require("../../plugins/VanillaExtractPluginCreator");
const CssSideEffectImportsPluginCreator_1 = require("../../plugins/CssSideEffectImportsPluginCreator");
const CssFilePluginCreator_1 = require("../../plugins/CssFilePluginCreator");
const AbsoluteCssUrlsPluginCreator_1 = require("../../plugins/AbsoluteCssUrlsPluginCreator");
const ExternalPluginCreator_1 = require("../../plugins/ExternalPluginCreator");
const EmptyModulesPluginCreator_1 = require("../../plugins/EmptyModulesPluginCreator");
const VirtualModules_1 = require("../../virtualModules/VirtualModules");
const BrowserNodeBuiltinsPolyfillPluginCreator_1 = require("../../plugins/BrowserNodeBuiltinsPolyfillPluginCreator");
class JsCompilerConfigCreator {
    constructor(config, routes) {
        this.config = config;
        this.routes = routes;
    }
    createEsbuildConfig(getCssBundleHrefCb, mode, hasWrite) {
        return {
            entryPoints: this.getEntryPoints(),
            outdir: this.config.assetsBuildDirectory,
            platform: 'browser',
            format: 'esm',
            loader: LoaderHelper_1.LoaderHelper.getLoaders(),
            bundle: true,
            logLevel: 'silent',
            splitting: true,
            sourcemap: true,
            tsconfig: this.config.tsconfigPath,
            mainFields: ['browser', 'module', 'main'],
            treeShaking: true,
            minify: mode === 'production',
            entryNames: '[dir]/[name]-[hash]',
            chunkNames: '_shared/[name]-[hash]',
            assetNames: '_assets/[name]-[hash]',
            publicPath: this.config.publicPath,
            define: {
                'process.env.NODE_ENV': `"${mode}"`,
                'process.env.HMR_SERVER_PORT': `"${this.config.hmrServerPort}"`,
            },
            jsx: 'automatic',
            jsxDev: mode === 'dev',
            supported: {
                'import-meta': true,
            },
            write: typeof hasWrite !== 'undefined' ? hasWrite : false,
            metafile: true,
            plugins: [
                new AliasPluginCreator_1.AliasPluginCreator(this.config).createPlugin(),
                new BrowserRouteModulesJsPluginCreator_1.BrowserRouteModulesJsPluginCreator(this.config, this.routes, RegexHelper_1.RegexHelper.getBrowserRegex()).createPlugin(),
                new CssBundlePluginCreator_1.CssBundlePluginCreator(getCssBundleHrefCb).createPlugin(),
                new CssModulesPluginCreator_1.CssModulesPluginCreator(this.config, false).createPlugin(),
                new VanillaExtractPluginCreator_1.VanillaExtractPluginCreator(this.config, false).createPlugin(),
                new CssSideEffectImportsPluginCreator_1.CssSideEffectImportsPluginCreator(this.config).createPlugin(),
                new CssFilePluginCreator_1.CssFilePluginCreator(this.config).createPlugin(),
                new AbsoluteCssUrlsPluginCreator_1.AbsoluteCssUrlsPluginCreator().createPlugin(),
                new ExternalPluginCreator_1.ExternalPluginCreator(RegexHelper_1.RegexHelper.getHttpRegex(), false).createPlugin(),
                new EmptyModulesPluginCreator_1.EmptyModulesPluginCreator(this.config, RegexHelper_1.RegexHelper.getServerRegex()).createPlugin(),
                new EmptyModulesPluginCreator_1.EmptyModulesPluginCreator(this.config, VirtualModules_1.VirtualModules.getNode().filter, true).createPlugin(),
                ...(mode === 'production' ? [
                    new BrowserNodeBuiltinsPolyfillPluginCreator_1.BrowserNodeBuiltinsPolyfillPluginCreator().createPlugin(),
                ] : []),
            ],
        };
    }
    getEntryPoints() {
        const entryPoints = {
            'entry.client': this.config.entryClientFilePath,
        };
        for (const id of Object.keys(this.routes)) {
            entryPoints[id] = this.routes[id].file;
            entryPoints[id] += '?browser';
        }
        return entryPoints;
    }
}
exports.JsCompilerConfigCreator = JsCompilerConfigCreator;
//# sourceMappingURL=JsCompilerConfigCreator.js.map