# Reusable UI Component Library

**Week 2 Task | Yuva Internship**
**Author:** Aditya Sachittanand Gunjal
**Repository:** https://github.com/adityagunjal644-commits/my-react-app (branch: `feature/ui-library`)

---

## 1. Introduction

This document explains the design and implementation of a small, reusable UI component library built with React and Vite. The library will be used in the Task Manager application planned in Week 1.

The library contains six components:

| Component | Purpose                                        |
| --------- | ---------------------------------------------- |
| Button    | Triggers actions (save, edit, delete)          |
| Input     | Text entry with label and error message        |
| Card      | Groups related content, such as one task       |
| Badge     | Short status or priority tag                   |
| Modal     | Dialog that asks for attention or confirmation |
| Navbar    | Responsive site navigation                     |

**Design goals**

- **Reusable:** every component is controlled through props, with no hard-coded content.
- **Consistent:** all components share the same colors, spacing and radius through CSS variables.
- **Accessible:** semantic HTML, labels, keyboard support and visible focus styles.
- **Responsive:** layouts work from 320px phones to desktop screens.

---

## 2. Project Structure

```
src/
├── components/
│   ├── Button/    Button.jsx, Button.css
│   ├── Input/     Input.jsx, Input.css
│   ├── Card/      Card.jsx, Card.css
│   ├── Badge/     Badge.jsx, Badge.css
│   ├── Modal/     Modal.jsx, Modal.css
│   ├── Navbar/    Navbar.jsx, Navbar.css
│   └── index.js   (one place to import every component)
├── styles/
│   └── variables.css   (design tokens)
├── App.jsx        (component showcase page)
└── main.jsx
```

**Importing components**

```jsx
import { Button, Input, Card, Badge, Modal, Navbar } from './components';
```

`index.js` re-exports every component, so other files import from one path instead of six.

---

## 3. Styling Approach

- **Plain CSS with CSS custom properties (variables).** Colors, spacing and border radius are defined once in `src/styles/variables.css`:

```css
:root {
  --color-primary: #4f46e5;
  --color-danger: #dc2626;
  --color-text: #1f2937;
  --color-bg: #ffffff;
  --radius: 8px;
  --space-sm: 8px;
  --space-md: 16px;
}
```

- **One CSS file per component**, stored next to its `.jsx` file, so a component and its styles move together.
- **Prefixed class names** (`btn`, `field`, `card`, `badge`, `modal`, `navbar`) prevent styles from clashing between components.
- **Variants through class names.** For example, a Button with `variant="danger"` gets the class `btn-danger`.
- **Why this approach:** it needs no extra libraries, is easy to read and debug, and changing a variable updates every component at once.
- **Future option:** a preprocessor such as Sass can be added with `npm install -D sass` by renaming `.css` files to `.scss`.

---

## 4. Components

### 4.1 Button

**Purpose:** a clickable control for actions.

**Props**

| Prop        | Type                                       | Default     | Description                             |
| ----------- | ------------------------------------------ | ----------- | --------------------------------------- |
| `children`  | node                                       | required    | Text or content inside the button       |
| `variant`   | `'primary'` \| `'secondary'` \| `'danger'` | `'primary'` | Visual style                            |
| `size`      | `'sm'` \| `'md'` \| `'lg'`                 | `'md'`      | Button size                             |
| `disabled`  | boolean                                    | `false`     | Disables the button                     |
| `fullWidth` | boolean                                    | `false`     | Stretches to the width of its container |
| `type`      | `'button'` \| `'submit'` \| `'reset'`      | `'button'`  | HTML button type                        |
| `onClick`   | function                                   | none        | Called when the button is clicked       |

**Usage**

```jsx
<Button>Save</Button>
<Button variant="secondary" size="sm">Cancel</Button>
<Button variant="danger" onClick={handleDelete}>Delete</Button>
<Button fullWidth type="submit">Submit</Button>
```

**Implementation**

