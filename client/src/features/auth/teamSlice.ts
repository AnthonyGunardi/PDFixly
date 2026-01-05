import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

interface TeamState {
  users: any[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: TeamState = {
  users: [],
  status: 'idle',
  error: null
};

export const fetchUsers = createAsyncThunk('team/fetchUsers', async () => {
  const res = await api.get('/users');
  return res.data;
});

export const addUser = createAsyncThunk('team/addUser', async (data: any) => {
  const res = await api.post('/users', data);
  return res.data;
});

export const deleteUser = createAsyncThunk('team/deleteUser', async (id: number) => {
  await api.delete(`/users/${id}`);
  return id;
});

const teamSlice = createSlice({
  name: 'team',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(addUser.fulfilled, (state, action) => {
        state.users.push(action.payload);
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter(u => u.id !== action.payload);
      });
  }
});

export default teamSlice.reducer;
