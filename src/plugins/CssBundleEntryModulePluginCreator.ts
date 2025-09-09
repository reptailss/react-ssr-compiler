import path from 'node:path'
import type {Plugin} from 'esbuild'
import {RoutesManifestEntrySsr} from '@routes/types'
import {CompilerRootConfig} from '@config/types'
import {CssSideEffectsHelper} from '@helpers/CssSideEffectsHelper'


export class CssBundleEntryModulePluginCreator {
    
    private filter = CssSideEffectsHelper.getCssBundleEntryModuleIdRegex()
    
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly routes: RoutesManifestEntrySsr,
    ) {
    }
    
    public createPlugin(): Plugin {
        return {
            name: 'css-bundle-entry-module',
            setup: (build) => {
                build.onResolve({filter: this.filter}, ({path}) => {
                    return {
                        path,
                        namespace: 'css-bundle-entry-module',
                    }
                })
                
                build.onLoad({filter: this.filter}, async () => {
                    return {
                        resolveDir: this.config.appDirectory,
                        loader: 'js',
                        contents: [
                            `export * as entryClient from ${JSON.stringify(
                                path.resolve(this.config.rootDirectory, this.config.entryClientFilePath),
                            )};`,
                            ...Object.keys(this.routes).map((key, index) => {
                                const route = this.routes[key]
                                return `export * as route${index} from ${JSON.stringify(`./${route.file}`)};`
                            }),
                        ].join('\n'),
                    }
                })
            },
        }
    }
}
