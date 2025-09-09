"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RouterBuilder = void 0;
const minimatch_1 = require("minimatch");
const node_path_1 = __importDefault(require("node:path"));
const node_fs_1 = __importDefault(require("node:fs"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const PrefixLookupTrieEndSymbol = Symbol('PrefixLookupTrieEndSymbol');
class PrefixLookupTrie {
    constructor() {
        this.root = {
            [PrefixLookupTrieEndSymbol]: false,
        };
    }
    add(value) {
        if (!value)
            throw new Error('Cannot add empty string to PrefixLookupTrie');
        let node = this.root;
        for (let char of value) {
            if (!node[char]) {
                node[char] = {
                    [PrefixLookupTrieEndSymbol]: false,
                };
            }
            node = node[char];
        }
        node[PrefixLookupTrieEndSymbol] = true;
    }
    findAndRemove(prefix, filter) {
        let node = this.root;
        for (let char of prefix) {
            if (!node[char])
                return [];
            node = node[char];
        }
        return this.findAndRemoveRecursive([], node, prefix, filter);
    }
    findAndRemoveRecursive(values, node, prefix, filter) {
        for (let char of Object.keys(node)) {
            this.findAndRemoveRecursive(values, node[char], prefix + char, filter);
        }
        if (node[PrefixLookupTrieEndSymbol] && filter(prefix)) {
            node[PrefixLookupTrieEndSymbol] = false;
            values.push(prefix);
        }
        return values;
    }
}
class RouterBuilder {
    constructor(config) {
        this.config = config;
        this.routeModuleExts = ['.js', '.jsx', '.ts', '.tsx', '.md', '.mdx'];
        this.paramPrefixChar = '$';
        this.escapeStart = '[';
        this.escapeEnd = ']';
        this.optionalStart = '(';
        this.optionalEnd = ')';
    }
    getRoutesManifestFromAppDirectory() {
        const routes = this.flatRoutes(this.config.appDirectory, []);
        routes.root = {
            path: '',
            id: 'root',
            file: this.findEntry(this.config.appDirectory, this.config.rootRouteFileName),
        };
        return routes;
    }
    flatRoutes(appDirectory, ignoredFilePatterns = [], prefix = 'routes') {
        let ignoredFileRegex = Array.from(new Set(['**/.*', ...ignoredFilePatterns]))
            .map((re) => (0, minimatch_1.makeRe)(re))
            .filter((re) => !!re);
        let routesDir = node_path_1.default.join(appDirectory, prefix);
        let rootRoute = this.findConfig(appDirectory, this.config.rootRouteFileName, this.routeModuleExts);
        if (!rootRoute) {
            throw new Error(`Could not find a document route module in the app directory: ${appDirectory}`);
        }
        if (!node_fs_1.default.existsSync(rootRoute)) {
            throw new Error(`Could not find the routes directory: ${routesDir}. Did you forget to create it?`);
        }
        // Only read the routes directory
        let entries = node_fs_1.default.readdirSync(routesDir, {
            withFileTypes: true,
            encoding: 'utf-8',
        });
        let routes = [];
        for (let entry of entries) {
            let filepath = this.normalizeSlashes(node_path_1.default.join(routesDir, entry.name));
            let route = null;
            if (entry.isDirectory()) {
                route = this.findRouteModuleForFolder(appDirectory, filepath, ignoredFileRegex);
            }
            else if (entry.isFile()) {
                route = this.findRouteModuleForFile(appDirectory, filepath, ignoredFileRegex);
            }
            if (route)
                routes.push(route);
        }
        return this.flatRoutesUniversal(appDirectory, routes, prefix);
    }
    findConfig(dir, basename, extensions) {
        for (let ext of extensions) {
            let name = basename + ext;
            let file = node_path_1.default.join(dir, name);
            if (fs_extra_1.default.existsSync(file))
                return file;
        }
        return undefined;
    }
    findEntry(dir, basename) {
        for (let ext of this.routeModuleExts) {
            let file = node_path_1.default.resolve(dir, basename + ext);
            if (fs_extra_1.default.existsSync(file))
                return node_path_1.default.relative(dir, file);
        }
        return undefined;
    }
    normalizeSlashes(file) {
        return file.split(node_path_1.default.win32.sep).join('/');
    }
    flatRoutesUniversal(appDirectory, routes, prefix = 'routes') {
        let urlConflicts = new Map();
        let routeManifest = {};
        let prefixLookup = new PrefixLookupTrie();
        let uniqueRoutes = new Map();
        let routeIdConflicts = new Map();
        let routeIds = new Map();
        for (let file of routes) {
            let normalizedFile = this.normalizeSlashes(file);
            let routeExt = node_path_1.default.extname(normalizedFile);
            let routeDir = node_path_1.default.dirname(normalizedFile);
            let normalizedApp = this.normalizeSlashes(appDirectory);
            let routeId = routeDir === node_path_1.default.posix.join(normalizedApp, prefix)
                ? node_path_1.default.posix
                    .relative(normalizedApp, normalizedFile)
                    .slice(0, -routeExt.length)
                : node_path_1.default.posix.relative(normalizedApp, routeDir);
            let conflict = routeIds.get(routeId);
            if (conflict) {
                let currentConflicts = routeIdConflicts.get(routeId);
                if (!currentConflicts) {
                    currentConflicts = [node_path_1.default.posix.relative(normalizedApp, conflict)];
                }
                currentConflicts.push(node_path_1.default.posix.relative(normalizedApp, normalizedFile));
                routeIdConflicts.set(routeId, currentConflicts);
                continue;
            }
            routeIds.set(routeId, normalizedFile);
        }
        let sortedRouteIds = Array.from(routeIds).sort(([a], [b]) => b.length - a.length);
        for (let [routeId, file] of sortedRouteIds) {
            let index = routeId.endsWith('_index');
            let [segments, raw] = this.getRouteSegments(routeId.slice(prefix.length + 1));
            let pathname = this.createRoutePath(segments, raw, index);
            routeManifest[routeId] = {
                file: file.slice(appDirectory.length + 1),
                id: routeId,
                path: pathname,
            };
            if (index)
                routeManifest[routeId].index = true;
            let childRouteIds = prefixLookup.findAndRemove(routeId, (value) => {
                return ['.', '/'].includes(value.slice(routeId.length).charAt(0));
            });
            prefixLookup.add(routeId);
            if (childRouteIds.length > 0) {
                for (let childRouteId of childRouteIds) {
                    routeManifest[childRouteId].parentId = routeId;
                }
            }
        }
        // path creation
        let parentChildrenMap = new Map();
        for (let [routeId] of sortedRouteIds) {
            let config = routeManifest[routeId];
            if (!config.parentId)
                continue;
            let existingChildren = parentChildrenMap.get(config.parentId) || [];
            existingChildren.push(config);
            parentChildrenMap.set(config.parentId, existingChildren);
        }
        for (let [routeId] of sortedRouteIds) {
            let config = routeManifest[routeId];
            let originalPathname = config.path;
            let pathname = config.path;
            let parentConfig = config.parentId ? routeManifest[config.parentId] : null;
            if ((parentConfig === null || parentConfig === void 0 ? void 0 : parentConfig.path) && pathname) {
                pathname = pathname
                    .slice(parentConfig.path.length)
                    .replace(/^\//, '')
                    .replace(/\/$/, '');
            }
            if (!config.parentId)
                config.parentId = 'root';
            config.path = pathname || '';
            let lastRouteSegment = config.id
                .replace(new RegExp(`^${prefix}/`), '')
                .split('.')
                .pop();
            let isPathlessLayoutRoute = lastRouteSegment &&
                lastRouteSegment.startsWith('_') &&
                lastRouteSegment !== '_index';
            if (isPathlessLayoutRoute) {
                continue;
            }
            let conflictRouteId = originalPathname + (config.index ? '?index' : '');
            let conflict = uniqueRoutes.get(conflictRouteId);
            uniqueRoutes.set(conflictRouteId, config);
            if (conflict && (originalPathname || config.index)) {
                let currentConflicts = urlConflicts.get(originalPathname);
                if (!currentConflicts)
                    currentConflicts = [conflict];
                currentConflicts.push(config);
                urlConflicts.set(originalPathname, currentConflicts);
            }
        }
        if (routeIdConflicts.size > 0) {
            for (let [routeId, files] of routeIdConflicts.entries()) {
                console.error(this.getRouteIdConflictErrorMessage(routeId, files));
            }
        }
        if (urlConflicts.size > 0) {
            for (let [path, routes] of urlConflicts.entries()) {
                for (let i = 1; i < routes.length; i++) {
                    delete routeManifest[routes[i].id];
                }
                let files = routes.map((r) => r.file);
                console.error(this.getRoutePathConflictErrorMessage(path, files));
            }
        }
        return routeManifest;
    }
    getRouteIdConflictErrorMessage(routeId, files) {
        let [taken, ...others] = files;
        return (`⚠️ Route ID Collision: "${routeId}"\n\n` +
            `The following routes all define the same Route ID, only the first one will be used\n\n` +
            `🟢 ${taken}\n` +
            others.map((route) => `⭕️️ ${route}`).join('\n') +
            '\n');
    }
    findRouteModuleForFile(appDirectory, filepath, ignoredFileRegex) {
        let relativePath = this.normalizeSlashes(node_path_1.default.relative(appDirectory, filepath));
        let isIgnored = ignoredFileRegex.some((regex) => regex.test(relativePath));
        if (isIgnored)
            return null;
        return filepath;
    }
    findRouteModuleForFolder(appDirectory, filepath, ignoredFileRegex) {
        let relativePath = node_path_1.default.relative(appDirectory, filepath);
        let isIgnored = ignoredFileRegex.some((regex) => regex.test(relativePath));
        if (isIgnored)
            return null;
        let routeRouteModule = this.findConfig(filepath, 'route', this.routeModuleExts);
        let routeIndexModule = this.findConfig(filepath, 'index', this.routeModuleExts);
        if (routeRouteModule && routeIndexModule) {
            let [segments, raw] = this.getRouteSegments(node_path_1.default.relative(appDirectory, filepath));
            let routePath = this.createRoutePath(segments, raw, false);
            console.error(this.getRoutePathConflictErrorMessage(routePath || '/', [
                routeRouteModule,
                routeIndexModule,
            ]));
        }
        return routeRouteModule || routeIndexModule || null;
    }
    createRoutePath(routeSegments, rawRouteSegments, isIndex) {
        let result = [];
        if (isIndex) {
            routeSegments = routeSegments.slice(0, -1);
        }
        for (let index = 0; index < routeSegments.length; index++) {
            let segment = routeSegments[index];
            let rawSegment = rawRouteSegments[index];
            if (segment.startsWith('_') && rawSegment.startsWith('_')) {
                continue;
            }
            if (segment.endsWith('_') && rawSegment.endsWith('_')) {
                segment = segment.slice(0, -1);
            }
            result.push(segment);
        }
        return result.length ? result.join('/') : undefined;
    }
    getRoutePathConflictErrorMessage(pathname, routes) {
        let [taken, ...others] = routes;
        if (!pathname.startsWith('/')) {
            pathname = '/' + pathname;
        }
        return (`⚠️ Route Path Collision: "${pathname}"\n\n` +
            `The following routes all define the same URL, only the first one will be used\n\n` +
            `🟢 ${taken}\n` +
            others.map((route) => `⭕️️ ${route}`).join('\n') +
            '\n');
    }
    getRouteSegments(routeId) {
        let routeSegments = [];
        let rawRouteSegments = [];
        let index = 0;
        let routeSegment = '';
        let rawRouteSegment = '';
        let state = 'NORMAL';
        let pushRouteSegment = (segment, rawSegment) => {
            if (!segment)
                return;
            let notSupportedInRR = (segment, char) => {
                throw new Error(`Route segment "${segment}" for "${routeId}" cannot contain "${char}".\n`);
            };
            if (rawSegment.includes('*')) {
                return notSupportedInRR(rawSegment, '*');
            }
            if (rawSegment.includes(':')) {
                return notSupportedInRR(rawSegment, ':');
            }
            if (rawSegment.includes('/')) {
                return notSupportedInRR(segment, '/');
            }
            routeSegments.push(segment);
            rawRouteSegments.push(rawSegment);
        };
        while (index < routeId.length) {
            let char = routeId[index];
            index++; //advance to next char
            switch (state) {
                case 'NORMAL': {
                    if (this.isSegmentSeparator(char)) {
                        pushRouteSegment(routeSegment, rawRouteSegment);
                        routeSegment = '';
                        rawRouteSegment = '';
                        state = 'NORMAL';
                        break;
                    }
                    if (char === this.escapeStart) {
                        state = 'ESCAPE';
                        rawRouteSegment += char;
                        break;
                    }
                    if (char === this.optionalStart) {
                        state = 'OPTIONAL';
                        rawRouteSegment += char;
                        break;
                    }
                    if (!routeSegment && char == this.paramPrefixChar) {
                        if (index === routeId.length) {
                            routeSegment += '*';
                            rawRouteSegment += char;
                        }
                        else {
                            routeSegment += ':';
                            rawRouteSegment += char;
                        }
                        break;
                    }
                    routeSegment += char;
                    rawRouteSegment += char;
                    break;
                }
                case 'ESCAPE': {
                    if (char === this.escapeEnd) {
                        state = 'NORMAL';
                        rawRouteSegment += char;
                        break;
                    }
                    routeSegment += char;
                    rawRouteSegment += char;
                    break;
                }
                case 'OPTIONAL': {
                    if (char === this.optionalEnd) {
                        routeSegment += '?';
                        rawRouteSegment += char;
                        state = 'NORMAL';
                        break;
                    }
                    if (char === this.escapeStart) {
                        state = 'OPTIONAL_ESCAPE';
                        rawRouteSegment += char;
                        break;
                    }
                    if (!routeSegment && char === this.paramPrefixChar) {
                        if (index === routeId.length) {
                            routeSegment += '*';
                            rawRouteSegment += char;
                        }
                        else {
                            routeSegment += ':';
                            rawRouteSegment += char;
                        }
                        break;
                    }
                    routeSegment += char;
                    rawRouteSegment += char;
                    break;
                }
                case 'OPTIONAL_ESCAPE': {
                    if (char === this.escapeEnd) {
                        state = 'OPTIONAL';
                        rawRouteSegment += char;
                        break;
                    }
                    routeSegment += char;
                    rawRouteSegment += char;
                    break;
                }
            }
        }
        // process remaining segment
        pushRouteSegment(routeSegment, rawRouteSegment);
        return [routeSegments, rawRouteSegments];
    }
    isSegmentSeparator(checkChar) {
        if (!checkChar)
            return false;
        return ['/', '.', node_path_1.default.win32.sep].includes(checkChar);
    }
}
exports.RouterBuilder = RouterBuilder;
//# sourceMappingURL=RouterBuilder.js.map