import * as esbuild from 'esbuild'
import {builtinModules as nodeBuiltins} from 'module'
import {LoaderHelper} from '@helpers/LoaderHelper'
import {CssBundleEntryModulePluginCreator} from '@plugins/CssBundleEntryModulePluginCreator'
import {CssModulesPluginCreator} from '@plugins/CssModulesPluginCreator'
import {VanillaExtractPluginCreator} from '@plugins/VanillaExtractPluginCreator'
import {CssSideEffectImportsPluginCreator} from '@plugins/CssSideEffectImportsPluginCreator'
import {CssFilePluginCreator} from '@plugins/CssFilePluginCreator'
import {AbsoluteCssUrlsPluginCreator} from '@plugins/AbsoluteCssUrlsPluginCreator'
import {ExternalPluginCreator} from '@plugins/ExternalPluginCreator'
import {RegexHelper} from '@helpers/RegexHelper'
import {EmptyModulesPluginCreator} from '@plugins/EmptyModulesPluginCreator'
import {VirtualModules} from '@virtualModules/VirtualModules'
import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import {CssSideEffectsHelper} from '@helpers/CssSideEffectsHelper'

export class CssCompilerConfigCreator {
    
    private readonly cssBundleEntryModuleId = CssSideEffectsHelper.getCssBundleEntryModuleId()
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly routes: RoutesManifestEntrySsr,
    ) {
    }
    
    
    public createEsbuildConfig(mode: 'production' | 'dev', hasWrite?: boolean): esbuild.BuildOptions {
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
                external: nodeBuiltins,
                loader: LoaderHelper.getLoaders(),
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
                    new CssBundleEntryModulePluginCreator(
                        this.config,
                        this.routes,
                    ).createPlugin(),
                    new CssModulesPluginCreator(this.config, true).createPlugin(),
                    new VanillaExtractPluginCreator(this.config, true).createPlugin(),
                    new CssSideEffectImportsPluginCreator(this.config).createPlugin(),
                    new CssFilePluginCreator(this.config).createPlugin(),
                    new AbsoluteCssUrlsPluginCreator().createPlugin(),
                    new ExternalPluginCreator(RegexHelper.getHttpRegex(), false).createPlugin(),
                    new EmptyModulesPluginCreator(
                        this.config,
                        VirtualModules.getReactClient().filter,
                        true,
                    ).createPlugin(),
                    new EmptyModulesPluginCreator(
                        this.config,
                        RegexHelper.getServerRegex(),
                        true,
                    ).createPlugin(),
                    new ExternalPluginCreator(RegexHelper.getNodeRegex(), false).createPlugin(),
                ],
                supported: {
                    'import-meta': true,
                },
                
            }
        }
    }
}