"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CssBundlePluginCreator = void 0;
const VirtualModules_1 = require("../virtualModules/VirtualModules");
class CssBundlePluginCreator {
    constructor(getCssBundleHrefCb) {
        this.getCssBundleHrefCb = getCssBundleHrefCb;
        this.pluginName = 'css-bundle-plugin';
        this.namespace = `${this.pluginName}-ns`;
    }
    createPlugin() {
        return {
            name: this.pluginName,
            setup: (build) => {
                build.onResolve({ filter: VirtualModules_1.VirtualModules.getCssBundle().filter }, () => {
                    return {
                        path: 'virtual-css-link',
                        namespace: this.namespace,
                    };
                });
                build.onLoad({ filter: /.*/, namespace: this.namespace }, async () => {
                    const css = this.getCssBundleHrefCb();
                    return {
                        loader: 'js',
                        contents: `
          export const cssLink = ${css
                            ? `{ rel: "stylesheet", href: ${JSON.stringify(css)} }`
                            : 'undefined'};
        `,
                    };
                });
            },
        };
    }
}
exports.CssBundlePluginCreator = CssBundlePluginCreator;
//# sourceMappingURL=CssBundlePluginCreator.js.map