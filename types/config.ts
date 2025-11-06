export interface ProjectMapping {
  localName: string;
  linearProjectId: string;
}

export interface OptionMapping {
  localValue: string;
  linearValueId: string;
}

export interface Config {
  apiKey: string;
  teamId: string;
  projectMappings: ProjectMapping[];
  issueTypeMappings: OptionMapping[];
  statusMappings: OptionMapping[];
  priorityMappings: OptionMapping[];
}

export const defaultConfig: Config = {
  apiKey: "",
  teamId: "",
  projectMappings: [],
  issueTypeMappings: [],
  statusMappings: [],
  priorityMappings: [],
};


