import {
  type BaseQueryFn,
  createApi,
  type FetchArgs,
  fetchBaseQuery,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react'
import { Mutex } from 'async-mutex'
import { type RootState } from '../store/store'
import { removeUser, setToken } from '../store/auth.slice'
import { type  AuthDto, type  SignInDto, type  SignUpDto } from '../dto/auth.dto'
import { type ApiError } from '../dto/error.dto'
import {
  type CreateUserDto,
  type UpdateUserDto,
  type UserDto,
} from '../dto/user.dto'
import {
  type CategoryDto,
  type CreateProductDto,
  type GetProductsQueryDto,
  type ProductDto,
  type UpdateProductDto,
} from '../dto/product.dto'
import {
  type CreateOnlineOrderDto,
  type CreatePOSOrderDto,
  type OrderDto,
  type UpdateOrderDto,
} from '../dto/order.dto'
import { ZodObject } from 'zod'
import {
  type ChartQueryDto,
  type ChartItemDto,
  type SummaryQueryDto,
  type SummaryResponseDto,
  type TopSoldItemDto,
} from '../dto/report.dto'

const mutex = new Mutex()

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_PUBLIC_SERVER_HOST,
  timeout: 20000,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.user.token
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    headers.set('Content-Type', 'application/json')
    headers.set('Accept', 'application/json')
    return headers
  },
})

const customQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError,
  { responseSchema?: ZodObject<never, never> }
> = async (args, api, extraOptions) => {
  await mutex.waitForUnlock()
  let result = await baseQuery(args, api, extraOptions)
  // Handle token expiration
  if (
    result.error &&
    result.error.status === 401 &&
    (result.error.data as ApiError).code === 'EXPIRED_TOKEN'
  ) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire()
      result = await baseQuery(
        {
          url: 'auth/refresh',
          method: 'POST',
          body: {
            token: (api.getState() as RootState).auth.user.refreshToken,
            userId: (api.getState() as RootState).auth.user.id,
          },
        },
        api,
        extraOptions
      )
      if (result.data) {
        api.dispatch(setToken(result.data as AuthDto))
        release()
        return await baseQuery(args, api, extraOptions)
      } else {
        release()
        setTimeout(async () => {
          api.dispatch(removeUser())
        }, 3000)
      }
    } else {
      await mutex.waitForUnlock()
      return await baseQuery(args, api, extraOptions)
    }
  }
  if (extraOptions?.responseSchema) {
    const { responseSchema } = extraOptions
    if (result.data) {
      try {
        if (Array.isArray(result.data)) {
          result.data = result.data.map((item) => responseSchema.parse(item))
        } else {
          result.data = responseSchema.parse(result.data)
        }
      } catch (error) {
        console.error('Validation error:', error)
        return {
          error: {
            status: 500,
            data: {
              code: 'INVALID_DATA',
              message: 'Dữ liệu không hợp lệ',
            },
          },
        }
      }
    }
  }
  return result
}

const api = createApi({
  reducerPath: 'api',
  baseQuery: customQuery,

  tagTypes: ['User', 'Product', 'Order'],
  endpoints: (builder) => ({
    signIn: builder.mutation<AuthDto, SignInDto>({
      query: (body) => ({
        url: 'auth/sign-in',
        method: 'POST',
        body,
      }),
    }),
    signUp: builder.mutation<AuthDto, SignUpDto>({
      query: (body) => ({
        url: 'auth/sign-up',
        method: 'POST',
        body,
      }),
    }),
    getUsers: builder.query<UserDto[], void>({
      query: () => 'users',
      providesTags: ['User'],
    }),
    getUser: builder.query<UserDto, string>({
      query: (id) => `users/${id}`,
      providesTags: ['User'],
    }),
    createUser: builder.mutation<UserDto, CreateUserDto>({
      query: (body) => ({
        url: 'users',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['User'],
    }),
    updateUser: builder.mutation<UserDto, UpdateUserDto>({
      query: (body) => ({
        url: `users/${body.id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['User'],
    }),
    deleteUser: builder.mutation<void, string>({
      query: (id) => ({
        url: `users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),
    getProducts: builder.query<ProductDto[], GetProductsQueryDto>({
      query: (params) => ({
        url: 'products',
        params: params,
      }),
      providesTags: ['Product'],
    }),
    getProduct: builder.query<ProductDto, string>({
      query: (id) => `products/${id}`,
      providesTags: ['Product'],
    }),
    createProduct: builder.mutation<ProductDto, CreateProductDto>({
      query: (body) => ({
        url: 'products',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Product'],
    }),
    updateProduct: builder.mutation<ProductDto, UpdateProductDto>({
      query: (body) => ({
        url: `products/${body.id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Product'],
    }),
    deleteProduct: builder.mutation<void, string>({
      query: (id) => ({
        url: `products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Product'],
    }),
    getCategories: builder.query<CategoryDto[], void>({
      query: () => 'categories',
      providesTags: ['Product'],
    }),
    getOrders: builder.query<OrderDto[], void>({
      query: () => 'orders',
      providesTags: ['Order'],
    }),
    getOrder: builder.query<OrderDto, string>({
      query: (id) => `orders/${id}`,
      providesTags: ['Order'],
    }),
    createOnlineOrder: builder.mutation<OrderDto, CreateOnlineOrderDto>({
      query: (body) => ({
        url: 'orders/online',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Order'],
    }),
    createPOSOrder: builder.mutation<OrderDto, CreatePOSOrderDto>({
      query: (body) => ({
        url: 'orders/pos',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Order'],
    }),
    updateOrder: builder.mutation<OrderDto, UpdateOrderDto>({
      query: (body) => ({
        url: `orders/${body.id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Order'],
    }),
    deleteOrder: builder.mutation<void, string>({
      query: (id) => ({
        url: `orders/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Order'],
    }),
    getSummary: builder.query<SummaryResponseDto, SummaryQueryDto>({
      query: (params) => ({
        url: 'reports/summary',
        params,
      }),
    }),
    getChart: builder.query<ChartItemDto[], ChartQueryDto>({
      query: (params) => ({
        url: 'reports/chart',
        params,
      }),
    }),
    getTopSold: builder.query<TopSoldItemDto[], SummaryQueryDto>({
      query: (params) => ({
        url: 'reports/top-sold',
        params,
      }),
    }),
  }),
})

export const {
  useSignInMutation,
  useSignUpMutation,
  useGetUsersQuery,
  useGetUserQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetCategoriesQuery,
  useGetOrdersQuery,
  useGetOrderQuery,
  useCreateOnlineOrderMutation,
  useCreatePOSOrderMutation,
  useUpdateOrderMutation,
  useDeleteOrderMutation,
  useGetSummaryQuery,
  useGetChartQuery,
  useGetTopSoldQuery,
} = api
export default api
