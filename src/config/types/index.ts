export type CompilerRootConfig = {
    appDirectory: string
    assetsBuildDirectory: string
    publicPath: string
    serverMainFileBuildPath: string
    rootRouteFileName: string
    routesDirectory: string
    routesDirName: string
    entryClientFilePath: string
    entryServerFilePath: string
    indexHtmlDevFilePath:string
    tsconfigPath: string
    rootDirectory: string
    serverBuildTargetEntryModule: string
    serverModuleFormat: 'esm' | 'cjs'
    serverConditions: string[]
    serverMainFields: string[]
    future: {}
    relativeAssetsBuildDirectory: string
    serverDependenciesToBundle: 'all' | Array<string | RegExp>
    alias: Record<string, string>
    hmrServerPort: number
}


