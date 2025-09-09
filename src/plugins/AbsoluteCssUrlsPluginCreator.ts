import {IPluginCreator} from '@plugins/interfaces'
import {Plugin, type PluginBuild} from 'esbuild'
import path from 'node:path'

export class AbsoluteCssUrlsPluginCreator implements IPluginCreator {
    public createPlugin(): Plugin {
        return {
            name: 'absolute-css-urls-plugin',
            setup: (build: PluginBuild) => {
                build.onResolve({filter: /.*/}, async (args) => {
                    let {kind, path: resolvePath} = args
                    if (kind === 'url-token' && path.isAbsolute(resolvePath)) {
                        return {
                            path: resolvePath,
                            external: true,
                        }
                    }
                })
            },
        }
    }
}