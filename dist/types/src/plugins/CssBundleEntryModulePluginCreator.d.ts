import type { Plugin } from 'esbuild';
import { RoutesManifestEntrySsr } from "../routes/types";
import { CompilerRootConfig } from "../config/types";
export declare class CssBundleEntryModulePluginCreator {
    private readonly config;
    private readonly routes;
    private filter;
    constructor(config: CompilerRootConfig, routes: RoutesManifestEntrySsr);
    createPlugin(): Plugin;
}