- Builds a class list such as `btn btn-primary btn-md`, and adds `btn-full` when `fullWidth` is true.
- Uses `rem` units so text size follows the user's browser settings.

**Accessibility**

- Uses a real `<button>` element, so Enter and Space work without extra code.
- `type="button"` by default, which prevents accidental form submits.
- A visible focus outline appears with the keyboard (`:focus-visible`).
- The disabled state uses the native `disabled` attribute.

**Responsive:** `fullWidth` lets the button fill small screens.

![Button variants and sizes](docs/screenshots/desktop-full.png)

![Button keyboard focus](docs/screenshots/focus-outline.png)

---

### 4.2 Input

**Purpose:** a labelled text field with an optional error message.

**Props**

| Prop          | Type     | Default  | Description                                   |
| ------------- | -------- | -------- | --------------------------------------------- |
| `label`       | string   | required | Visible label text                            |
| `value`       | string   | required | Current value (controlled input)              |
| `onChange`    | function | required | Called when the user types                    |
| `type`        | string   | `'text'` | HTML input type (`text`, `email`, `password`) |
| `placeholder` | string   | `''`     | Hint text                                     |
| `error`       | string   | `''`     | Error message; also turns the border red      |
| `required`    | boolean  | `false`  | Marks the field as required                   |
| `disabled`    | boolean  | `false`  | Disables the field                            |

**Usage**

```jsx
const [email, setEmail] = useState('');

<Input
  label="Email"
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={email && !email.includes('@') ? 'Enter a valid email' : ''}
/>;
```

**Implementation**

- A unique `id` is generated with React's `useId()`, so several inputs on one page never share an id.
- The error message gets its own id, which is linked to the input.

**Accessibility**

- `<label htmlFor>` connects the label to the input, so clicking the label focuses the field.
- `aria-invalid` tells screen readers when the value is wrong.
- `aria-describedby` links the input to its error message.
- The error uses `role="alert"`, so screen readers announce it right away.
- The required asterisk is hidden from screen readers (`aria-hidden`), because the `required` attribute already tells them.
- Errors are shown as text and a red border, so meaning does not depend on color alone.

**Responsive:** the field takes the full width of small screens, with a `max-width` of 400px on large screens.

![Input with error](docs/screenshots/input-error.png)

---

### 4.3 Card

**Purpose:** a container that groups related content, such as one task.

**Props**

| Prop           | Type            | Default | Description                       |
| -------------- | --------------- | ------- | --------------------------------- |
| `title`        | string          | none    | Heading of the card               |
| `children`     | node            | none    | Main content                      |
| `footer`       | node            | none    | Area for actions, such as buttons |
| `headingLevel` | number (1 to 6) | `3`     | Which heading tag the title uses  |

**Usage**

```jsx
<Card
  title="Finish Week 2 report"
  footer={
    <>
      <Button size="sm">Edit</Button>
      <Button size="sm" variant="danger">
        Delete
      </Button>
    </>
  }
>
  <p>Write the component documentation.</p>
  <Badge text="High priority" variant="danger" />
</Card>
```

**Implementation**

- The title tag is chosen dynamically (`h2`, `h3`, and so on), so the page heading order stays correct wherever the card is used.
- The footer is only drawn if a `footer` prop is passed.

**Accessibility**

- Uses the semantic `<article>` element.
- A real heading tag lets screen reader users jump between cards.

**Responsive:** cards are placed in a CSS grid with `repeat(auto-fit, minmax(240px, 1fr))`. They sit side by side on wide screens and stack in one column on phones.

![Card layout](docs/screenshots/desktop-full.png)

---

### 4.4 Badge

**Purpose:** a short label that shows a status or priority.

**Props**

| Prop      | Type                                                 | Default  | Description             |
| --------- | ---------------------------------------------------- | -------- | ----------------------- |
| `text`    | string                                               | required | Text shown in the badge |
| `variant` | `'info'` \| `'success'` \| `'warning'` \| `'danger'` | `'info'` | Color style             |

