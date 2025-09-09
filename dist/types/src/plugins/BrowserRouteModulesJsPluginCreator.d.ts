import type esbuild from 'esbuild';
import { CompilerRootConfig } from "../config/types";
import { RoutesManifestEntrySsr } from "../routes/types";
import { IPluginCreator } from "./interfaces";
export declare class BrowserRouteModulesJsPluginCreator implements IPluginCreator {
    private readonly config;
    private readonly routes;
    private readonly suffixMatcher;
    private browserSafeRouteExports;
    constructor(config: CompilerRootConfig, routes: RoutesManifestEntrySsr, suffixMatcher: RegExp);
    createPlugin(): esbuild.Plugin;
}
