"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CssSideEffectsHelper = void 0;
class CssSideEffectsHelper {
    static getCssSideEffectSuffix() {
        return '?__os-ssr_sideEffect__';
    }
    static getCssSideEffectFilter() {
        return new RegExp(`\\.css${this.getCssSideEffectSuffix().replace('?', '\\?')}$`);
    }
    static getCssBundleEntryModuleId() {
        return '__os-ssr_cssBundleEntryModule__';
    }
    static getCssBundleEntryModuleIdRegex() {
        return new RegExp(`^${this.getCssBundleEntryModuleId()}$`);
    }
}
exports.CssSideEffectsHelper = CssSideEffectsHelper;
//# sourceMappingURL=CssSideEffectsHelper.js.map