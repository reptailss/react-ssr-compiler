"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExternalPluginCreator = void 0;
class ExternalPluginCreator {
    constructor(filter, sideEffects) {
        this.filter = filter;
        this.sideEffects = sideEffects;
    }
    createPlugin() {
        return {
            name: 'external',
            setup: (build) => {
                build.onResolve({ filter: this.filter }, () => {
                    return { external: true, sideEffects: this.sideEffects };
                });
            },
        };
    }
}
exports.ExternalPluginCreator = ExternalPluginCreator;
//# sourceMappingURL=ExternalPluginCreator.js.map