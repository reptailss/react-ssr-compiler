import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import type {Metafile, OutputFile} from 'esbuild'
import * as esbuild from 'esbuild'
import {JsCompilerConfigCreator} from '@compiler/js/JsCompilerConfigCreator'

export class JsCompiler {
    
    private readonly jsCompilerConfigCreator: JsCompilerConfigCreator
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly routes: RoutesManifestEntrySsr,
    ) {
        this.jsCompilerConfigCreator = new JsCompilerConfigCreator(this.config, this.routes)
    }
    
    public async compile(cssBundleHref: string): Promise<{
        metafile: Metafile | null
        outputFiles: OutputFile[]
    }> {
        const esbuildCompiler = await esbuild.context(
            this.jsCompilerConfigCreator.createEsbuildConfig(
                () => cssBundleHref,
                'production',
            ),
        )
        const {metafile, outputFiles} = await esbuildCompiler.rebuild()
        
        await esbuildCompiler.dispose()
        
        return {
            metafile: metafile || null,
            outputFiles: outputFiles || [],
        }
    }
}