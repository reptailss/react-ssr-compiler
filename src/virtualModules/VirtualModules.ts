type VirtualModule = {
    id: string
    filter: RegExp
}

export class VirtualModules {
    static getServerBuild(): VirtualModule {
        return {
            id: '@os-core/dev/server-build',
            filter: /^@os-core\/dev\/server-build$/,
        }
    }
    
    static getAssetsManifest(): VirtualModule {
        return {
            id: '@os-core/dev/assets-manifest',
            filter: /^@os-core\/dev\/assets-manifest$/,
        }
    }
    
    static getCssBundle(): VirtualModule {
        return {
            id: 'os-react-ssr-css',
            filter:  /^os-react-ssr-css$/,
        }
    }
    
    static getRoot(): VirtualModule {
        return {
            id: 'os-core-ssr',
            filter: /^@os-core-ssr$/,
        }
    }
    
    static getReactClient(): VirtualModule {
        return {
            id: '@os-core-ssr/react',
            filter: /^(@os-core-ssr|react|react-dom)(\/.*)?$/,
        }
    }
    
    static getNode():VirtualModule{
        return {
            id:'@os-ssr/node',
            filter:  /^@os-ssr\/(node)(\/.*)?$/,
        }
    }
    
  
}