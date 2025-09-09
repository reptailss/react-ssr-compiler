import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import * as esbuild from 'esbuild'
import {BuildContext, Metafile, OutputFile} from 'esbuild'
import path from 'node:path'
import {CssCompilerConfigCreator} from '@compiler/css/CssCompilerConfigCreator'

export class DevCssCompiler {
    
    private cssCompilerConfigCreator: CssCompilerConfigCreator | null = null
    private context: BuildContext | null = null
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly setCssBundleHrefCb: (newCssBundleHref: string) => void,
    ) {
    }
    
    public async init(routes: RoutesManifestEntrySsr): Promise<void> {
        this.cssCompilerConfigCreator = new CssCompilerConfigCreator(
            this.config,
            routes,
        )
        this.context = await esbuild.context(
            this.cssCompilerConfigCreator.createEsbuildConfig('dev'),
        )
    }
    
    public async rebuild(): Promise<{
        metafile: Metafile
        outputFiles: OutputFile[]
    }> {
        if (!this.context) {
            throw new Error('Not found context. Call init method()')
        }
        const {metafile, outputFiles} = await this.context.rebuild()
        
        this.setCssBundleHrefCb(this.getCssBundleHref(outputFiles || []))
        
        if (!metafile) {
            throw new Error('Not found metafile')
        }
        return {
            metafile,
            outputFiles: outputFiles || [],
        }
    }
    
    public async dispose(): Promise<void> {
        if (!this.context) {
            throw new Error('Not found context. Call init method()')
        }
        await this.context.dispose()
    }
    
    private getCssBundleHref(outputFiles: OutputFile[]): string {
        const bundleOutputFile = outputFiles.find((outputFile) => {
            return path.dirname(outputFile.path) === this.config.assetsBuildDirectory &&
                path.basename(outputFile.path).startsWith('css-bundle') &&
                outputFile.path.endsWith('.css')
        })
        if (!bundleOutputFile) {
            return ''
        }
        return this.config.publicPath +
            path.relative(
                this.config.assetsBuildDirectory,
                path.resolve(bundleOutputFile.path),
            )
    }
}