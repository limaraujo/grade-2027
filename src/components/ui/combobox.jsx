import React from "react";
import { Combobox } from "@base-ui/react/combobox";

export function ComboboxSelect({ options, value, onChange, disabled = false, placeholder = "Selecione...", className = "", "aria-label": ariaLabel }) {
  const items = options.map(([optionValue, label]) => ({ value: String(optionValue), label }));
  const selected = items.find(item => item.value === String(value)) ?? null;

  return <Combobox.Root
    items={items}
    value={selected}
    onValueChange={item => onChange(item?.value ?? "")}
    isItemEqualToValue={(a, b) => a?.value === b?.value}
    itemToStringLabel={item => item?.label ?? ""}
    disabled={disabled}
    autoHighlight
  >
    <div className={`combobox-control ${className}`}>
      <Combobox.Input className="combobox-input" placeholder={placeholder} aria-label={ariaLabel} />
      <Combobox.Trigger className="combobox-trigger" aria-label="Abrir opções"><span aria-hidden="true">▾</span></Combobox.Trigger>
    </div>
    <Combobox.Portal>
      <Combobox.Positioner className="combobox-positioner" sideOffset={4}>
        <Combobox.Popup className="combobox-popup">
          <Combobox.Empty className="combobox-empty">Nenhuma opção encontrada.</Combobox.Empty>
          <Combobox.List className="combobox-list">
            {item => <Combobox.Item key={item.value} value={item} className="combobox-item">{item.label}</Combobox.Item>}
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  </Combobox.Root>;
}
