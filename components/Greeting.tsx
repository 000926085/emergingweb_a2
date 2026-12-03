'use client'

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { lookupRole } from "@/app/actions";
export default function Greeting() {
  const { data: session, status } = useSession();
  const [role, setRole] = useState<string>("");
  const [loadingRole, setLoadingRole] = useState(false);

  const username = session?.user?.name;

  useEffect(() => {
    if (status === "unauthenticated") {
      setRole("Requester");
      setLoadingRole(false);
      return;
    }

    if (status !== "authenticated" || !username) {
      return;
    }

    let cancelled = false;
    setLoadingRole(true);

    lookupRole(username)
        .then((result) => {
            if (cancelled) return;

            if ("role" in result) {
                setRole(result.role);
            } else {
                console.warn(result.error);
                setRole("Requester");
            }
        })
        .catch(() => {
            if (!cancelled) {
                setRole("Requester");
            }
        })
        .finally(() => {
            if (!cancelled) {
                setLoadingRole(false);
            }
        });
        return () => {
            cancelled = true;
        };
    }, [status, username]);

    const displayedRole =
        status === "loading" || (status === "authenticated" && loadingRole)
            ? "Loading..."
            : role;

    return (
        <div>
            {status === "loading" 
            ? ( <p>Checking session...</p> ) 
            : status === "unauthenticated" 
                ? ( <p>You are not signed in, meaning you are a Requester.</p> ) 
                : ( <p>You are signed in as a: {displayedRole}.</p> )}
        </div>
    )

}