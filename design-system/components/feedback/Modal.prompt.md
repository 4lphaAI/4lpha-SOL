The hire flow lives in this one component: a 480px centred modal on desktop, the same content as a bottom sheet on mobile.

```jsx
<Modal header={<StepIndicator steps={["Fund","Permissions","Confirm"]} current={step} />} onClose={close}
  footer={<>
    <Button variant="ghost" onClick={back}>Back</Button>
    <span style={{ flex: 1 }} />
    <Button variant="primary" size="lg" onClick={next}>Grant and continue</Button>
  </>}>
  …step content…
</Modal>

<Modal sheet title="Hire Grid Keeper" onClose={close}>…</Modal>
```

- The header carries the `StepIndicator`, not a title, during the hire flow.
- Footer: ghost Back on the left, one gold primary on the right, separated by a flexible spacer.
- Scrim click closes; the sheet also shows a grip bar.
