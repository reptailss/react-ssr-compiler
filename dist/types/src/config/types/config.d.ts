export type ReactSsrCompilerConfig = {
    appDirectory: string;
    assetsBuildDirectory: string;
    publicPath: string;
    serverBuildDirectory: string;
    alias: Record<string, string>;
    hmrServerPort?: number;
};
