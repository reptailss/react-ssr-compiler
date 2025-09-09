"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegexHelper = void 0;
class RegexHelper {
    static getServerRegex() {
        return /\.server(\.[jt]sx?)?$/;
    }
    static getHttpRegex() {
        return /^https?:\/\//;
    }
    static getBrowserRegex() {
        return /\?browser$/;
    }
    static getNodeRegex() {
        return /^node:.*/;
    }
    static getClientRegex() {
        return /\.client(\.[jt]sx?)?$/;
    }
}
exports.RegexHelper = RegexHelper;
//# sourceMappingURL=RegexHelper.js.map