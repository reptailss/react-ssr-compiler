import { IPluginCreator } from "./interfaces";
import { Plugin } from 'esbuild';
import { CompilerRootConfig } from "../config/types";
import { RoutesManifestEntrySsr } from "../routes/types";
export declare class ServerRouteModulesPluginCreator implements IPluginCreator {
    private readonly config;
    private readonly routes;
    constructor(config: CompilerRootConfig, routes: RoutesManifestEntrySsr);
    createPlugin(): Plugin;
}
