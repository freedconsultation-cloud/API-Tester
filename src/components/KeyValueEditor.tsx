import React from 'react';
import { KeyValue } from '../types';
import { nanoid } from '../utils';

interface Props {
  items: KeyValue[];
  onChange: (items: KeyValue[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
}

export default function KeyValueEditor({ items, onChange, keyPlaceholder = 'key', valuePlaceholder = 'value' }: Props) {
  const update = (id: string, patch: Partial<KeyValue>) => {
    onChange(items.map(i => i.id === id ? { ...i, ...patch } : i));
  };

  const remove = (id: string) => {
    onChange(items.filter(i => i.id !== id));
  };

  const add = () => {
    onChange([...items, { id: nanoid(), key: '', value: '', enabled: true }]);
  };

  return (
    <div className="kv-editor">
      {items.map(item => (
        <div key={item.id} className="kv-row">
          <input
            type="checkbox"
            checked={item.enabled}
            onChange={e => update(item.id, { enabled: e.target.checked })}
            className="kv-check"
          />
          <input
            className="kv-input"
            placeholder={keyPlaceholder}
            value={item.key}
            onChange={e => update(item.id, { key: e.target.value })}
          />
          <span className="kv-sep">:</span>
          <input
            className="kv-input kv-value"
            placeholder={valuePlaceholder}
            value={item.value}
            onChange={e => update(item.id, { value: e.target.value })}
          />
          <button className="kv-delete" onClick={() => remove(item.id)}>×</button>
        </div>
      ))}
      <button className="kv-add" onClick={add}>+ Add</button>
    </div>
  );
}
