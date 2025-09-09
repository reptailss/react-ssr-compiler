import { IPluginCreator } from "./interfaces";
import { Plugin } from 'esbuild';
import { ManifestSsr } from "../manifest/types";
export declare class ServerAssetsManifestPluginCreator implements IPluginCreator {
    private readonly getManifestValue;
    private readonly filter;
    constructor(getManifestValue: () => ManifestSsr);
    createPlugin(): Plugin;
}
