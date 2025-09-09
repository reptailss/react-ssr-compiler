import {IPluginCreator} from '@plugins/interfaces'
import {Plugin} from 'esbuild'
import path from 'node:path'
import fse from 'fs-extra'
import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import {LoaderHelper} from '@helpers/LoaderHelper'

export class ServerRouteModulesPluginCreator implements IPluginCreator {
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly routes: RoutesManifestEntrySsr,
    ) {
    }
    
    public createPlugin(): Plugin {
        return {
            name: 'server-route-modules',
            setup:  (build) => {
                let routeFiles = new Set(
                    Object.keys(this.routes).map((key) =>
                        path.resolve(this.config.appDirectory, this.routes[key].file),
                    ),
                )
                
                build.onResolve({filter: /.*/}, (args) => {
                    if (routeFiles.has(args.path)) {
                        return {path: args.path, namespace: 'route'}
                    }
                })
                
                build.onLoad({filter: /.*/, namespace: 'route'}, async (args) => {
                    let file = args.path
                    let contents = await fse.readFile(file, 'utf-8')
                    
                    if (!/\S/.test(contents)) {
                        return {contents: 'export {}', loader: 'js'}
                    }
                    
                    return {
                        contents,
                        resolveDir: path.dirname(file),
                        loader: LoaderHelper.getLoaderForFile(file),
                    }
                })
            },
        }
    }
}