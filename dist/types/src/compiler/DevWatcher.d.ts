import { CompilerRootConfig } from "../config/types";
export declare class DevWatcher {
    private readonly config;
    private readonly routerBuilder;
    private readonly watcher;
    private readonly devCssCompiler;
    private readonly devJsCompiler;
    private readonly manifestBuilder;
    private readonly devServerCompiler;
    private readonly manifestWriter;
    private readonly hmrServer;
    private readonly cssBundleWriter;
    private targetManifestVersion;
    private targetCssFilePaths;
    private routes;
    private isInitialized;
    constructor(config: CompilerRootConfig);
    start(): Promise<void>;
    stop(): Promise<void>;
    private init;
    private rebuild;
    private getCssBundleHref;
    private setCssBundleHref;
    private getManifestValueBundleHrefCb;
    private setManifestValueBundleHrefCb;
    private cleanupBuildDirs;
}