**Usage**

```jsx
<Badge text="Completed" variant="success" />
<Badge text="Pending" variant="warning" />
<Badge text="High priority" variant="danger" />
```

**Implementation:** a `<span>` with the classes `badge badge-<variant>`, shaped as a pill with `border-radius: 999px`.

**Accessibility**

- The status is always written as text, so meaning never depends on color alone.
- Text and background colors are chosen to keep good contrast.

**Responsive:** the badge is inline and wraps with its container.

---

### 4.5 Modal

**Purpose:** a dialog that appears over the page, for confirmations or short forms.

**Props**

| Prop       | Type     | Default  | Description                           |
| ---------- | -------- | -------- | ------------------------------------- |
| `isOpen`   | boolean  | required | Shows or hides the modal              |
| `onClose`  | function | required | Called when the user closes the modal |
| `title`    | string   | required | Dialog heading                        |
| `children` | node     | none     | Dialog content                        |

**Usage**

```jsx
const [isOpen, setIsOpen] = useState(false);

<Button onClick={() => setIsOpen(true)}>Open modal</Button>

<Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Delete task?">
  <p>This action cannot be undone.</p>
  <Button variant="danger" onClick={() => setIsOpen(false)}>Delete</Button>
</Modal>
```

**Implementation**

- Returns `null` when `isOpen` is false, so nothing is drawn.
- A `useEffect` runs when the modal opens. It saves the previously focused element, moves focus into the dialog, locks page scroll, and adds a keyboard listener. The cleanup function reverses all of this when the modal closes.
- Clicking the dark overlay closes the modal, while clicks inside the dialog do not (`stopPropagation`).

**Accessibility**

- `role="dialog"` and `aria-modal="true"` identify it as a dialog.
- `aria-labelledby` links the dialog to its title.
- **Esc** closes the modal.
- **Tab** and **Shift + Tab** stay inside the modal (focus trap).
- Focus moves into the dialog on open, and returns to the button that opened it on close.
- The close button has `aria-label="Close dialog"`.

**Responsive:** the width is 100% with a `max-width` of 480px, a `max-height` of 90vh and inner scrolling, so it fits small phones.

![Modal open](docs/screenshots/modal-open.png)

---

### 4.6 Navbar

**Purpose:** top navigation that collapses into a menu button on small screens.

**Props**

| Prop    | Type                       | Default  | Description                   |
| ------- | -------------------------- | -------- | ----------------------------- |
| `brand` | string                     | required | Name or logo text on the left |
| `links` | array of `{ label, href }` | `[]`     | Navigation links              |

**Usage**

```jsx
const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Tasks', href: '#tasks' },
  { label: 'About', href: '#about' },
];

<Navbar brand="Task Manager" links={NAV_LINKS} />;
```

**Implementation**

- A `useState` value (`open`) controls whether the mobile menu is visible.
- Links are created from the `links` array with `map()`.
- The menu closes when a link is clicked.

**Accessibility**

- Uses `<header>` and `<nav aria-label="Main navigation">` landmarks.
- The menu button has `aria-label`, `aria-expanded` (true or false) and `aria-controls`.
- Links and the button show a visible focus outline.

**Responsive (mobile-first)**

- Below 768px: the links are hidden and a ☰ button shows or hides them as a vertical list.
- From 768px: the ☰ button is hidden and the links sit in a row.

```css
@media (min-width: 768px) {
  .navbar-toggle {
    display: none;
  }
  .navbar-links {
    display: flex;
    flex-direction: row;
  }
}
```

![Navbar menu on mobile](docs/screenshots/navbar-mobile-open.png)

---

## 5. Responsive Design Techniques

- **Mobile-first CSS:** base styles are for phones, and `min-width` media queries add desktop layouts.
- **Flexbox** for rows of buttons and the navbar.
- **CSS Grid with `auto-fit` and `minmax()`** for card layouts that adapt without extra media queries.
- **Relative units** (`rem`, `%`, `vh`) instead of fixed pixel widths.
- **`box-sizing: border-box`** on all elements to avoid overflow.
- **`max-width` on inputs and modals** to keep them readable on large screens.

