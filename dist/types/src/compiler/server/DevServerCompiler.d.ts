import { CompilerRootConfig } from "../../config/types";
import { RoutesManifestEntrySsr } from "../../routes/types";
import { Metafile } from 'esbuild';
import { ManifestSsr } from "../../manifest/types";
export declare class DevServerCompiler {
    private readonly config;
    private readonly getManifestValueBundleHrefCb;
    private readonly getCssBundleHrefCb;
    private serverCompilerConfigCreator;
    private context;
    constructor(config: CompilerRootConfig, getManifestValueBundleHrefCb: () => ManifestSsr, getCssBundleHrefCb: () => string);
    init(routes: RoutesManifestEntrySsr): Promise<void>;
    rebuild(): Promise<{
        metafile: Metafile;
    }>;
    dispose(): Promise<void>;
}
