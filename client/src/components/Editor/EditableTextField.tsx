import React, { useEffect, useRef } from 'react';
import { type EditInstruction } from '../../features/editor/editorSlice';

interface EditableTextFieldProps {
  edit: EditInstruction;
  onUpdate: (changes: Partial<EditInstruction>) => void;
  scale: number;
}

export const EditableTextField: React.FC<EditableTextFieldProps> = ({ edit, onUpdate, scale }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus when mounted
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdate({ newText: e.target.value });
  };

  return (
    <input
      ref={inputRef}
      type="text"
      value={edit.newText}
      onChange={handleChange}
      className="w-full h-full outline-none p-0 m-0 border-none"
      style={{
        backgroundColor: edit.backgroundColor || '#ffffff',
        fontSize: `${edit.font.size * scale}px`,
        fontFamily: edit.font.family,
        color: edit.font.color,
        fontWeight: edit.font.weight || 'normal',
        fontStyle: edit.font.style || 'normal',
      }}
    />
  );
};
