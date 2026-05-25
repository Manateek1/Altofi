import React, { useLayoutEffect, useRef } from "react";

/** Inputs with sticky focus:
 *  - We record which field is active + caret positions
 *  - After every render, we re-focus that field and restore the caret
 *  - Prevents the "kicked out of the box on each keystroke" issue
 */
export default function Inputs({ values, setField, activeField, selection, onFocusField, errors = {}, readOnly = false, areaLabel = "Square Feet" }) {
  // single ref map for all inputs
  const refs = useRef({});

  // After every render, if a field is marked active, focus it and restore caret.
  useLayoutEffect(() => {
    if (!activeField) return;
    const el = refs.current[activeField];
    if (!el) return;

    // Focus if needed
    if (document.activeElement !== el) {
      el.focus({ preventScroll: true });
    }
    // Restore caret if we have it
    const { start, end } = selection || {};
    if (typeof start === "number" && typeof end === "number") {
      try { el.setSelectionRange(start, end); } catch {}
    }
  });

  const renderError = (key) => (errors?.[key] ? <div className="errorInline">{errors[key]}</div> : null);

  // unified onChange that records caret too
  const onChange = (key) => (e) => {
    const { value, selectionStart, selectionEnd } = e.target;
    setField(key, value, selectionStart, selectionEnd);
  };
  const onFocus = (key) => () => onFocusField(key);
  const renderField = ({ key, label, inputMode = "numeric", placeholder = "" }) => (
    <label className="inputField" key={key}>
      <span className="label">{label}</span>
      <input
        ref={(el) => (refs.current[key] = el)}
        data-field={key}
        className="inputSm mono inputTight"
        type="text"
        inputMode={inputMode}
        value={values[key]}
        onChange={onChange(key)}
        onFocus={onFocus(key)}
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        disabled={readOnly}
      />
      {renderError(key)}
    </label>
  );

  return (
    <form className="inputSections" onSubmit={(e) => e.preventDefault()} noValidate>
      <section className="inputSection">
        <div className="inputSectionTitle">Property</div>
        <div className="inputGrid inputGridThree">
          {renderField({ key: "beds", label: "Beds" })}
          {renderField({ key: "baths", label: "Baths", inputMode: "decimal" })}
          {renderField({ key: "sqft", label: areaLabel })}
        </div>
      </section>

      <section className="inputSection">
        <div className="inputSectionTitle">Rental income</div>
        <div className="inputGrid inputGridThree">
          {renderField({ key: "targetRent", label: "Monthly rent", placeholder: "e.g., 1850" })}
          {renderField({ key: "vacancyRatePct", label: "Vacancy %", placeholder: "5" })}
          {renderField({ key: "mgmtFeePct", label: "Management %", placeholder: "0-10" })}
        </div>
      </section>

      <section className="inputSection">
        <div className="inputSectionTitle">Monthly expenses</div>
        <div className="inputGrid inputGridTwo">
          {renderField({ key: "insurance", label: "Insurance / month" })}
          {renderField({ key: "hoa", label: "HOA" })}
          {renderField({ key: "maintenance", label: "Repairs / maintenance" })}
          {renderField({ key: "propertyTaxAnnual", label: "Property tax (annual)" })}
        </div>
      </section>

      <section className="inputSection">
        <div className="inputSectionTitle">Financing cost</div>
        <div className="inputGrid">
          {renderField({ key: "mortgagePI", label: "Manual mortgage payment" })}
        </div>
        <div className="fieldHelp">Use this when you already know the monthly principal and interest payment, or turn off loan calculation in the financing panel.</div>
      </section>
    </form>
  );
}
