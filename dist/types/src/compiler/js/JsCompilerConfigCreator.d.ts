import * as esbuild from 'esbuild';
import { CompilerRootConfig } from "../../config/types";
import { RoutesManifestEntrySsr } from "../../routes/types";
export declare class JsCompilerConfigCreator {
    private readonly config;
    private readonly routes;
    constructor(config: CompilerRootConfig, routes: RoutesManifestEntrySsr);
    createEsbuildConfig(getCssBundleHrefCb: () => string, mode: 'production' | 'dev', hasWrite?: boolean): esbuild.BuildOptions;
    private getEntryPoints;
}
