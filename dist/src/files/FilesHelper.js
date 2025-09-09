"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilesHelper = void 0;
const node_path_1 = __importDefault(require("node:path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
class FilesHelper {
    static findFilePathByExts(dir, entryExts) {
        for (let ext of entryExts) {
            let file = node_path_1.default.resolve(dir + ext);
            if (fs_extra_1.default.existsSync(file))
                return node_path_1.default.relative(dir, file);
        }
    }
}
exports.FilesHelper = FilesHelper;
//# sourceMappingURL=FilesHelper.js.map