import * as esbuild from 'esbuild';
import { CompilerRootConfig } from "../../config/types";
import { RoutesManifestEntrySsr } from "../../routes/types";
export declare class CssCompilerConfigCreator {
    private readonly config;
    private readonly routes;
    private readonly cssBundleEntryModuleId;
    constructor(config: CompilerRootConfig, routes: RoutesManifestEntrySsr);
    createEsbuildConfig(mode: 'production' | 'dev', hasWrite?: boolean): esbuild.BuildOptions;
}
