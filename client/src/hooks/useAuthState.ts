import { useState, useEffect } from "react";

export function useAuthState() {
  const [authState, setAuthState] = useState<{ userId: string; username: string } | null | undefined>(() => {
    const userId = localStorage.getItem("chatUserId");
    const username = localStorage.getItem("chatUsername");
    return userId && username ? undefined : null;
  });

  useEffect(() => {
    const validateSession = async () => {
      const userId = localStorage.getItem("chatUserId");
      const username = localStorage.getItem("chatUsername");
      
      if (!userId || !username) {
        setAuthState(null);
        return;
      }

      try {
        const response = await fetch("/api/auth/validate", {
          credentials: "include",
        });

        if (response.ok) {
          const data = await response.json();
          setAuthState({ userId: data.user.id, username: data.user.username });
        } else {
          localStorage.removeItem("chatUserId");
          localStorage.removeItem("chatUsername");
          sessionStorage.removeItem("authToken");
          setAuthState(null);
        }
      } catch (error) {
        console.error("Session validation error:", error);
        localStorage.removeItem("chatUserId");
        localStorage.removeItem("chatUsername");
        sessionStorage.removeItem("authToken");
        setAuthState(null);
      }
    };

    validateSession();

    const checkAuth = () => {
      const userId = localStorage.getItem("chatUserId");
      const username = localStorage.getItem("chatUsername");
      const newState = userId && username ? { userId, username } : null;
      
      setAuthState(prev => {
        if (prev === undefined) return prev;
        
        if (!prev && newState) {
          return newState;
        }
        if (prev && !newState) {
          return null;
        }
        if (prev && newState && (prev.userId !== newState.userId || prev.username !== newState.username)) {
          return newState;
        }
        return prev;
      });
    };

    const interval = setInterval(checkAuth, 500);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "chatUserId" || e.key === "chatUsername") {
        checkAuth();
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return authState;
}
