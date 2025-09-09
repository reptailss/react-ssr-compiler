import {IPluginCreator} from '@plugins/interfaces'
import {Plugin} from 'esbuild'
import {resolve} from 'node:path'
import alias from 'esbuild-plugin-alias'
import process from 'node:process'
import {CompilerRootConfig} from '@config/types'

export class AliasPluginCreator implements IPluginCreator {
    constructor(
        private readonly config: CompilerRootConfig,
    ) {
    }
    
    public createPlugin(): Plugin {
        const res: Record<string, string> = {}
        for (const key in this.config.alias) {
            res[key] = resolve(process.cwd(), ...this.config.alias[key].split('/'))
        }
        return alias(res)
    }
}