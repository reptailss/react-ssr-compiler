import type * as esbuild from 'esbuild';
import { IPluginCreator } from "./interfaces";
export declare class CssBundlePluginCreator implements IPluginCreator {
    private readonly getCssBundleHrefCb;
    private readonly pluginName;
    private readonly namespace;
    constructor(getCssBundleHrefCb: () => string);
    createPlugin(): esbuild.Plugin;
}
