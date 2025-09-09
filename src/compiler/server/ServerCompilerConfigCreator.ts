import * as esbuild from 'esbuild'
import {LoaderHelper} from '@helpers/LoaderHelper'
import {AliasPluginCreator} from '@plugins/AliasPluginCreator'
import {RegexHelper} from '@helpers/RegexHelper'
import {CssBundlePluginCreator} from '@plugins/CssBundlePluginCreator'
import {CssModulesPluginCreator} from '@plugins/CssModulesPluginCreator'
import {VanillaExtractPluginCreator} from '@plugins/VanillaExtractPluginCreator'
import {CssSideEffectImportsPluginCreator} from '@plugins/CssSideEffectImportsPluginCreator'
import {CssFilePluginCreator} from '@plugins/CssFilePluginCreator'
import {AbsoluteCssUrlsPluginCreator} from '@plugins/AbsoluteCssUrlsPluginCreator'
import {ExternalPluginCreator} from '@plugins/ExternalPluginCreator'
import {EmptyModulesPluginCreator} from '@plugins/EmptyModulesPluginCreator'
import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import {ManifestSsr} from '@manifest/types'
import {ServerRouteModulesPluginCreator} from '@plugins/ServerRouteModulesPluginCreator'
import {ServerEntryModulePluginCreator} from '@plugins/ServerEntryModulePluginCreator'
import {ServerAssetsManifestPluginCreator} from '@plugins/ServerAssetsManifestPluginCreator'
import {ServerBareModulesPluginCreator} from '@plugins/ServerBareModulesPluginCreator'

export class ServerCompilerConfigCreator {
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly routes: RoutesManifestEntrySsr,
    ) {
    }
    
    public createEsbuildConfig(
        getManifestValueCb: () => ManifestSsr,
        getCssBundleHrefCb: () => string,
        mode: 'production' | 'dev',
        hasWrite?: boolean,
    ): esbuild.BuildOptions {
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
            loader: LoaderHelper.getLoaders(),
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
                new AliasPluginCreator(this.config).createPlugin(),
                new CssBundlePluginCreator(getCssBundleHrefCb).createPlugin(),
                new CssModulesPluginCreator(this.config, false).createPlugin(),
                new VanillaExtractPluginCreator(this.config, false).createPlugin(),
                new CssSideEffectImportsPluginCreator(this.config).createPlugin(),
                new CssFilePluginCreator(this.config).createPlugin(),
                new AbsoluteCssUrlsPluginCreator().createPlugin(),
                new ExternalPluginCreator(RegexHelper.getHttpRegex(), false).createPlugin(),
                new EmptyModulesPluginCreator(
                    this.config,
                    RegexHelper.getClientRegex(),
                ).createPlugin(),
                new ServerRouteModulesPluginCreator(this.config, this.routes).createPlugin(),
                new ServerEntryModulePluginCreator(this.config, this.routes,mode).createPlugin(),
                new ServerAssetsManifestPluginCreator(getManifestValueCb).createPlugin(),
                new ServerBareModulesPluginCreator(this.config).createPlugin(),
                new ExternalPluginCreator(RegexHelper.getNodeRegex(), false).createPlugin(),
            ],
        }
    }
}