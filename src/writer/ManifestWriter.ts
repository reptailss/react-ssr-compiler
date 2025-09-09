import path from 'node:path'
import {CompilerRootConfig} from '@config/types'
import {ManifestSsr} from '@manifest/types'
import {promises as fsp} from 'fs'
import fs from 'fs-extra'

export class ManifestWriter {
    
    constructor(
        private readonly config: CompilerRootConfig,
    ) {
    }
    
    public async write(manifest: ManifestSsr, mode?: 'production' | 'dev'): Promise<void> {
        const filename = this.getManifestFilename(manifest.version)
        
        await this.writeFileSafe(
            path.join(this.config.assetsBuildDirectory, filename),
            `window.__osSsrRouteManifest=${JSON.stringify({
                ...manifest,
                hmrServerPort: this.config.hmrServerPort,
                mode,
            })};`,
        )
        
        fs.writeFileSync(
            path.join(
                path.dirname(this.config.serverMainFileBuildPath),
                'version.txt',
            ),
            manifest.version,
        )
    }
    
    public async deleteByVersion(version: string): Promise<void> {
        const oldFilePath = path.join(this.config.assetsBuildDirectory, this.getManifestFilename(version))
        try {
            if (await fs.pathExists(oldFilePath)) {
                await fsp.unlink(oldFilePath)
            }
        } catch (error) {
            console.warn(`[ManifestWriter] Failed to delete manifest: ${oldFilePath}`, error)
        }
    }
    
    private getManifestFilename(version: string): string {
        return `manifest-${version.toUpperCase()}.js`
    }
    
    private async writeFileSafe(file: string, contents: string): Promise<void> {
        await fsp.mkdir(path.dirname(file), {recursive: true})
        await fsp.writeFile(file, contents)
        
    }
}