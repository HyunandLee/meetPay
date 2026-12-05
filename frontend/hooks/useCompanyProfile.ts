import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabaseClient";

type CompanyProfile = {
  id: string;
  company_name: string;
  contact_name: string;
  description: string;
  industry: string;
  wallet_address: string;
  logo_url: string;
  seeking_people: string;
  average_salary: number | null;
  average_age: number | null;
  strengths: string;
  benefits: string;
};

type ProfileState = {
  profile: CompanyProfile | null;
  loading: boolean;
  error: string | null;
};

export function useCompanyProfile(userId: string | null, authReady: boolean, authError: string | null, retryCount: number) {
  const [state, setState] = useState<ProfileState>({
    profile: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!authReady || authError) {
      setState({ profile: null, loading: false, error: null });
      return;
    }

    async function loadProfile() {
      setState((prev) => ({ ...prev, error: null, loading: true }));

      if (!userId) {
        setState({ profile: null, loading: false, error: null });
        return;
      }

      try {
        const { data, error } = await supabase
          .from("company_profiles")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .maybeSingle();

        if (error) {
          console.warn("failed to load company profile", error);
          setState({
            profile: null,
            loading: false,
            error: "企業プロフィールの取得に失敗しました。通信状況を確認し、再度お試しください。",
          });
          return;
        }

        setState({
          profile: data ?? null,
          loading: false,
          error: null,
        });
      } catch (err) {
        console.warn("unexpected error while loading company profile", err);
        setState({
          profile: null,
          loading: false,
          error: "企業プロフィールの取得中にエラーが発生しました。再読み込みしてください。",
        });
      }
    }

    loadProfile();
  }, [authError, authReady, retryCount, userId]);

  return state;
}
