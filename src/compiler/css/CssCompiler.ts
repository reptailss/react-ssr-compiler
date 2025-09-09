import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import type {Metafile, OutputFile} from 'esbuild'
import * as esbuild from 'esbuild'
import path from 'node:path'
import {CssCompilerConfigCreator} from '@compiler/css/CssCompilerConfigCreator'

export class CssCompiler {
    
    private readonly cssCompilerConfigCreator: CssCompilerConfigCreator
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly routes: RoutesManifestEntrySsr,
    ) {
        this.cssCompilerConfigCreator = new CssCompilerConfigCreator(this.config, this.routes)
    }
    
    public async compile(): Promise<{
        metafile: Metafile | null
        outputFiles: OutputFile[]
        cssBundleHref: string
    }> {
        const esbuildCompiler = await esbuild.context(
            this.cssCompilerConfigCreator.createEsbuildConfig('production'),
        )
        
        const {metafile, outputFiles} = await esbuildCompiler.rebuild()
        await esbuildCompiler.dispose()
        
        return {
            metafile: metafile || null,
            outputFiles: outputFiles || [],
            cssBundleHref: this.getCssBundleHref(outputFiles || []),
        }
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