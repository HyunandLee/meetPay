import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabaseClient";

type AuthState = {
  userId: string | null;
  authReady: boolean;
  authError: string | null;
};

export function useAuth(retryCount: number = 0) {
  const [state, setState] = useState<AuthState>({
    userId: null,
    authReady: false,
    authError: null,
  });

  useEffect(() => {
    let isMounted = true;

    async function resolveSession() {
      setState((prev) => ({ ...prev, authError: null }));

      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (!isMounted) return;
      
      if (sessionError) {
        setState({
          userId: null,
          authReady: true,
          authError: "ログイン情報の取得に失敗しました。通信状況を確認して再読み込みしてください。",
        });
        return;
      }

      const sessionUser = sessionData.session?.user ?? null;
      if (sessionUser) {
        setState({
          userId: sessionUser.id,
          authReady: true,
          authError: null,
        });
        return;
      }

      const { data, error } = await supabase.auth.getUser();
      if (!isMounted) return;
      
      if (error) {
        setState({
          userId: null,
          authReady: true,
          authError: "ログイン情報の取得に失敗しました。通信状況を確認して再読み込みしてください。",
        });
        return;
      }

      setState({
        userId: data.user?.id ?? null,
        authReady: true,
        authError: null,
      });
    }

    resolveSession();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setState({
        userId: session?.user?.id ?? null,
        authReady: true,
        authError: null,
      });
    });

    return () => {
      isMounted = false;
      data.subscription.unsubscribe();
    };
  }, [retryCount]);

  return state;
}
