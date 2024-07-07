import { useRouter } from "@tanstack/react-router"
import React from "react"

import DAOOnboardingForm from "src/components/forms/DAOOnboardingForm"
import Spacer from "src/components/primitives/Spacer"

import { Header } from "."

const OnboardNewDAO = () => {
  const router = useRouter()
  return (
    <div className="font-montserrat px-4 py-2 flex flex-col dark:bg-black bg-white">
      <Header
        title="Onboard new DAO"
        onBackClick={() => {
          router.history.back()
        }}
      />
      <Spacer height={40} />
      <DAOOnboardingForm />
    </div>
  )
}

export default OnboardNewDAO
