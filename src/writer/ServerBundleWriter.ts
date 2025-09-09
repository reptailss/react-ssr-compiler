import {CompilerRootConfig} from '@config/types'
import type * as esbuild from 'esbuild'
import type {Metafile} from 'esbuild'
import fse from 'fs-extra'
import fs from 'fs-extra'
import path from 'node:path'

export class ServerBundleWriter {
    
    constructor(
        private readonly config: CompilerRootConfig,
    ) {
    }
    
    public async write(
        outputFiles: esbuild.OutputFile[],
        metafile: Metafile | null,
    ): Promise<void> {
        
        await fse.ensureDir(path.dirname(this.config.serverMainFileBuildPath))
        
        if (metafile) {
            fs.outputFileSync(path.join(path.dirname(this.config.serverMainFileBuildPath), 'metafile.server.json'), JSON.stringify(metafile))
        }
        
        for (const file of outputFiles) {
            if (['.js', '.cjs', '.mjs'].some((ext) => file.path.endsWith(ext))) {
                let filename = file.path.substring(file.path.lastIndexOf(path.sep) + 1)
                let escapedFilename = filename.replace(/([.[\]])/g, '\\$1')
                let pattern = `(//# sourceMappingURL=)(.*)${escapedFilename}`
                let contents = Buffer.from(file.contents).toString('utf-8')
                contents = contents.replace(new RegExp(pattern), `$1${filename}`)
                await fse.writeFile(file.path, contents)
            } else if (file.path.endsWith('.map')) {
                if (file.path.endsWith('.css.map')) {
                    break
                }
                
                let contents = Buffer.from(file.contents).toString('utf-8')
                contents = contents.replace(/"route:/gm, '"')
                await fse.writeFile(file.path, contents)
            } else {
                const assetPath = path.join(
                    this.config.assetsBuildDirectory,
                    file.path.replace(path.dirname(this.config.serverMainFileBuildPath), ''),
                )
                
                if (assetPath === path.join(this.config.assetsBuildDirectory, 'index.css')) {
                    break
                }
                await fse.ensureDir(path.dirname(assetPath))
                await fse.writeFile(assetPath, file.contents)
            }
        }
        
    }
}