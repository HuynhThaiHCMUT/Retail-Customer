import type { ApiError } from '../dto/error.dto'
import type { SerializedError } from '@reduxjs/toolkit'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'

type PossibleError = FetchBaseQueryError | SerializedError | unknown

const handleError = (error: PossibleError): string => {
  if (!error) return ''

  console.error(error)

  if (typeof error === 'object' && error !== null && 'name' in error) {
    const maybeError = error as { name?: string }
    if (maybeError.name === 'AbortError') {
      return 'Không thể kết nối đến máy chủ, vui lòng thử lại sau'
    }
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    'data' in error
  ) {
    const maybeApiError = error as { data?: unknown }
    if (
      typeof maybeApiError.data === 'object' &&
      maybeApiError.data !== null &&
      'message' in maybeApiError.data
    ) {
      return (maybeApiError.data as ApiError).message
    }
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Đã xảy ra lỗi, vui lòng thử lại sau'
}

export default handleError
