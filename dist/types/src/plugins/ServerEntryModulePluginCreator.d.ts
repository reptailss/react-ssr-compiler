import { IPluginCreator } from "./interfaces";
import { CompilerRootConfig } from "../config/types";
import { RoutesManifestEntrySsr } from "../routes/types";
import { Plugin } from 'esbuild';
export declare class ServerEntryModulePluginCreator implements IPluginCreator {
    private readonly config;
    private readonly routes;
    private readonly mode;
    private readonly filter;
    private readonly assetsManifestVirtualModule;
    constructor(config: CompilerRootConfig, routes: RoutesManifestEntrySsr, mode: 'production' | 'dev');
    createPlugin(): Plugin;
}
