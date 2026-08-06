import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { filterSuggestions } from "../services/colombiaGeodata";

interface ComboboxInputProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  error?: boolean;
}

/**
 * Componente UI de autocompletado y menú desplegable para entradas de texto.
 * Permite seleccionar una opción sugerida o escribir un texto personalizado libremente.
 */
export function ComboboxInput({
  value,
  onChange,
  options,
  placeholder = "Seleccionar o escribir...",
  disabled = false,
  className = "",
  error = false,
}: ComboboxInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredOptions = filterSuggestions(value, options, 20);

  // Cerrar desplegable si se hace click fuera
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectOption = (opt: string) => {
    onChange(opt);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(0);
      } else {
        setHighlightedIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        );
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (isOpen) {
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
      }
    } else if (e.key === "Enter") {
      if (isOpen && highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
        e.preventDefault();
        handleSelectOption(filteredOptions[highlightedIndex]);
      } else {
        setIsOpen(false);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          type="text"
          disabled={disabled}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (!isOpen) setIsOpen(true);
            setHighlightedIndex(-1);
          }}
          onFocus={() => {
            if (!disabled) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full bg-white border px-3 py-2 text-sm text-[#0B1F3A] placeholder-[#9CA3AF] focus:outline-none transition-colors pr-8 ${
            error
              ? "border-red-500 focus:border-red-600"
              : "border-[#E8E4DB] focus:border-[#0B1F3A]"
          } ${disabled ? "bg-gray-100 cursor-not-allowed text-gray-500" : ""}`}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => {
            if (!disabled) {
              setIsOpen((prev) => !prev);
              if (!isOpen) inputRef.current?.focus();
            }
          }}
          className="absolute right-2 text-[#6B7280] hover:text-[#0B1F3A] p-1 disabled:opacity-50"
          aria-label="Abrir opciones"
        >
          <ChevronDown size={15} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Menú desplegable */}
      {isOpen && !disabled && (
        <ul className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto bg-white border border-[#E8E4DB] shadow-lg rounded-none py-1 text-sm">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => {
              const isSelected = option.toLowerCase() === value.trim().toLowerCase();
              const isHighlighted = index === highlightedIndex;

              return (
                <li
                  key={`${option}-${index}`}
                  onClick={() => handleSelectOption(option)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  className={`px-3 py-2 cursor-pointer flex items-center justify-between transition-colors ${
                    isHighlighted ? "bg-[#F0EDE6] text-[#0B1F3A]" : "text-[#1F2937]"
                  } ${isSelected ? "font-semibold bg-[#F8F7F4]" : ""}`}
                >
                  <span>{option}</span>
                  {isSelected && <Check size={14} className="text-[#C9A84C]" />}
                </li>
              );
            })
          ) : (
            <li className="px-3 py-2 text-[#9CA3AF] text-xs italic">
              Sin coincidencias. Puedes usar "{value}" como valor personalizado.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
