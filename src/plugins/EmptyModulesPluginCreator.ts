import {IPluginCreator} from '@plugins/interfaces'
import type {Plugin} from 'esbuild'
import {CompilerRootConfig} from '@config/types'
import path from 'node:path'

export class EmptyModulesPluginCreator implements IPluginCreator{
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly filter: RegExp,
        private readonly includeNodeModules?:boolean
    ) {
    }
    
    public createPlugin(): Plugin {
        return {
            name: "empty-modules",
            setup:(build)=> {
                build.onResolve({ filter:this.filter }, (args) => {
                    if (
                        this.includeNodeModules || path
                            .resolve(args.resolveDir, args.path)
                            .startsWith(this.config.appDirectory)
                    ) {
                        return { path: args.path, namespace: "empty-module" };
                    }
                });
                
                build.onLoad({ filter: /.*/, namespace: "empty-module" }, () => {
                    return {
                        contents: "module.exports = {};",
                        loader: "js",
                    };
                });
            },
        };
    }
}