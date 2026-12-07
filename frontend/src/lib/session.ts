// Clear cached account data whenever Firebase starts or ends a session.
import { queryClient } from "./queryClient";
import { toast } from "sonner";
import { logoutFromFirebase } from "./auth";

// Call after every successful login/signup.
export function beginSession(): void {
  queryClient.clear();
}

// Call from every sign-out control; the hard redirect resets all in-memory state.
export async function endSession(redirectTo: string = "/login"): Promise<void> {
  try {
    await logoutFromFirebase();
  } catch (error) {
    console.error("Could not end the Firebase session:", error);
    toast.error("Could not sign out. Please try again.");
    return;
  }

  queryClient.clear();
  window.location.assign(redirectTo);
}
