import React, {startTransition, StrictMode} from 'react'
import {hydrateRoot} from 'react-dom/client'
import {AppClient} from 'os-react-ssr-client'

startTransition(() => {
    hydrateRoot(
        document,
        <StrictMode>
            <AppClient />
        </StrictMode>,
    )
})
