import {IPluginCreator} from '@plugins/interfaces'
import {Plugin} from 'esbuild'
import {isAbsolute} from 'node:path'
import {VirtualModules} from '@virtualModules/VirtualModules'
import {LoaderHelper} from '@helpers/LoaderHelper'
import {CompilerRootConfig} from '@config/types'
import {TsConfigHelper} from '@helpers/TsConfigHelper'
import {CssSideEffectsHelper} from '@helpers/CssSideEffectsHelper'

export class ServerBareModulesPluginCreator implements IPluginCreator {
    
    private readonly cssSideEffectFilter = CssSideEffectsHelper.getCssSideEffectFilter()
    
    constructor(
        private readonly config: CompilerRootConfig,
    ) {
    }
    
    public createPlugin(): Plugin {
        return {
            name: 'server-bare-modules',
            setup: (build) => {
                build.onResolve({filter: /.*/}, ({importer, path}) => {
                    if (!this.isBareModuleId(this.resolvePath(path))) {
                        return undefined
                    }
                    
                    if (path === VirtualModules.getCssBundle().id) {
                        return undefined
                    }
                    
                    if (path === VirtualModules.getRoot().id) {
                        return undefined
                    }
                    
                    if (
                        path === VirtualModules.getServerBuild().id ||
                        path === VirtualModules.getAssetsManifest().id
                    ) {
                        return undefined
                    }
                    
                    let loader
                    try {
                        loader = LoaderHelper.getLoaderForFile(path)
                    } catch (e) {
                        if (
                            !(
                                e instanceof Error &&
                                e.message.startsWith('Cannot get loader for file')
                            )
                        ) {
                            throw e
                        }
                    }
                    if (loader === 'file') {
                        return undefined
                    }
                    
                    if (this.isCssSideEffectImportPath(path)) {
                        return undefined
                    }
                    
                    if (this.config.serverDependenciesToBundle === 'all') {
                        return undefined
                    }
                    
                    for (let pattern of this.config.serverDependenciesToBundle) {
                        if (
                            typeof pattern === 'string' ? path === pattern : pattern.test(path)
                        ) {
                            return undefined
                        }
                    }
                    
                    return {
                        path,
                        external: true,
                    }
                })
            },
        }
    }
    
    private isBareModuleId(id: string): boolean {
        return !id.startsWith('node:') && !id.startsWith('.') && !isAbsolute(id)
    }
    
    private isCssSideEffectImportPath(path: string): boolean {
        return this.cssSideEffectFilter.test(path)
    }
    
    private resolvePath(id: string) {
        let matchPath = this.config.tsconfigPath ? TsConfigHelper.createMatchPath(this.config.tsconfigPath) : undefined
        
        if (!matchPath) {
            return id
        }
        return (
            matchPath(id, undefined, undefined, ['.ts', '.tsx', '.js', '.jsx']) || id
        )
    }
    
    
}