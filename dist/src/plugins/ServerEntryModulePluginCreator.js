"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerEntryModulePluginCreator = void 0;
const VirtualModules_1 = require("../virtualModules/VirtualModules");
class ServerEntryModulePluginCreator {
    constructor(config, routes, mode) {
        this.config = config;
        this.routes = routes;
        this.mode = mode;
        this.filter = VirtualModules_1.VirtualModules.getServerBuild().filter;
        this.assetsManifestVirtualModule = VirtualModules_1.VirtualModules.getAssetsManifest().id;
    }
    createPlugin() {
        return {
            name: 'server-entry-module',
            setup: (build) => {
                build.onResolve({ filter: this.filter }, ({ path }) => {
                    return {
                        path,
                        namespace: 'server-entry-module',
                    };
                });
                build.onLoad({ filter: this.filter }, async () => {
                    return {
                        resolveDir: this.config.appDirectory,
                        loader: 'js',
                        contents: `
import * as entryServer from ${JSON.stringify(this.config.entryServerFilePath)};
${Object.keys(this.routes)
                            .map((key, index) => {
                            const route = this.routes[key];
                            return `import * as route${index} from ${JSON.stringify(`./${route.file}`)};`;
                        })
                            .join('\n')}
  export const mode = "${this.mode}";
  export const hmrServerPort = "${this.config.hmrServerPort}";
  export { default as assets } from ${JSON.stringify(this.assetsManifestVirtualModule)};
  export const assetsBuildDirectory = ${JSON.stringify(this.config.relativeAssetsBuildDirectory)};
  export const future = ${JSON.stringify(this.config.future)};
  export const publicPath = ${JSON.stringify(this.config.publicPath)};
  export const entry = { module: entryServer };
  export const routes = {
    ${Object.keys(this.routes)
                            .map((key, index) => {
                            let route = this.routes[key];
                            return `${JSON.stringify(key)}: {
      id: ${JSON.stringify(route.id)},
      parentId: ${JSON.stringify(route.parentId)},
      path: ${JSON.stringify(route.path)},
      index: ${JSON.stringify(route.index)},
      caseSensitive: false,
      module: route${index}
    }`;
                        })
                            .join(',\n  ')}
  };`,
                    };
                });
            },
        };
    }
}
exports.ServerEntryModulePluginCreator = ServerEntryModulePluginCreator;
//# sourceMappingURL=ServerEntryModulePluginCreator.js.map