import { createClient } from "@/utils/supabase/client";
import { headers } from "next/headers";

export async function authenticate() {
  const headersList = headers();
  const accessToken = headersList.get("Authorization");

  if (!accessToken) {
    return { error: "Unauthorized", status: 401 };
  }

  const bearerToken = accessToken.split(" ")?.[1];
  if (!bearerToken) {
    return { error: "Unauthorized", status: 401 };
  }

  const supabase = createClient();
  const { data: userData } = await supabase.auth.getUser(bearerToken);
  if (!userData?.user) {
    return { error: "Unauthorized", status: 401 };
  }

  return { user: userData.user };
}
