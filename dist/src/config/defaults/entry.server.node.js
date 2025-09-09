"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const server_1 = require("react-dom/server");
const react_1 = __importDefault(require("react"));
const os_react_ssr_client_1 = require("os-react-ssr-client");
function default_1(appContext) {
    return (0, server_1.renderToString)(react_1.default.createElement(os_react_ssr_client_1.AppServer, { appContext: appContext }));
}
//# sourceMappingURL=entry.server.node.js.map