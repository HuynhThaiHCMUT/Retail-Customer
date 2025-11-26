import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./auth";
import orderReducer from "./order";
import api from "../services/api";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    order: orderReducer,
    [api.reducerPath]: api.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
