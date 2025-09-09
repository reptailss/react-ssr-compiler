import { CompilerRootConfig } from "../config/types";
import type * as esbuild from 'esbuild';
import type { Metafile } from 'esbuild';
export declare class ServerBundleWriter {
    private readonly config;
    constructor(config: CompilerRootConfig);
    write(outputFiles: esbuild.OutputFile[], metafile: Metafile | null): Promise<void>;
}
