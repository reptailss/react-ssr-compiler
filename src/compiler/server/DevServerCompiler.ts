import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import * as esbuild from 'esbuild'
import {BuildContext, Metafile} from 'esbuild'
import {ServerCompilerConfigCreator} from '@compiler/server/ServerCompilerConfigCreator'
import {ManifestSsr} from '@manifest/types'

export class DevServerCompiler {
    private serverCompilerConfigCreator: ServerCompilerConfigCreator | null = null
    private context: BuildContext | null = null
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly getManifestValueBundleHrefCb: () => ManifestSsr,
        private readonly getCssBundleHrefCb: () => string,
    ) {
    
    }
    
    public async init(routes: RoutesManifestEntrySsr): Promise<void> {
        this.serverCompilerConfigCreator = new ServerCompilerConfigCreator(this.config, routes)
        this.context = await esbuild.context(
            this.serverCompilerConfigCreator.createEsbuildConfig(
                this.getManifestValueBundleHrefCb,
                this.getCssBundleHrefCb,
                'dev',
                true,
            ),
        )
    }
    
    public async rebuild(): Promise<{
        metafile: Metafile
    }> {
        if (!this.context) {
            throw new Error('Not found context. Call init method()')
        }
        const {metafile} = await this.context.rebuild()
        
        if (!metafile) {
            throw new Error('Not found metafile')
        }
        return {
            metafile,
        }
    }
    
    public async dispose(): Promise<void> {
        if (!this.context) {
            throw new Error('Not found context. Call init method()')
        }
        await this.context.dispose()
    }
    
}
