import React, {startTransition} from 'react'
import {hydrateRoot} from 'react-dom/client'
import {AppClient} from 'os-react-ssr-client'

startTransition(() => {
    hydrateRoot(
        document,
        <AppClient />,
    )
})
