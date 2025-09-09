import {IPluginCreator} from '@plugins/interfaces'
import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import {Plugin} from 'esbuild'
import {VirtualModules} from '@virtualModules/VirtualModules'

export class ServerEntryModulePluginCreator implements IPluginCreator {
    
    private readonly filter = VirtualModules.getServerBuild().filter
    private readonly assetsManifestVirtualModule = VirtualModules.getAssetsManifest().id
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly routes: RoutesManifestEntrySsr,
        private readonly mode: 'production' | 'dev',
    ) {
    }
    
    public createPlugin(): Plugin {
        return {
            name: 'server-entry-module',
            setup: (build) => {
                build.onResolve({filter: this.filter}, ({path}) => {
                    return {
                        path,
                        namespace: 'server-entry-module',
                    }
                })
                
                build.onLoad({filter: this.filter}, async () => {
                    return {
                        resolveDir: this.config.appDirectory,
                        loader: 'js',
                        contents: `
import * as entryServer from ${JSON.stringify(this.config.entryServerFilePath)};
${Object.keys(this.routes)
                            .map((key, index) => {
                                const route = this.routes[key]
                                return `import * as route${index} from ${JSON.stringify(
                                    `./${route.file}`,
                                )};`
                            })
                            .join('\n')}
  export const mode = "${this.mode}";
  export const hmrServerPort = "${this.config.hmrServerPort}";
  export { default as assets } from ${JSON.stringify(this.assetsManifestVirtualModule)};
  export const assetsBuildDirectory = ${JSON.stringify(this.config.relativeAssetsBuildDirectory)};
  export const future = ${JSON.stringify(this.config.future)};
  export const publicPath = ${JSON.stringify(this.config.publicPath)};
  export const entry = { module: entryServer };
  export const routes = {
    ${Object.keys(this.routes)
                            .map((key, index) => {
                                let route = this.routes[key]
                                return `${JSON.stringify(key)}: {
      id: ${JSON.stringify(route.id)},
      parentId: ${JSON.stringify(route.parentId)},
      path: ${JSON.stringify(route.path)},
      index: ${JSON.stringify(route.index)},
      caseSensitive: false,
      module: route${index}
    }`
                            })
                            .join(',\n  ')}
  };`,
                    }
                })
            },
        }
    }
}