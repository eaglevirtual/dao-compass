import { zodResolver } from "@hookform/resolvers/zod";
import type { User } from "@supabase/supabase-js";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { sendToBackground } from "@plasmohq/messaging";
import { useStorage } from "@plasmohq/storage/hook";

import "src/style.css";

import { Button } from "./components/primitives/Button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./components/primitives/Form";
import { supabase } from "./core/supabase";
import { toast } from "./hooks/use-toast";

const FormSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

const IndexOptions = () => {
  const [user, setUser] = useStorage<User>("user");

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
  });

  useEffect(() => {
    async function init() {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.error(error);
        return;
      }

      if (data.session) {
        setUser(data.session.user);
        sendToBackground({
          name: "init-session",
          body: {
            refresh_token: data.session.refresh_token,
            access_token: data.session.access_token,
          },
        });
      }
    }

    init();
  }, []);

  const handleEmailLogin = async (
    type: "LOGIN" | "SIGNUP",
    email: string,
    password: string,
  ) => {
    try {
      const { error, data } =
        type === "LOGIN"
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({ email, password });

      if (error) {
        toast({ title: "Error", description: error.message });
      } else if (type === "SIGNUP" && !data.user) {
        toast({
          title: "Signup successful",
          description: "A confirmation email has been sent!",
        });
      } else {
        setUser(data.user);
        toast({ title: "Welcome!", description: "Login successful." });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error.error_description || error.message,
      });
    }
  };

  return (
    <main className="flex justify-center items-center w-full h-screen bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-3xl font-semibold text-gray-800 dark:text-gray-100 mb-6 text-center">
          DAO Compass
        </h1>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((data) =>
              handleEmailLogin("LOGIN", data.email, data.password),
            )}
            className="space-y-6"
          >
            {user ? (
              <>
                <h3 className="text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-4">
                  Logged in as {user.email}.
                </h3>
                <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
                  You can now close this tab and return to the extension.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    supabase.auth.signOut();
                    setUser(null);
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="text-gray-700 dark:text-gray-300">
                        Email
                      </FormLabel>
                      <FormControl>
                        <input
                          {...field}
                          type="email"
                          placeholder="Your email"
                          className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded mb-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="text-gray-700 dark:text-gray-300">
                        Password
                      </FormLabel>
                      <FormControl>
                        <input
                          {...field}
                          type="password"
                          placeholder="Your password"
                          className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded mb-4 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex flex-col gap-2">
                  <Button type="submit">Log In</Button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      form.handleSubmit((data) =>
                        handleEmailLogin("SIGNUP", data.email, data.password),
                      )()
                    }
                  >
                    Sign Up
                  </Button>
                </div>
              </>
            )}
          </form>
        </Form>
      </div>
    </main>
  );
};

export default IndexOptions;
