import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  variant?: string | null;
  product_id: number;
  langId: string;
}

interface CartResponse {
  data: CartItem[];
  total_items: number;
  total_price: number;
}

interface CartState {
  cartItems: CartItem[];
  totalItems: number;
  totalPrice: number;
  loading: boolean;
  error: string | null;
}

const initialState: CartState = {
  cartItems: [],
  totalItems: 0,
  totalPrice: 0,
  loading: false,
  error: null,
};

export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (langId: number, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No token found");
      }
      
      const response = await axios.get<CartResponse>("http://localhost:8000/api/shopping/cart", {
        params: { lang_id: langId },
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const addToCart = createAsyncThunk(
  "cart/addToCart",
  async ({ productId, quantity = 1, attributeIds, langId }: {
    productId: number;
    quantity?: number;
    attributeIds?: string[];
    langId: number;
  }, { rejectWithValue, dispatch }) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No token found");
      }
      
      await axios.post(
        "http://localhost:8000/api/shopping/cart",
        {
          product_id: productId,
          quantity,
          lang_id: langId,
          attribute_ids: attributeIds && attributeIds.length > 0 ? attributeIds : undefined,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      toast.success("Đã thêm vào giỏ hàng!");
      
      await dispatch(fetchCart(langId));
      
      return { productId, quantity };
    } catch (error: any) {
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const updateCartQuantity = createAsyncThunk(
  "cart/updateQuantity",
  async ({ id, quantity, langId }: { id: string; quantity: number; langId: number }, { rejectWithValue, dispatch }) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No token found");
      }
      
      await axios.put(
        `http://localhost:8000/api/shopping/cart/${id}`,
        { quantity, lang_id: langId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      await dispatch(fetchCart(langId));
      
      return { id, quantity };
    } catch (error: any) {
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const removeCartItem = createAsyncThunk(
  "cart/removeItem",
  async ({ id, langId }: { id: string; langId: number }, { rejectWithValue, dispatch }) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No token found");
      }
      
      await axios.delete(`http://localhost:8000/api/shopping/cart/${id}`, {
        params: { lang_id: langId },
        headers: { Authorization: `Bearer ${token}` },
      });
      
      toast.success("Xóa sản phẩm thành công!");
      
      await dispatch(fetchCart(langId));
      
      return { id };
    } catch (error: any) {
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCartError: (state) => {
      state.error = null;
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.totalItems = 0;
      state.totalPrice = 0;
    },
    resetCart: (state) => {
      state.cartItems = [];
      state.totalItems = 0;
      state.totalPrice = 0;
      state.loading = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    // fetchCart
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action: PayloadAction<CartResponse>) => {
        state.loading = false;
        state.cartItems = action.payload.data || [];
        state.totalItems = action.payload.total_items || 0;
        state.totalPrice = action.payload.total_price || 0;
      })
      .addCase(fetchCart.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload?.message || "Lỗi tải giỏ hàng";
      })
      
      // addToCart
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(addToCart.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload?.message || "Thêm vào giỏ hàng thất bại";
      })
      
      // updateCartQuantity
      .addCase(updateCartQuantity.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCartQuantity.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateCartQuantity.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload?.message || "Cập nhật số lượng thất bại";
      })
      
      // removeCartItem
      .addCase(removeCartItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeCartItem.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(removeCartItem.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload?.message || "Xóa sản phẩm thất bại";
      });
  },
});

export const { clearCartError, clearCart, resetCart } = cartSlice.actions;
export default cartSlice.reducer;