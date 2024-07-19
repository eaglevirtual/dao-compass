import type { User as UserType } from "@supabase/supabase-js";
import gradientAvatar from "gradient-avatar";
import { LogOut } from "lucide-react";
import browser from "webextension-polyfill";

import { useStorage } from "@plasmohq/storage/hook";

import { Button } from "./primitives/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "./primitives/dropdown";

export function ProfileDropdown() {
  const [user, setUser] = useStorage<UserType>("user");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild={true}>
        {user ? (
          <img
            alt={"name"}
            src={`data:image/svg+xml;base64,${btoa(gradientAvatar(user.email))}`}
            className="rounded-full w-6 h-6"
          />
        ) : (
          <Button
            onClick={() => {
              const optionsUrl = browser.runtime.getURL("options.html");
              window.open(optionsUrl, "_blank", "noopener, noreferrer");
            }}
          >
            Log In
          </Button>
        )}
      </DropdownMenuTrigger>
      {user && (
        <DropdownMenuContent className="w-56">
          <DropdownMenuLabel>{user.email}</DropdownMenuLabel>

          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => {
              setUser(null);
              const optionsUrl = browser.runtime.getURL("options.html");
              window.open(optionsUrl, "_blank", "noopener, noreferrer");
            }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
            <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  );
}
