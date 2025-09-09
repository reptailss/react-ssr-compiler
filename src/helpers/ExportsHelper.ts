import path from 'node:path'
import * as esbuild from 'esbuild'
import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'

export class ExportsHelper {
    
    static async getRouteModuleExports(
        config: CompilerRootConfig,
        routes: RoutesManifestEntrySsr,
        routeId: string,
    ): Promise<string[]> {
        const result = await esbuild.build({
            entryPoints: [
                path.resolve(config.appDirectory, routes[routeId].file),
            ],
            platform: 'neutral',
            format: 'esm',
            metafile: true,
            write: false,
            loader: {
                '.js': 'jsx',
            },
            logLevel: 'silent',
            plugins: [],
        })
        let metafile = result.metafile!
        
        for (let key in metafile.outputs) {
            let output = metafile.outputs[key]
            if (output.entryPoint) {
                return output.exports
            }
        }
        
        throw new Error(`Unable to get exports for route ${routeId}`)
    }
}