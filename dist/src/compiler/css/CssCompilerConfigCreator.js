"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CssCompilerConfigCreator = void 0;
const module_1 = require("module");
const LoaderHelper_1 = require("../../helpers/LoaderHelper");
const CssBundleEntryModulePluginCreator_1 = require("../../plugins/CssBundleEntryModulePluginCreator");
const CssModulesPluginCreator_1 = require("../../plugins/CssModulesPluginCreator");
const VanillaExtractPluginCreator_1 = require("../../plugins/VanillaExtractPluginCreator");
const CssSideEffectImportsPluginCreator_1 = require("../../plugins/CssSideEffectImportsPluginCreator");
const CssFilePluginCreator_1 = require("../../plugins/CssFilePluginCreator");
const AbsoluteCssUrlsPluginCreator_1 = require("../../plugins/AbsoluteCssUrlsPluginCreator");
const ExternalPluginCreator_1 = require("../../plugins/ExternalPluginCreator");
const RegexHelper_1 = require("../../helpers/RegexHelper");
const EmptyModulesPluginCreator_1 = require("../../plugins/EmptyModulesPluginCreator");
const VirtualModules_1 = require("../../virtualModules/VirtualModules");
const CssSideEffectsHelper_1 = require("../../helpers/CssSideEffectsHelper");
class CssCompilerConfigCreator {
    constructor(config, routes) {
        this.config = config;
        this.routes = routes;
        this.cssBundleEntryModuleId = CssSideEffectsHelper_1.CssSideEffectsHelper.getCssBundleEntryModuleId();
    }
    createEsbuildConfig(mode, hasWrite) {
        {
            return {
                write: typeof hasWrite !== 'undefined' ? hasWrite : false,
                metafile: true,
                entryPoints: {
                    'css-bundle': this.cssBundleEntryModuleId,
                },
                outdir: this.config.assetsBuildDirectory,
                platform: 'browser',
                format: 'esm',
                external: module_1.builtinModules,
                loader: LoaderHelper_1.LoaderHelper.getLoaders(),
                bundle: true,
                logLevel: 'silent',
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
                plugins: [
                    new CssBundleEntryModulePluginCreator_1.CssBundleEntryModulePluginCreator(this.config, this.routes).createPlugin(),
                    new CssModulesPluginCreator_1.CssModulesPluginCreator(this.config, true).createPlugin(),
                    new VanillaExtractPluginCreator_1.VanillaExtractPluginCreator(this.config, true).createPlugin(),
                    new CssSideEffectImportsPluginCreator_1.CssSideEffectImportsPluginCreator(this.config).createPlugin(),
                    new CssFilePluginCreator_1.CssFilePluginCreator(this.config).createPlugin(),
                    new AbsoluteCssUrlsPluginCreator_1.AbsoluteCssUrlsPluginCreator().createPlugin(),
                    new ExternalPluginCreator_1.ExternalPluginCreator(RegexHelper_1.RegexHelper.getHttpRegex(), false).createPlugin(),
                    new EmptyModulesPluginCreator_1.EmptyModulesPluginCreator(this.config, VirtualModules_1.VirtualModules.getReactClient().filter, true).createPlugin(),
                    new EmptyModulesPluginCreator_1.EmptyModulesPluginCreator(this.config, RegexHelper_1.RegexHelper.getServerRegex(), true).createPlugin(),
                    new ExternalPluginCreator_1.ExternalPluginCreator(RegexHelper_1.RegexHelper.getNodeRegex(), false).createPlugin(),
                ],
                supported: {
                    'import-meta': true,
                },
            };
        }
    }
}
exports.CssCompilerConfigCreator = CssCompilerConfigCreator;
//# sourceMappingURL=CssCompilerConfigCreator.js.map