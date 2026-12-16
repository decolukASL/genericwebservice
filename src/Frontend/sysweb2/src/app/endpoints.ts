const endpointsForAll = {
  authentication: {
    login: "api/auth/login",
    logout: "api/auth/logout",
    heartbeat: "api/auth/heartbeat",
    info: "api/auth/info",
  },
  system: {
    noncred: "api/dal/retrieve_non_cred",
    cred: "api/dal/retrieve",
    generateFile: "api/dal/generateFile",  },
} as const;


export function getEndpoints(subsystem?: string) {
  return endpointsForAll;
}
