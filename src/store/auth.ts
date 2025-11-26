import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthDto, NewTokenDto } from "../dto/auth.dto";

type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

interface AuthState {
  user: Nullable<AuthDto>;
}

const emptyUser = (): Nullable<AuthDto> => ({
  id: null,
  name: null,
  role: null,
  phone: null,
  token: null,
  refreshToken: null,
  email: null
});

const initialState: AuthState = {
  user: emptyUser(),
};

const STORAGE_KEY = "user";

function getSavedUser(): Nullable<AuthDto> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyUser();
    const parsed = JSON.parse(raw);
    return parsed;
  } catch (err) {
    console.error("Failed reading saved user from localStorage", err);
    return emptyUser();
  }
}

function updateSavedUser(user: Nullable<AuthDto>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch (err) {
    console.error("Failed saving user to localStorage", err);
  }
}

function removeSavedUser() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error("Failed removing user from localStorage", err);
  }
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<AuthDto>) => {
      state.user = action.payload;
      if (state.user?.token) {
        try {
          updateSavedUser(state.user);
        } catch (err) {
          console.error("Failed to persist user", err);
        }
      }
    },

    setToken: (state, action: PayloadAction<NewTokenDto>) => {
      state.user.token = action.payload.token;
      if (action.payload.refreshToken !== undefined) {
        state.user.refreshToken = action.payload.refreshToken ?? null;
      }
      try {
        updateSavedUser(state.user);
      } catch (err) {
        console.error("Failed to persist token", err);
      }
    },

    removeUser: (state) => {
      state.user = emptyUser();
      try {
        removeSavedUser();
      } catch (err) {
        console.error("Failed to remove saved user", err);
      }
    },

    restoreUser: (state) => {
      try {
        state.user = getSavedUser();
      } catch (err) {
        console.error("Failed to restore user", err);
      }
    },
  },
});

export const { restoreUser, setUser, setToken, removeUser } =
  authSlice.actions;

export default authSlice.reducer;
