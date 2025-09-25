import { configureStore } from '@reduxjs/toolkit';

// Simple reducer
const initialState = {
  user: null,
  products: [],
  loading: false
};

function appReducer(state = initialState, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_PRODUCTS':
      return { ...state, products: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
}

export const store = configureStore({
  reducer: {
    app: appReducer
  }
});
