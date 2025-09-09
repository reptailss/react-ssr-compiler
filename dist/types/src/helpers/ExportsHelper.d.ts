import { CompilerRootConfig } from "../config/types";
import { RoutesManifestEntrySsr } from "../routes/types";
export declare class ExportsHelper {
    static getRouteModuleExports(config: CompilerRootConfig, routes: RoutesManifestEntrySsr, routeId: string): Promise<string[]>;
}
