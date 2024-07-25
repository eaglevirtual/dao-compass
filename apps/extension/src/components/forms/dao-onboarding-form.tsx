import { zodResolver } from "@hookform/resolvers/zod";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Check, ChevronsUpDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useInView } from "react-intersection-observer";
import { supabase } from "src/core/supabase";
import { BASE_URL } from "src/lib/queryClient";
import { z } from "zod";
import { toast } from "../../hooks/use-toast";
import { cn } from "../../lib/tailwind";
import { Button } from "../primitives/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../primitives/command";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../primitives/form";
import { Popover, PopoverContent, PopoverTrigger } from "../primitives/popover";
import { Textarea } from "../primitives/textarea";

const providers = [
  { label: "Tally", value: "tally" },
  { label: "Custom", value: "custom" },
] as const;

const FormSchema = z.object({
  provider: z.string().nonempty("Please select a provider."),
  dao: z.string().optional(),
  customDaoInfo: z.string().optional(),
});

const fetchDaOs = async ({ pageParam = 1, accessToken }) => {
  console.log("fetching all daos");
  if (!accessToken) {
    return [];
  }
  const res = await fetch(
    `${BASE_URL}/api/daos?page=${pageParam}&pageSize=10&onboard=true`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );
  const data = await res.json();
  return data;
};

const DaoOnboardingForm = () => {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
  });
  const [isProviderOpen, setProviderOpen] = useState<boolean>(false);
  const [isDaoOpen, setDaoOpen] = useState<boolean>(false);
  const [accessToken, setAccessToken] = useState<string>();
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const { ref, inView } = useInView();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["all-daos"],
      queryFn: ({ pageParam = 1 }) => fetchDaOs({ pageParam, accessToken }),
      getNextPageParam: (lastPage, allPages) => {
        const nextPage = allPages.length + 1;
        return lastPage.totalPages >= nextPage ? nextPage : undefined;
      },
      initialPageParam: 1,
      enabled: !!accessToken,
    });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  useEffect(() => {
    async function init() {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.error(error);
        return;
      }

      if (data) {
        setAccessToken(data.session?.access_token);
      }
    }

    init();
  }, []);

  const handleSubmit = async (data: z.infer<typeof FormSchema>) => {
    setIsSubmitted(true);
    try {
      // if tally provider, call onboard API
      if (data.provider === "tally") {
        console.log({ data });
        const res = await fetch(`${BASE_URL}/api/daos/${data.dao}/onboard`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const result = await res.json();
        setIsSubmitted(false);
        if (res.ok) {
          toast({
            title: "Submission Successful",
            description: "We'll be manually reviewing your submission.",
          });
        } else {
          throw new Error(result.message || "Submission failed");
        }
      } else {
        // if custom provider, send to web3forms
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            ...data,
            access_key: process.env.PLASMO_PUBLIC_WEB3_FORMS_ACCESS_KEY,
          }),
        });

        const result = await res.json();
        setIsSubmitted(false);
        if (res.ok) {
          toast({
            title: "Submission Successful",
            description: "We'll be manually reviewing your submission.",
          });
        } else {
          throw new Error(result.message || "Submission failed");
        }
      }
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: String(error),
      });
    }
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
                          ? data?.pages
                              .flatMap((page) => page.daos)
                              .find((dao) => dao.id === field.value)?.name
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
                          {data?.pages
                            .flatMap((page) => page.daos)
                            .map((dao) => (
                              <CommandItem
                                key={dao.id}
                                value={dao.name}
                                onSelect={() => {
                                  form.clearErrors("dao");
                                  form.setValue("dao", dao.id);
                                  setDaoOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    dao.id === field.value
                                      ? "opacity-100"
                                      : "opacity-0",
                                  )}
                                />
                                {dao.name}
                              </CommandItem>
                            ))}
                          <div ref={ref} />
                          {isFetchingNextPage && (
                            <div className="p-2">Loading more DAOs...</div>
                          )}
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

        <Button type="submit" disabled={isSubmitted}>
          Submit
        </Button>
      </form>
    </Form>
  );
};

export default DaoOnboardingForm;
