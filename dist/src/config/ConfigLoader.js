"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigLoader = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
class ConfigLoader {
    constructor() {
        this.configFile = 'reactSsrCompilerConfig.ts';
    }
    async loadDirsConfig() {
        const configPath = this.resolveConfigPath();
        if (!fs_1.default.existsSync(configPath)) {
            throw new Error(`Config file not found: ${this.configFile} in root directory`);
        }
        const configModule = await Promise.resolve(`${configPath}`).then(s => __importStar(require(s)));
        const configFactory = configModule.default;
        if (typeof configFactory !== 'function') {
            throw new Error(`Expected default export to be a function in: ${this.configFile}`);
        }
        return configFactory();
    }
    writeRuntimeConfig(config) {
        const filePath = path_1.default.resolve(process.cwd(), 'reactSsrCompilerConfig.js');
        const content = `module.exports = ${JSON.stringify(Object.assign(Object.assign({}, config), { hmrServerPort: config.hmrServerPort || 3001 }), null, 2)}\n`;
        fs_1.default.writeFile(filePath, content, () => {
        });
    }
    resolveConfig(config, mode) {
        const rootDir = process.cwd();
        const serverModuleFormat = 'cjs';
        const defaultsDirectory = path_1.default.resolve(__dirname, 'defaults');
        return {
            appDirectory: path_1.default.join(rootDir, config.appDirectory),
            assetsBuildDirectory: path_1.default.join(rootDir, config.assetsBuildDirectory),
            publicPath: `${config.publicPath}/`,
            serverMainFileBuildPath: path_1.default.join(rootDir, config.serverBuildDirectory, 'index.js'),
            rootRouteFileName: 'Document',
            routesDirectory: path_1.default.join(rootDir, config.appDirectory, 'routes'),
            routesDirName: 'routes',
            entryClientFilePath: path_1.default.resolve(defaultsDirectory, mode === 'dev' ? 'entry.dev-client.js' : 'entry.client.js'),
            entryServerFilePath: path_1.default.resolve(defaultsDirectory, 'entry.server.node.js'),
            indexHtmlDevFilePath: path_1.default.resolve(defaultsDirectory, '..', '..', '..', 'templates', 'index-dev.html'),
            tsconfigPath: path_1.default.resolve(rootDir, 'tsconfig.json'),
            rootDirectory: rootDir,
            serverBuildTargetEntryModule: `export * from "@os-core/dev/server-build";`,
            serverModuleFormat,
            serverConditions: [],
            serverMainFields: serverModuleFormat === 'cjs' ? ['main', 'module'] : ['module', 'main'],
            future: {},
            relativeAssetsBuildDirectory: config.assetsBuildDirectory,
            serverDependenciesToBundle: [],
            alias: config.alias,
            hmrServerPort: config.hmrServerPort || 3001,
        };
    }
    resolveConfigPath() {
        const rootDir = process.cwd();
        return path_1.default.join(rootDir, this.configFile);
    }
}
exports.ConfigLoader = ConfigLoader;
//# sourceMappingURL=ConfigLoader.js.map