---

## 6. Accessibility Summary

| Practice                                                                                               | Where it is used                          |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| Semantic HTML (`button`, `nav`, `header`, `article`, `label`)                                          | All components                            |
| Keyboard operation (Tab, Enter, Esc)                                                                   | Button, Navbar, Modal                     |
| Visible focus outline                                                                                  | Button, Input, Navbar, Modal close button |
| ARIA attributes (`aria-invalid`, `aria-describedby`, `aria-expanded`, `aria-modal`, `aria-labelledby`) | Input, Navbar, Modal                      |
| Focus management (trap and restore)                                                                    | Modal                                     |
| Meaning not shown by color alone                                                                       | Badge, Input error                        |
| Text labels for icon-only buttons                                                                      | Modal close, Navbar toggle                |

---

## 7. Testing Evidence

### 7.1 Device sizes

Tested with Chrome DevTools device mode.

| Width  | Device type | What was checked                              | Result    | Screenshot                                        |
| ------ | ----------- | --------------------------------------------- | --------- | ------------------------------------------------- |
| 320px  | Small phone | ☰ menu, one-column cards, no sideways scroll | (fill in) | ![320px](docs/screenshots/mobile-320.png)         |
| 375px  | Phone       | ☰ menu opens and closes                      | (fill in) | ![375px](docs/screenshots/navbar-mobile-open.png) |
| 768px  | Tablet      | Links in a row                                | (fill in) | ![768px](docs/screenshots/tablet-768.png)         |
| 1024px | Laptop      | Cards side by side                            | (fill in) | ![1024px](docs/screenshots/laptop-1024.png)       |

### 7.2 Browsers

| Browser        | Result | Screenshot                                     |
| -------------- | ------ | ---------------------------------------------- |
| Google Chrome  | Pass   | ![Chrome](docs/screenshots/chrome-browser.png) |
| Microsoft Edge | Pass   | ![Edge](docs/screenshots/edge-browser.png)     |

### 7.3 Keyboard testing

| Test                                 | Expected                                             | Result    |
| ------------------------------------ | ---------------------------------------------------- | --------- |
| Press Tab on the page                | Blue outline moves through buttons and links         | (fill in) |
| Open the modal, press Tab repeatedly | Focus stays inside the modal                         | (fill in) |
| Press Esc in the modal               | Modal closes and focus returns to the opening button | (fill in) |
| Type `abc` in the Email field        | Red error message appears                            | (fill in) |

### 7.4 Code quality

- `npm run lint` (ESLint): no errors.
- `npm run format` (Prettier): all files formatted.

---

## 8. Best Practices Followed

- One component per file, with its CSS file beside it.
- Components named in PascalCase, props and variables in camelCase.
- Default values for optional props.
- No component depends on another component's internal code.
- Small commits with Conventional Commit messages (for example `feat: add Modal and Navbar components`).
- ESLint and Prettier run before each commit.

---

## 9. Limitations and Future Work

- Add automated tests with Vitest and React Testing Library.
- Add PropTypes or TypeScript for prop validation.
- Add a dark theme by overriding the CSS variables.
- Add more components, such as Select, Checkbox, Toast and Tabs.
- Extend the Modal focus trap to cover every kind of focusable element.

---

## 10. How to Run the Project

```bash
git clone https://github.com/adityagunjal644-commits/my-react-app.git
cd my-react-app
git checkout feature/ui-library
npm install
npm run dev
```

Open http://localhost:5173/ to see every component on the showcase page.

---

## 11. Conclusion

The library provides six reusable components that share one design system, follow accessibility practices and adapt to different screen sizes. Each component is controlled through props, documented with usage examples, and ready to be used in the Task Manager application in the coming weeks.
