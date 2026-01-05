import React from 'react';
import { toScreenRect, type Rect } from '../../utils/coordinates';

export interface SelectableRect {
  rect: Rect;
  text: string;
  originalItem?: any;
}

import { type EditInstruction } from '../../features/editor/editorSlice';
import { EditableTextField } from '../Editor/EditableTextField';

interface OverlayLayerProps {
  scale: number;
  width: number;
  height: number;
  selectableRects?: SelectableRect[];
  edits?: EditInstruction[];
  selectedEditId?: string | null;
  onTextClick?: (item: SelectableRect) => void;
  onEditClick?: (editId: string) => void;
  onEditUpdate?: (id: string, changes: Partial<EditInstruction>) => void;
  testBoxes?: Rect[];
}

export const OverlayLayer: React.FC<OverlayLayerProps> = ({
  scale, width, height, selectableRects = [], edits = [], selectedEditId,
  onTextClick, onEditClick, onEditUpdate, testBoxes = []
}) => {
  return (
    <div
      className="absolute top-0 left-0 pointer-events-none"
      style={{
        width: width,
        height: height,
        zIndex: 10
      }}
    >
      {/* Test Boxes -> Remove later? Keeping for debug now */}
      {testBoxes.map((box, i) => {
        const screenRect = toScreenRect(box, scale);
        return (
          <div
            key={`test-${i}`}
            className="absolute border-2 border-red-500 bg-red-500/20 pointer-events-auto"
            style={{
              left: screenRect.x,
              top: screenRect.y,
              width: screenRect.width,
              height: screenRect.height,
            }}
          />
        );
      })}

      {/* Selectable Text Rects (Interactive Layer) */}
      {selectableRects.map((item, i) => (
        <div
          key={`text-${i}`}
          className="absolute hover:bg-blue-300/30 cursor-pointer pointer-events-auto transition-colors z-20"
          style={{
            left: item.rect.x,
            top: item.rect.y,
            width: item.rect.width,
            height: item.rect.height,
          }}
          onClick={() => onTextClick?.(item)}
          title={item.text}
        />
      ))}

      {/* Active Edits (Visual Masking + Content) */}
      {edits.map((edit) => {
        const screenRect = toScreenRect(edit.bbox, scale);
        const isSelected = edit.id === selectedEditId;

        return (
          <div
            key={edit.id}
            className={`absolute pointer-events-auto z-30 ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
            style={{
              left: screenRect.x,
              top: screenRect.y,
              width: screenRect.width,
              height: screenRect.height,
              backgroundColor: edit.backgroundColor || '#ffffff',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center'
            }}
            onClick={(e) => {
              e.stopPropagation();
              onEditClick?.(edit.id);
            }}
          >
            {isSelected ? (
              <EditableTextField
                edit={edit}
                scale={scale}
                onUpdate={(changes) => onEditUpdate?.(edit.id, changes)}
              />
            ) : (
              <span style={{
                fontSize: `${edit.font.size * scale}px`,
                fontFamily: edit.font.family,
                color: edit.font.color,
                fontWeight: edit.font.weight || 'normal',
                fontStyle: edit.font.style || 'normal',
                whiteSpace: 'nowrap',
                lineHeight: 1
              }}>
                {edit.newText}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};
