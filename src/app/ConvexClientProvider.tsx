"use client";

import { ConvexReactClient, Authenticated, Unauthenticated, AuthLoading, useMutation, useQuery } from "convex/react";
import { ReactNode, useEffect, useRef } from "react";
import { useAuth, useUser } from "@clerk/nextjs";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { api } from "../../convex/_generated/api";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

function UserSyncGate({ children }: { children: ReactNode }) {
  const { user: clerkUser } = useUser();
  const syncUser = useMutation(api.users.syncUser);
  const convexUser = useQuery(api.users.getUser);
  const hasSynced = useRef(false);

  useEffect(() => {
    if (clerkUser && convexUser === null && !hasSynced.current) {
      hasSynced.current = true;
      syncUser({
        clerkId: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress ?? "",
        name: clerkUser.fullName ?? undefined,
      });
    }
  }, [clerkUser, convexUser, syncUser]);

  if (convexUser === undefined) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="border-4 border-black p-4 shadow-[4px_4px_0_0_#000]">
          Loading...
        </div>
      </div>
    );
  }

  if (convexUser === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="border-4 border-black p-4 shadow-[4px_4px_0_0_#000]">
          Setting up your account...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function ConvexClientProvider({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
      <Authenticated>
        <UserSyncGate>{children}</UserSyncGate>
      </Authenticated>
      <Unauthenticated>
        {children}
      </Unauthenticated>
      <AuthLoading>
        <div className="flex items-center justify-center min-h-screen">
          <div className="border-4 border-black p-4 shadow-[4px_4px_0_0_#000]">
            Loading...
          </div>
        </div>
      </AuthLoading>
    </ConvexProviderWithClerk>
  );
}
