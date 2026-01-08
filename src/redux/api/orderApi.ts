// src/redux/api/orderApi.ts
import { baseApi } from "./baseApi";

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    addOrder: builder.mutation({
      query: (credentials) => ({
        url: "/orders",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: ["Order"],
    }),
    updateOrder: builder.mutation({
      query: ({ credentials, id }) => ({
        url: `/orders/${id}`,
        method: "PATCH",
        body: credentials,
      }),
      invalidatesTags: ["Order"],
    }),
    orders: builder.query({
      query: ({ page, limit, status }: { page: number; limit: number; status?: string }) => ({
        url: `/orders?page=${page}&limit=${limit}${status ? `&status=${status}` : ''}`,
        method: "GET",
      }),
      providesTags: ["Order"], // Fixed: was "Moderator" before
    }),
    getOrder: builder.query({
      query: (id) => ({
        url: `/orders/${id}`,
        method: "GET",
      }),
      providesTags: ["Order"],
    }),
    deleteOrder: builder.mutation({
      query: (id) => ({
        url: `/orders/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Order"],
    }),
  }),
});

export const {
  useAddOrderMutation,
  useOrdersQuery,
  useGetOrderQuery,
  useDeleteOrderMutation,
  useUpdateOrderMutation,
} = orderApi;