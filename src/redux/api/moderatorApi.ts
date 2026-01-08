import { baseApi } from "./baseApi";

export const moderatorApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    addModerator: builder.mutation({
      query: (credentials) => ({
        url: "/moderators",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: ["Moderator"],
    }),
moderators: builder.query({
      query: ({page,limit}) => ({
        url: `/moderators?page=${page}&limit=${limit}`,
        method: "GET",
      }),
      providesTags: ["Moderator"],
    }),
getModerator: builder.query({
      query: (id) => ({
        url: `/moderators/${id}`,
        method: "GET",
      }),
      providesTags: ["Moderator"],
    }),
getModeratorOrder: builder.query({
      query: ({id,page,limit}) => ({
        url: `/moderators/${id}/orders?page=${page}&limit=${limit}`,
        method: "GET",
      }),
      providesTags: ["Moderator"],
    }),
    deleteModerator: builder.mutation({
      query: (id) => ({
        url: `/moderators/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Moderator"],
    }),

   
  }),
});

export const {
    useAddModeratorMutation,
    useModeratorsQuery,
    useGetModeratorQuery,
    useGetModeratorOrderQuery,
    useDeleteModeratorMutation

} = moderatorApi;
