import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "src/components/primitives/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "src/components/primitives/command";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "src/components/primitives/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "src/components/primitives/popover";
import { toast } from "src/hooks/use-toast";
import { cn } from "src/lib/tailwind";

import { Textarea } from "../primitives/textarea";

const providers = [
  { label: "Tally", value: "tally" },
  { label: "Custom", value: "custom" },
] as const;

const daos = [
  { label: "Nouns DAO", value: "nouns" },
  { label: "Arbitrum", value: "arbitrum" },
];

const FormSchema = z.object({
  provider: z.string().nonempty("Please select a provider."),
  dao: z.string().optional(),
  customDaoInfo: z.string().optional(),
});

const DaoOnboardingForm = () => {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
  });
  const [isProviderOpen, setProviderOpen] = useState<boolean>(false);
  const [isDaoOpen, setDaoOpen] = useState<boolean>(false);

  const handleSubmit = (data: z.infer<typeof FormSchema>) => {
    toast({
      title: "Submission Successful",
      description: (
        <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
          <code className="text-white">{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="provider"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Provider</FormLabel>
              <Popover open={isProviderOpen} onOpenChange={setProviderOpen}>
                <PopoverTrigger asChild={true}>
                  <FormControl>
                    <Button
                      variant="outline"
                      role="combobox"
                      className={cn(
                        "justify-between",
                        !field.value && "text-muted-foreground",
                      )}
                    >
                      {field.value
                        ? providers.find(
                            (provider) => provider.value === field.value,
                          )?.label
                        : "Select provider"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="p-0">
                  <Command>
                    <CommandInput placeholder="Search providers..." />
                    <CommandEmpty>No providers found.</CommandEmpty>
                    <CommandGroup>
                      <CommandList>
                        {providers.map((provider) => (
                          <CommandItem
                            key={provider.value}
                            value={provider.label}
                            onSelect={() => {
                              form.clearErrors("provider");
                              form.setValue("provider", provider.value);
                              setProviderOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                provider.value === field.value
                                  ? "opacity-100"
                                  : "opacity-0",
                              )}
                            />
                            {provider.label}
                          </CommandItem>
                        ))}
                      </CommandList>
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
              <FormDescription>
                Choose the provider where the DAO is deployed.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {form.watch("provider") && form.watch("provider") !== "custom" && (
          <FormField
            control={form.control}
            name="dao"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>DAO</FormLabel>
                <Popover open={isDaoOpen} onOpenChange={setDaoOpen}>
                  <PopoverTrigger asChild={true}>
                    <FormControl>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "justify-between",
                          !field.value && "text-muted-foreground",
                        )}
                      >
                        {field.value
                          ? daos.find((dao) => dao.value === field.value)?.label
                          : "Select DAO"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="p-0">
                    <Command>
                      <CommandInput placeholder="Search DAOs..." />
                      <CommandEmpty>No DAOs found.</CommandEmpty>
                      <CommandGroup>
                        <CommandList>
                          {daos.map((dao) => (
                            <CommandItem
                              key={dao.value}
                              value={dao.label}
                              onSelect={() => {
                                form.clearErrors("dao");
                                form.setValue("dao", dao.value);
                                setDaoOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  dao.value === field.value
                                    ? "opacity-100"
                                    : "opacity-0",
                                )}
                              />
                              {dao.label}
                            </CommandItem>
                          ))}
                        </CommandList>
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FormDescription>Select the DAO.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {form.watch("provider") === "custom" && (
          <FormField
            control={form.control}
            name="customDaoInfo"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Custom DAO Information</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Provide details about the DAO you want to add."
                  />
                </FormControl>
                <FormDescription>
                  This information will be processed manually. Please include a
                  URL to the DAO and any necessary details to help us process.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <Button type="submit">Submit</Button>
      </form>
    </Form>
  );
};

export default DaoOnboardingForm;
