import {ConfigLoader} from '@config/ConfigLoader'
import {Compiler} from '@compiler/Compiler'
import {RouterBuilder} from '@routes/RouterBuilder'


export class Builder {
    
    private readonly configLoader = new ConfigLoader()
    
    public async run(): Promise<void> {
        const dirsConfig = await this.configLoader.loadDirsConfig()
        
        this.configLoader.writeRuntimeConfig(dirsConfig)
        
        const config = this.configLoader.resolveConfig(dirsConfig,'production')
        
        await new Compiler(
            config,
            new RouterBuilder(config).getRoutesManifestFromAppDirectory(),
        ).compile()
        
    }
    
    
}
