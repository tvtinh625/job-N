import api from "./api";

export interface IProject {
  id: number;
  title: string;
  proposer_name: string;
  email: string;
  field: string;
  expected_start?: string;
  expected_end?: string;
  status: string;
  members?: IProjectMember[];
  attachments?: IProjectAttachment[]
}
export interface IProjectMember {
  id?: number;
  project_id: number;
  name: string;
  role?: string;
  email?: string
}

export interface IProjectAttachment {
  id?: number;
  project_id: number;
  file_name: string;
  file_url: string
}

export const submitProject = (formData: FormData) => {
  return api.post("/projects/submit", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const adminGetProjects = () => {
  return api.get<{ projects: IProject[] }>("/admin/projects");
};

export const getProjectById = (id: number) => {
  return api.get<{ project: IProject }>(`/admin/projects/${id}`);
};

export const updateProject = (id: number, data: Partial<IProject>) => {
  return api.put(`/admin/projects/${id}`, data);
};
