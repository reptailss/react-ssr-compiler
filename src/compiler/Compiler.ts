import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import {CssBundleWriter} from '@writer/CssBundleWriter'
import {JsBundleWriter} from '@writer/JsBundleWriter'
import {ServerBundleWriter} from '@writer/ServerBundleWriter'
import {ManifestBuilder} from '@manifest/ManifestBuilder'
import type {Metafile} from 'esbuild'
import {ManifestWriter} from '@writer/ManifestWriter'
import {ManifestSsr} from '@manifest/types'
import fse from 'fs-extra'
import {CssCompiler} from '@compiler/css/CssCompiler'
import {JsCompiler} from '@compiler/js/JsCompiler'
import {ServerCompiler} from '@compiler/server/ServerCompiler'


export class Compiler {
    private readonly jsCompiler: JsCompiler
    private readonly cssCompiler: CssCompiler
    private readonly serverCompiler: ServerCompiler
    private readonly cssBundleWriter: CssBundleWriter
    private readonly jsBundleWriter: JsBundleWriter
    private readonly serverBundleWriter: ServerBundleWriter
    private readonly manifestBuilder: ManifestBuilder
    private readonly manifestWriter: ManifestWriter
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly routes: RoutesManifestEntrySsr,
    ) {
        this.jsCompiler = new JsCompiler(
            this.config,
            this.routes,
        )
        this.cssCompiler = new CssCompiler(
            this.config,
            this.routes,
        )
        this.serverCompiler = new ServerCompiler(
            this.config,
            this.routes,
        )
        this.cssBundleWriter = new CssBundleWriter(this.config)
        this.jsBundleWriter = new JsBundleWriter(this.config)
        this.serverBundleWriter = new ServerBundleWriter(this.config)
        this.manifestBuilder = new ManifestBuilder(this.config)
        this.manifestWriter = new ManifestWriter(this.config)
    }
    
    public async compile(): Promise<void> {
        await this.cleanupBuildDirs()
        
        const cssBundleHref = await this.runCss()
        const jsMetafile = await this.runJs(cssBundleHref)
        const manifest = await this.runManifest(jsMetafile)
        await this.runServer(manifest, cssBundleHref)
    }
    
    private async cleanupBuildDirs(): Promise<void> {
        if (await fse.pathExists(this.config.serverMainFileBuildPath)) {
            await fse.remove(this.config.serverMainFileBuildPath)
        }
        
        if (await fse.pathExists(this.config.assetsBuildDirectory)) {
            await fse.remove(this.config.assetsBuildDirectory)
        }
    }
    
    private async runCss(): Promise<string> {
        const {
            metafile,
            outputFiles,
            cssBundleHref,
        } = await this.cssCompiler.compile()
        
        await this.cssBundleWriter.write(outputFiles, metafile)
        
        return cssBundleHref
    }
    
    private async runJs(cssBundleHref: string): Promise<Metafile> {
        const {metafile, outputFiles} = await this.jsCompiler.compile(cssBundleHref)
        
        if (!metafile) {
            throw new Error('Not found manifest')
        }
        
        await this.jsBundleWriter.write(outputFiles, metafile)
        
        return metafile
    }
    
    private async runManifest(jsMetafile: Metafile): Promise<ManifestSsr> {
        const manifest = await this.manifestBuilder.build(this.routes, jsMetafile)
        await this.manifestWriter.write(manifest)
        return manifest
    }
    
    private async runServer(
        manifestValue: ManifestSsr,
        cssBundleHref: string,
    ): Promise<void> {
        const {metafile, outputFiles} = await this.serverCompiler.compile(manifestValue, cssBundleHref)
        
        await this.serverBundleWriter.write(outputFiles, metafile)
    }
    
}