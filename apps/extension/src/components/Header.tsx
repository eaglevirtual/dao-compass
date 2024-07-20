import { useNavigate } from "@tanstack/react-router";
import { Moon, Settings, Sun } from "lucide-react";
import React from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "src/components/primitives/breadcrumb";
import { useTheme } from "src/context/theme-context";

import { ProfileDropdown } from "./profile-dropdown";

const Header = ({ breadcrumbItems }) => {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();

  return (
    <header className="flex items-center justify-between">
      <Breadcrumb>
        <BreadcrumbList>
          {breadcrumbItems.map((item, index) => (
            <React.Fragment key={item?.label}>
              <BreadcrumbItem>
                {item.link ? (
                  <BreadcrumbLink onClick={() => navigate({ to: item.link })}>
                    {item.label}
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
              {index < breadcrumbItems.length - 1 && <BreadcrumbSeparator />}
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center">
        <button className="ml-auto p-2" onClick={toggleDarkMode} type="button">
          {isDarkMode ? <Sun color="white" /> : <Moon color="black" />}
        </button>
        <button
          className="ml-auto p-2"
          onClick={() => navigate({ to: "/app/settings" })}
          type="button"
        >
          <Settings color={isDarkMode ? "white" : "black"} />
        </button>
        <ProfileDropdown />
      </div>
    </header>
  );
};

export default Header;
