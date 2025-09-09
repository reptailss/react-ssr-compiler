import { IPluginCreator } from "./interfaces";
import { Plugin } from 'esbuild';
export declare class AbsoluteCssUrlsPluginCreator implements IPluginCreator {
    createPlugin(): Plugin;
}
