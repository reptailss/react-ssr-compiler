import {IPluginCreator} from '@plugins/interfaces'
import {Plugin} from 'esbuild'
import jsesc from 'jsesc'
import {ManifestSsr} from '@manifest/types'
import {VirtualModules} from '@virtualModules/VirtualModules'

export class ServerAssetsManifestPluginCreator implements IPluginCreator {
    
    private readonly filter = VirtualModules.getAssetsManifest().filter
    
    constructor(private readonly getManifestValue: () => ManifestSsr) {
    }
    
    public createPlugin(): Plugin {
        return {
            name: 'server-assets-manifest',
            setup: (build) => {
                build.onResolve({filter: this.filter}, ({path}) => {
                    return {
                        path,
                        namespace: 'server-assets-manifest',
                    }
                })
                
                build.onLoad({filter: this.filter}, async () => {
                    return {
                        contents: `export default ${jsesc(this.getManifestValue(), {
                            es6: true,
                        })};`,
                        loader: 'js',
                    }
                })
            },
        }
    }
}
