import React from "react"
import browser from "webextension-polyfill"

import { Button } from "src/components/primitives/Button"

const UnauthenticatedHome = () => {
  return (
    <div className="flex flex-col h-full items-center justify-center p-6">
      <div className="max-w-md text-center space-y-9">
        <h1 className="text-4xl font-bold text-white">
          Welcome to DAO Compass
        </h1>
        <p className="text-base text-gray-300">
          Log in to start analyzing DAO proposals and make informed voting
          decisions.
        </p>
        <Button
          onClick={() => {
            const optionsURL = browser.runtime.getURL("options.html")
            window.open(optionsURL, "_blank", "noopener, noreferrer")
          }}>
          Log In
        </Button>
      </div>
    </div>
  )
}

export default UnauthenticatedHome
