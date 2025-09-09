import { IPluginCreator } from "./interfaces";
import esbuild from 'esbuild';
import { CompilerRootConfig } from "../config/types";
export declare class CssFilePluginCreator implements IPluginCreator {
    private readonly config;
    private readonly isExtendedLengthPath;
    constructor(config: CompilerRootConfig);
    createPlugin(): esbuild.Plugin;
    private getResult;
    private normalizePathSlashes;
}
