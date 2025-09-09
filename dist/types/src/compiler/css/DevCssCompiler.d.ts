import { CompilerRootConfig } from "../../config/types";
import { RoutesManifestEntrySsr } from "../../routes/types";
import { Metafile, OutputFile } from 'esbuild';
export declare class DevCssCompiler {
    private readonly config;
    private readonly setCssBundleHrefCb;
    private cssCompilerConfigCreator;
    private context;
    constructor(config: CompilerRootConfig, setCssBundleHrefCb: (newCssBundleHref: string) => void);
    init(routes: RoutesManifestEntrySsr): Promise<void>;
    rebuild(): Promise<{
        metafile: Metafile;
        outputFiles: OutputFile[];
    }>;
    dispose(): Promise<void>;
    private getCssBundleHref;
}
