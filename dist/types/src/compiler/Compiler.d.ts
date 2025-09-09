import { CompilerRootConfig } from "../config/types";
import { RoutesManifestEntrySsr } from "../routes/types";
export declare class Compiler {
    private readonly config;
    private readonly routes;
    private readonly jsCompiler;
    private readonly cssCompiler;
    private readonly serverCompiler;
    private readonly cssBundleWriter;
    private readonly jsBundleWriter;
    private readonly serverBundleWriter;
    private readonly manifestBuilder;
    private readonly manifestWriter;
    constructor(config: CompilerRootConfig, routes: RoutesManifestEntrySsr);
    compile(): Promise<void>;
    private cleanupBuildDirs;
    private runCss;
    private runJs;
    private runManifest;
    private runServer;
}
