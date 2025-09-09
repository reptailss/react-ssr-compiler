import path from 'path'
import fs from 'fs'
import {CompilerRootConfig} from '@config/types'
import {ReactSsrCompilerConfig} from '@config/types/config'

export class ConfigLoader {
    private readonly configFile = 'reactSsrCompilerConfig.ts'
    
    public async loadDirsConfig(): Promise<ReactSsrCompilerConfig> {
        const configPath = this.resolveConfigPath()
        if (!fs.existsSync(configPath)) {
            throw new Error(`Config file not found: ${this.configFile} in root directory`)
        }
        
        const configModule = await import(configPath)
        const configFactory = configModule.default
        
        if (typeof configFactory !== 'function') {
            throw new Error(`Expected default export to be a function in: ${this.configFile}`)
        }
        
        return configFactory()
    }
    
    public writeRuntimeConfig(config: ReactSsrCompilerConfig): void {
        const filePath = path.resolve(process.cwd(), 'reactSsrCompilerConfig.js')
        
        const content = `module.exports = ${JSON.stringify({
            ...config,
            hmrServerPort: config.hmrServerPort || 3001,
        }, null, 2)}\n`
        
        fs.writeFile(filePath, content, () => {
        })
    }
    
    public resolveConfig(config: ReactSsrCompilerConfig, mode: 'dev' | 'production'): CompilerRootConfig {
        const rootDir = process.cwd()
        const serverModuleFormat: 'cjs' | 'esm' = 'cjs' as const
        const defaultsDirectory = path.resolve(__dirname, 'defaults')
        return {
            appDirectory: path.join(rootDir, config.appDirectory),
            assetsBuildDirectory: path.join(rootDir, config.assetsBuildDirectory),
            publicPath: `${config.publicPath}/`,
            serverMainFileBuildPath: path.join(rootDir, config.serverBuildDirectory, 'index.js'),
            rootRouteFileName: 'Document',
            routesDirectory: path.join(rootDir, config.appDirectory, 'routes'),
            routesDirName: 'routes',
            entryClientFilePath: path.resolve(defaultsDirectory, mode === 'dev' ? 'entry.dev-client.js' : 'entry.client.js'),
            entryServerFilePath: path.resolve(defaultsDirectory, 'entry.server.node.js'),
            indexHtmlDevFilePath: path.resolve(defaultsDirectory, '..', '..', '..', 'templates', 'index-dev.html'),
            tsconfigPath: path.resolve(rootDir, 'tsconfig.json'),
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
        }
    }
    
    private resolveConfigPath(): string {
        const rootDir = process.cwd()
        return path.join(rootDir, this.configFile)
    }
}
