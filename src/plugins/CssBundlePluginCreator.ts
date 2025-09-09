import type * as esbuild from 'esbuild'
import {IPluginCreator} from '@plugins/interfaces'
import {VirtualModules} from '@virtualModules/VirtualModules'

export class CssBundlePluginCreator implements IPluginCreator {
    
    private readonly pluginName = 'css-bundle-plugin'
    private readonly namespace = `${this.pluginName}-ns`
    
    constructor(
        private readonly getCssBundleHrefCb: () => string,
    ) {
    }
    
    public createPlugin(): esbuild.Plugin {
        return {
            name: this.pluginName,
            setup: (build) => {
                build.onResolve({filter: VirtualModules.getCssBundle().filter}, () => {
                    return {
                        path: 'virtual-css-link',
                        namespace: this.namespace,
                    }
                })
                
                build.onLoad({filter: /.*/, namespace: this.namespace}, async () => {
                    const css = this.getCssBundleHrefCb()
                    return {
                        loader: 'js',
                        contents: `
          export const cssLink = ${
                            css
                                ? `{ rel: "stylesheet", href: ${JSON.stringify(css)} }`
                                : 'undefined'
                        };
        `,
                    }
                })
            },
        }
    }
    
}