import * as esbuild from 'esbuild';
import { CompilerRootConfig } from "../../config/types";
import { RoutesManifestEntrySsr } from "../../routes/types";
import { ManifestSsr } from "../../manifest/types";
export declare class ServerCompilerConfigCreator {
    private readonly config;
    private readonly routes;
    constructor(config: CompilerRootConfig, routes: RoutesManifestEntrySsr);
    createEsbuildConfig(getManifestValueCb: () => ManifestSsr, getCssBundleHrefCb: () => string, mode: 'production' | 'dev', hasWrite?: boolean): esbuild.BuildOptions;
}
