import { CompilerRootConfig } from "../../config/types";
import { RoutesManifestEntrySsr } from "../../routes/types";
import { Metafile } from 'esbuild';
export declare class DevJsCompiler {
    private readonly config;
    private readonly getCssBundleHrefCb;
    private jsCompilerConfigCreator;
    private context;
    constructor(config: CompilerRootConfig, getCssBundleHrefCb: () => string);
    init(routes: RoutesManifestEntrySsr): Promise<void>;
    rebuild(): Promise<{
        metafile: Metafile;
    }>;
    dispose(): Promise<void>;
}
