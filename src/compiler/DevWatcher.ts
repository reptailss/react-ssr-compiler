import chokidar from 'chokidar'
import path from 'path'
import {CompilerRootConfig} from '@config/types'
import {DevJsCompiler} from '@compiler/js/DevJsCompiler'
import {RouterBuilder} from '@routes/RouterBuilder'
import {ManifestBuilder} from '@manifest/ManifestBuilder'
import {ManifestWriter} from '@writer/ManifestWriter'
import {DevServerCompiler} from '@compiler/server/DevServerCompiler'
import {DevCssCompiler} from '@compiler/css/DevCssCompiler'
import {ManifestSsr} from '@manifest/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import {HMRServer} from '@compiler/HMRServer'
import {CssBundleWriter} from '@writer/CssBundleWriter'
import fse from 'fs-extra'

let cssBundleHref = ''
let manifest: ManifestSsr | null = null

export class DevWatcher {
    private readonly routerBuilder: RouterBuilder
    private readonly watcher: chokidar.FSWatcher
    private readonly devCssCompiler: DevCssCompiler
    private readonly devJsCompiler: DevJsCompiler
    private readonly manifestBuilder: ManifestBuilder
    private readonly devServerCompiler: DevServerCompiler
    private readonly manifestWriter: ManifestWriter
    private readonly hmrServer: HMRServer
    private readonly cssBundleWriter: CssBundleWriter
    private targetManifestVersion: string = ''
    private targetCssFilePaths: string[] = []
    
    private routes: RoutesManifestEntrySsr = {}
    
    private isInitialized: boolean = false
    
    constructor(
        private readonly config: CompilerRootConfig,
    ) {
        this.routerBuilder = new RouterBuilder(this.config)
        this.devCssCompiler = new DevCssCompiler(this.config, this.setCssBundleHref)
        this.devJsCompiler = new DevJsCompiler(this.config, this.getCssBundleHref)
        this.manifestBuilder = new ManifestBuilder(this.config)
        this.manifestWriter = new ManifestWriter(this.config)
        this.cssBundleWriter = new CssBundleWriter(this.config)
        this.devServerCompiler = new DevServerCompiler(
            this.config,
            this.getManifestValueBundleHrefCb,
            this.getCssBundleHref,
        )
        this.watcher = chokidar.watch(path.resolve(this.config.appDirectory), {
            ignoreInitial: true,
        })
        this.hmrServer = new HMRServer(this.config.hmrServerPort)
    }
    
    public async start(): Promise<void> {
        await this.cleanupBuildDirs()
        await this.init()
        await this.rebuild()
        
        this.watcher.on('all', async (event, filePath) => {
            
            if (
                event !== 'change' &&
                filePath.includes(this.config.routesDirectory)
            ) {
                console.log('📄 change routes. Start rebuild...')
                await this.init()
            }
            console.log(`📄 ${event}. Start rebuild...`)
            try {
                await this.rebuild()
            } catch (error) {
                console.log(error)
            }
        })
    }
    
    public async stop(): Promise<void> {
        await this.watcher.close()
    }
    
    private async init(): Promise<void> {
        if (this.isInitialized) {
            await this.devCssCompiler.dispose()
            await this.devJsCompiler.dispose()
            await this.devServerCompiler.dispose()
        } else {
            this.isInitialized = true
        }
        
        this.routes = this.routerBuilder.getRoutesManifestFromAppDirectory()
        await this.devCssCompiler.init(this.routes)
        await this.devJsCompiler.init(this.routes)
        await this.devServerCompiler.init(this.routes)
    }
    
    private async rebuild(): Promise<void> {
        await this.cssBundleWriter.deleteFilesByPaths(this.targetCssFilePaths)
        const css = await this.devCssCompiler.rebuild()
        this.targetCssFilePaths = await this.cssBundleWriter.write(css.outputFiles, css.metafile)
        
        const js = await this.devJsCompiler.rebuild()
        const manifestSsr = await this.manifestBuilder.build(this.routes, js.metafile)
        this.setManifestValueBundleHrefCb(manifestSsr)
        
        await this.devServerCompiler.rebuild()
        await this.manifestWriter.deleteByVersion(this.targetManifestVersion)
        await this.manifestWriter.write(manifestSsr, 'dev')
        this.targetManifestVersion = manifestSsr.version
        console.log('✅ Rebuild complete')
        setTimeout(() => {
            this.hmrServer.broadcast({type: 'reload'})
            console.log('Notified HMR')
        }, 1000)
    }
    
    private getCssBundleHref(): string {
        return cssBundleHref
    }
    
    private setCssBundleHref(newCssBundleHref: string): void {
        cssBundleHref = newCssBundleHref
    }
    
    private getManifestValueBundleHrefCb(): ManifestSsr {
        return manifest as ManifestSsr
    }
    
    private setManifestValueBundleHrefCb(newManifest: ManifestSsr): void {
        manifest = newManifest
    }
    
    private async cleanupBuildDirs(): Promise<void> {
        if (await fse.pathExists(this.config.serverMainFileBuildPath)) {
            await fse.remove(this.config.serverMainFileBuildPath)
        }
        
        if (await fse.pathExists(this.config.assetsBuildDirectory)) {
            await fse.remove(this.config.assetsBuildDirectory)
        }
    }
    
    
}
