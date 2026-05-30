1. **Identify the UX Improvement**
   The application lists tags on items with an ability to remove a tag and an ability to add a tag.
   - The button to remove a tag has `title="Remove tag"` but lacks an `aria-label` which is critical for accessibility.
   - The button to add a tag (`<button className="iconBtn"...>+ Tag</button>`) lacks an `aria-label`. We can add `aria-label="Add tag"` to make it more accessible.
   Wait, the `Remove tag` is just a title, I will update it to also include `aria-label="Remove tag"`.
   Let's check the remove tag button again:
   `<button key={tag} className="tagChip" type="button" title="Remove tag" onClick={() => removeTagFromScenario(r.id, tag)} disabled={isReadOnly}>`
   I will add `aria-label="Remove tag"` or `aria-label={"Remove tag " + tag}`.

2. **Target File**
   `src/App.jsx`

3. **Modifications**
   - At line 11265: add `aria-label={"Remove tag " + tag}`.
   - At line 11269: add `aria-label="Add tag"` to `<button className="iconBtn" ...>+ Tag</button>`.

4. **Verification**
   Run `pnpm run test:unit`, `pnpm run lint` and `pnpm run build` to make sure changes don't break anything. Also `cat` the modified line to verify.

5. **Complete pre-commit steps to ensure proper testing, verification, review, and reflection are done.**

6. **Submit PR**
