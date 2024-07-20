import { useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";

import { Spacer } from "src/components/primitives/spacer";
import { useTheme } from "src/context/theme-context";

export const Header = ({
  title,
  onBackClick,
}: {
  title: string;
  onBackClick?: () => void;
}) => {
  const { isDarkMode } = useTheme();

  return (
    <header className="flex items-center w-full">
      <ArrowLeft
        color={isDarkMode ? "white" : "black"}
        size={24}
        onClick={onBackClick}
        className="cursor-pointer"
      />
      <div className="flex-1 text-center">
        <h1 className="text-black dark:text-white text-lg font-bold -translate-x-2.5">
          {title}
        </h1>
      </div>
    </header>
  );
};

const Settings = () => {
  const router = useRouter();
  const navigate = useNavigate();

  return (
    <div className="font-montserrat px-4 py-2 flex flex-col dark:bg-black bg-white">
      <Header
        title="Settings"
        onBackClick={() => {
          router.history.back();
        }}
      />
      <Spacer height={40} />

      <div
        className="flex items-center gap-4 mb-4 bg-gray-300 dark:bg-gray-700 rounded-md p-4 cursor-pointer"
        onClick={() => {
          navigate({ to: "/app/settings/onboard" });
        }}
      >
        <Plus className="mr-2 h-4 w-4" />
        <div className="grid gap-1">
          <p className="text-sm font-medium leading-none">Onboard new DAO</p>
        </div>
        <ArrowRight className="ml-auto h-4 w-4" />
      </div>
    </div>
  );
};

export default Settings;
