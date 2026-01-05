import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface EditInstruction {
  id: string;
  page: number;
  bbox: { x: number; y: number; width: number; height: number };
  originalText: string;
  newText: string;
  font: {
    family: string;
    size: number;
    color: string;
    weight: string; // 'normal' | 'bold'
    style: string;  // 'normal' | 'italic'
  };
  backgroundColor?: string;
  overflowMode: 'clip' | 'scale' | 'grow';
  source: 'pdf' | 'ocr';
}

// SelectableRect for persistence (OCR results)
export interface SerializedSelectableRect {
  rect: { x: number; y: number; width: number; height: number };
  text: string;
  confidence?: number;
}

// OCR Request State
interface OCRRequest {
  page: number;
  status: 'idle' | 'pending' | 'processing' | 'error';
  error?: string;
}

// History state wrapper
interface EditorState {
  past: Array<Record<string, EditInstruction>>;
  edits: Record<string, EditInstruction>; // Present
  future: Array<Record<string, EditInstruction>>;
  selectedEditId: string | null;
  // OCR additions
  ocrData: Record<number, SerializedSelectableRect[]>; // Page -> Rects
  ocrRequest: OCRRequest;
}

const initialState: EditorState = {
  past: [],
  edits: {},
  future: [],
  selectedEditId: null,
  ocrData: {},
  ocrRequest: { page: -1, status: 'idle' }
};

const pushHistory = (state: EditorState) => {
  state.past.push({ ...state.edits });
  state.future = [];
  // Limit history size?
  if (state.past.length > 50) state.past.shift();
};

export const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    addEdit: (state, action: PayloadAction<EditInstruction>) => {
      pushHistory(state);
      state.edits[action.payload.id] = action.payload;
    },
    updateEdit: (state, action: PayloadAction<{ id: string; changes: Partial<EditInstruction> }>) => {
      // Basic diff check could optimize history pushing
      pushHistory(state);
      const { id, changes } = action.payload;
      if (state.edits[id]) {
        state.edits[id] = { ...state.edits[id], ...changes };
      }
    },
    removeEdit: (state, action: PayloadAction<string>) => {
      pushHistory(state);
      delete state.edits[action.payload];
      if (state.selectedEditId === action.payload) {
        state.selectedEditId = null;
      }
    },
    selectEdit: (state, action: PayloadAction<string | null>) => {
      // Selection changes do NOT push to history
      state.selectedEditId = action.payload;
    },
    undo: (state) => {
      if (state.past.length > 0) {
        const previous = state.past.pop();
        state.future.push({ ...state.edits });
        if (previous) state.edits = previous;
      }
    },
    redo: (state) => {
      if (state.future.length > 0) {
        const next = state.future.pop();
        state.past.push({ ...state.edits });
        if (next) state.edits = next;
      }
    },
    // OCR Actions
    requestOCR: (state, action: PayloadAction<number>) => {
      state.ocrRequest = { page: action.payload, status: 'pending' };
    },
    setOCRStatus: (state, action: PayloadAction<{ status: OCRRequest['status']; error?: string }>) => {
      state.ocrRequest.status = action.payload.status;
      if (action.payload.error) state.ocrRequest.error = action.payload.error;
    },
    saveOCRData: (state, action: PayloadAction<{ page: number; rects: SerializedSelectableRect[] }>) => {
      state.ocrData[action.payload.page] = action.payload.rects;
    }
  },
});

export const { addEdit, updateEdit, removeEdit, selectEdit, undo, redo, requestOCR, setOCRStatus, saveOCRData } = editorSlice.actions;

export default editorSlice.reducer;
