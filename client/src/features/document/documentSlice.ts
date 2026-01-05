import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';



export interface Document {
  id: number;
  filename: string;
  size: number; // in bytes
  createdAt: string;
  fileUrl?: string; // For easy access if we want
}

interface DocumentState {
  documents: Document[];
  currentDocument: Document | null;
  file: string | null; // Blob URL or base64 for PDF Viewer
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  // View controls
  scale: number;
  numPages: number;
  currentPage: number;
}

const initialState: DocumentState = {
  documents: [],
  currentDocument: null,
  file: null,
  status: 'idle',
  error: null,
  scale: 1,
  numPages: 0,
  currentPage: 1,
};

export const fetchDocuments = createAsyncThunk('documents/fetchDocuments', async () => {
  const res = await api.get('/documents');
  return res.data;
});

export const uploadDocument = createAsyncThunk('documents/uploadDocument', async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  // Content-Type multipart/form-data is handled automatically by axios when passing FormData
  // but we can be explicit if needed. The instance defaults to json, but axios overrides for FormData.
  const res = await api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data;
});

export const fetchDocumentContent = createAsyncThunk('documents/fetchContent', async (id: string, { rejectWithValue }) => {
  try {
    const res = await api.post(`/documents/${id}/rpc/data`);
    if (res.data && res.data.base64) {
      // Convert Base64 to Blob
      const byteCharacters = atob(res.data.base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      return URL.createObjectURL(blob);
    }
    throw new Error("Invalid response format");
  } catch (err: any) {
    return rejectWithValue(err.message);
  }
});

export const fetchDocument = createAsyncThunk('documents/fetchDocument', async (id: string) => {
  const res = await api.get(`/documents/${id}`);
  return res.data;
});

export const deleteDocument = createAsyncThunk('documents/deleteDocument', async (id: number) => {
  await api.delete(`/documents/${id}`);
  return id;
});

const documentSlice = createSlice({
  name: 'document',
  initialState,
  reducers: {
    loadFile: (state, action) => {
      // action.payload could be the blob URL
      state.file = action.payload;
    },
    setNumPages: (state, action) => {
      state.numPages = action.payload;
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    setScale: (state, action) => {
      state.scale = action.payload;
    },
    zoomIn: (state) => {
      state.scale = Math.min(state.scale + 0.1, 3.0);
    },
    zoomOut: (state) => {
      state.scale = Math.max(state.scale - 0.1, 0.5);
    },
    resetZoom: (state) => {
      state.scale = 1;
    },
    selectDocument: (state, action) => {
      state.currentDocument = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchDocuments.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.documents = action.payload;
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to fetch documents';
      })
      // Upload
      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.documents.unshift(action.payload); // Add to top
        state.currentDocument = action.payload;
      })
      // Fetch Content
      .addCase(fetchDocumentContent.fulfilled, (state, action) => {
        state.file = action.payload;
      })
      // Delete
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.documents = state.documents.filter(doc => doc.id !== action.payload);
      })
      // Fetch Single Document
      .addCase(fetchDocument.fulfilled, (state, action) => {
        state.currentDocument = action.payload;
        // Also update the list if it's there
        const index = state.documents.findIndex(d => d.id === action.payload.id);
        if (index !== -1) {
          state.documents[index] = action.payload;
        } else {
          state.documents.push(action.payload);
        }
      });
  },
});

export const { loadFile, setNumPages, setCurrentPage, setScale, zoomIn, zoomOut, resetZoom, selectDocument } = documentSlice.actions;
export default documentSlice.reducer;
