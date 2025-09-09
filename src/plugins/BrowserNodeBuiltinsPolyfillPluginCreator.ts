import {IPluginCreator} from '@plugins/interfaces'
import type {Plugin} from 'esbuild'
import {nodeModulesPolyfillPlugin} from 'esbuild-plugins-node-modules-polyfill'

export class BrowserNodeBuiltinsPolyfillPluginCreator implements IPluginCreator {
    
    
    public createPlugin(): Plugin {
        return nodeModulesPolyfillPlugin({
            name: 'browser-node-builtins-polyfill-plugin',
            modules: {},
            globals: {},
            fallback: 'error',
            formatError({moduleName, importer, polyfillExists}) {
                const normalizedModuleName = moduleName.replace('node:', '')
                const modulesConfigKey = /^[a-z_]+$/.test(normalizedModuleName)
                    ? normalizedModuleName
                    : JSON.stringify(normalizedModuleName)
                
                return {
                    text: (polyfillExists
                            ? [
                                `Node builtin "${moduleName}" (imported by "${importer}") must be polyfilled for the browser. `,
                                `You can enable this polyfill in your Remix config, `,
                                `e.g. \`browserNodeBuiltinsPolyfill: { modules: { ${modulesConfigKey}: true } }\``,
                            ]
                            : [
                                `Node builtin "${moduleName}" (imported by "${importer}") doesn't have a browser polyfill available. `,
                                `You can stub it out with an empty object in your Remix config `,
                                `e.g. \`browserNodeBuiltinsPolyfill: { modules: { ${modulesConfigKey}: "empty" } }\` `,
                                'but note that this may cause runtime errors if the module is used in your browser code.',
                            ]
                    ).join(''),
                }
            },
        })
    }
}