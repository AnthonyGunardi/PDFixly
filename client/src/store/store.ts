import { configureStore } from '@reduxjs/toolkit';
import documentReducer from '../features/document/documentSlice';
import editorReducer from '../features/editor/editorSlice';
import authReducer from '../features/auth/authSlice';
import teamReducer from '../features/auth/teamSlice';

export const store = configureStore({
  reducer: {
    document: documentReducer,
    editor: editorReducer,
    auth: authReducer,
    team: teamReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
