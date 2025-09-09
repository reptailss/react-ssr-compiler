import type esbuild from 'esbuild'
import {CompilerRootConfig} from '@config/types'
import {RouteManifestEntrySsr, RoutesManifestEntrySsr} from '@routes/types'
import {ExportsHelper} from '@helpers/ExportsHelper'
import {IPluginCreator} from '@plugins/interfaces'

export class BrowserRouteModulesJsPluginCreator implements IPluginCreator {
    
    private browserSafeRouteExports: {[name: string]: boolean} = {
        clientAction: true,
        clientLoader: true,
        ErrorBoundary: true,
        HydrateFallback: true,
        Layout: true,
        default: true,
        handle: true,
        links: true,
        meta: true,
        shouldRevalidate: true,
    }
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly routes: RoutesManifestEntrySsr,
        private readonly suffixMatcher: RegExp,
    ) {
    }
    
    public createPlugin(): esbuild.Plugin {
        return {
            name: 'browser-route-modules',
            setup:  (build) => {
                const routesByFile: Map<string, RouteManifestEntrySsr> = Object.keys(this.routes).reduce(
                    (map, key) => {
                        const route = this.routes[key]
                        map.set(route.file, route)
                        return map
                    },
                    new Map(),
                )
                
                build.onResolve({filter: this.suffixMatcher}, (args) => {
                    return {
                        path: args.path,
                        namespace: 'browser-route-module',
                    }
                })
                
                build.onLoad(
                    {filter: this.suffixMatcher, namespace: 'browser-route-module'},
                    async (args) => {
                        let theExports
                        const file = args.path.replace(this.suffixMatcher, '')
                        const route = routesByFile.get(file)
                        
                        try {
                            const sourceExports = await ExportsHelper.getRouteModuleExports(
                                this.config,
                                this.routes,
                                route!.id,
                            )
                            
                            theExports = sourceExports.filter((ex) => this.browserSafeRouteExports[ex])
                        } catch (error: any) {
                            return {
                                errors: [
                                    {
                                        text: error.message,
                                        pluginName: 'browser-route-module',
                                    },
                                ],
                            }
                        }
                        
                        let contents = 'module.exports = {};'
                        if (theExports.length !== 0) {
                            const spec = `{ ${theExports.join(', ')} }`
                            contents = `export ${spec} from ${JSON.stringify(`./${file}`)};`
                        }
                        
                        return {
                            contents,
                            resolveDir: this.config.appDirectory,
                            loader: 'js',
                        }
                    },
                )
            },
        }
    }
}