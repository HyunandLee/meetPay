import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabaseClient";

type StudentProfile = {
  id: string;
  name: string;
  university: string;
  faculty: string;
  grade: string;
  skills: string;
  about: string;
  wallet_address: string;
  icon_url: string;
};

type ProfileState = {
  profile: StudentProfile | null;
  loading: boolean;
  error: string | null;
};

export function useStudentProfile(userId: string | null, authReady: boolean, authError: string | null, retryCount: number) {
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
          .from("student_profiles")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .maybeSingle();

        if (error) {
          console.warn("failed to load student profile", error);
          setState({
            profile: null,
            loading: false,
            error: "学生プロフィールの取得に失敗しました。通信状況を確認して再読み込みしてください。",
          });
          return;
        }

        setState({
          profile: data ?? null,
          loading: false,
          error: null,
        });
      } catch (err) {
        console.warn("unexpected error while loading student profile", err);
        setState({
          profile: null,
          loading: false,
          error: "学生プロフィールの取得中にエラーが発生しました。再読み込みしてください。",
        });
      }
    }

    loadProfile();
  }, [authError, authReady, retryCount, userId]);

  return state;
}
