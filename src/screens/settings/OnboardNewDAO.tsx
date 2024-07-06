import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, Check, ChevronsUpDown } from "lucide-react"
import React, { useState } from "react"
import { useForm } from "react-hook-form"
import { boolean, z } from "zod"

import DAOOnboardingForm from "~components/DAOOnboardingForm"
import { Badge } from "~components/primitives/Badge"
import { Button } from "~components/primitives/Button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "~components/primitives/Command"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "~components/primitives/Form"
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "~components/primitives/Popover"
import Spacer from "~components/primitives/Spacer"
import { toast } from "~hooks/use-toast"
import { cn } from "~lib/tailwind"

const Header = () => {
  return (
    <header className="flex items-center w-full">
      <ArrowLeft color="white" size={24} />
      <div className="flex-1 text-center">
        <h1 className="text-black dark:text-white text-lg font-bold">
          Onboard new DAO
        </h1>
      </div>
    </header>
  )
}

const providers = [
  { label: "Tally", value: "tally" },
  { label: "Custom", value: "custom" }
] as const

const FormSchema = z.object({
  provider: z.string({
    required_error: "Please select a language."
  })
})

const OnboardNewDAO = () => {
  return (
    <div className="font-montserrat px-4 py-2 flex flex-col dark:bg-black bg-white">
      <Header />
      <Spacer height={40} />
      <DAOOnboardingForm />
    </div>
  )
}

export default OnboardNewDAO
