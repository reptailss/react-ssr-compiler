export type RoutesManifestEntrySsr = {
    [routePath: string]: RouteManifestEntrySsr;
};
export type RouteManifestEntrySsr = {
    path?: string;
    file: string;
    id: string;
    index?: boolean;
    parentId?: string;
};
