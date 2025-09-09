import {CompilerRootConfig} from '@config/types'
import type * as esbuild from 'esbuild'
import type {Metafile} from 'esbuild'
import fs from 'fs-extra'
import fse from 'fs-extra'
import path from 'node:path'

export class JsBundleWriter {
    
    constructor(
        private readonly config: CompilerRootConfig,
    ) {
    }
    
    public async write(
        outputFiles: esbuild.OutputFile[],
        metafile: Metafile | null,
    ): Promise<void> {
        await fse.ensureDir(path.dirname(this.config.assetsBuildDirectory))
        
        for (let file of outputFiles) {
            await fse.ensureDir(path.dirname(file.path))
            await fse.writeFile(file.path, file.contents)
        }
        
        if (metafile) {
            fs.outputFileSync(
                path.join(path.dirname(this.config.serverMainFileBuildPath), 'metafile.js.json'),
                JSON.stringify(metafile)
            )
        }
    }
    
}