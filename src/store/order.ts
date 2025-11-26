import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface OrderProductItemDto {
  id: string
  name: string
  quantity: number
  unit: string
  price: number
  total: number
}

interface OrderState {
  items: OrderProductItemDto[]
  total: number
}

const STORAGE_KEY = "order";

const initialState: OrderState = getSavedOrder();

function getSavedOrder(): OrderState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    console.log(raw)
    if (!raw) return { items: [], total: 0 };
    const parsed = JSON.parse(raw);
    return parsed;
  } catch (err) {
    console.error("Failed reading saved Order from localStorage", err);
    return { items: [], total: 0 };
  }
}

function updateSavedOrder(Order: OrderState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Order));
  } catch (err) {
    console.error("Failed saving Order to localStorage", err);
  }
}

function removeSavedOrder() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error("Failed removing Order from localStorage", err);
  }
}

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<OrderProductItemDto>) => {
      const existing = state.items.find(
        (i) => i.id === action.payload.id && i.unit === action.payload.unit
      )
      if (existing) {
        existing.quantity += action.payload.quantity
        existing.total = existing.price * existing.quantity
      } else {
        state.items.push(action.payload)
      }
      state.total = state.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      )
      updateSavedOrder(state);
    },
    removeItem: (
      state,
      action: PayloadAction<{ id: string; unit: string }>
    ) => {
      state.items = state.items.filter(
        (i) => !(i.id === action.payload.id && i.unit === action.payload.unit)
      )
      state.total = state.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      )
      updateSavedOrder(state);
    },
    updateQuantity: (
      state,
      action: PayloadAction<{ id: string; unit?: string; delta: number }>
    ) => {
      const item = state.items.find(
        (i) => i.id === action.payload.id && i.unit === action.payload.unit
      )
      if (item) {
        item.quantity = Math.max(1, item.quantity + action.payload.delta)
        item.total = item.price * item.quantity
        // Update total price of the order
        state.total = state.items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        )
        updateSavedOrder(state);
      }
    },
    updateUnit: (
      state,
      action: PayloadAction<{
        id: string
        oldUnit: string
        newUnit: string
        price: number
      }>
    ) => {
      const item = state.items.find(
        (i) => i.id === action.payload.id && i.unit === action.payload.oldUnit
      )
      if (item) {
        item.unit = action.payload.newUnit
        item.price = action.payload.price
        item.total = item.price * item.quantity
        // Update total price of the order
        state.total = state.items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        )
        updateSavedOrder(state);
      }
    },
    clearOrder: (state) => {
      state.items = []
      state.total = 0
      removeSavedOrder();
    },
  },
})

export const { addItem, removeItem, updateQuantity, updateUnit, clearOrder } =
  orderSlice.actions
export default orderSlice.reducer
