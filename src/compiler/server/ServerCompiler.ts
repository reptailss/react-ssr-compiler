import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import * as esbuild from 'esbuild'
import {Metafile, OutputFile} from 'esbuild'
import {ManifestSsr} from '@manifest/types'
import {ServerCompilerConfigCreator} from '@compiler/server/ServerCompilerConfigCreator'

export class ServerCompiler {
    
    private readonly serverCompilerConfigCreator: ServerCompilerConfigCreator
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly routes: RoutesManifestEntrySsr,
    ) {
        this.serverCompilerConfigCreator = new ServerCompilerConfigCreator(this.config, this.routes)
    }
    
    public async compile(
        manifestValue: ManifestSsr,
        cssBundleHref: string,
    ): Promise<{
        metafile: Metafile | null
        outputFiles: OutputFile[]
    }> {
        const esbuildCompiler = await esbuild.context(
            this.serverCompilerConfigCreator.createEsbuildConfig(
                () => manifestValue,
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