import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

describe("underwriting input labels", () => {
  it("makes the insurance input explicitly monthly", () => {
    const inputsSource = readFileSync(resolve(__dirname, "utils", "Inputs.jsx"), "utf8");
    const supportSource = readFileSync(resolve(__dirname, "app", "appSupport.jsx"), "utf8");

    expect(inputsSource).toContain('label: "Insurance / month"');
    expect(supportSource).toContain('insurance: "Insurance / month"');
    expect(supportSource).toContain("Insurance is entered monthly");
  });

  it("keeps mortgage controls out of the underwriting input component", () => {
    const inputsSource = readFileSync(resolve(__dirname, "utils", "Inputs.jsx"), "utf8");

    expect(inputsSource).not.toContain("Manual mortgage payment");
    expect(inputsSource).not.toContain("mortgagePI");
  });
});
