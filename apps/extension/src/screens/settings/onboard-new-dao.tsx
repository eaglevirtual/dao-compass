import { useRouter } from "@tanstack/react-router";

import { Spacer } from "src/components/primitives/spacer";

import DaoOnboardingForm from "src/components/forms/dao-onboarding-form";
import { Header } from ".";

const OnboardNewDAO = () => {
  const router = useRouter();
  return (
    <div className="font-montserrat px-4 py-2 flex flex-col dark:bg-black bg-white">
      <Header
        title="Onboard new DAO"
        onBackClick={() => {
          router.history.back();
        }}
      />
      <Spacer height={40} />
      <DaoOnboardingForm />
    </div>
  );
};

export default OnboardNewDAO;
