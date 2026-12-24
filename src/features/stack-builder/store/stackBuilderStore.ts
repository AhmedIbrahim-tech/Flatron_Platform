import { create } from "zustand";
import { toast } from "sonner";
import type {
  ProjectType,
  BackendPresentation,
  BackendArchitecture,
  BackendOrm,
  BackendDatabase,
  BackendAuth,
  BackendMapping,
  BackendLogging,
  FrontendFramework,
  FrontendTooling,
  FrontendLanguage,
  FrontendStyling,
  FrontendState,
  FrontendHttpClient,
  FrontendForms,
  FrontendUi,
  PackageManager,
  BackendConfiguration,
  FrontendConfiguration,
  StackConfiguration,
  ValidationResult,
} from "../types";
import {
  reconcileStack,
  validateCompleteStack,
} from "../capabilities";
import { STACK_PRESETS, getPresetConfig } from "../presets";

interface StackBuilderState {
  config: StackConfiguration;
  validation: ValidationResult;
  activeInspectorTab: "tree" | "config" | "cli";
  expandedSections: {
    project: boolean;
    backend: boolean;
    frontend: boolean;
    tooling: boolean;
    advanced?: boolean;
  };

  // Actions
  setProjectType: (type: ProjectType) => void;
  setProjectName: (name: string) => void;
  setBackendPresentation: (presentation: BackendPresentation) => void;
  setBackendArchitecture: (architecture: BackendArchitecture) => void;
  setBackendOrm: (orm: BackendOrm) => void;
  setBackendDatabase: (db: BackendDatabase) => void;
  setBackendAuth: (auth: BackendAuth) => void;
  setBackendMapping: (mapping: BackendMapping) => void;
  setBackendLogging: (logging: BackendLogging) => void;
  toggleSignalR: () => void;
  toggleHangfire: () => void;
  toggleSwagger: () => void;
  toggleHealthChecks: () => void;

  setFrontendFramework: (framework: FrontendFramework) => void;
  setFrontendTooling: (tooling: FrontendTooling) => void;
  setFrontendLanguage: (language: FrontendLanguage) => void;
  setFrontendStyling: (styling: FrontendStyling) => void;
  setFrontendState: (state: FrontendState) => void;
  setFrontendHttpClient: (httpClient: FrontendHttpClient) => void;
  setFrontendForms: (forms: FrontendForms) => void;
  setFrontendUi: (ui: FrontendUi) => void;
  toggleFrontendI18n: () => void;

  setPackageManager: (pm: PackageManager) => void;
  setActiveInspectorTab: (tab: "tree" | "config" | "cli") => void;
  toggleSectionExpanded: (
    section: "project" | "backend" | "frontend" | "tooling" | "advanced",
  ) => void;
  applyPreset: (presetId: string) => void;
}

const initialConfig: StackConfiguration = STACK_PRESETS["fullstack-react"].config;

export const useStackBuilderStore = create<StackBuilderState>((set, get) => {
  /**
   * Every change goes through the same reconciliation, so no action can leave a
   * stack the CLI rejects, and the user is told about each dependent change.
   */
  const apply = (raw: StackConfiguration) => {
    const { config, adjustments } = reconcileStack(raw);
    if (adjustments.length > 0) {
      toast.info("Adjusted options to keep the stack valid.", {
        description: adjustments.join(" · "),
        duration: 4500,
      });
    }
    set({ config, validation: validateCompleteStack(config) });
  };
  const updateProject = (patch: Partial<StackConfiguration>) =>
    apply({ ...get().config, ...patch });
  const updateBackend = (patch: Partial<BackendConfiguration>) =>
    updateProject({ backend: { ...get().config.backend, ...patch } });
  const updateFrontend = (patch: Partial<FrontendConfiguration>) =>
    updateProject({ frontend: { ...get().config.frontend, ...patch } });

  return {
    config: initialConfig,
    validation: validateCompleteStack(initialConfig),
    activeInspectorTab: "tree",
    expandedSections: {
      project: true,
      backend: true,
      frontend: true,
      tooling: true,
      advanced: false,
    },

    setProjectType: (projectType) => updateProject({ projectType }),
    setProjectName: (projectName) => updateProject({ projectName }),
    setPackageManager: (packageManager) => updateProject({ packageManager }),

    setBackendPresentation: (presentation) => updateBackend({ presentation }),
    setBackendArchitecture: (architecture) => updateBackend({ architecture }),
    setBackendOrm: (orm) => updateBackend({ orm }),
    setBackendDatabase: (database) => updateBackend({ database }),
    setBackendAuth: (auth) => updateBackend({ auth }),
    setBackendMapping: (mapping) => updateBackend({ mapping }),
    setBackendLogging: (logging) => updateBackend({ logging }),
    toggleSignalR: () =>
      updateBackend({ signalR: !get().config.backend.signalR }),
    toggleHangfire: () =>
      updateBackend({ hangfire: !get().config.backend.hangfire }),
    toggleSwagger: () =>
      updateBackend({ swagger: get().config.backend.swagger === false }),
    toggleHealthChecks: () =>
      updateBackend({
        healthChecks: get().config.backend.healthChecks === false,
      }),

    setFrontendFramework: (framework) => updateFrontend({ framework }),
    setFrontendTooling: (tooling) => updateFrontend({ tooling }),
    setFrontendLanguage: (language) => updateFrontend({ language }),
    setFrontendStyling: (styling) => updateFrontend({ styling }),
    setFrontendState: (state) => updateFrontend({ state }),
    setFrontendHttpClient: (httpClient) => updateFrontend({ httpClient }),
    setFrontendForms: (forms) => updateFrontend({ forms }),
    setFrontendUi: (ui) => updateFrontend({ ui }),
    toggleFrontendI18n: () =>
      updateFrontend({ includeI18n: !get().config.frontend.includeI18n }),

    setActiveInspectorTab: (tab) => set({ activeInspectorTab: tab }),

    toggleSectionExpanded: (section) =>
      set((state) => ({
        expandedSections: {
          ...state.expandedSections,
          [section]: !state.expandedSections[section],
        },
      })),

    applyPreset: (presetId) => {
      const presetConfig = getPresetConfig(presetId);
      if (presetConfig) apply(presetConfig);
    },
  };
});
