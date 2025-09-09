import type {Plugin} from 'esbuild'
import {IPluginCreator} from '@plugins/interfaces'

export class ExternalPluginCreator implements IPluginCreator {
    
    constructor(private readonly filter: RegExp, private readonly sideEffects?: boolean) {
    }
    
    public createPlugin(): Plugin {
        return {
            name: 'external',
            setup: (build) => {
                build.onResolve({filter: this.filter}, () => {
                    return {external: true, sideEffects: this.sideEffects}
                })
            },
        }
        
    }
}