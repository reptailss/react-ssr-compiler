import * as esbuild from 'esbuild'
import {LoaderHelper} from '@helpers/LoaderHelper'
import {AliasPluginCreator} from '@plugins/AliasPluginCreator'
import {BrowserRouteModulesJsPluginCreator} from '@plugins/BrowserRouteModulesJsPluginCreator'
import {RegexHelper} from '@helpers/RegexHelper'
import {CssBundlePluginCreator} from '@plugins/CssBundlePluginCreator'
import {CssModulesPluginCreator} from '@plugins/CssModulesPluginCreator'
import {VanillaExtractPluginCreator} from '@plugins/VanillaExtractPluginCreator'
import {CssSideEffectImportsPluginCreator} from '@plugins/CssSideEffectImportsPluginCreator'
import {CssFilePluginCreator} from '@plugins/CssFilePluginCreator'
import {AbsoluteCssUrlsPluginCreator} from '@plugins/AbsoluteCssUrlsPluginCreator'
import {ExternalPluginCreator} from '@plugins/ExternalPluginCreator'
import {EmptyModulesPluginCreator} from '@plugins/EmptyModulesPluginCreator'
import {VirtualModules} from '@virtualModules/VirtualModules'
import {BrowserNodeBuiltinsPolyfillPluginCreator} from '@plugins/BrowserNodeBuiltinsPolyfillPluginCreator'
import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'

export class JsCompilerConfigCreator {
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly routes: RoutesManifestEntrySsr,
    ) {
    }
    
    public createEsbuildConfig(
        getCssBundleHrefCb: () => string,
        mode: 'production' | 'dev',
        hasWrite?: boolean,
    ): esbuild.BuildOptions {
        
        return {
            entryPoints: this.getEntryPoints(),
            outdir: this.config.assetsBuildDirectory,
            platform: 'browser',
            format: 'esm',
            loader: LoaderHelper.getLoaders(),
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
                new AliasPluginCreator(this.config).createPlugin(),
                new BrowserRouteModulesJsPluginCreator(
                    this.config,
                    this.routes,
                    RegexHelper.getBrowserRegex(),
                ).createPlugin(),
                new CssBundlePluginCreator(getCssBundleHrefCb).createPlugin(),
                new CssModulesPluginCreator(this.config, false).createPlugin(),
                new VanillaExtractPluginCreator(this.config, false).createPlugin(),
                new CssSideEffectImportsPluginCreator(this.config).createPlugin(),
                new CssFilePluginCreator(this.config).createPlugin(),
                new AbsoluteCssUrlsPluginCreator().createPlugin(),
                new ExternalPluginCreator(RegexHelper.getHttpRegex(), false).createPlugin(),
                new EmptyModulesPluginCreator(this.config, RegexHelper.getServerRegex()).createPlugin(),
                new EmptyModulesPluginCreator(
                    this.config,
                    VirtualModules.getNode().filter,
                    true,
                ).createPlugin(),
                ...(mode === 'production' ? [
                    new BrowserNodeBuiltinsPolyfillPluginCreator().createPlugin(),
                ] : []),
            
            ],
        }
    }
    
    private getEntryPoints(): Record<string, string> {
        const entryPoints: Record<string, string> = {
            'entry.client': this.config.entryClientFilePath,
        }
        
        for (const id of Object.keys(this.routes)) {
            entryPoints[id] = this.routes[id].file
            entryPoints[id] += '?browser'
        }
        return entryPoints
    }
}