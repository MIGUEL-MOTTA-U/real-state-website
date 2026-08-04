import { useEffect, useState } from "react";
import { fetchProfileUserShared, toAgentProfile, type AgentProfile } from "../services/profile";

interface AgentProfileState {
  profile: AgentProfile;
  loading: boolean;
}

/**
 * Carga el perfil del agente (Aura por defecto, o VITE_PROFILE_USER_ID si se
 * define). Expone loading para que las vistas públicas eviten pintar fallbacks
 * antes de tener los datos reales del perfil.
 */
export function useAgentProfileState(): AgentProfileState {
  const [state, setState] = useState<AgentProfileState>(() => ({
    profile: toAgentProfile(null),
    loading: true,
  }));

  useEffect(() => {
    let cancelled = false;
    fetchProfileUserShared()
      .then((user) => {
        if (!cancelled) {
          setState({ profile: toAgentProfile(user), loading: false });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState((current) => ({ ...current, loading: false }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

export function useAgentProfile(): AgentProfile {
  return useAgentProfileState().profile;
}
