import { Link } from "@tanstack/react-router"
import React from "react"

const NotFound = () => {
  return (
    <div className="flex h-full items-center p-16 ">
      <div className="container mx-auto my-8 flex flex-col items-center justify-center px-5">
        <div className="max-w-md text-center">
          <h2 className="mb-8 text-9xl font-extrabold">
            <span className="sr-only">Error</span>404
          </h2>
          <p className="text-2xl font-semibold md:text-3xl">
            Sorry, we couldn't find this page.
          </p>

          <Link
            to="/"
            rel="noopener noreferrer"
            className="rounded px-8 py-3 font-semibold">
            Back to homepage
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound
