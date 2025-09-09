"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserNodeBuiltinsPolyfillPluginCreator = void 0;
const esbuild_plugins_node_modules_polyfill_1 = require("esbuild-plugins-node-modules-polyfill");
class BrowserNodeBuiltinsPolyfillPluginCreator {
    createPlugin() {
        return (0, esbuild_plugins_node_modules_polyfill_1.nodeModulesPolyfillPlugin)({
            name: 'browser-node-builtins-polyfill-plugin',
            modules: {},
            globals: {},
            fallback: 'error',
            formatError({ moduleName, importer, polyfillExists }) {
                const normalizedModuleName = moduleName.replace('node:', '');
                const modulesConfigKey = /^[a-z_]+$/.test(normalizedModuleName)
                    ? normalizedModuleName
                    : JSON.stringify(normalizedModuleName);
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
                        ]).join(''),
                };
            },
        });
    }
}
exports.BrowserNodeBuiltinsPolyfillPluginCreator = BrowserNodeBuiltinsPolyfillPluginCreator;
//# sourceMappingURL=BrowserNodeBuiltinsPolyfillPluginCreator.js.map