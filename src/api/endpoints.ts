export const ENDPOINTS = {
  auth: {
    login: "/auth/login",
    refresh: "/auth/refresh",
    me: "/auth/me",
  },

  staff: {
    /* 
      Not sure where to place this one, curious if it's even necessary, since the geojson already has buildings defined.
      Is there ever a reason to get a list of buildings when all tickets will have a building number set, and therefore
      finding it on the map is guaranteed?
    */
    listBuildings: "/staff/buildings",

    listUsers: "/staff/users",
  },

  rooms: {
    public: {
      search: "/rooms",
      get: (token: string) => `/rooms/${token}`,
      reportIssue: (token: string) => `/rooms/${token}/issues`,
    },

    staff: {
      list: "/staff/rooms",
      create: "/staff/rooms",
      update: (id: number) => `/staff/rooms/${id}`,
      delete: (id: number) => `/staff/rooms/${id}`,
      getQr: (id: number) => `/staff/rooms/${id}/qr`,
    },
  },

  issues: {
    public: {
      report: (token: string) => `/rooms/${token}/issues`,
      track: (token: string) => `/reports/${token}`,
      uploadPhoto: (token: string) => `/reports/${token}/photos`,
    },

    staff: {
      list: "/issues",
      get: (id: number) => `/issues/${id}`,
      update: (id: number) => `/issues/${id}`,
      addNote: (id: number) => `/issues/${id}/notes`,
      claim: (id: number) => `/issues/${id}/claim`,
      getPhoto: (issueId: number, photoId: number) =>
        `/issues/${issueId}/photos/${photoId}`,
    },
  },
} as const;
