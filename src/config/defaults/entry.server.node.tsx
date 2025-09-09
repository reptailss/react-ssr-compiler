import {renderToString} from 'react-dom/server'
import React from 'react'
import {AppContext, AppServer} from 'os-react-ssr-client'


export default function(appContext: AppContext) {
    return renderToString(
        <AppServer
            appContext={appContext}
        />,
    )
}