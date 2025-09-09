import { RoutesManifestEntrySsr } from "./types";
import { CompilerRootConfig } from "../config/types";
export declare class RouterBuilder {
    readonly config: CompilerRootConfig;
    private routeModuleExts;
    private paramPrefixChar;
    private escapeStart;
    private escapeEnd;
    private optionalStart;
    private optionalEnd;
    constructor(config: CompilerRootConfig);
    getRoutesManifestFromAppDirectory(): RoutesManifestEntrySsr;
    private flatRoutes;
    private findConfig;
    private findEntry;
    private normalizeSlashes;
    private flatRoutesUniversal;
    private getRouteIdConflictErrorMessage;
    private findRouteModuleForFile;
    private findRouteModuleForFolder;
    private createRoutePath;
    private getRoutePathConflictErrorMessage;
    private getRouteSegments;
    private isSegmentSeparator;
}
