import {ConfigLoader} from '@config/ConfigLoader'
import {DevWatcher} from '@compiler/DevWatcher'

export class Watching {
    
    private readonly configLoader = new ConfigLoader()
    
    public async run(): Promise<void> {
        const dirsConfig = await this.configLoader.loadDirsConfig()
        this.configLoader.writeRuntimeConfig(dirsConfig)
        await new DevWatcher(
            this.configLoader.resolveConfig(dirsConfig,'dev')
        ).start()
    }
}
