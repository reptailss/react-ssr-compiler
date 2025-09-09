import type * as esbuild from 'esbuild';
import type { Metafile } from 'esbuild';
import { CompilerRootConfig } from "../config/types";
export declare class CssBundleWriter {
    private readonly config;
    constructor(config: CompilerRootConfig);
    write(outputFiles: esbuild.OutputFile[], metafile: Metafile | null): Promise<string[]>;
    deleteFilesByPaths(paths: string[]): Promise<void>;
    private isBundle;
}
